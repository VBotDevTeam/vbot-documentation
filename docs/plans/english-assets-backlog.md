# Backlog Việt → Anh Hóa Hình Ảnh Tài Liệu Tiếng Anh (`/en/`)

> Tài liệu này tổng hợp kết quả rà soát toàn bộ hình ảnh được nhúng trong **85 trang tài liệu tiếng Anh (`en/**/*.md`)** đối chiếu với thư mục `public/`. Ở giai đoạn triển khai ban đầu, các trang `/en/` dùng chung tài nguyên trong `public/` (đường dẫn tuyệt đối từ root `/...` để VitePress tự ghép `base: "/vbot-documentation/"`). Backlog này dùng để theo dõi việc thay thế các sơ đồ và ảnh chụp màn hình tiếng Việt sang phiên bản tiếng Anh (gợi ý lưu dưới `public/en/...` hoặc thay sơ đồ bằng Mermaid).

---

## 1. Tóm tắt kiểm kê tài nguyên (`public/` ↔ `en/**/*.md`)

| Nhóm tài nguyên | Số lượng file | Số lượt nhúng trong `en/` | Trạng thái xử lý |
|---|---:|---:|---|
| Sơ đồ luồng cần dịch / thiết kế lại (VI → EN) | 4 | 4 | **Cần làm mới** (Mermaid hoặc PNG tiếng Anh) |
| Ảnh chụp VBot Portal & Quick Dial Widget (VI → EN) | 10 | 17 | **Cần chụp lại** từ giao diện tiếng Anh / kiểm tra lại |
| Ảnh đã sẵn tiếng Anh (Firebase, Cloudflare, Xcode, Apple Dev) | 12 | 21 | **Giữ nguyên** — dùng lại trực tiếp |
| Tài nguyên thương hiệu & Hero (`app-logo.png`, `icon-pages.svg`) | 2 | 1 (`en/index.md`) + config | **Giữ nguyên** — không có chữ cần dịch |
| File không được trang nào nhúng (tổng cộng 5 file trong `public/`) | 5 | 0 | Không đưa vào phạm vi dịch (`Cauhinhsdk.png`, `sdk1.png`, v.v.) |
| **Tổng file thực tế trong `public/`** *(không tính `.DS_Store`)* | **33** | **43** *(42 body + 1 hero)* | **14 file cần Việt → Anh hóa / 12 ảnh giữ nguyên** |

---

## 2. Nhóm 1 — Sơ đồ luồng cần dịch / thiết kế lại (4 ảnh)

> **Đề xuất triển khai:** Chuyển các sơ đồ kiến trúc/sequence sang **Mermaid diagram** trực tiếp trong Markdown (dễ bảo trì, đồng bộ Dark/Light mode, không cần xuất ảnh thủ công) hoặc xuất file PNG tiếng Anh mới đặt trong `public/en/...`.

| # | Đường dẫn hiện tại (`public/`) | Trang `en/` đang nhúng | Mô tả & đề xuất xử lý |
|---|---|---|---|
| 1 | `public/CampainCall/LuongBackend.png` | `en/open-api/v3/campaign-sdk-member.md` | Sơ đồ tuần tự luồng gọi thành viên SDK từ Backend (`Call SDK Members`). Đề xuất chuyển sang `mermaid` `sequenceDiagram` hoặc xuất PNG tiếng Anh. |
| 2 | `public/CampainCall/LuongKhachHang.png` | `en/open-api/v3/campaign-sdk-member.md` | Sơ đồ Use Case luồng khách hàng (`Customer SDK Use Case`). Đề xuất chuyển sang `mermaid` `flowchart` hoặc xuất PNG tiếng Anh. |
| 3 | `public/call-automation-flow.png` | `en/open-api/v2/campaign-call.md` | Sơ đồ luồng xác thực & gọi tự động Open API v2 (`VBot Call Automation Authentication Flow`). Đề xuất chuyển sang `mermaid` hoặc xuất PNG tiếng Anh. |
| 4 | `public/call-automation-flow-v3.png` | `en/open-api/v3/campaign-call.md` | Sơ đồ luồng xác thực & gọi tự động Open API v3 (`VBot Call Automation Authentication Flow`). Đề xuất chuyển sang `mermaid` hoặc xuất PNG tiếng Anh. |

