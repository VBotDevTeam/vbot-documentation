# AGENTS.md — VBot Documentation

> File này cung cấp tổng quan cho AI agent (và developer) hiểu nhanh cấu trúc, quy ước và ngữ cảnh của dự án.

---

## 1. Tổng quan dự án

**VBot Documentation** là trang tài liệu kỹ thuật chính thức của **VBot** — nền tảng tổng đài AI đa tính năng, đa nền tảng. Tài liệu được phát hành song ngữ **tiếng Việt** (locale gốc `/`) và **tiếng Anh** (locale `/en/`), phục vụ khách hàng doanh nghiệp và developer tích hợp.

- **URL gốc**: Được deploy qua GitHub Pages tại path `/vbot-documentation/`.
- **Repository**: `VBotDevTeam/vbot-documentation`

---

## 2. Tech Stack

| Thành phần        | Công nghệ                                    |
| ----------------- | -------------------------------------------- |
| Static Site Gen   | [VitePress](https://vitepress.dev/) `^1.6.3` |
| Package Manager   | `pnpm@9.15.4`                                |
| Ngôn ngữ nội dung | Markdown (`.md`) + inline HTML/CSS (VI + EN) |
| Theme             | VitePress Default Theme (extended)           |
| Font              | Google Fonts — **Be Vietnam Pro**, Inter     |
| Brand Color       | `#19b24f` (xanh lá VBot)                     |

---

## 3. Cấu trúc thư mục

```text
vbot-documentation/
├── .github/workflows/       # CI/CD (GitHub Actions deploy)
├── .vitepress/
│   ├── config.mts           # ⚙️  Cấu hình VitePress (locales root/en, nav, sidebar, search, resolveId)
│   ├── i18n/
│   │   └── route-map.ts     # 🌐 Ánh xạ VI ↔ EN (24 cặp đổi slug), 7 trang ngoài phạm vi & Open API v2/v3
│   ├── theme/
│   │   ├── composables/
│   │   │   └── langs.ts     # 🌐 Override useLangs() hỗ trợ chuyển ngôn ngữ theo route-map
│   │   ├── MyLayout.vue     # 🧩 Layout chính: Open API version switcher (v2/v3) & CopyPageButton
│   │   ├── CopyPageButton.vue # 📋 Nút sao chép Markdown song ngữ (VI/EN)
│   │   ├── index.ts         # Theme entry — extends DefaultTheme
│   │   └── style.css        # Custom CSS: brand color, font, API badge, highlight-text
│   └── cache/               # Build cache (git-ignored)
├── docs/
│   └── plans/
│       └── english-assets-backlog.md # 🖼️ Backlog 14 ảnh VI → EN & kiểm kê 33 file ảnh trong public/ (27 ảnh nhúng trong en/)
├── scripts/
│   └── verify-i18n.mjs      # ✅ Script kiểm tra tự động parity 85 trang, link, anchor & thuật ngữ
├── public/                   # Static assets (images, icons, SVG)
│   ├── app-logo.png          # Favicon + logo
│   ├── icon-pages.svg        # Hero image
│   ├── CampainCall/          # Sơ đồ luồng chiến dịch gọi tự động
│   ├── CauhinhSDK/           # Hình minh hoạ Android/iOS SDK
│   ├── GitHub/               # Hình GitHub
│   ├── Push-Notification/    # Hình push notification
│   ├── Webhooks/             # Hình hướng dẫn webhooks
│   ├── WebQuickDialWidget/   # Hình Quick Dial Widget (6 ảnh)
│   └── iOSSDK/               # Hình iOS SDK
│
├── open-api/                 # 📖 Mục "Open API" (v2: 23 file / 22 sidebar; v3: 26 file / 22 sidebar)
│   ├── v2/                   # Phiên bản Open API v2 (22 trang sidebar + campaign-v2.md ngoài sidebar)
│   └── v3/                   # Phiên bản Open API v3 (22 trang sidebar + 4 trang ngoài sidebar)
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
├── v2-beta/                  # 🧪 Route riêng "SDK v2.0 Beta (Staging)" — 21 file
│   ├── gioi-thieu.md         # Tổng quan Beta & cấu hình Staging-only
│   ├── web-sdk/              # Web Meet & Group Call SDK (@vbot-meet/* — 4 file)
│   ├── android-sdk/          # Android SDK v2.0.0 Beta (8 file)
│   └── ios-sdk/              # iOS SDK v2.0.0 Beta (8 file)
│
├── flutter-sdk/              # 📖 Mục "Flutter SDK" — 1 file (nhánh `1.x` Native Bridge)
│   └── huong-dan-tich-hop.md # Tích hợp Flutter Android/iOS qua MethodChannel/EventChannel
│
├── en/                       # 🌍 Phiên bản tiếng Anh — 85 trang sidebar đối xứng với `/`
│   ├── index.md              # Trang chủ tiếng Anh (1 file)
│   ├── open-api/             # Open API tiếng Anh (`v2/`: 22 file, `v3/`: 22 file)
│   ├── web/                  # Web SDK tiếng Anh (6 file)
│   ├── android-sdk/          # Android SDK 1.x tiếng Anh (6 file: installation, initialization, calls, push-notification, error-codes, changelog)
│   ├── ios-sdk/              # iOS SDK 1.x tiếng Anh (6 file: installation, initialization, calls, push-notification, error-codes, changelog)
│   ├── flutter-sdk/          # Flutter SDK tiếng Anh (1 file: integration-guide.md)
│   └── v2-beta/              # SDK v2.0 Beta tiếng Anh (21 file: overview.md, web-sdk/ 4, android-sdk/ 8, ios-sdk/ 8)
│
├── index.md                  # 🏠 Trang chủ tiếng Việt (VitePress Home layout)
├── webhook_sample_payload.md # Mẫu payload webhook (ngoài sidebar, không dịch sang EN)
├── package.json              # Scripts: docs:dev, docs:build, docs:preview, docs:verify
├── README.md                 # (Trống)
├── api-examples.md           # File mẫu VitePress (không dùng chính, ngoài phạm vi dịch)
└── markdown-examples.md      # File mẫu VitePress (không dùng chính, ngoài phạm vi dịch)
```

---

## 4. Các mục nội dung chính

### 4.1. Open API (`open-api/`)

Tài liệu REST API cho backend integration, chia thành hai phiên bản `open-api/v2/` (22 trang sidebar) và `open-api/v3/` (22 trang sidebar). Tất cả sử dụng Bearer token authentication.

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

> **Quy tắc bảo mật thuật ngữ & Whitelist Layer 2 (Custom UI):** Tài liệu chỉ công khai các API phiên gọi/phòng họp thuộc whitelist Layer 2 (`VBotPhoneMeet`, `customUI`, `CallSession`, `MeetingRoom` với trạng thái phiên, âm thanh/video cục bộ, danh sách người tham gia, chat, phụ đề, phòng chờ). Tuyệt đối không đưa tên công nghệ truyền tải/nhà cung cấp hạ tầng, tên thành phần gọi hệ thống hay thuộc tính/phương thức nội bộ vào các trang `android-sdk/`, `ios-sdk/`, `v2-beta/`, `index.md`, `en/` và `AGENTS.md`. Khi mở rộng cuộc gọi 1-1, chỉ sử dụng ngữ cảnh **Cuộc gọi nhóm** (**Group Call**), không dùng ngữ cảnh phòng họp.

### 4.6. Hệ thống đa ngôn ngữ (`/en/` & i18n Infrastructure)

- **Phạm vi dịch (85 trang sidebar):** Toàn bộ 85 trang trên sidebar tiếng Việt (`index.md`, 22 `open-api/v3/`, 22 `open-api/v2/`, 6 `web/`, 6 `android-sdk/`, 6 `ios-sdk/`, 1 `flutter-sdk/`, 21 `v2-beta/`) đều có bản tiếng Anh tương ứng dưới `en/`.
- **7 file ngoài sidebar không dịch:** `open-api/v2/campaign-v2.md`, `open-api/v3/campaign-v2.md`, `open-api/v3/customer-group.md`, `open-api/v3/customer-status.md`, `open-api/v3/customer-type.md`, `web/web-phone.md`, `webhook_sample_payload.md` (cùng 2 file mẫu VitePress `api-examples.md`, `markdown-examples.md`).
- **Ánh xạ đường dẫn (`.vitepress/i18n/route-map.ts`):**
  - `VI_TO_EN_PATH_MAP` / `EN_TO_VI_PATH_MAP`: Ánh xạ hai chiều **24 cặp trang đổi slug** sang tiếng Anh (`android-sdk/*`, `ios-sdk/*`, `flutter-sdk/*`, `v2-beta/*`); 61 trang còn lại giữ nguyên tên file dưới `en/`.
  - `UNTRANSLATED_VI_PATHS`: 7 đường dẫn VI ngoài phạm vi dịch sẽ fallback an toàn về `/en/` khi bấm đổi ngôn ngữ.
  - `resolveLocalePath()` & `resolveOpenApiVersionPath()`: Chuẩn hoá path (kể cả khi có base `/vbot-documentation/`), giữ đúng locale hiện tại khi đổi Open API `v2` ↔ `v3` và fallback trang độc quyền `v3` (`action-timeline`, `call-session`, `campaign-sdk-member`) về `introduction`, hoặc trang độc quyền `v2` (`customer-group`, `customer-status`, `customer-type`) về `customers`.
- **Đồng bộ nút đổi ngôn ngữ (`.vitepress/theme/composables/langs.ts`):**
  - Override `useLangs()` của VitePress và nối qua Vite plugin `resolveId` (`vbot-custom-langs`) trong `.vitepress/config.mts`, giúp nút đổi ngôn ngữ trên Desktop (`VPNavBarTranslations`), Tablet (`VPNavBarExtra`) và Mobile (`VPNavScreenTranslations`) chuyển chính xác giữa các cặp slug khác tên.
- **UI & Tìm kiếm song ngữ:**
  - `.vitepress/theme/MyLayout.vue`: Dropdown chọn phiên bản Open API (`v3 (Mới nhất)` / `v3 (Latest)` ↔ `v2`) dùng `localeIndex` và `withBase()`.
  - `.vitepress/theme/CopyPageButton.vue`: Hỗ trợ nhãn VI/EN theo `localeIndex`/`lang`, tải file `.md` gốc (được hook `buildEnd` trong `.vitepress/config.mts` copy vào `.vitepress/dist/`).
  - `search.options.locales`: Cấu hình local search tách riêng cho `root` (tiếng Việt) và `en` (tiếng Anh).
- **Backlog hình ảnh:** Theo dõi tại `docs/plans/english-assets-backlog.md` (14 ảnh cần Việt → Anh hóa, 12 ảnh giữ nguyên).

---

## 5. Scripts phát triển

```bash
# Chạy dev server
pnpm docs:dev

# Build production
pnpm docs:build

# Preview bản build
pnpm docs:preview

# Kiểm tra toàn bộ i18n (route-map, parity 85 trang, link, #anchor, thuật ngữ, sót tiếng Việt)
pnpm docs:verify

# Hoặc chạy trực tiếp theo từng phạm vi (all | infra | home | phase2 | phase3 | phase4 | phase5)
node --experimental-strip-types scripts/verify-i18n.mjs --scope=all
```

> Script `scripts/verify-i18n.mjs` thực hiện 5 kiểm tra: (1) đối xứng 24 cặp `route-map.ts` & khớp cây sidebar/nav VI ↔ EN cho 85 trang, (2) link nội bộ & `#anchor` slug, (3) tồn tại tài nguyên ảnh trong `public/`, (4) quy chuẩn thuật ngữ VBot Meet, (5) phát hiện ký tự tiếng Việt còn sót trong `en/**/*.md`.

---

## 6. Quy ước viết nội dung

### Ngôn ngữ

- **Nội dung**: Tiếng Việt tại root (`/`) và Tiếng Anh tại `/en/`
- **Code/biến/URL/key**: Giữ nguyên tên kỹ thuật tiếng Anh (`error`, `message`, `data`, tên endpoint, tên class/method SDK, enum key) trên cả hai bản ngôn ngữ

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

Sidebar được định nghĩa trong `.vitepress/config.mts` cho cả hai locale (`locales.root` cho tiếng Việt và `locales.en` cho tiếng Anh), tách riêng các ngữ cảnh route:

- **Locale tiếng Việt (`/`):** `/`, `/open-api/v3/`, `/open-api/v2/` (dùng `getSidebar(version, "vi")`) và `/v2-beta/` (dùng `getBetaSidebar("vi")`).
- **Locale tiếng Anh (`/en/`):** `/en/`, `/en/open-api/v3/`, `/en/open-api/v2/` (dùng `getSidebar(version, "en")`) và `/en/v2-beta/` (dùng `getBetaSidebar("en")`).
- Nhãn sidebar dùng từ điển song ngữ `VI_SIDEBAR_TEXT` / `EN_SIDEBAR_TEXT`, liên kết được ánh xạ qua `localeLink()` dựa trên `VI_TO_EN_PATH_MAP`.

---

## 9. Deploy & CI/CD

- **Base URL**: `/vbot-documentation/` (GitHub Pages)
- **Favicon**: `/vbot-documentation/app-logo.png`
- **CI/CD**: GitHub Actions workflow trong `.github/workflows/`

---

## 10. Lưu ý khi chỉnh sửa

1. **Thêm hoặc đổi đường dẫn trang mới** → Cập nhật cả bản tiếng Việt và `en/`, cập nhật sidebar trong `.vitepress/config.mts`, khai báo trong `.vitepress/i18n/route-map.ts` nếu slug khác nhau, rồi chạy `pnpm docs:verify` và `pnpm docs:build`
2. **Thêm hoặc Việt hóa ảnh** → Đặt trong `public/` với thư mục con tương ứng và cập nhật trạng thái trong `docs/plans/english-assets-backlog.md` nếu thuộc nhóm ảnh song ngữ
3. **Custom CSS class** → Thêm vào `.vitepress/theme/style.css`
4. **Không dùng** `api-examples.md` và `markdown-examples.md` — đây là file mẫu VitePress mặc định, giữ ngoài phạm vi dịch
5. **Search**: Sử dụng VitePress local search cấu hình song ngữ (`search.options.locales` cho `root` và `en`)
