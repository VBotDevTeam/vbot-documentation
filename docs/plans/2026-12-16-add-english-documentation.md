# Kế Hoạch Bổ Sung Tài Liệu Tiếng Anh (`/en/`) Cho VBot Documentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bổ sung phiên bản tiếng Anh đầy đủ cho toàn bộ **85 trang tài liệu trên sidebar** dưới route `/en/` với **URL slug tiếng Anh**, hỗ trợ chuyển ngôn ngữ hai chiều chính xác ở mọi kích thước màn hình, local search tách biệt theo ngôn ngữ, Open API version switcher (`v2` ↔ `v3`), nút Copy Markdown song ngữ và script kiểm tra tự động (link, `#anchor`, parity, thuật ngữ VBot Meet).

**Architecture:** Giữ nguyên toàn bộ 85 file tiếng Việt hiện tại ở root locale (`/`) để không phá vỡ URL đối tác đang dùng, đồng thời cấu hình VitePress `locales` (`root` = `vi-VN`, `en` = `en-US` tại `/en/`). Vì 24 trang SDK/v2-beta dùng slug tiếng Việt (`cau-hinh-sdk`, `cuoc-goi`, `phong-hop`, `ma-loi`...), tạo một bảng ánh xạ hai chiều duy nhất tại `.vitepress/i18n/route-map.ts` và override `composables/langs` qua Vite `resolveId` plugin trong `.vitepress/config.mts` để đồng bộ nút đổi ngôn ngữ trên desktop (`VPNavBarTranslations`), tablet (`VPNavBarExtra`) và mobile (`VPNavScreenTranslations`). Hình ảnh giữ nguyên các file ảnh đang tham chiếu trong `public/` (43 lượt nhúng trên 27 file ảnh trong 85 trang /en/) ở giai đoạn này và xuất backlog 14 ảnh cần Việt→Anh hoá riêng.

**Tech Stack:** VitePress `1.6.4`, Vue 3 (`<script setup lang="ts">`), TypeScript, Vite plugin (`resolveId`), Node.js ESM script (`scripts/verify-i18n.mjs`), `pnpm@9.15.4`.

---

## Global Constraints

- **Phạm vi nội dung:** Dịch đúng **85 trang đang gắn trên sidebar** (`index.md` + 22 `open-api/v3` + 22 `open-api/v2` + 6 `web` + 6 `android-sdk` + 6 `ios-sdk` + 1 `flutter-sdk` + 21 `v2-beta`). Không dịch 7 file ngoài sidebar (`open-api/v2/campaign-v2.md`, `open-api/v3/{campaign-v2,customer-group,customer-status,customer-type}.md`, `web/web-phone.md`, `webhook_sample_payload.md`) và các file mẫu (`api-examples.md`, `markdown-examples.md`).
- **Bảo toàn URL tiếng Việt hiện tại:** Không đổi đường dẫn hoặc slug của bất kỳ trang tiếng Việt nào tại `/`.
- **Slug tiếng Anh & Ánh xạ hai chiều:** 61 trang đã có tên file tiếng Anh (`index.md`, 22 `open-api/v3/*`, 22 `open-api/v2/*`, 6 `web/*`, 4 `push-notification.md` / `changelog.md` của Android/iOS 1.x, 6 `push-notification.md` / `custom-ui.md` / `changelog.md` của `v2-beta`) giữ nguyên tên file dưới `en/`; 24 trang còn lại dùng slug tiếng Anh chuẩn và được khai báo trong `.vitepress/i18n/route-map.ts`.
- **Quy chuẩn thương hiệu & bảo mật VBot Meet (Bắt buộc):**
  - Mở rộng cuộc gọi 1-1 thành nhiều người chỉ dùng **"Group Call"** (tuyệt đối không dùng `"meeting"`, `"meeting room"`, `"host"`, `"leave room"`, `"meeting recording"`). Chỉ dùng **"Meeting Room"** / **"Online Meeting"** trong luồng Meeting riêng (`meetings.md`).
  - **Danh sách cấm trên mọi trang (`en/android-sdk/`, `en/ios-sdk/`, `en/v2-beta/`, `en/index.md`):** `LiveKit`, `Soniox`, `DeepL`, `WebRTC`, `SFU`, `P2P WebRTC`, `ICE`, `ICE restart`, `SDP`, `TURN`, `STUN`, `WebSocket`, `SSE`, `Track`, `Egress`, `MinIO`, `vStorage`, `LiveKit SaaS`.
  - **Layer 2 Custom UI Whitelist:** Chỉ công khai `VBotPhoneMeet`, `customUI`, `CallSession`, `MeetingRoom` đúng phạm vi bản tiếng Việt, không tiết lộ lớp/thuộc tính nội bộ.
- **Tính toàn vẹn kỹ thuật:** Không dịch endpoint URL, HTTP method, JSON key (`error`, `message`, `data`, `member_no`...), tên class/method SDK, enum key (`VBotEndCallReason`). Chỉ dịch văn bản mô tả, chú thích code comment và chuỗi minh họa không phải hằng số API. Lưu ý giữ chính xác khác biệt API giữa `1.x` (`normaly`, `startOutgoingCall`, `notificationCall`, `VBotConfig(supportPopupCall:...)`) và `2.0.0 Beta` (`normal`, `startCall`, `handlePushNotification`).
- **Hình ảnh giai đoạn đầu:** Dùng lại các file ảnh đang tham chiếu trong `public/` (43 lượt nhúng trên 27 file ảnh trong 85 trang /en/; đường dẫn tuyệt đối từ root `/...` để VitePress tự ghép `base: "/vbot-documentation/"`).

---

## Review Focus

