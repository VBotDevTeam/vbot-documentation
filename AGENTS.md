# AGENTS.md — VBot Documentation

> File này cung cấp tổng quan cho AI agent (và developer) hiểu nhanh cấu trúc, quy ước và ngữ cảnh của dự án.

---

## 1. Tổng quan dự án

**VBot Documentation** là trang tài liệu kỹ thuật chính thức của **VBot** — nền tảng tổng đài AI đa tính năng, đa nền tảng. Tài liệu được viết hoàn toàn bằng **tiếng Việt**, phục vụ đối tượng là khách hàng doanh nghiệp và developer tích hợp.

- **URL gốc**: Được deploy qua GitHub Pages tại path `/vbot-documentation/`.
- **Repository**: `VBotDevTeam/vbot-documentation`

---

## 2. Tech Stack

| Thành phần        | Công nghệ                                    |
| ----------------- | -------------------------------------------- |
| Static Site Gen   | [VitePress](https://vitepress.dev/) `^1.6.3` |
| Package Manager   | `pnpm@9.15.4`                                |
| Ngôn ngữ nội dung | Markdown (`.md`) + inline HTML/CSS           |
| Theme             | VitePress Default Theme (extended)           |
| Font              | Google Fonts — **Be Vietnam Pro**, Inter     |
| Brand Color       | `#19b24f` (xanh lá VBot)                     |

---

## 3. Cấu trúc thư mục

```text
vbot-documentation/
├── .github/workflows/       # CI/CD (GitHub Actions deploy)
├── .vitepress/
│   ├── config.mts           # ⚙️  Cấu hình VitePress (nav, sidebar, search, base URL)
│   ├── theme/
│   │   ├── index.ts          # Theme entry — extends DefaultTheme
│   │   └── style.css         # Custom CSS: brand color, font, API badge, highlight-text
│   └── cache/                # Build cache (git-ignored)
├── public/                   # Static assets (images, icons, SVG)
│   ├── app-logo.png          # Favicon + logo
│   ├── icon-pages.svg        # Hero image
│   ├── CauhinhSDK/           # Hình minh hoạ Android/iOS SDK
│   ├── GitHub/               # Hình GitHub
│   ├── Push-Notification/    # Hình push notification
│   ├── Webhooks/             # Hình hướng dẫn webhooks (5 ảnh)
│   ├── WebQuickDialWidget/   # Hình Quick Dial Widget (6 ảnh)
│   └── iOSSDK/              # Hình iOS SDK
│
├── open-api/                 # 📖 Mục "Open API" — 9 file
│   ├── introduction.md       # Giới thiệu chung, bảng mã lỗi
│   ├── authentication.md     # Lấy token, refresh token
│   ├── webhooks.md           # Cấu hình webhook
│   ├── customers.md          # CRUD khách hàng, trạng thái, kiểu, nhóm KH
│   ├── member.md             # CRUD thành viên, tài khoản SDK/SIP, token, tiền
│   ├── group-member.md       # CRUD nhóm thành viên, thêm/xoá member trong nhóm
│   ├── hotline.md            # Lấy DS hotline, gán/xoá hotline cho thành viên
│   ├── call-transaction.md   # Lịch sử cuộc gọi, đếm cuộc gọi
│   └── autocall.md           # Tạo chiến dịch gọi tự động (campaign)
│
├── web/                      # 📖 Mục "Web" — 6 file trên sidebar (kèm web-phone.md ngoài sidebar)
│   ├── web-sdk.md            # Bắt đầu nhanh & Cấu hình (<vbot-widget>)
│   ├── web-sdk-reference.md  # Tham chiếu API, Custom Events, CallData & mã lý do
│   ├── web-sdk-frameworks.md # Chế độ Headless, CSS Variables, Next.js/React/Vue & TS
│   ├── backend-provisioning.md # Cấu hình Backend cấp Token SDK (dùng cho Web, Android, iOS)
│   ├── web-quick-dial-widget.md  # Quick Dial Widget: Web Component, Headless mode,
│   │                         #    Turnstile, theme tokens, sự kiện, mã lỗi
│   ├── changelog.md          # Lịch sử phiên bản Web SDK
│   └── web-phone.md          # Web Plugin: nhúng bàn phím quay số (VBotWebCall, ngoài sidebar)
│
├── android-sdk/              # 📖 Mục "Android SDK" (Production `1.x` — 6 file)
│   ├── cau-hinh-sdk.md       # Cài đặt Gradle & lấy Token SDK
│   ├── khoi-tao-sdk.md       # Quyền, VBotConfig, khởi tạo & kết nối 1.x
│   ├── huong-dan-su-dung.md  # Cuộc gọi & sự kiện ClientListener 1.x
│   ├── push-notification.md  # Thông báo đẩy (FCM) 1.x
│   ├── ma-loi.md             # Enum trạng thái, VBotEndCallReason & VBotError 1.x
│   └── changelog.md          # Lịch sử phiên bản SDK 1.x
│
├── ios-sdk/                  # 📖 Mục "iOS SDK" (Production `1.x` — 6 file)
│   ├── cau-hinh-sdk.md       # Cài đặt CocoaPods & lấy Token SDK
│   ├── khoi-tao-sdk.md       # Cấu hình Xcode, VBotConfig, connect, PushKit & lịch sử gọi iOS
│   ├── huong-dan-su-dung.md  # Cuộc gọi & VBotPhoneDelegate (Swift | Objective-C)
│   ├── push-notification.md  # Thông báo đẩy (VoIP Push) 1.x
│   ├── ma-loi.md             # Enum trạng thái, VBotEndCallReason & NSError 1.x
│   └── changelog.md          # Lịch sử phiên bản SDK 1.x
│
├── v2-beta/                  # 🧪 Route riêng "SDK v2.0 Beta (Staging)"
│   ├── gioi-thieu.md         # Tổng quan Beta & cấu hình Staging-only
│   ├── web-sdk/              # Web Meet & Group Call SDK (@vbot-meet/* — 4 file)
│   ├── android-sdk/          # Android SDK v2.0.0 Beta (8 file)
│   └── ios-sdk/              # iOS SDK v2.0.0 Beta (8 file)
│
├── flutter-sdk/              # 📖 Mục "Flutter SDK" — 1 file (nhánh `1.x` Native Bridge)
│   └── huong-dan-tich-hop.md # Tích hợp Flutter Android/iOS qua MethodChannel/EventChannel
│
├── index.md                  # 🏠 Trang chủ (VitePress Home layout)
├── package.json              # Scripts: docs:dev, docs:build, docs:preview
├── README.md                 # (Trống)
├── api-examples.md           # File mẫu VitePress (không dùng chính)
└── markdown-examples.md      # File mẫu VitePress (không dùng chính)
```

---

## 4. Các mục nội dung chính

### 4.1. Open API (`open-api/`)

Tài liệu REST API cho backend integration. Tất cả sử dụng Bearer token authentication.

| File                  | Nội dung                                       | Số API |
| --------------------- | ---------------------------------------------- | ------ |
| `introduction.md`     | Giới thiệu, phạm vi, bảng mã lỗi chung         | —      |
| `authentication.md`   | Lấy token (`POST /token`), refresh token       | 2      |
| `webhooks.md`         | Hướng dẫn mua tiện ích + cài đặt webhook URL   | —      |
| `customers.md`        | CRUD khách hàng, trạng thái, kiểu, nhóm KH     | ~18    |
| `member.md`           | CRUD thành viên SDK/SIP, token, nhánh, tiền    | ~12    |
| `group-member.md`     | CRUD nhóm thành viên, thêm/xoá thành viên      | 7      |
| `hotline.md`          | Lấy DS hotline, gán/xoá hotline cho thành viên | 3      |
| `call-transaction.md` | Lịch sử cuộc gọi + đếm số lượng                | 2      |
| `autocall.md`         | Tạo campaign gọi tự động + webhook callback    | 1+     |

### 4.2. Web (`web/`)

| File                       | Nội dung                                                                            |
| -------------------------- | ----------------------------------------------------------------------------------- |
| `web-sdk.md`               | Bắt đầu nhanh & cấu hình `<vbot-widget>`                                            |
| `web-sdk-reference.md`     | Tham chiếu phương thức, sự kiện, `CallData` & 30 mã kết thúc cuộc gọi               |
| `web-sdk-frameworks.md`    | Chế độ Headless, CSS Variables, tích hợp Next.js, React Portal, Vue & TypeScript    |
| `backend-provisioning.md`  | Cấu hình Backend cấp Token SDK (cấp quyền, nạp tiền, JWT cho Web, Android, iOS)     |
| `web-quick-dial-widget.md` | Web Component `<vbot-quick-dial-widget>`: Popover + Headless mode, Turnstile, theme |
| `changelog.md`             | Lịch sử phiên bản Web SDK                                                           |
| `web-phone.md`             | Web Plugin: nhúng `<script>` VBotWebCall *(ngoài sidebar)*                          |

### 4.3. Android SDK (`android-sdk/` & `v2-beta/android-sdk/`)

- **Ổn định trên Production (`android-sdk/`):** `com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:1.1.5`
- **Beta trên Staging (`v2-beta/android-sdk/`):** `VBotPhoneSDKAndroid-Public:2.0.0` (chỉ thoại, `minSdk 23`) và `VBotPhoneSDKAndroid-Meet:2.0.0` (trọn bộ thoại tổng đài + gọi video, cuộc gọi nhóm, phòng họp, `minSdk 24`)

| File (`v2-beta/android-sdk/`) | Nội dung                                                                              |
| ---------------------------- | ------------------------------------------------------------------------------------- |
| `cau-hinh-sdk.md`            | Cài đặt Gradle + Maven repos + ProGuard                                               |
| `khoi-tao-sdk.md`            | Quyền (`RECORD_AUDIO`, `CAMERA`) & khởi tạo SDK (`VBotEnvironment.STAGING`)           |
| `cuoc-goi.md`                | Gọi thoại tổng đài, gọi thoại/video 1-1, Cuộc gọi nhóm & `ClientListener`             |
| `phong-hop.md`               | Phòng họp trực tuyến (`createMeeting`, `joinMeeting`, `joinAsGuest`)                  |
| `push-notification.md`       | Push notification (FCM hợp nhất `updatePushToken` / `handlePushNotification`)         |
| `custom-ui.md`               | Tùy biến giao diện (`VBotPhoneMeet`, `CallSession`, `MeetingRoom`)                    |
| `ma-loi.md`                  | Enum trạng thái, `VBotError`/`VBotException` & 55 mã kết thúc `VBotEndCallReason`     |
| `changelog.md`               | Nâng cấp & lịch sử phiên bản (`v2.0.0` Beta → `1.1.5` → `1.0.x`)                      |

### 4.4. iOS SDK (`ios-sdk/` & `v2-beta/ios-sdk/`)

- **Ổn định trên Production (`ios-sdk/`):** `VBotPhoneSDKiOS-Public 1.1.11` (CocoaPods, iOS 13.5+)
- **Beta trên Staging (`v2-beta/ios-sdk/`):** `VBotPhone-iOS-Public` qua SwiftPM (`VBotPhoneSDK` / `VBotPhoneMeetSDK`) & CocoaPods (`VBotPhoneSDK` / `VBotPhoneSDK/Meet`, iOS 14.0+, Meet 15.0+)

| File (`v2-beta/ios-sdk/`) | Nội dung                                                                              |
| ------------------------- | ------------------------------------------------------------------------------------- |
| `cau-hinh-sdk.md`         | SwiftPM & CocoaPods setup + hướng dẫn lấy token                                       |
| `khoi-tao-sdk.md`         | Cấu hình Xcode, `VBotConfig`, `setup`, `connect`, VoIP/APNs & lịch sử cuộc gọi iOS    |
| `cuoc-goi.md`             | Gọi thoại tổng đài, gọi thoại/video 1-1, Cuộc gọi nhóm & `VBotPhoneDelegate`          |
| `phong-hop.md`            | Phòng họp trực tuyến (`createMeeting`, `joinMeeting`, `joinAsGuest`) & Objective-C    |
| `push-notification.md`    | Push notification (VoIP Push + APNs)                                                  |
| `custom-ui.md`            | Tùy biến giao diện (`customUI`, `CallSession`, `MeetingRoom`)                         |
| `ma-loi.md`               | Enum trạng thái, domain lỗi `"VBot"` & 55 mã kết thúc `VBotEndCallReason`             |
| `changelog.md`            | Nâng cấp & lịch sử phiên bản (`v2.0.0` Beta → `1.1.11` → `1.1.x`)                     |

### 4.5. Web SDK Beta (`v2-beta/web-sdk/`)

- **`bat-dau-nhanh.md`:** Tích hợp nhanh qua CDN ES module (`0.1.1`) trên Staging (`https://meet-sandbox.vbot.vn`).
- **`tich-hop-npm.md`:** Cài đặt `@vbot-meet/core`, `@vbot-meet/ui`, `@vbot-meet/ui/react` và tùy biến theme.
- **`thong-bao-day.md`:** Cấu hình Web Push + Service Worker (`vbot-push-sw.js` / `@vbot-meet/core/sw`) & `consumeLaunchCallAction`.
- **`tham-chieu-api.md`:** Tham chiếu đầy đủ `VBotMeetClient`, `CallManager`, `CallSession`, `MeetingRoom`, Web Components & mã lỗi.

> **Quy tắc bảo mật thuật ngữ & Whitelist Layer 2 (Custom UI):** Tài liệu chỉ công khai các API phiên gọi/phòng họp thuộc whitelist Layer 2 (`VBotPhoneMeet`, `customUI`, `CallSession`, `MeetingRoom` với trạng thái phiên, âm thanh/video cục bộ, danh sách người tham gia, chat, phụ đề, phòng chờ). Tuyệt đối không đưa tên công nghệ truyền tải/nhà cung cấp hạ tầng, tên thành phần gọi hệ thống hay thuộc tính/phương thức nội bộ vào các trang `android-sdk/`, `ios-sdk/`, `v2-beta/`, `index.md` và `AGENTS.md`. Khi mở rộng cuộc gọi 1-1, chỉ sử dụng ngữ cảnh **Cuộc gọi nhóm**, không dùng ngữ cảnh phòng họp.

---

## 5. Scripts phát triển

```bash
# Chạy dev server
pnpm docs:dev

# Build production
pnpm docs:build

# Preview bản build
pnpm docs:preview
```

---

## 6. Quy ước viết nội dung

### Ngôn ngữ

- **Nội dung**: Tiếng Việt
- **Code/biến/URL/key**: Tiếng Anh

### Markdown conventions

- Mỗi file bắt đầu bằng frontmatter `outline: deep` (cho table of contents chi tiết)
- API endpoint hiển thị bằng custom HTML class:
  ```html
  <div class="api-container">
    <span class="api-method">POST</span>
    <span>[URL]/api/...</span>
  </div>
  ```
- Highlight text dùng: `<span class="highlight-text">text</span>`
- Note block dùng: `<div class="note">...</div>`
- Warning block dùng inline HTML với SVG icon + border

### Cấu trúc API documentation

Mỗi API endpoint được tổ chức theo pattern:

1. **Tiêu đề** (H2/H3)
2. **API badge** (POST/GET + URL)
3. **Parameters**:
   - Header (Authorization)
   - Body/Request (bảng tham số)
   - JSON example
4. **Response**:
   - Bảng trường dữ liệu
   - JSON example

### Response format chuẩn

```json
{
  "error": 0,
  "message": "success",
  "data": "..."
}
```

> `error = 0` là thành công, giá trị khác 0 là có lỗi. Response không trả trường `status`.

---

## 7. Custom Theme & Styling

- **Brand color**: `#19b24f` (xanh lá VBot)
- **Font chính**: `Be Vietnam Pro` (Google Fonts)
- **API badge**: Nền xanh `#21a366`, viền `#808080`, có animation scale on click
- **Highlight text**: Màu `#22c55e`
- **Note block**: Border-left xanh dương `#2e92cc`, italic
- **Hero glow**: Gradient 45° `#309c56` → `#1865BD`, blur 44–100px

---

## 8. Cấu hình Sidebar (Navigation)

Sidebar được định nghĩa trong `.vitepress/config.mts`, tách riêng route Production ổn định và `/v2-beta/`:

- **Route mặc định (`/`):** Open API (V2 / V3), Web (6 items), Android SDK 1.x (6 items), iOS SDK 1.x (6 items), Flutter SDK (1 item), và nhóm `SDK v2.0 Beta (Staging)` (`collapsed: true`).
- **Route Beta (`/v2-beta/`):** Sidebar riêng (`getBetaSidebar()`) gồm Tổng quan & Bắt đầu nhanh, Web SDK Beta (4 items), Android SDK v2.0 Beta (8 items), iOS SDK v2.0 Beta (8 items) và link quay lại tài liệu Production.

---

## 9. Deploy & CI/CD

- **Base URL**: `/vbot-documentation/` (GitHub Pages)
- **Favicon**: `/vbot-documentation/app-logo.png`
- **CI/CD**: GitHub Actions workflow trong `.github/workflows/`

---

## 10. Lưu ý khi chỉnh sửa

1. **Thêm trang mới** → Cập nhật sidebar trong `.vitepress/config.mts`
2. **Thêm ảnh** → Đặt trong `public/` với thư mục con tương ứng
3. **Custom CSS class** → Thêm vào `.vitepress/theme/style.css`
4. **Không dùng** `api-examples.md` và `markdown-examples.md` — đây là file mẫu VitePress mặc định, có thể xoá
5. **Search**: Sử dụng VitePress local search, đã Việt hoá đầy đủ