---

## 3. Nhóm 2 — Ảnh giao diện VBot Portal & Quick Dial Widget cần bản tiếng Anh (10 ảnh)

> Các ảnh bên dưới hiển thị nhãn giao diện tiếng Việt trên VBot Portal hoặc widget demo; cần chụp lại trên bản VBot Portal tiếng Anh (hoặc giao diện demo cấu hình `lang: 'en'`) và cập nhật đường dẫn riêng cho `/en/`.

| # | Đường dẫn hiện tại (`public/`) | Trang `en/` đang nhúng | Ghi chú kiểm tra & chụp lại |
|---|---|---|---|
| 1 | `public/open-api-key.png` | `en/open-api/v3/authentication.md` | Ảnh màn hình lấy Open API Key trên VBot Portal. Chụp lại bằng giao diện Portal tiếng Anh. |
| 2 | `public/Push-Notification/Push2.png` | `en/android-sdk/push-notification.md`<br>`en/v2-beta/android-sdk/push-notification.md` | Ảnh cấu hình FCM trên VBot Portal (chứa nhãn tiếng Việt). Chụp lại từ Portal tiếng Anh. |
| 3 | `public/Push-Notification/Push3.avif` | `en/android-sdk/push-notification.md`<br>`en/v2-beta/android-sdk/push-notification.md` | Ảnh upload file JSON Service Account trên VBot Portal *(cần kiểm tra/chụp lại từ Portal EN)*. |
| 4 | `public/Webhooks/webhook.avif` | `en/open-api/v2/webhooks.md`<br>`en/open-api/v3/webhooks.md` | Ảnh hướng dẫn mua tiện ích & cấu hình Webhook URL trên VBot Portal *(cần kiểm tra/chụp lại từ Portal EN)*. |
| 5 | `public/iOSSDK/sdk2.png` | `en/ios-sdk/installation.md`<br>`en/v2-beta/ios-sdk/installation.md` | Ảnh hướng dẫn lấy Token SDK trên VBot Portal (bước 1). Chụp lại từ Portal tiếng Anh. |
| 6 | `public/iOSSDK/sdk3.png` | `en/ios-sdk/installation.md`<br>`en/v2-beta/ios-sdk/installation.md` | Ảnh hướng dẫn lấy Token SDK trên VBot Portal (bước 2). Chụp lại từ Portal tiếng Anh. |
| 7 | `public/iOSSDK/ios8.png` | `en/ios-sdk/push-notification.md`<br>`en/v2-beta/ios-sdk/push-notification.md` | Ảnh tải chứng chỉ VoIP Push (.p12) lên VBot Portal. Chụp lại từ Portal tiếng Anh. |
| 8 | `public/WebQuickDialWidget/Picture4.png` | `en/web/web-quick-dial-widget.md` | Ảnh giao diện nút gọi Quick Dial Widget (`Call button UI`). Chụp lại với giao diện tiếng Anh. |
| 9 | `public/WebQuickDialWidget/Picture5.png` | `en/web/web-quick-dial-widget.md` | Ảnh giao diện nhập số điện thoại Quick Dial Widget (`Phone number input UI`). Chụp lại với giao diện tiếng Anh. |
| 10 | `public/WebQuickDialWidget/Picture6.png` | `en/web/web-quick-dial-widget.md` | Ảnh giao diện đang gọi của Quick Dial Widget (`Calling UI`). Chụp lại với giao diện tiếng Anh. |

---