1. **Chuyển ngôn ngữ trên mọi breakpoint với slug khác nhau:** Khi đang ở trang có slug Việt (ví dụ `/v2-beta/android-sdk/cuoc-goi.html` hoặc `/ios-sdk/ma-loi.html`), bấm đổi sang `English` trên Desktop (`VPNavBarTranslations`), Tablet (`VPNavBarExtra`) hoặc Mobile (`VPNavScreenTranslations`) phải chuyển đúng tới `/vbot-documentation/en/v2-beta/android-sdk/calls.html` hoặc `/vbot-documentation/en/ios-sdk/error-codes.html` (và ngược lại), không bị 404 hoặc rơi về `/en/`. *Test pin tại Task 1.5 & Task 6.2.*
2. **Chuyển ngôn ngữ khi đang ở trang ngoài phạm vi dịch (7 file ngoài sidebar) hoặc trang không có bản EN:** `resolveLocalePath` phải fallback về `/en/` (hoặc `/` nếu chiều ngược) thay vì tạo link 404. *Test pin tại Task 1.1 & Task 1.5.*
3. **Open API Version Switcher (`MyLayout.vue`) trên trang độc quyền v2/v3 & đường dẫn có `base`:** Đang ở `/vbot-documentation/en/open-api/v3/call-session.html` (chỉ có ở v3) hoặc `/vbot-documentation/en/open-api/v2/customer-group.html` (chỉ có ở v2), khi đổi dropdown `v3 ↔ v2` phải giữ nguyên prefix `/en/` và `base` (`withBase`), đồng thời fallback về `introduction.html` (hoặc `customers.html` cho nhóm customer) thay vì 404. *Test pin tại Task 1.4 & Task 6.2.*
4. **Cross-page & Same-page `#anchor` links sau khi dịch tiêu đề:** Toàn bộ link nội bộ có `#anchor` trong repo (ví dụ `/open-api/v3/member-sdk#tao-tai-khoan-...`) sẽ đổi slug heading khi dịch sang tiếng Anh. Toàn bộ link trong `en/**/*.md` phải trỏ đúng `/en/...` và đúng `#english-anchor`. *Test pin bằng script `verify-i18n.mjs` tại Task 1.5 & các Phase 2–5.*
5. **`CopyPageButton.vue` trên `/en/` và frontmatter đa dạng:** `fetch(${site.value.base}${page.value.relativePath})` phải tải đúng file `en/**/*.md` được `buildEnd` copy vào `.vitepress/dist`, hiển thị đúng nhãn tiếng Anh (`Copy Markdown` / `Copied!`), và `cleanMarkdown()` phải cắt sạch mọi block YAML frontmatter đầu file. *Test pin tại Task 1.4 & Task 6.2.*

---

## File Structure & Slug Mapping

### Hạ tầng mới / cập nhật

| File | Trách nhiệm |
|---|---|
| `.vitepress/i18n/route-map.ts` | Single source of truth ánh xạ VI ↔ EN cho 24 trang khác slug, danh sách 7 trang ngoài phạm vi dịch, hàm `resolveLocalePath()` & mapping fallback version Open API |
| `.vitepress/theme/composables/langs.ts` | Override `useLangs()` của VitePress, dùng `resolveLocalePath()` cho mọi component chuyển ngôn ngữ (`VPNavBarTranslations`, `VPNavBarExtra`, `VPNavScreenTranslations`) |
| `.vitepress/config.mts` | Cấu hình `locales` (`root` & `en`), `getSidebar(version, lang)`, `getBetaSidebar(lang)`, `search.options.locales`, và Vite plugin `resolveId` trỏ `composables/langs` về file custom |
| `.vitepress/theme/MyLayout.vue` | Cập nhật `isOpenApi`, `currentVersion`, `changeVersion` dùng `useData().localeIndex`, `withBase()`, fallback trang độc quyền `v2`/`v3`, và nhãn chọn phiên bản song ngữ |
| `.vitepress/theme/CopyPageButton.vue` | Hỗ trợ nhãn EN/VI theo `useData().lang` và `cleanMarkdown()` tổng quát cho mọi YAML frontmatter |
| `scripts/verify-i18n.mjs` | Kiểm tra parity 85 file, đối xứng `route-map`, internal links + `#anchor` slug, blacklist thuật ngữ VBot Meet, và phát hiện tiếng Việt sót trong `en/` |
| `docs/plans/english-assets-backlog.md` | Danh sách 14 hình ảnh trong `public/` có chữ tiếng Việt / màn hình portal tiếng Việt cần thiết kế lại sau |
| `AGENTS.md` | Cập nhật cấu trúc thư mục `/en/`, quy ước i18n và lệnh `verify-i18n.mjs` |

### Bảng ánh xạ 24 trang đổi slug (VI ↔ EN)

> 61 trang còn lại (`index.md`, 22 `open-api/v3/*`, 22 `open-api/v2/*`, 6 `web/*`, 4 `push-notification.md` / `changelog.md` của Android/iOS 1.x và 6 `push-notification.md` / `custom-ui.md` / `changelog.md` của `v2-beta`) giữ nguyên tên file dưới `en/`.

