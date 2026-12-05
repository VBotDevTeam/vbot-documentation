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
├── web/                      # 📖 Mục "Web" — 4 file trên sidebar (kèm web-phone.md ngoài sidebar)
│   ├── web-sdk.md            # JavaScript SDK: kết nối, gọi, nhận cuộc gọi, DTMF
│   ├── changelog.md          # Lịch sử phiên bản Web SDK
│   ├── backend-provisioning.md # Cấu hình Backend cho Web SDK (cấp quyền, nạp tiền, JWT)
│   ├── web-quick-dial-widget.md  # Quick Dial Widget: Web Component, Headless mode,
│   │                         #    Turnstile, theme tokens, sự kiện, mã lỗi
│   └── web-phone.md          # Web Plugin: nhúng bàn phím quay số (VBotWebCall, ngoài sidebar)
│
├── android-sdk/              # 📖 Mục "Android SDK" — 6 file (`1.1.5` ổn định; `2.0.0` Dự kiến/Beta)
│   ├── changelog.md          # Lịch sử phiên bản SDK
│   ├── cau-hinh-sdk.md       # Cấu hình Gradle (`VBotPhoneSDKAndroid-Public` / `-Meet`) + ProGuard
│   ├── push-notification.md  # Push notification (FCM hợp nhất)
│   ├── khoi-tao-sdk.md       # Quyền & khởi tạo SDK
│   ├── huong-dan-su-dung.md  # Hướng dẫn gọi tổng đài, gọi video/nhóm, phòng họp & VBotEndCallReason
│   └── custom-ui.md          # Layer 2 Custom UI (`VBotPhoneMeet.from(client)`)
│
├── ios-sdk/                  # 📖 Mục "iOS SDK" — 5 file (`1.1.11` ổn định; `2.0.0` Dự kiến/Beta)
│   ├── changelog.md          # Lịch sử phiên bản SDK
│   ├── cau-hinh-sdk.md       # Cấu hình SwiftPM & CocoaPods (`VBotPhoneSDK` / `VBotPhoneMeetSDK`)
│   ├── push-notification.md  # Push notification (VoIP Push + APNs)
│   ├── huong-dan-su-dung.md  # Hướng dẫn gọi tổng đài, gọi video/nhóm, phòng họp & Objective-C
│   └── custom-ui.md          # Layer 2 Custom UI (`VBotPhone.sharedInstance.customUI`)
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
| `web-sdk.md`               | JS SDK: `VBotClient`, connect, invite, events, DTMF, I/O                            |
| `changelog.md`             | Lịch sử phiên bản Web SDK                                                           |
| `backend-provisioning.md`  | Cấu hình Backend cho Web SDK (cấp quyền, nạp tiền, JWT)                             |
| `web-quick-dial-widget.md` | Web Component `<vbot-quick-dial-widget>`: Popover + Headless mode, Turnstile, theme |
| `web-phone.md`             | Web Plugin: nhúng `<script>` VBotWebCall *(ngoài sidebar)*                          |

### 4.3. Android SDK (`android-sdk/`)

- **Ổn định hiện tại:** `com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:1.1.5` (Maven tĩnh `raw.githubusercontent.com`)
- **Dự kiến / Beta (`v2.0.0`):** `VBotPhoneSDKAndroid-Public:2.0.0` (chỉ thoại, `minSdk 23`) và `VBotPhoneSDKAndroid-Meet:2.0.0` (trọn bộ thoại tổng đài + gọi video, cuộc gọi nhóm, phòng họp, `minSdk 24`)

| File                   | Nội dung                                                                        |
| ---------------------- | ------------------------------------------------------------------------------- |
| `changelog.md`         | Lịch sử phiên bản (`v2.0.0` Beta → `1.1.5` → `1.0.x`)                           |
| `cau-hinh-sdk.md`      | Cấu hình Gradle + Maven repos + ProGuard                                        |
| `push-notification.md` | Push notification (FCM hợp nhất `updatePushToken` / `handlePushNotification`)   |
| `khoi-tao-sdk.md`      | Quyền (`RECORD_AUDIO`, `CAMERA`) & khởi tạo SDK                               |
| `huong-dan-su-dung.md` | Hướng dẫn gọi tổng đài, gọi video/nhóm, phòng họp & `VBotEndCallReason`         |
| `custom-ui.md`         | Layer 2 Custom UI (`VBotPhoneMeet`, `CallSession`, `MeetingRoom`)               |

### 4.4. iOS SDK (`ios-sdk/`)

- **Ổn định hiện tại:** `VBotPhoneSDKiOS-Public 1.1.11` (CocoaPods, iOS 13.5+)
- **Dự kiến / Beta (`v2.0.0`):** `VBotPhone-iOS-Public` qua SwiftPM (`VBotPhoneSDK` / `VBotPhoneMeetSDK`) & CocoaPods (`VBotPhoneSDK` / `VBotPhoneSDK/Meet`, iOS 14.0+, Meet 15.0+)

| File                   | Nội dung                                                        |
| ---------------------- | --------------------------------------------------------------- |
| `changelog.md`         | Lịch sử phiên bản (`v2.0.0` Beta → `1.1.11` → `1.1.x`)          |
| `cau-hinh-sdk.md`      | SwiftPM & CocoaPods setup + hướng dẫn lấy token                 |
| `push-notification.md` | Push notification (VoIP Push + APNs)                            |
| `huong-dan-su-dung.md` | Hướng dẫn gọi tổng đài, gọi video/nhóm, phòng họp & Objective-C |
| `custom-ui.md`         | Layer 2 Custom UI (`customUI`, `CallSession`, `MeetingRoom`)    |

> **Quy tắc bảo mật thuật ngữ & Whitelist Layer 2 (Custom UI):** Tài liệu chỉ công khai các API phiên gọi/phòng họp thuộc whitelist Layer 2 (`VBotPhoneMeet`, `customUI`, `CallSession`, `MeetingRoom` với trạng thái phiên, âm thanh/video cục bộ, danh sách người tham gia, chat, phụ đề, phòng chờ). Tuyệt đối không đưa tên công nghệ truyền tải/nhà cung cấp hạ tầng, tên thành phần gọi hệ thống hay thuộc tính/phương thức nội bộ vào các trang `android-sdk/`, `ios-sdk/`, `index.md` và `AGENTS.md`. Khi mở rộng cuộc gọi 1-1, chỉ sử dụng ngữ cảnh **Cuộc gọi nhóm**, không dùng ngữ cảnh phòng họp.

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

Sidebar được định nghĩa trong `.vitepress/config.mts`, gồm 5 section:

1. **Open API** (V2 / V3, collapsed: false)
2. **Web** — 4 items
3. **Android SDK** — 6 items
4. **iOS SDK** — 5 items
5. **Flutter SDK** — 1 item

Mỗi section có `collapsed: false` (luôn mở).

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
