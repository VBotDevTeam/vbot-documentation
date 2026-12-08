---
outline: deep
---

# VBot SDK v2.0 Beta (Staging)

::: warning Phiên bản Beta — Chỉ hỗ trợ môi trường Staging
Tài liệu trong khu vực **`/v2-beta/`** áp dụng cho **SDK v2.0.0 Beta**. Các tính năng gọi thoại/video 1-1, **Cuộc gọi nhóm** và **Phòng họp trực tuyến** hiện **chỉ khả dụng trên môi trường Staging**, **chưa bật trên Production**.

Nếu ứng dụng đang vận hành trên **Production (`1.x`)**, vui lòng sử dụng tài liệu ổn định tại:
- [Web SDK (1.x)](/web/web-sdk)
- [Android SDK (1.x)](/android-sdk/cau-hinh-sdk)
- [iOS SDK (1.x)](/ios-sdk/cau-hinh-sdk)
:::

## 1. Bắt đầu nhanh trong 5 phút

Để chạy thử luồng gọi tổng đài, gọi thoại/video 1-1, **Cuộc gọi nhóm** hoặc **Phòng họp trực tuyến** trên Staging:

1. **Chuẩn bị tổ chức Staging:** Đảm bảo tài khoản/tổ chức Staging đã bật tính năng gọi video & phòng họp. Nếu cần test nhận cuộc gọi nền, tải lên **FCM Service Account JSON** (Android), **VoIP cert + APNs `.p8`** (iOS), hoặc khai báo **Allowed Origins** (Web).
2. **Cấp token cho người dùng:** Backend của bạn lấy token phiên cho người dùng (hoặc lấy token thử nghiệm từ cổng quản trị Staging).
3. **Cài đặt & cấu hình môi trường Staging:** Trỏ SDK về môi trường Staging như bảng mục 3 bên dưới.
4. **Kết nối & thực hiện cuộc gọi / phòng họp:** Gọi `connect(...)` (Android/iOS) hoặc truyền `tokenProvider` (Web), sau đó gọi `startCall(...)` hoặc `createMeeting(...)` / `createAndJoin(...)`.

## 2. Luồng cấp Token từ Backend xuống Ứng dụng

Ứng dụng client (Mobile hoặc Web) **không tự giữ khóa bảo mật quản trị** mà nhận token ngắn hạn do backend của bạn cấp phát:

- **Mobile (Android / iOS `2.0.0`):** Backend gọi API cấp SDK Member Token (`POST /api/sdk/tokenSdk` — xem [Cấu hình Backend](/web/backend-provisioning)), hoặc trong giai đoạn test nhanh có thể lấy **Token SDK** trực tiếp từ cổng quản trị VBot (`Cài đặt nhóm → Thành viên → Lấy Token SDK`), sau đó truyền vào hàm `connect(...)`.
- **Web SDK Beta (`@vbot-meet/*`):** Trình duyệt cấu hình `tokenProvider` gọi về endpoint trên backend của bạn; backend dùng khóa API của tổ chức gọi `POST /api/v1/sdk/token` trên Staging để cấp `accessToken` ngắn hạn trả về cho client.

## 3. Cấu hình môi trường Staging

| Nền tảng | Giá trị cấu hình Staging | Máy chủ API Staging |
| --- | --- | --- |
| **Web Beta (`@vbot-meet/*`)** | `new VBotMeetClient({ environment: 'staging', tokenProvider })` | `https://meet-sandbox.vbot.vn` |
| **Android (`2.0.0`)** | `VBotConfig(environment = VBotEnvironment.STAGING)` | `https://open-api-staging.vbot.vn/v3.0/` |
| **iOS (`2.0.0`)** | `VBotConfig(environment: .staging)` | `https://open-api-staging.vbot.vn/v3.0` |

## 4. Chọn tài liệu theo nền tảng

### Web SDK Beta (`@vbot-meet/*`)

- **CDN ES Module:** `vbot-meet-sdk.es.js` (nhúng trực tiếp trên HTML, không cần bundler)
- **npm packages:** `@vbot-meet/core`, `@vbot-meet/ui` (Web Components & `@vbot-meet/ui/react`)
- Bắt đầu tại: [Bắt đầu nhanh & CDN](/v2-beta/web-sdk/bat-dau-nhanh) · [Tích hợp npm](/v2-beta/web-sdk/tich-hop-npm) · [Thông báo đẩy](/v2-beta/web-sdk/thong-bao-day) · [Tham chiếu API](/v2-beta/web-sdk/tham-chieu-api)

### Android SDK (`2.0.0`)

- **Chỉ thoại tổng đài:** `com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:2.0.0` (`minSdk 23+`)
- **Đầy đủ Phone + Video, Cuộc gọi nhóm & Phòng họp:** `com.github.VBotDevTeam:VBotPhoneSDKAndroid-Meet:2.0.0` (`minSdk 24+`)
- Bắt đầu tại: [Cài đặt](/v2-beta/android-sdk/cau-hinh-sdk) · [Khởi tạo & Kết nối](/v2-beta/android-sdk/khoi-tao-sdk) · [Cuộc gọi](/v2-beta/android-sdk/cuoc-goi) · [Phòng họp](/v2-beta/android-sdk/phong-hop) · [Thông báo đẩy](/v2-beta/android-sdk/push-notification) · [Tùy biến giao diện](/v2-beta/android-sdk/custom-ui) · [Mã lỗi & Enum](/v2-beta/android-sdk/ma-loi)

### iOS SDK (`2.0.0`)

- **Chỉ thoại tổng đài:** Product `VBotPhoneSDK` (SwiftPM) / `pod 'VBotPhoneSDK', '~> 2.0.0'` (CocoaPods)
- **Đầy đủ Phone + Video, Cuộc gọi nhóm & Phòng họp:** Product `VBotPhoneMeetSDK` (SwiftPM) / `pod 'VBotPhoneSDK/Meet', '~> 2.0.0'` (CocoaPods)
- Bắt đầu tại: [Cài đặt](/v2-beta/ios-sdk/cau-hinh-sdk) · [Khởi tạo & Kết nối](/v2-beta/ios-sdk/khoi-tao-sdk) · [Cuộc gọi](/v2-beta/ios-sdk/cuoc-goi) · [Phòng họp](/v2-beta/ios-sdk/phong-hop) · [Thông báo đẩy](/v2-beta/ios-sdk/push-notification) · [Tùy biến giao diện](/v2-beta/ios-sdk/custom-ui) · [Mã lỗi & Enum](/v2-beta/ios-sdk/ma-loi)