| Nhóm | File Tiếng Việt (Root `/`) | File Tiếng Anh (`/en/`) |
|---|---|---|
| Android SDK 1.x | `android-sdk/cau-hinh-sdk.md` | `en/android-sdk/installation.md` |
| Android SDK 1.x | `android-sdk/khoi-tao-sdk.md` | `en/android-sdk/initialization.md` |
| Android SDK 1.x | `android-sdk/huong-dan-su-dung.md` | `en/android-sdk/calls.md` |
| Android SDK 1.x | `android-sdk/ma-loi.md` | `en/android-sdk/error-codes.md` |
| iOS SDK 1.x | `ios-sdk/cau-hinh-sdk.md` | `en/ios-sdk/installation.md` |
| iOS SDK 1.x | `ios-sdk/khoi-tao-sdk.md` | `en/ios-sdk/initialization.md` |
| iOS SDK 1.x | `ios-sdk/huong-dan-su-dung.md` | `en/ios-sdk/calls.md` |
| iOS SDK 1.x | `ios-sdk/ma-loi.md` | `en/ios-sdk/error-codes.md` |
| Flutter SDK | `flutter-sdk/huong-dan-tich-hop.md` | `en/flutter-sdk/integration-guide.md` |
| v2-beta Tổng quan | `v2-beta/gioi-thieu.md` | `en/v2-beta/overview.md` |
| v2-beta Web SDK | `v2-beta/web-sdk/bat-dau-nhanh.md` | `en/v2-beta/web-sdk/quick-start.md` |
| v2-beta Web SDK | `v2-beta/web-sdk/tich-hop-npm.md` | `en/v2-beta/web-sdk/npm-integration.md` |
| v2-beta Web SDK | `v2-beta/web-sdk/thong-bao-day.md` | `en/v2-beta/web-sdk/push-notifications.md` |
| v2-beta Web SDK | `v2-beta/web-sdk/tham-chieu-api.md` | `en/v2-beta/web-sdk/api-reference.md` |
| v2-beta Android | `v2-beta/android-sdk/cau-hinh-sdk.md` | `en/v2-beta/android-sdk/installation.md` |
| v2-beta Android | `v2-beta/android-sdk/khoi-tao-sdk.md` | `en/v2-beta/android-sdk/initialization.md` |
| v2-beta Android | `v2-beta/android-sdk/cuoc-goi.md` | `en/v2-beta/android-sdk/calls.md` |
| v2-beta Android | `v2-beta/android-sdk/phong-hop.md` | `en/v2-beta/android-sdk/meetings.md` |
| v2-beta Android | `v2-beta/android-sdk/ma-loi.md` | `en/v2-beta/android-sdk/error-codes.md` |
| v2-beta iOS | `v2-beta/ios-sdk/cau-hinh-sdk.md` | `en/v2-beta/ios-sdk/installation.md` |
| v2-beta iOS | `v2-beta/ios-sdk/khoi-tao-sdk.md` | `en/v2-beta/ios-sdk/initialization.md` |
| v2-beta iOS | `v2-beta/ios-sdk/cuoc-goi.md` | `en/v2-beta/ios-sdk/calls.md` |
| v2-beta iOS | `v2-beta/ios-sdk/phong-hop.md` | `en/v2-beta/ios-sdk/meetings.md` |
| v2-beta iOS | `v2-beta/ios-sdk/ma-loi.md` | `en/v2-beta/ios-sdk/error-codes.md` |

*(Tổng hợp: 4 + 4 + 1 + 1 + 4 + 5 + 5 = **24 trang đổi slug**; 61 trang còn lại giữ tên file gốc; tổng cộng 24 + 61 = **85 trang**.)*

---

## Glossary Chuẩn Hoá Dịch Thuật (Dùng xuyên suốt Phase 2–5)

| Tiếng Việt | Tiếng Anh chuẩn | Ghi chú |
|---|---|---|
| Tổng đài AI | AI Contact Center / AI PBX | Dùng nhất quán theo ngữ cảnh marketing vs kỹ thuật |
| Cuộc gọi nhóm | Group Call | Bắt buộc trong luồng mở rộng cuộc gọi 1-1 |
| Phòng họp trực tuyến | Online Meeting / Meeting Room | Chỉ dùng trong tài liệu `meetings.md` (`v2-beta`) |
| Thành viên | Member | Giữ nguyên field `member_no`, `member_id` |
| Nhóm thành viên | Member Group | — |
| Số nhánh / Nhánh | Extension | — |
| Khách hàng | Customer | — |
| Trường thông tin động / Trường tùy chỉnh | Custom Fields | — |
| Lịch sử tương tác | Action Timeline | — |
| Lịch sử cuộc gọi | Call History / Call Logs | API path giữ `/call-transaction` |
| Phiên cuộc gọi | Call Session | — |
| Gọi tự động | Autocall | — |
| Kịch bản gọi | Call Template | — |
| Thông báo đẩy | Push Notifications | — |
| Tùy biến giao diện | Custom UI | — |
| Mã lỗi & Enum | Error Codes & Enums | — |

---

## Phase 1: Hạ Tầng i18n, Route Mapping, Theme & Script Kiểm Thử

### Task 1.1: Tạo bảng ánh xạ đường dẫn hai chiều `.vitepress/i18n/route-map.ts`

**Files:**
- Create: `.vitepress/i18n/route-map.ts`

**Interfaces:**
- Produces:
  - `export const VI_TO_EN_PATH_MAP: Record<string, string>`
  - `export const EN_TO_VI_PATH_MAP: Record<string, string>`
  - `export const UNTRANSLATED_VI_PATHS: Set<string>`
  - `export const OPEN_API_V3_ONLY_SLUGS: Set<string>`
  - `export const OPEN_API_V2_ONLY_SLUGS: Set<string>`
  - `export function resolveLocalePath(relativePath: string, targetLocale: 'root' | 'en', cleanUrls?: boolean): string`
  - `export function resolveOpenApiVersionPath(currentPath: string, targetVersion: 'v2' | 'v3', localeIndex: string, cleanUrls?: boolean): string`

