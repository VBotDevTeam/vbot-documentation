---
outline: deep
---

# Tích hợp npm (React / TypeScript)

> **Beta · Staging:** Áp dụng cho Web SDK Beta với `environment: 'staging'` (`https://meet-sandbox.vbot.vn`). Xem bản ổn định gọi tổng đài tại [Web SDK (1.x)](/web/web-sdk).

## 1. Cài đặt Packages

```bash
pnpm add @vbot-meet/core @vbot-meet/ui
```

- **`@vbot-meet/core`:** Chứa `VBotMeetClient`, `CallManager`, `CallSession`, `MeetingRoom`, quản lý token và module Service Worker (`@vbot-meet/core/sw`).
- **`@vbot-meet/ui`:** Bộ Web Components Shadow-DOM (`<vbot-call-overlay>`, `<vbot-prejoin>`, `<vbot-meet-room>`, `<vbot-video-tile>`) và wrapper React chính thức tại `@vbot-meet/ui/react`.

## 2. Khởi tạo Client & Giao diện

::: code-group

```tsx [React (@vbot-meet/ui/react)]
import { VBotMeetClient, type MeetingRoom } from '@vbot-meet/core';
import { VBotCallOverlay, VBotMeetRoom, VBotPreJoin } from '@vbot-meet/ui/react';

export function MeetWorkspace({
  client,
  room,
  onLeave,
}: {
  client: VBotMeetClient;
  room?: MeetingRoom;
  onLeave?: () => void;
}) {
  return (
    <>
      <VBotCallOverlay client={client} />
      {room ? (
        <VBotMeetRoom
          client={client}
          room={room}
          onVbotLeave={() => onLeave?.()}
          onVbotEnd={() => onLeave?.()}
        />
      ) : null}
    </>
  );
}
```

```ts [TypeScript / Vanilla]
import { VBotMeetClient, VBOT_ENVIRONMENT_URLS } from '@vbot-meet/core';
import '@vbot-meet/ui';

console.log(VBOT_ENVIRONMENT_URLS.staging); // https://meet-sandbox.vbot.vn

export const client = new VBotMeetClient({
  environment: 'staging',
  tokenProvider: async () => {
    const res = await fetch('/api/vbot-meet/user-token', { method: 'POST' });
    if (!res.ok) throw new Error('Không thể lấy access token người dùng');
    const data = await res.json();
    return {
      accessToken: data.accessToken,
      expiresAt: data.expiredAt ?? data.expiresAt,
    };
  },
});

await client.callManager.connectSignaling({ waitForRegistered: true });
```

:::

## 3. Tùy biến giao diện (Theme Tokens)

Các Web Components đọc trực tiếp biến CSS từ Light DOM (`:root` hoặc phần tử bọc ngoài), hoặc cập nhật động qua hàm `applyVBotTheme` (import từ `@vbot-meet/ui` hoặc CDN bundle):

```css
:root {
  --vbot-primary: #0f9d43;
  --vbot-bg: #111317;
  --vbot-surface: #1e2128;
  --vbot-danger: #ea4335;
  --vbot-text: #e8eaed;
  --vbot-radius: 12px;
  --vbot-font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}
```

```ts
import { applyVBotTheme } from '@vbot-meet/ui';

const roomEl = document.querySelector('vbot-meet-room');
if (roomEl) {
  applyVBotTheme(roomEl, { primary: '#2563eb', radius: '16px' });
}
```

## Xem thêm

- Cấu hình thông báo cuộc gọi đến khi đóng tab: [Thông báo đẩy (Web Push)](/v2-beta/web-sdk/thong-bao-day)
- Danh sách đầy đủ API, props & events: [Tham chiếu API & Components](/v2-beta/web-sdk/tham-chieu-api)
