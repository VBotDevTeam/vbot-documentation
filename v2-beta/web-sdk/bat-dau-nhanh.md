---
outline: deep
---

# Bắt đầu nhanh & CDN

> **Beta · Staging:** Áp dụng cho Web SDK Beta với `environment: 'staging'` (`https://meet-sandbox.vbot.vn`). Xem bản ổn định gọi tổng đài tại [Web SDK (1.x)](/web/web-sdk).

**VBot Meet Web SDK Beta** hỗ trợ gọi thoại/video 1-1, **Cuộc gọi nhóm** và **Phòng họp trực tuyến** trên trình duyệt theo 2 hình thức:
1. **CDN ES Module:** Nhúng trực tiếp bằng `<script type="module">`, không cần `node_modules` hay công cụ build (xem hướng dẫn trang này).
2. **npm Packages:** Cài đặt `@vbot-meet/core` và `@vbot-meet/ui` cho dự án React, Next.js, Vue hoặc Vite/TypeScript (xem [Tích hợp npm](/v2-beta/web-sdk/tich-hop-npm)).

## 1. Bảo mật Token & Khai báo Origin Staging

::: danger Không nhúng API Key (`sk_...`) vào mã trình duyệt
Ứng dụng frontend chỉ được nhận `accessToken` ngắn hạn từ backend của bạn thông qua `tokenProvider`. Backend dùng API Key của tổ chức gọi `POST /api/v1/sdk/token` trên Staging (`https://meet-sandbox.vbot.vn`) để cấp token cho từng người dùng rồi trả về trình duyệt.
:::

Khi thử nghiệm trên Staging (đặc biệt để bật Web Push), hãy thêm domain ứng dụng của bạn (ví dụ `https://app.yourcompany.com` hoặc `http://localhost:5173`) vào **Allowed Origins** trong **Tổ chức → Tích hợp SDK** trên cổng quản trị Staging (`https://meet-sandbox.vbot.vn`).

## 2. Tích hợp nhanh qua CDN (Zero-Bundler)

- **Bundle ESM:** `https://cdn.vbot.vn/vbot-meet-sdk/0.1.1/vbot-meet-sdk.es.js` *(kèm `.map` và `.sha256`)*
- **Service Worker thông báo đẩy:** `https://cdn.vbot.vn/vbot-meet-sdk/0.1.1/vbot-push-sw.js` *(tải về đặt trên cùng origin website nếu dùng Web Push)*

Khi import bundle CDN, SDK tự động đăng ký sẵn 4 Shadow-DOM Web Components: `<vbot-call-overlay>`, `<vbot-prejoin>`, `<vbot-meet-room>` và `<vbot-video-tile>`.

```html
<!doctype html>
<html lang="vi">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>VBot Meet Web SDK Beta</title>
    <style>
      :root {
        --vbot-primary: #0f9d43;
        --vbot-bg: #111317;
        --vbot-surface: #1e2128;
        --vbot-danger: #ea4335;
        --vbot-text: #e8eaed;
        --vbot-radius: 12px;
      }

      body {
        margin: 0;
        padding: 16px;
        background: #0b0d11;
        color: var(--vbot-text);
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      }

      vbot-meet-room {
        display: block;
        height: 640px;
      }
    </style>
  </head>
  <body>
    <vbot-call-overlay id="call-overlay"></vbot-call-overlay>
    <vbot-meet-room id="meet-room" hidden></vbot-meet-room>

    <script type="module">
      import {
        VBotMeetClient,
      } from 'https://cdn.vbot.vn/vbot-meet-sdk/0.1.1/vbot-meet-sdk.es.js';

      const client = new VBotMeetClient({
        environment: 'staging',
        tokenProvider: async () => {
          const resp = await fetch('/api/vbot-meet/user-token', { method: 'POST' });
          if (!resp.ok) throw new Error('Không thể lấy access token người dùng');
          const data = await resp.json();
          return {
            accessToken: data.accessToken,
            expiresAt: data.expiredAt ?? data.expiresAt,
          };
        },
      });

      const callOverlay = document.getElementById('call-overlay');
      const meetRoom = document.getElementById('meet-room');

      // Gắn client cho giao diện cuộc gọi 1-1 & Cuộc gọi nhóm
      callOverlay.client = client;

      // Kết nối kênh nhận cuộc gọi đến
      await client.callManager.connectSignaling({ waitForRegistered: true });

      function mountRoom(room) {
        meetRoom.client = client;
        meetRoom.room = room;
        meetRoom.hidden = false;

        const cleanup = () => {
          meetRoom.removeEventListener('vbot-leave', cleanup);
          meetRoom.removeEventListener('vbot-end', cleanup);
          meetRoom.removeEventListener('vbot-error', handleError);
          meetRoom.room = undefined;
          meetRoom.hidden = true;
        };
        const handleError = (e) => {
          console.error('Lỗi phòng họp:', e.detail);
        };

        meetRoom.addEventListener('vbot-leave', cleanup);
        meetRoom.addEventListener('vbot-end', cleanup);
        meetRoom.addEventListener('vbot-error', handleError);
      }

      // 1. Tạo phòng họp mới và vào thẳng phòng
      async function createAndJoinMeeting(title) {
        const room = await client.createAndJoin({ title, waiting_room_enabled: false });
        console.log('Mã phòng:', room.meeting?.room_name ?? room.roomName);
        mountRoom(room);
      }

      // 2. Tham gia phòng họp bằng mã
      async function joinMeeting(meetingCode) {
        const room = await client.join(meetingCode);
        mountRoom(room);
      }

      // 3. Tham gia phòng họp với tư cách Khách (không cần đăng nhập)
      async function joinAsGuest(meetingCode, displayName) {
        const room = await client.joinAsGuest(meetingCode, { displayName });
        mountRoom(room);
      }

      // 4. Thực hiện cuộc gọi 1-1 (có thể mời thêm người vào Cuộc gọi nhóm)
      async function startCall(calleeExternalUserId) {
        await client.callManager.callUser({
          externalUserId: calleeExternalUserId,
          video: true,
        });
      }
    </script>
  </body>
</html>
```

## Bước tiếp theo

- Tích hợp cho dự án dùng bundler / React: [Tích hợp npm](/v2-beta/web-sdk/tich-hop-npm)
- Cấu hình nhận cuộc gọi khi đóng tab: [Thông báo đẩy (Web Push)](/v2-beta/web-sdk/thong-bao-day)
- Tra cứu toàn bộ phương thức & Web Components: [Tham chiếu API & Components](/v2-beta/web-sdk/tham-chieu-api)