- [x] **Step  1: Khởi tạo `.vitepress/i18n/route-map.ts` với đầy đủ 24 cặp slug và 7 trang ngoài sidebar**
  - Khai báo `VI_TO_EN_PATH_MAP` chứa đúng 24 cặp chuẩn hóa không có `/` đầu và không `.md` (ví dụ `'v2-beta/android-sdk/cuoc-goi': 'v2-beta/android-sdk/calls'`, `'ios-sdk/ma-loi': 'ios-sdk/error-codes'`).
  - Tự sinh `EN_TO_VI_PATH_MAP` bằng cách đảo key/value của `VI_TO_EN_PATH_MAP`.
  - Khai báo `UNTRANSLATED_VI_PATHS = new Set(['open-api/v2/campaign-v2', 'open-api/v3/campaign-v2', 'open-api/v3/customer-group', 'open-api/v3/customer-status', 'open-api/v3/customer-type', 'web/web-phone', 'webhook_sample_payload'])`.
  - Khai báo `OPEN_API_V3_ONLY_SLUGS = new Set(['action-timeline', 'call-session', 'campaign-sdk-member'])` và `OPEN_API_V2_ONLY_SLUGS = new Set(['customer-group', 'customer-status', 'customer-type'])`.

- [x] **Step  2: Implement `resolveLocalePath` và `resolveOpenApiVersionPath`**
  - `resolveLocalePath(relativePath, targetLocale, cleanUrls = false)`:
    - Chuẩn hóa `relativePath`: bỏ `^en/`, bỏ `(\.md|\.html)$`, chuyển `index` (hoặc `''`) thành `''`.
    - Nếu `targetLocale === 'en'` và `UNTRANSLATED_VI_PATHS.has(normalized)`: trả về `'/en/'`.
    - Tra map tương ứng (`VI_TO_EN_PATH_MAP` hoặc `EN_TO_VI_PATH_MAP`), nếu không có trong map thì giữ `normalized`.
    - Nếu kết quả là `''`: trả về `targetLocale === 'en' ? '/en/' : '/'`.
    - Ngược lại ghép prefix (`'/en/'` hoặc `'/'`) + slug + `(cleanUrls ? '' : '.html')`.
  - `resolveOpenApiVersionPath(currentPath, targetVersion, localeIndex, cleanUrls = false)`:
    - Trích slug trang Open API hiện tại; nếu chuyển `v3 -> v2` mà slug thuộc `OPEN_API_V3_ONLY_SLUGS` thì fallback về `'introduction'`; nếu chuyển `v2 -> v3` mà slug thuộc `OPEN_API_V2_ONLY_SLUGS` thì fallback về `'customers'`.
    - Ghép prefix `localeIndex === 'en' ? '/en' : ''` + `/open-api/${targetVersion}/${targetSlug}${cleanUrls ? '' : '.html'}`.

- [x] **Step  3: Kiểm tra unit logic bằng Node/jiti**
  - Xác nhận:
    - `resolveLocalePath('v2-beta/android-sdk/cuoc-goi.md', 'en') === '/en/v2-beta/android-sdk/calls.html'`
    - `resolveLocalePath('en/ios-sdk/error-codes.md', 'root') === '/ios-sdk/ma-loi.html'`
    - `resolveLocalePath('web/web-phone.md', 'en') === '/en/'`
    - `resolveOpenApiVersionPath('/vbot-documentation/en/open-api/v3/call-session.html', 'v2', 'en') === '/en/open-api/v2/introduction.html'`

---

### Task 1.2: Override `useLangs` của VitePress tại `.vitepress/theme/composables/langs.ts`

**Files:**
- Create: `.vitepress/theme/composables/langs.ts`

**Interfaces:**
- Consumes: `resolveLocalePath` từ `../../i18n/route-map` và `useData` từ `'vitepress'`
- Produces: `export function useLangs({ correspondingLink = false }?: { correspondingLink?: boolean })` trả về `{ localeLinks, currentLang }` đúng shape của VitePress `theme-default/composables/langs.js`

- [x] **Step  1: Tạo `.vitepress/theme/composables/langs.ts`**
  - Trả về `currentLang` gồm `{ label, link }` từ `site.value.locales[localeIndex.value]`.
  - Trả về `localeLinks` map qua `Object.entries(site.value.locales)` (bỏ locale hiện tại):
    - Khi `theme.value.i18nRouting !== false && correspondingLink`, tính `link = resolveLocalePath(page.value.relativePath, key === 'root' ? 'root' : 'en', !!site.value.cleanUrls)` (không giữ `hash.value` sang locale khác vì anchor đã dịch).
    - Khi không bật `correspondingLink`, dùng `value.link || (key === 'root' ? '/' : `/${key}/`)`.
  - Không gọi `withBase()` vì `VPLink.vue` tự động gọi `normalizeLink(href)` có `withBase()`.

---

### Task 1.3: Cấu hình VitePress `locales`, Local Search đa ngôn ngữ & Vite `resolveId` trong `.vitepress/config.mts`

**Files:**
- Modify: `.vitepress/config.mts`
- Create (placeholder ban đầu để verify config): `en/index.md`

**Interfaces:**
- Consumes: `.vitepress/theme/composables/langs.ts`, `.vitepress/i18n/route-map.ts`
- Produces: `locales: { root: ..., en: ... }` và localized `search.options.locales`

- [x] **Step  1: Tham số hóa `getSidebar(version: 'v2' | 'v3', lang: 'vi' | 'en')` và `getBetaSidebar(lang: 'vi' | 'en')`**
  - Tách từ điển text sidebar (`vi` / `en`) và helper tạo link để tái sử dụng cấu trúc sidebar mới (`Web` 6 items, `Android SDK` 6 items, `iOS SDK` 6 items, `Flutter SDK` 1 item, `Open API` 22 items, `v2-beta` 21 items) cho cả `root` và `en`, đảm bảo mọi `link` của `en` bắt đầu bằng `/en/` và khớp chính xác 24 slug tiếng Anh trong `route-map.ts`.

