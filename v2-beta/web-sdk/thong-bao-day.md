---
outline: deep
---

# Thông báo đẩy (Web Push)

> **Beta · Staging:** Áp dụng cho Web SDK Beta với `environment: 'staging'` (`https://meet-sandbox.vbot.vn`).

Tính năng **Web Push** cho phép trình duyệt nhận thông báo cuộc gọi 1-1 đến, lời mời **Cuộc gọi nhóm**, cuộc gọi nhỡ và cập nhật hủy cuộc gọi ngay cả khi người dùng đã đóng tab trình duyệt.

## 1. Cấu hình Origin trên Staging

1. Mở cổng quản trị Staging (`https://meet-sandbox.vbot.vn`) → **Tổ chức → Tích hợp SDK**.
2. Thêm domain của website (ví dụ `https://app.yourcompany.com`) vào danh sách **Allowed Origins**.
3. Khóa công khai Web Push (`vapidPublicKey`) của tổ chức sẽ được SDK tự động đọc thông qua `client.bootstrap()`.

## 2. Đặt Service Worker trên cùng Origin

Trình duyệt yêu cầu tệp Service Worker phải nằm trên **cùng origin** với trang web của bạn (ví dụ `/vbot-push-sw.js`):

- **Dùng CDN / Static:** Tải tệp `https://cdn.vbot.vn/vbot-meet-sdk/0.1.1/vbot-push-sw.js` và đặt vào thư mục `public/` của dự án.
- **Dùng Service Worker sẵn có (Vite / Next.js / Webpack):** Nhúng trực tiếp handler từ `@vbot-meet/core/sw`:

```ts
// Trong file Service Worker hiện có (sw.ts)
import { setupVBotPushServiceWorker } from '@vbot-meet/core/sw';

setupVBotPushServiceWorker();
```

## 3. Đăng ký Push & Hủy đăng ký khi đăng xuất

```ts
// 1. Đăng ký sau khi người dùng đã cấp quyền Notification và kết nối tín hiệu cuộc gọi
if ('Notification' in window && Notification.permission === 'granted' && 'serviceWorker' in navigator) {
  await client.callManager.registerPushSubscription({
    serviceWorkerUrl: '/vbot-push-sw.js',
    // Tùy chọn appId nếu nhiều ứng dụng web cùng chạy trên một thiết bị
    // appId: 'vn.yourcompany.web',
  });
}

// 2. Xử lý ngay sau khi mở lại trang từ nút Trả lời / Từ chối trên thông báo đẩy
await client.callManager.consumeLaunchCallAction();

// 3. Trước khi đăng xuất: luôn hủy push subscription trước khi xóa session cục bộ
await client.callManager.unregisterPushSubscription();
client.auth.clear();
```

::: tip Lưu ý trên iOS Safari
Thông báo đẩy Web Push trên iOS Safari yêu cầu thiết bị chạy **iOS 16.4+** và người dùng đã thêm trang web ra **Màn hình chính** (**Add to Home Screen**).
:::
