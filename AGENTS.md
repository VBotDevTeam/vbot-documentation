# AGENTS.md - VBot Documentation

> File này cung cấp tổng quan cho AI agent (và developer) hiểu nhanh cấu trúc, quy ước và ngữ cảnh của dự án.

---

## 1. Tổng quan dự án

**VBot Documentation** là trang tài liệu kỹ thuật chính thức của **VBot** - Nền tảng tổng đài AI đa tính năng, đa nền tảng. Tài liệu được phát hành song ngữ **tiếng Việt** (locale gốc `/`) và **tiếng Anh** (locale `/en/`), phục vụ khách hàng doanh nghiệp và developer tích hợp.

- **URL gốc**: Được deploy qua GitHub Pages tại path `/vbot-documentation/`.
- **Repository**: `VBotDevTeam/vbot-documentation`

---

## 2. Tech Stack

| Thành phần        | Công nghệ                                                  |
| ----------------- | ---------------------------------------------------------- |
| Static Site Gen   | [VitePress](https://vitepress.dev/) `^1.6.3` (`1.6.4`)     |
| Package Manager   | `pnpm@9.15.4`                                              |
| Ngôn ngữ nội dung | Markdown (`.md`) + inline HTML/CSS (VI + EN)               |
| Theme             | VitePress Default Theme (extended - Hệ token VBot Emerald) |
| Font              | Google Fonts - **Be Vietnam Pro**, **JetBrains Mono**      |
| Brand Color       | `#19b24f` (xanh lá VBot; Light `#15803d`, Dark `#4ade80`)  |

---

## 3. Cấu trúc thư mục

```text
vbot-documentation/
├── .github/workflows/       # CI/CD (GitHub Actions deploy)
├── .vitepress/
│   ├── config.mts           # ⚙️  Cấu hình VitePress (Google Fonts, locales root/en, Top Nav dropdowns, 13 cặp multi-sidebars + /web/web-phone, search, resolveId)
│   ├── i18n/
│   │   ├── route-map.ts     # 🌐 Ánh xạ VI ↔ EN (24 cặp đổi slug), 7 trang ngoài phạm vi, Open API v2/v3 & Version Registry (PRODUCT_CONTEXTS 8 contexts, resolveProductContext, resolveProductVersionPath)
│   │   └── hub-config.ts    # 🧭 Single Source of Truth cho HomeDeveloperHub & SidebarFooterLinks (HOME_PRODUCT_TRACKS + versionLinks, getSidebarCrossLinks)
│   ├── theme/
│   │   ├── composables/
│   │   │   └── langs.ts     # 🌐 Override useLangs() hỗ trợ chuyển ngôn ngữ theo route-map
│   │   ├── components/
│   │   │   ├── SidebarVersionSwitcher.vue # 🔀 Custom Popover Kiểu A (N versions) ở #sidebar-nav-before (thẻ tĩnh khi 1 version)
│   │   │   ├── DocContextHeader.vue       # 🏷️  Breadcrumb ngữ cảnh + status pill + CopyPageButton mobile ở #doc-before
│   │   │   ├── SidebarFooterLinks.vue     # 🔗 Liên kết chéo dùng chung ở #sidebar-nav-after (tách khỏi VPDocFooter Prev/Next)
│   │   │   └── HomeDeveloperHub.vue       # 🏠 VBot Developer Hub (2 dải sản phẩm B2B & link phiên bản gọn) ở #home-features-before
│   │   ├── MyLayout.vue     # 🧩 Layout chính: tích hợp 4 component mới & CopyPageButton mode="aside"
│   │   ├── CopyPageButton.vue # 📋 Nút sao chép Markdown song ngữ (VI/EN)
│   │   ├── index.ts         # Theme entry - Extends DefaultTheme
│   │   └── style.css        # 🎨 Hệ design tokens VBot Emerald (Light/Dark, xóa sắc indigo/tím), typography, .vbot-pill*, .api-container, table polish
│   └── cache/               # Build cache (git-ignored)
├── docs/
│   ├── plans/
│   │   └── english-assets-backlog.md # 🖼️ Backlog 14 ảnh VI → EN & kiểm kê 33 file ảnh trong public/ (27 ảnh nhúng trong en/)
│   └── superpowers/         # 📐 Design specs & implementation plans (UI/IA redesign)
├── scripts/
│   └── verify-i18n.mjs      # ✅ Kiểm tra parity 85 trang, 13 cặp multi-sidebar (getSidebar), PRODUCT_CONTEXTS, hub-config.ts, link, anchor, blacklist Markdown & .vue, sót tiếng Việt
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
├── web/                      # 📖 Mục "Web" - 6 file trên sidebar (kèm web-phone.md ngoài sidebar)
│   ├── web-sdk.md            # Bắt đầu nhanh & Cấu hình (<vbot-widget>)
│   ├── web-sdk-reference.md  # Tham chiếu API, Custom Events, CallData & mã lý do
│   ├── web-sdk-frameworks.md # Chế độ Headless, CSS Variables, Next.js/React/Vue & TS
│   ├── backend-provisioning.md # Cấu hình Backend cấp Token SDK (dùng cho Web, Android, iOS)
│   ├── web-quick-dial-widget.md  # Quick Dial Widget: Web Component, Headless mode,
│   │                         #    Turnstile, theme tokens, sự kiện, mã lỗi
│   ├── changelog.md          # Lịch sử phiên bản Web SDK
│   └── web-phone.md          # Web Plugin: nhúng bàn phím quay số (VBotWebCall, ngoài sidebar)
│
├── android-sdk/              # 📖 Mục "Android SDK" (Production `1.x` - 6 file)
│   ├── cau-hinh-sdk.md       # Cài đặt Gradle & lấy Token SDK
│   ├── khoi-tao-sdk.md       # Quyền, VBotConfig, khởi tạo & kết nối 1.x
│   ├── huong-dan-su-dung.md  # Cuộc gọi & sự kiện ClientListener 1.x
│   ├── push-notification.md  # Thông báo đẩy (FCM) 1.x
│   ├── ma-loi.md             # Enum trạng thái, VBotEndCallReason & VBotError 1.x
│   └── changelog.md          # Lịch sử phiên bản SDK 1.x
│
├── ios-sdk/                  # 📖 Mục "iOS SDK" (Production `1.x` - 6 file)
│   ├── cau-hinh-sdk.md       # Cài đặt CocoaPods & lấy Token SDK
│   ├── khoi-tao-sdk.md       # Cấu hình Xcode, VBotConfig, connect, PushKit & lịch sử gọi iOS
│   ├── huong-dan-su-dung.md  # Cuộc gọi & VBotPhoneDelegate (Swift | Objective-C)
│   ├── push-notification.md  # Thông báo đẩy (VoIP Push) 1.x
│   ├── ma-loi.md             # Enum trạng thái, VBotEndCallReason & NSError 1.x
│   └── changelog.md          # Lịch sử phiên bản SDK 1.x
│
├── v2-beta/                  # 🧪 Route riêng "SDK v2.0 Beta (Staging)" - 21 file
│   ├── gioi-thieu.md         # Tổng quan Beta & cấu hình Staging-only
│   ├── web-sdk/              # Web Meet & Group Call SDK (@vbot-meet/* - 4 file)
│   ├── android-sdk/          # Android SDK v2.0.0 Beta (8 file)
│   └── ios-sdk/              # iOS SDK v2.0.0 Beta (8 file)
│
├── flutter-sdk/              # 📖 Mục "Flutter SDK" - 1 file (nhánh `1.x` Native Bridge)
│   └── huong-dan-tich-hop.md # Tích hợp Flutter Android/iOS qua MethodChannel/EventChannel
│
├── en/                       # 🌍 Phiên bản tiếng Anh - 85 trang đối xứng với `/`
│   ├── index.md              # Trang chủ tiếng Anh (1 file: Hero 2 CTA + HomeDeveloperHub)
│   ├── open-api/             # Open API tiếng Anh (`v2/`: 22 file, `v3/`: 22 file)
│   ├── web/                  # Web SDK tiếng Anh (6 file)
│   ├── android-sdk/          # Android SDK 1.x tiếng Anh (6 file: installation, initialization, calls, push-notification, error-codes, changelog)
│   ├── ios-sdk/              # iOS SDK 1.x tiếng Anh (6 file: installation, initialization, calls, push-notification, error-codes, changelog)
│   ├── flutter-sdk/          # Flutter SDK tiếng Anh (1 file: integration-guide.md)
│   └── v2-beta/              # SDK v2.0 Beta tiếng Anh (21 file: overview.md, web-sdk/ 4, android-sdk/ 8, ios-sdk/ 8)
│
├── index.md                  # 🏠 Trang chủ tiếng Việt (Hero 2 CTA + HomeDeveloperHub tại #home-features-before)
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
| `introduction.md`     | Giới thiệu, phạm vi, bảng mã lỗi chung         | -      |
| `authentication.md`   | Lấy token (`POST /token`), refresh token       | 2      |
| `webhooks.md`         | Hướng dẫn mua tiện ích + cài đặt webhook URL   | -      |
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
- **Ánh xạ đường dẫn & Version Registry (`.vitepress/i18n/route-map.ts`):**
  - `VI_TO_EN_PATH_MAP` / `EN_TO_VI_PATH_MAP`: Ánh xạ hai chiều **24 cặp trang đổi slug** sang tiếng Anh (`android-sdk/*`, `ios-sdk/*`, `flutter-sdk/*`, `v2-beta/*`); 61 trang còn lại giữ nguyên tên file dưới `en/`.
  - `UNTRANSLATED_VI_PATHS`: 7 đường dẫn VI ngoài phạm vi dịch sẽ fallback an toàn về `/en/` khi bấm đổi ngôn ngữ.
  - `resolveLocalePath()` & `resolveOpenApiVersionPath()`: Chuẩn hoá path (kể cả khi có base `/vbot-documentation/`), giữ đúng locale hiện tại khi đổi Open API `v2` ↔ `v3` và fallback trang độc quyền `v3` (`action-timeline`, `call-session`, `campaign-sdk-member`) về `introduction`, hoặc trang độc quyền `v2` (`customer-group`, `customer-status`, `customer-type`) về `customers`.
  - `PRODUCT_CONTEXTS`, `resolveProductContext()`, `resolveProductVersionPath()`: Registry gồm **8 `ProductId`** (`open-api`, `android-sdk`, `ios-sdk`, `web-sdk`, `flutter-sdk`, `v2-beta-overview`, `shared-provisioning`, `widgets`), nhận diện đúng sản phẩm + phiên bản đang đọc trên cả VI và EN, và ánh xạ chuyển đổi N phiên bản hai chiều (`open-api` `v3` ↔ `v2`, `android-sdk`/`ios-sdk`/`web-sdk` `1.x` ↔ `2.0-beta`, fallback an toàn với trang độc quyền, trả về path không kèm `/vbot-documentation/`).
- **Dữ liệu Hub & Liên kết chéo khai báo (`.vitepress/i18n/hub-config.ts`):**
  - Khai báo tập trung `HOME_PRODUCT_TRACKS` (2 dải sản phẩm B2B: `Backend & Tích hợp Hệ thống` và `Client SDKs`, gắn thẳng `versionLinks` ngay trên thẻ) và `getSidebarCrossLinks(productId)` cho `HomeDeveloperHub.vue` và `SidebarFooterLinks.vue`. Mọi URL đều được `scripts/verify-i18n.mjs` kiểm chứng tự động 100% file `.md` tồn tại và đối xứng VI ↔ EN.
- **Đồng bộ nút đổi ngôn ngữ (`.vitepress/theme/composables/langs.ts`):**
  - Override `useLangs()` của VitePress và nối qua Vite plugin `resolveId` (`vbot-custom-langs`) trong `.vitepress/config.mts`, giúp nút đổi ngôn ngữ trên Desktop (`VPNavBarTranslations`), Tablet (`VPNavBarExtra`) và Mobile (`VPNavScreenTranslations`) chuyển chính xác giữa các cặp slug khác tên.
- **UI & Tìm kiếm song ngữ (`.vitepress/theme/`):**
  - `.vitepress/theme/MyLayout.vue`: Tích hợp 4 component mới và `<CopyPageButton mode="aside" />` vào các slot chuẩn của VitePress:
    - `SidebarVersionSwitcher.vue` (`#sidebar-nav-before`): Custom Popover **Kiểu A** hỗ trợ N phiên bản cho `open-api`, `android-sdk`, `ios-sdk`, `web-sdk` (hỗ trợ bàn phím `Escape`/Arrow, đóng khi click ngoài, cuộn dọc khi nhiều phiên bản); tự chuyển sang thẻ tĩnh `.vbot-ctx-card` cho các ngữ cảnh 1 phiên bản (`flutter-sdk`, `v2-beta-overview`, `shared-provisioning`, `widgets`) và ẩn trên trang chủ/404/fallback.
    - `DocContextHeader.vue` (`#doc-before`): Hiển thị Breadcrumb (`category / name`) + Status Pill đồng bộ màu bên trái và `<CopyPageButton mode="top" />` bên phải (trên trang fallback ngoài sidebar vẫn giữ nút Copy ở mobile/tablet).
    - `SidebarFooterLinks.vue` (`#sidebar-nav-after`): Render liên kết dùng chung (`Backend Token Provisioning`, `Quick Switch Platform`) tách biệt khỏi `VPDocFooter` Prev/Next.
    - `HomeDeveloperHub.vue` (`#home-features-before`): Render 2 dải sản phẩm B2B tinh gọn với đường dẫn thẳng phiên bản ngay tại đáy thẻ trên `index.md` & `en/index.md`.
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

> Script `scripts/verify-i18n.mjs` thực hiện 5 nhóm kiểm tra tự động: (1) đối xứng 24 cặp `route-map.ts`, `PRODUCT_CONTEXTS` (8 contexts) + `resolveProductContext()`/`resolveProductVersionPath()`, 13 cặp product multi-sidebars + `/web/web-phone` kèm kiểm chứng `getSidebar()` / `getFlatSideBarLinks()` của VitePress (tie-break `/web/*` & chống rò rỉ chéo SDK), đệ quy Top Nav dropdown, parity 85 trang (84 link sidebar + trang chủ), và toàn bộ link trong `hub-config.ts`; (2) link nội bộ & `#anchor` slug; (3) tồn tại tài nguyên ảnh trong `public/`; (4) quy chuẩn thuật ngữ VBot Meet trên Markdown, `PRODUCT_CONTEXTS`, `hub-config.ts`, `nav` và `.vitepress/theme/**/*.vue` (sau khi loại `<style>` và comment `//` / `/* */` trong `<script>`); (5) phát hiện ký tự tiếng Việt còn sót trong `en/**/*.md`, `nav`, `PRODUCT_CONTEXTS` và `hub-config.ts`.

---

## 6. Quy ước viết nội dung

### Ngôn ngữ & định dạng

- **Nội dung**: Tiếng Việt tại root (`/`) và Tiếng Anh tại `/en/`
- **Code/biến/URL/key**: Giữ nguyên tên kỹ thuật tiếng Anh (`error`, `message`, `data`, tên endpoint, tên class/method SDK, enum key) trên cả hai bản ngôn ngữ
- **Quy tắc dấu gạch ngang (bắt buộc):** Tuyệt đối không dùng dấu gạch ngang dài (`U+2014`, em dash) trong tài liệu, comment hay UI. Luôn dùng `-` (` - ` khi ngăn cách vế/giải thích) và **viết hoa chữ cái đầu ngay sau `-`** (ví dụ: `... - Dùng để...`; ô bảng trống dùng `| - |`). Quy tắc này được kiểm tra tự động trong `scripts/verify-i18n.mjs`.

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

## 7. Custom Theme & Styling (VBot Emerald Design System)

- **Bảng màu VBot Emerald (Light & Dark):** Định nghĩa đầy đủ `--vp-c-brand-1/2/3/soft` (`#15803d`/`#19b24f`/`#16a34a` ở Light; `#4ade80`/`#22c55e`/`#16a34a` ở Dark), `--vp-button-brand-*`, `--vp-c-tip-*`, và ghi đè `--vp-c-important-*` sang tông xanh dương kỹ thuật (`#0284c7` / `#38bdf8`) - Loại bỏ hoàn toàn sắc indigo/tím mặc định của VitePress.
- **Typography & Layout:** `--vp-font-family-base` dùng `Be Vietnam Pro` + `Inter`, `--vp-font-family-mono` dùng `JetBrains Mono` (nạp từ Google Fonts trong `.vitepress/config.mts`); `--vp-layout-max-width: 1520px`, `.VPDoc.has-aside .content-container` mở rộng `max-width: 860px` ở màn hình `>=1280px`.
- **Status Pills & Docs Polish:** Bộ utility pill chuẩn hoá (`.vbot-pill--stable`, `.vbot-pill--beta`, `.vbot-pill--legacy`, `.vbot-pill--archived`), `.api-container` (border nhấn theo `.method-get`/`.method-post`/`.method-put`/`.method-delete`, `overflow-x: auto`, xuống dòng an toàn trên mobile), `.vp-doc table`, `.highlight-text`, `.note`.
- **Homepage B2B Hero & Developer Hub:** Bố cục 2 cột B2B hiện đại bên trong `HomeDeveloperHub.vue` ở `#home-features-before` (Hero trái với tiêu đề gọn + 2 CTA `Bắt đầu nhanh`/`Quick Start` và `Tích hợp Client SDK`/`Client SDKs`, kết hợp Quickstart Code Preview bên phải có tab `REST API v3` / `Web SDK` / `Webhook`, phía dưới là 2 dải thẻ 4+4 tinh gọn trên `index.md` & `en/index.md`).

---

## 8. Cấu hình Sidebar & Navigation

Điều hướng được định nghĩa trong `.vitepress/config.mts` cho cả hai locale (`locales.root` cho tiếng Việt và `locales.en` cho tiếng Anh):

- **Top Nav (`getNav`):** 3 nhóm gọn theo vai trò sản phẩm - `Open API` (dropdown `v3` / `v2`), `SDKs` (dropdown `Web SDK`, `Android SDK`, `iOS SDK`, `Flutter SDK`, `Tổng quan v2.0 Beta` / `v2.0 Beta Overview`, `Backend Token Provisioning`), và `Widgets` (`Quick Dial Widget`), dùng `activeMatch` tách biệt nhánh Widgets khỏi nhánh SDKs.
- **Product Multi-Sidebar (`getLocaleSidebar`):** Gồm **13 cặp key VI ↔ EN** (`12` product prefixes: `/v2-beta/android-sdk/`, `/v2-beta/ios-sdk/`, `/v2-beta/web-sdk/`, `/v2-beta/`, `/open-api/v3/`, `/open-api/v2/`, `/android-sdk/`, `/ios-sdk/`, `/flutter-sdk/`, `/web/web-quick-dial-widget`, `/web/backend-provisioning`, `/web/` + fallback `'/'` ↔ `'/en/'`) và key `root`-only `'/web/web-phone'` (gắn sidebar `Widgets`, không thêm `web/web-phone` vào danh sách 84 active links).
- **Quy tắc thứ tự key (`getSidebar` tie-break):** Do VitePress sắp xếp key theo `.split('/').length` giảm dần và giữ thứ tự chèn khi bằng nhau, các key `/web/web-quick-dial-widget`, `/web/web-phone` (`root`), `/web/backend-provisioning` phải khai báo **trước** `/web/`, và các nhánh `/v2-beta/{android,ios,web}-sdk/` phải khai báo **trước** `/v2-beta/`.
- **Cách ly `VPDocFooter` Prev/Next:** Mảng sidebar chỉ chứa đúng các trang thuộc sản phẩm/version hiện hành; các liên kết chéo được render qua `SidebarFooterLinks.vue` (`#sidebar-nav-after`) đọc từ `.vitepress/i18n/hub-config.ts`.
- Nhãn nav/sidebar dùng từ điển song ngữ (`VI_NAV_TEXT`/`EN_NAV_TEXT`, `VI_SIDEBAR_TEXT`/`EN_SIDEBAR_TEXT`), liên kết được ánh xạ qua `localeLink()` dựa trên `VI_TO_EN_PATH_MAP`.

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
4. **Không dùng** `api-examples.md` và `markdown-examples.md` - Đây là file mẫu VitePress mặc định, giữ ngoài phạm vi dịch
5. **Search**: Sử dụng VitePress local search cấu hình song ngữ (`search.options.locales` cho `root` và `en`)