- [x] **Step  2: Cấu hình `locales.root` và `locales.en` cùng `themeConfig.search.options.locales`**
  - `locales.root`: `label: "Tiếng Việt"`, `lang: "vi-VN"`, `title: "VBot Documentation"`, `description: "Tài liệu kỹ thuật chính thức của VBot"`, cùng `themeConfig` tiếng Việt (`nav`, `sidebar`, `docFooter`, `outlineTitle`, `langMenuLabel`, `darkModeSwitchLabel`, `sidebarMenuLabel`, `returnToTopLabel`).
  - `locales.en`: `label: "English"`, `lang: "en-US"`, `link: "/en/"`, `title: "VBot Documentation"`, `description: "Official technical documentation for VBot"`, cùng `themeConfig` tiếng Anh:
    - `nav`: `[{ text: "Home", link: "/en/" }, { text: "SDK v2.0 Beta (Staging)", link: "/en/v2-beta/overview" }]`
    - `sidebar`: `'/en/v2-beta/'`, `'/en/open-api/v2/'`, `'/en/open-api/v3/'`, `'/en/'`
    - `docFooter: { prev: "Previous page", next: "Next page" }`, `outlineTitle: "On this page"`, `langMenuLabel: "Change language"`, `returnToTopLabel: "Return to top"`, `sidebarMenuLabel: "Menu"`, `darkModeSwitchLabel: "Appearance"`.
  - Cấu hình `themeConfig.search`:
    - `provider: "local"`, `options.locales`: `root` (tiếng Việt) và `en` (tiếng Anh).
  - Thêm Vite plugin trong `vite.plugins`:
    - Hook `resolveId(source, importer)`: nếu `importer?.includes('vitepress') && /\/composables\/langs(\.js)?$/.test(source)` → trả về đường dẫn tuyệt đối tới `.vitepress/theme/composables/langs.ts`.

- [x] **Step  3: Chạy `vitepress dev` kiểm tra chuyển ngôn ngữ trên trang chủ `/` ↔ `/en/`**
  - Run: `pnpm docs:dev` (hoặc `./node_modules/.bin/vitepress dev`)
  - Expected: Nút chuyển ngôn ngữ hoạt động, sidebar và search hiển thị đúng ngôn ngữ ở từng locale.

---

### Task 1.4: Cập nhật `MyLayout.vue` và `CopyPageButton.vue` hỗ trợ đa ngôn ngữ

**Files:**
- Modify: `.vitepress/theme/MyLayout.vue:1-62`
- Modify: `.vitepress/theme/CopyPageButton.vue:1-145`

**Interfaces:**
- Consumes: `resolveOpenApiVersionPath` từ `../i18n/route-map` và `useData, withBase` từ `'vitepress'`

- [x] **Step  1: Cập nhật `.vitepress/theme/MyLayout.vue`**
  - Import `useData, withBase` từ `'vitepress'` và `resolveOpenApiVersionPath` từ `'../i18n/route-map'`.
  - Cập nhật `changeVersion(event)`: gọi `resolveOpenApiVersionPath(route.path, version, localeIndex.value, !!site.value.cleanUrls)` và điều hướng qua `router.go(withBase(target))`.
  - Bản địa hóa text `<option value="v3">` theo `lang` (`'v3 (Mới nhất)'` cho `vi`, `'v3 (Latest)'` cho `en`).

- [x] **Step  2: Cập nhật `.vitepress/theme/CopyPageButton.vue`**
  - Dùng `const { page, frontmatter, site, lang } = useData()`.
  - Thêm computed dictionary `labels` chuyển đổi EN/VI (`'Copy Markdown'` / `'Copied!'`).
  - Tổng quát hóa `cleanMarkdown(raw)` bằng regex `/^---\r?\n[\s\S]*?\r?\n---\r?\n+/`.

---

### Task 1.5: Tạo script kiểm thử tự động `scripts/verify-i18n.mjs`

**Files:**
- Create: `scripts/verify-i18n.mjs`
- Modify: `package.json` (bổ sung script `"docs:verify": "node scripts/verify-i18n.mjs"`)

- [x] **Step  1: Viết `scripts/verify-i18n.mjs`**
  - Hỗ trợ `--scope=all|infra|home|phase2|phase3|phase4|phase5` để xác thực ngay sau từng Phase:
    1. **Parity & Route-Map Check:** Đủ 85/85 file EN tương ứng 85 file VI trên sidebar; mọi cặp trong `VI_TO_EN_PATH_MAP` tồn tại hai chiều.
    2. **Internal Link & `#anchor` Check:** Kiểm tra mọi `[text](url)` trong `en/**/*.md` trỏ tới `/en/...`, file đích tồn tại và `#anchor` khớp slug heading (dùng slugify chuẩn VitePress).
    3. **Image Path Check:** Kiểm tra mọi ảnh tham chiếu tồn tại trong `public/` (không còn prefix `/public/`).
    4. **VBot Meet & Tech Blacklist Check:** Quét `en/android-sdk/`, `en/ios-sdk/`, `en/v2-beta/`, `en/index.md` phát hiện từ cấm (`LiveKit`, `Soniox`, `DeepL`, `WebRTC`, `SFU`, `ICE restart`, `SDP`, `TURN`, `STUN`, `Egress`, `MinIO`, `vStorage`, `LiveKit SaaS`) và kiểm tra `calls.md` không chứa `"meeting room"` / `"leave room"`.
    5. **Stray Vietnamese Check:** Quét prose ngoài code block / sample JSON phát hiện dấu tiếng Việt sót trong `en/**/*.md`.

- [x] **Step  2: Chạy thử `node scripts/verify-i18n.mjs --scope=infra`**
  - Expected: Kiểm tra `route-map.ts` và danh sách file VI gốc PASS.

---

## Phase 2: Trang Chủ & Open API v3 (23 trang)

### Task 2.1: Hoàn thiện trang chủ `en/index.md`

**Files:**
- Create / Update: `en/index.md` (dựa trên `index.md`)