## 4. Nhóm 3 — Ảnh đã sẵn tiếng Anh (12 ảnh giữ nguyên)

> Các ảnh dưới đây là màn hình của bên thứ ba (Firebase Console, Cloudflare Dashboard, Xcode, Apple Developer Portal) đã hiển thị hoàn toàn bằng tiếng Anh; giữ nguyên dùng chung cho cả `/` và `/en/`.

| # | Đường dẫn hiện tại (`public/`) | Trang `en/` đang nhúng | Nguồn giao diện |
|---|---|---|---|
| 1 | `public/Push-Notification/Push1.png` | `en/android-sdk/push-notification.md`<br>`en/v2-beta/android-sdk/push-notification.md` | Firebase Console (English) |
| 2 | `public/Push-Notification/Push4.png` | `en/android-sdk/push-notification.md`<br>`en/v2-beta/android-sdk/push-notification.md` | Firebase Console (English) |
| 3 | `public/WebQuickDialWidget/Picture1.png` | `en/web/web-quick-dial-widget.md` | Cloudflare Turnstile Dashboard (English) |
| 4 | `public/WebQuickDialWidget/Picture2.png` | `en/web/web-quick-dial-widget.md` | Cloudflare Turnstile Dashboard (English) |
| 5 | `public/WebQuickDialWidget/Picture3.png` | `en/web/web-quick-dial-widget.md` | Cloudflare Turnstile Dashboard (English) |
| 6 | `public/iOSSDK/ios1.png` | `en/ios-sdk/initialization.md`<br>`en/ios-sdk/push-notification.md`<br>`en/v2-beta/ios-sdk/push-notification.md` | Xcode Capabilities (English) |
| 7 | `public/iOSSDK/ios2.png` | `en/ios-sdk/push-notification.md`<br>`en/v2-beta/ios-sdk/push-notification.md` | Apple Developer Portal (English) |
| 8 | `public/iOSSDK/ios3.png` | `en/ios-sdk/push-notification.md`<br>`en/v2-beta/ios-sdk/push-notification.md` | Apple Developer Portal (English) |
| 9 | `public/iOSSDK/ios4.png` | `en/ios-sdk/push-notification.md`<br>`en/v2-beta/ios-sdk/push-notification.md` | Apple Developer Portal / Keychain Access (English) |
| 10 | `public/iOSSDK/ios5.png` | `en/ios-sdk/push-notification.md`<br>`en/v2-beta/ios-sdk/push-notification.md` | Keychain Access / Certificate (English) |
| 11 | `public/iOSSDK/ios6.png` | `en/ios-sdk/push-notification.md`<br>`en/v2-beta/ios-sdk/push-notification.md` | Keychain Access / Export `.p12` (English) |
| 12 | `public/iOSSDK/ios7.png` | `en/ios-sdk/push-notification.md`<br>`en/v2-beta/ios-sdk/push-notification.md` | Keychain Access / Password prompt (English) |

---

## 5. Tài nguyên thương hiệu & file chưa sử dụng trong `public/`

- **Tài nguyên thương hiệu / Hero (giữ nguyên dùng chung):**
  - `public/app-logo.png` — Favicon và logo thanh điều hướng cấu hình trong `.vitepress/config.mts`.
  - `public/icon-pages.svg` — Hero illustration của `index.md` và `en/index.md` (không chứa chữ tiếng Việt).
- **File hiện không được trang nào nhúng (cả `/` lẫn `/en/`):**
  - `public/CauhinhSDK/Cauhinhsdk.png` — Không có trang markdown nào tham chiếu.
  - `public/iOSSDK/sdk1.png` — Không có trang markdown nào tham chiếu (tài liệu hiện chỉ dùng `sdk2.png` và `sdk3.png`).
  - `public/GitHub/github.svg`, `public/logo-footer.avif`, `public/translate.svg` — Tài nguyên tĩnh dư trong `public/`, không được cấu hình hay trang nào nhúng.