- [x] **Step  1: Dịch đầy đủ Hero, Actions và 5 Feature cards**
  - Giữ layout `home`, ảnh `/icon-pages.svg`.
  - Chuyển toàn bộ action links sang `/en/`: `/en/open-api/v3/introduction.html`, `/en/web/web-sdk.html`, `/en/android-sdk/installation.html`, `/en/ios-sdk/installation.html`, `/en/v2-beta/overview.html`.
  - Tuân thủ quy tắc VBot Meet cho feature card `SDK v2.0 Beta (Staging)`.

- [x] **Step  2: Chạy `node scripts/verify-i18n.mjs --scope=home` → Expected: PASS**

---

### Task 2.2: Dịch Open API v3 — Nhóm Nền tảng & Webhooks (5 trang)

**Files:**
- Create: `en/open-api/v3/introduction.md`, `changelog.md`, `authentication.md`, `account.md`, `webhooks.md`

- [x] **Step  1: Dịch 5 file giữ nguyên HTML badge `<div class="api-container">`, bảng lỗi, JSON payload và tên sự kiện webhook**
- [x] **Step  2: Cập nhật toàn bộ link nội bộ & `#anchor` (đặc biệt trong `webhooks.md`)**

---

### Task 2.3: Dịch Open API v3 — Nhóm Customers & Members (6 trang)

**Files:**
- Create: `en/open-api/v3/customers.md`, `customer-field.md`, `action-timeline.md`, `member.md`, `member-sdk.md`, `member-sip.md`

- [x] **Step  1: Dịch 6 file, đặc biệt giữ chuẩn heading tiếng Anh trong `member.md` và `member-sdk.md` để `campaign-sdk-member.md` và `web-sdk.md` liên kết chính xác**
- [x] **Step  2: Cập nhật `./customer-field.md#...` và các anchor trong `action-timeline.md`**

---

### Task 2.4: Dịch Open API v3 — Nhóm Groups, Hotlines & Calls (6 trang)

**Files:**
- Create: `en/open-api/v3/group-member.md`, `group-member-action.md`, `hotline.md`, `hotline-member.md`, `call-transaction.md`, `call-session.md`

- [x] **Step  1: Dịch 6 file; giữ nguyên căn thẳng cột ASCII sequence diagram trong `call-session.md`**
- [x] **Step  2: Cập nhật toàn bộ `#anchor` nội bộ trong `call-transaction.md`**

---

### Task 2.5: Dịch Open API v3 — Nhóm Autocall Campaigns (5 trang) & Kiểm thử Phase 2

**Files:**
- Create: `en/open-api/v3/campaign-call.md`, `campaign-sdk-member.md`, `campaign-custom-field.md`, `campaign-template.md`, `campaign-cdr.md`

- [x] **Step  1: Dịch 5 file; cập nhật toàn bộ cross-page links có `#anchor` trong `campaign-sdk-member.md` và `#anchor` bảng trạng thái trong `campaign-cdr.md`**
- [x] **Step  2: Chạy `node scripts/verify-i18n.mjs --scope=phase2` → Expected: 23/23 trang Phase 2 PASS**

---

## Phase 3: Production SDKs — Web, Android 1.x, iOS 1.x & Flutter (19 trang)

### Task 3.1: Dịch Web 1.x (`web/` — 6 trang)

**Files:**
- Create: `en/web/web-sdk.md` (từ `web/web-sdk.md`)
- Create: `en/web/web-sdk-reference.md` (từ `web/web-sdk-reference.md`)
- Create: `en/web/web-sdk-frameworks.md` (từ `web/web-sdk-frameworks.md`)
- Create: `en/web/backend-provisioning.md` (từ `web/backend-provisioning.md`)
- Create: `en/web/web-quick-dial-widget.md` (từ `web/web-quick-dial-widget.md`)
- Create: `en/web/changelog.md` (từ `web/changelog.md`)

- [x] **Step  1: Dịch 6 file nhóm `web/` giữ cấu trúc mới gọn gàng**
  - Trong `en/web/web-sdk.md`: trỏ link sang `/en/web/backend-provisioning`, `/en/open-api/v3/member-sdk#<english-anchor>`, `/en/web/web-sdk-reference`, `/en/web/web-sdk-frameworks`.
  - Trong `en/web/backend-provisioning.md`: dịch nhãn diagram ASCII sequence và nội dung 4 bước cấp token cho Web, Android, iOS.
  - Trong `en/web/web-quick-dial-widget.md`: giữ đúng đường dẫn ảnh `/WebQuickDialWidget/Picture1..6.png`.

---

### Task 3.2: Dịch Android SDK 1.x (6 trang)

**Files:**
- Create: `en/android-sdk/installation.md` (từ `cau-hinh-sdk.md`)
- Create: `en/android-sdk/initialization.md` (từ `khoi-tao-sdk.md`)
- Create: `en/android-sdk/calls.md` (từ `huong-dan-su-dung.md`)
- Create: `en/android-sdk/push-notification.md` (từ `push-notification.md`)
- Create: `en/android-sdk/error-codes.md` (từ `ma-loi.md`)
- Create: `en/android-sdk/changelog.md` (từ `changelog.md`)

- [x] **Step  1: Dịch 6 file Android `1.x`, giữ nguyên 100% API `1.x` (`1.1.5`, `startOutgoingCall`, `notificationCall`, `VBotEndCallReason.normaly` và 44 mã lý do)**
- [x] **Step  2: Cập nhật mọi link nội bộ dùng đúng slug mới (`/en/android-sdk/installation`, `/en/android-sdk/initialization`, `/en/android-sdk/calls`, `/en/android-sdk/error-codes`)**

---

### Task 3.3: Dịch iOS SDK 1.x (6 trang) & Flutter SDK (1 trang) + Kiểm thử Phase 3

**Files:**
- Create: `en/ios-sdk/installation.md` (từ `cau-hinh-sdk.md`)
- Create: `en/ios-sdk/initialization.md` (từ `khoi-tao-sdk.md`)
- Create: `en/ios-sdk/calls.md` (từ `huong-dan-su-dung.md`)
- Create: `en/ios-sdk/push-notification.md` (từ `push-notification.md`)
- Create: `en/ios-sdk/error-codes.md` (từ `ma-loi.md`)
- Create: `en/ios-sdk/changelog.md` (từ `changelog.md`)
- Create: `en/flutter-sdk/integration-guide.md` (từ `flutter-sdk/huong-dan-tich-hop.md`)

- [x] **Step  1: Dịch 6 file iOS `1.x` (giữ nguyên `1.1.11`, các tab `::: code-group` `[Swift]` / `[Objective-C]` inline, `VBotConfig(supportPopupCall:...)`, `startOutgoingCall`, 42 mã `VBotEndCallReason`) và 1 file Flutter SDK**
- [x] **Step  2: Kiểm tra toàn bộ link nội bộ dùng đúng slug tiếng Anh mới**
- [x] **Step  3: Chạy `node scripts/verify-i18n.mjs --scope=phase3` → Expected: 19/19 trang Phase 3 PASS**

---

## Phase 4: Open API v2 (22 trang)

### Task 4.1: Dịch Open API v2 — Core & Customers (10 trang)

**Files:**
- Create: `en/open-api/v2/introduction.md`, `changelog.md`, `authentication.md`, `account.md`, `webhooks.md`, `customers.md`, `customer-group.md`, `customer-status.md`, `customer-type.md`, `customer-field.md`

- [x] **Step  1: Dịch 10 file nhóm Core & Customers của v2, bảo toàn đúng khác biệt API contract v2 và cập nhật 11 link tương đối trong `changelog.md`**

---

### Task 4.2: Dịch Open API v2 — Members, Groups, Hotlines, Calls & Autocall (12 trang) & Kiểm thử Phase 4

**Files:**
- Create: `en/open-api/v2/member.md`, `member-sdk.md`, `member-sip.md`, `group-member.md`, `group-member-action.md`, `hotline.md`, `hotline-member.md`, `call-transaction.md`, `campaign-call.md`, `campaign-custom-field.md`, `campaign-template.md`, `campaign-cdr.md`

- [x] **Step  1: Dịch 12 file còn lại của Open API v2, kiểm tra `#anchor` trong `campaign-cdr.md`**
- [x] **Step  2: Chạy `node scripts/verify-i18n.mjs --scope=phase4` → Expected: 22/22 trang Phase 4 PASS**

---

## Phase 5: SDK v2.0 Beta (Staging) (21 trang — Tuân thủ nghiêm ngặt VBot Meet)

### Task 5.1: Dịch Tổng quan Beta & Web SDK Beta (5 trang)

**Files:**
- Create: `en/v2-beta/overview.md` (từ `v2-beta/gioi-thieu.md`)
- Create: `en/v2-beta/web-sdk/quick-start.md` (từ `bat-dau-nhanh.md`)
- Create: `en/v2-beta/web-sdk/npm-integration.md` (từ `tich-hop-npm.md`)
- Create: `en/v2-beta/web-sdk/push-notifications.md` (từ `thong-bao-day.md`)
- Create: `en/v2-beta/web-sdk/api-reference.md` (từ `tham-chieu-api.md`)

- [x] **Step  1: Dịch 5 file; cập nhật toàn bộ link chéo trong `overview.md` sang slug EN (cả link sang bản Production `1.x` lẫn các trang Beta Web/Android/iOS)**
- [x] **Step  2: Bảo toàn `@vbot-meet/*`, `VBotMeetClient`, `CallManager`, `CallSession`, `MeetingRoom` và không rò rỉ tên công nghệ cấm**

---

### Task 5.2: Dịch Android SDK v2.0 Beta (8 trang)

**Files:**
- Create: `en/v2-beta/android-sdk/installation.md` (từ `cau-hinh-sdk.md`)
- Create: `en/v2-beta/android-sdk/initialization.md` (từ `khoi-tao-sdk.md`)
- Create: `en/v2-beta/android-sdk/calls.md` (từ `cuoc-goi.md`)
- Create: `en/v2-beta/android-sdk/meetings.md` (từ `phong-hop.md`)
- Create: `en/v2-beta/android-sdk/push-notification.md` (từ `push-notification.md`)
- Create: `en/v2-beta/android-sdk/custom-ui.md` (từ `custom-ui.md`)
- Create: `en/v2-beta/android-sdk/error-codes.md` (từ `ma-loi.md`)
- Create: `en/v2-beta/android-sdk/changelog.md` (từ `changelog.md`)

- [x] **Step  1: Dịch 8 file Android v2.0 Beta; dùng `"Group Call"` cho nhánh mở rộng 1-1 trong `calls.md`, giữ đúng Layer 2 Custom UI whitelist trong `custom-ui.md`, giữ đủ 55 mã `VBotEndCallReason` trong `error-codes.md`**
- [x] **Step  2: Cập nhật link ngược về `en/android-sdk/{installation,initialization,calls,push-notification,error-codes,changelog}` và `en/web/backend-provisioning`**

---

### Task 5.3: Dịch iOS SDK v2.0 Beta (8 trang) & Kiểm thử Phase 5

**Files:**
- Create: `en/v2-beta/ios-sdk/installation.md` (từ `cau-hinh-sdk.md`)
- Create: `en/v2-beta/ios-sdk/initialization.md` (từ `khoi-tao-sdk.md`)
- Create: `en/v2-beta/ios-sdk/calls.md` (từ `cuoc-goi.md`)
- Create: `en/v2-beta/ios-sdk/meetings.md` (từ `phong-hop.md`)
- Create: `en/v2-beta/ios-sdk/push-notification.md` (từ `push-notification.md`)
- Create: `en/v2-beta/ios-sdk/custom-ui.md` (từ `custom-ui.md`)
- Create: `en/v2-beta/ios-sdk/error-codes.md` (từ `ma-loi.md`)
- Create: `en/v2-beta/ios-sdk/changelog.md` (từ `changelog.md`)

- [x] **Step  1: Dịch 8 file iOS v2.0 Beta (SwiftPM, CocoaPods, inline `Swift | Objective-C` tabs, `VBotConfig`, `VBotPhoneDelegate`, `customUI`, domain lỗi `"VBot"`, 55 mã `VBotEndCallReason`)**
- [x] **Step  2: Cập nhật link ngược về `en/ios-sdk/{installation,initialization,calls,push-notification,error-codes,changelog}` và `en/web/backend-provisioning`**
- [x] **Step  3: Chạy `node scripts/verify-i18n.mjs --scope=phase5` → Expected: 21/21 trang Phase 5 PASS, 0 thuật ngữ cấm**

---

## Phase 6: Backlog Tài Nguyên Ảnh, Cập Nhật Tài Liệu Dự Án & Kiểm Chứng Toàn Bộ

### Task 6.1: Xuất backlog hình ảnh tiếng Việt & cập nhật `AGENTS.md`

**Files:**
- Create: `docs/plans/english-assets-backlog.md`
- Modify: `AGENTS.md`

- [x] **Step  1: Tạo `docs/plans/english-assets-backlog.md` ghi rõ 14 ảnh cần Việt→Anh hóa và 12 ảnh giữ nguyên**
  - **Nhóm cần thiết kế lại / dịch sơ đồ (4 ảnh):** `public/CampainCall/LuongBackend.png`, `public/CampainCall/LuongKhachHang.png`, `public/call-automation-flow.png`, `public/call-automation-flow-v3.png` (đề xuất chuyển sang Mermaid hoặc xuất PNG tiếng Anh).
  - **Nhóm ảnh giao diện VBot Portal & Quick Dial Widget cần chụp lại bản tiếng Anh (10 ảnh):** `public/open-api-key.png`, `public/Push-Notification/Push2.png`, `public/Push-Notification/Push3.avif` *(cần kiểm tra/chụp lại từ portal EN)*, `public/Webhooks/webhook.avif` *(cần kiểm tra/chụp lại từ portal EN)*, `public/iOSSDK/sdk2.png`, `public/iOSSDK/sdk3.png`, `public/iOSSDK/ios8.png`, `public/WebQuickDialWidget/Picture4.png`, `public/WebQuickDialWidget/Picture5.png`, `public/WebQuickDialWidget/Picture6.png`.
  - **Nhóm ảnh đã sẵn tiếng Anh (12 ảnh đang tham chiếu — không cần làm lại):** `public/Push-Notification/Push1.png`, `public/Push-Notification/Push4.png`, `public/WebQuickDialWidget/Picture1.png`..`Picture3.png`, `public/iOSSDK/ios1.png`..`ios7.png`. *(Lưu ý: `public/CauhinhSDK/Cauhinhsdk.png` và `public/iOSSDK/sdk1.png` hiện không được trang nào nhúng).*

- [x] **Step  2: Cập nhật `AGENTS.md` phản ánh cấu trúc `en/` (85 trang), `route-map.ts`, `langs.ts` và quy trình chạy `pnpm docs:verify`**

---

### Task 6.2: Phase X — Kiểm Chứng Build, Parity & E2E Trình Duyệt

**Files:**
- Verify: Toàn bộ workspace `.vitepress/`, `en/`, `scripts/verify-i18n.mjs`

- [x] **Step 1: Chạy toàn bộ kiểm tra tĩnh i18n**
  - Run: `node scripts/verify-i18n.mjs` (hoặc `pnpm docs:verify`)
  - Expected: `85/85` VI ↔ EN parity PASS, `24/24` slug pairs bidirectional PASS, `0` broken links / `#anchors`, `0` forbidden VBot Meet terms, `0` stray Vietnamese strings.

- [x] **Step 2: Chạy production build VitePress (bắt mọi dead link)**
  - Run: `./node_modules/.bin/vitepress build` (hoặc `pnpm docs:build`)
  - Expected: `build complete` thành công, không có dead link; `.vitepress/dist/en/` chứa đủ HTML & `.md` đã được `buildEnd` sao chép.

- [x] **Step 3: Chạy preview & smoke test E2E đa màn hình**
  - Run: `./node_modules/.bin/vitepress preview` và kiểm tra:
    1. Truy cập `/vbot-documentation/` và `/vbot-documentation/en/`: Hero, Nav, Language Switcher hiển thị đúng ngôn ngữ.
    2. Mở `/vbot-documentation/v2-beta/android-sdk/cuoc-goi.html` và `/vbot-documentation/ios-sdk/ma-loi.html`, bấm `English` ở Desktop (`>=1280px`), Tablet (`~1024px` menu extra) và Mobile (`~375px` drawer) → chuyển đúng sang `/vbot-documentation/en/v2-beta/android-sdk/calls.html` và `/vbot-documentation/en/ios-sdk/error-codes.html` (và chuyển ngược lại thành công).
    3. Mở `/vbot-documentation/en/open-api/v3/call-session.html`, đổi dropdown version sang `v2` → điều hướng an toàn về `/vbot-documentation/en/open-api/v2/introduction.html` (không 404).
    4. Mở ô Tìm kiếm (`LocalSearch`) trên `/en/` gõ `"Call Session"` → chỉ trả về kết quả tiếng Anh với nhãn modal tiếng Anh.
    5. Bấm nút `Copy Markdown` trên trang `/en/web/web-sdk.html` → hiển thị `Copied!` và nội dung clipboard là markdown tiếng Anh sạch frontmatter.

- [x] **Step 4: Cập nhật đánh dấu hoàn thành ở cuối file plan (`✅ PHASE X COMPLETE`)**

---

✅ PHASE X COMPLETE

