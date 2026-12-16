# Thiết kế Cải tổ UI, Điều hướng Sản phẩm & Định tuyến Phiên bản (VBot Documentation)

> **Ngữ cảnh & Quyết định đã chốt:** Người dùng phê duyệt hướng thiết kế tổng thể (**Cách 1 — Giữ URL Production + Product Multi-Sidebar + VBot Emerald Design System**) và chọn **Kiểu A — Custom Popover ở đầu Sidebar** cho bộ chuyển đổi phiên bản (hỗ trợ mở rộng N versions). Tài liệu này đã rà soát qua Builder Check với kiến trúc VitePress `1.6.4` và `verify-i18n.mjs` để loại bỏ mọi mơ hồ trước khi lập implementation plan.

---

## 1. Mục tiêu & Ràng buộc

### Mục tiêu
1. **Tách bạch hoàn toàn các miền sản phẩm (`Open API`, `Client SDKs`, `Widgets`, `Shared Backend`):** Khi người dùng đang đọc một SDK (ví dụ Android SDK 1.x hoặc 2.0 Beta), cột sidebar trái chỉ hiển thị tài liệu của đúng SDK đó — không còn cõng ~50 mục gộp chung cả Open API V3, Web, Android, iOS, Flutter, và nút chuyển trang trước/sau (`VPDocFooter`) không bị nhảy lạc sang tài liệu khác.
2. **Phân biệt rõ ràng các nhánh phiên bản khác vòng đời (`Open API v2/v3` vs `SDK 1.x / 2.0 Beta`):** Thay thế dropdown `<select>` thô và sidebar tách rời hiện tại bằng **Custom Popover Kiểu A** ở đầu sidebar (hỗ trợ mở rộng N phiên bản), gắn badge trạng thái sản phẩm (`Latest`, `Stable`, `Staging`, `Legacy`, `Archived`).
3. **Khắc phục triệt để các khiếm khuyết giao diện & CSS trên VitePress `1.6.4`:** Loại bỏ hoàn toàn sắc indigo/tím mặc định bị rò rỉ từ Default Theme do thiếu token `--vp-c-brand-2/3/soft` & `--vp-c-important-*`, chuẩn hóa typography (`Be Vietnam Pro` + `JetBrains Mono`), xóa selector CSS chết (`.sidebar-link.active`, `[data-v-c048e6d7]`), mở rộng vùng đọc bảng API, nâng cấp trang chủ thành **VBot Developer Hub**, và đồng bộ header ngữ cảnh trang.

### Không làm (Non-goals) & Ràng buộc cứng
- **Giữ nguyên 100% URL Production & `/en/` hiện hành:** Không đổi đường dẫn `/open-api/v2/*`, `/open-api/v3/*`, `/web/*`, `/android-sdk/*`, `/ios-sdk/*`, `/flutter-sdk/*`, `/v2-beta/*`, và toàn bộ `/en/*` tương ứng.
- **Bảo toàn đầy đủ 85 trang VI ↔ EN & 7 trang off-sidebar:** Mọi link sidebar/nav/hub/switcher phải đồng bộ qua `route-map.ts` + `hub-config.ts` và vượt qua `docs:verify` + `vitepress build`.
- **Tuân thủ tuyệt đối VBot Meet Brand & Security Rules:** Không sử dụng các thuật ngữ công nghệ/hạ tầng nội bộ cấm trong giao diện/nội dung/component; giữ rạch ròi `Group Call` (mở rộng cuộc gọi) vs `Meeting Room` (phòng họp); bảo toàn Layer 2 Custom UI whitelist và ranh giới API 1.x vs v2.0 Beta.
- **Không dùng AI cliché:** Không dùng sắc tím (Purple Ban), không dùng mesh/aurora gradient hay bento grid sáo rỗng.

---

## 2. Kiến trúc Điều hướng & Multi-Sidebar (`config.mts`)

### 2.1. Thanh Top Nav gọn theo Vai trò Sản phẩm (`root` & `en`)

| Mục Nav | Tiếng Việt (`root`) | English (`en`) | Ghi chú |
|---|---|---|---|
| **Open API** | `Open API` (dropdown: `Open API v3 (Mới nhất)` → `/open-api/v3/introduction`, `Open API v2 (Cũ)` → `/open-api/v2/introduction`) | `Open API` (dropdown: `Open API v3 (Latest)` → `/en/open-api/v3/introduction`, `Open API v2 (Legacy)` → `/en/open-api/v2/introduction`) | Nhảy thẳng vào REST API theo đúng version |
| **Client SDKs** | `SDKs` (dropdown: `Web SDK`, `Android SDK`, `iOS SDK`, `Flutter SDK`, `Tổng quan v2.0 Beta`, `Cấp SDK Token (Backend)`) | `SDKs` (dropdown: `Web SDK`, `Android SDK`, `iOS SDK`, `Flutter SDK`, `v2.0 Beta Overview`, `Backend Token Provisioning`) | Vào từng SDK Production `1.x`, Overview Beta hoặc Token Provisioning |
| **Widgets** | `Widgets` → `/web/web-quick-dial-widget` | `Widgets` → `/en/web/web-quick-dial-widget` | Mở nhanh tiện ích nhúng Quick Dial |

*(Mọi link trong Top Nav dùng `localeLink(viRelativePath, lang)` lấy từ `route-map.ts`.)*

### 2.2. Tách 14 cặp Product Multi-Sidebars trong `.vitepress/config.mts`

**Lưu ý kỹ thuật quan trọng về VitePress `1.6.4` (`support/sidebar.js`):**
VitePress sắp xếp các key trong `sidebar` theo `b.split('/').length - a.split('/').length` trước khi gọi `path.startsWith(ensureStartingSlash(dir))` với `relativePath` (ví dụ `'/web/web-quick-dial-widget.md'`). Vì `'/'` cuối key có tính vào số segment:
- `'/web/'.split('/').length === 3` **bằng** `'/web/web-quick-dial-widget'.split('/').length === 3`.
- Do đó, trong `.vitepress/config.mts`, mọi key trang cụ thể dưới `/web/` (`'/web/web-quick-dial-widget'`, `'/web/backend-provisioning'`, `'/web/web-phone'`) **BẮT BUỘC phải khai báo TRƯỚC** `'/web/'` (vì V8 `Array.prototype.sort` ổn định theo thứ tự khai báo khi bằng số segment), và **không dùng hậu tố `.html`** vì `getSidebar` so khớp với `relativePath` dạng `.md`. `scripts/verify-i18n.mjs` sẽ gọi trực tiếp hàm `getSidebar` của VitePress để tự động kiểm chứng đúng key khớp cho từng route này.

**Thứ tự khai báo key `sidebar` (từ đặc hiệu tới tổng quát cho cả `root` và `/en/`):**

1. **`/v2-beta/android-sdk/`** (`'/en/v2-beta/android-sdk/'`) — Chỉ **8 trang Android SDK v2.0 Beta** (3 nhóm: *Bắt đầu*, *Tính năng*, *Tham chiếu*).
2. **`/v2-beta/ios-sdk/`** (`'/en/v2-beta/ios-sdk/'`) — Chỉ **8 trang iOS SDK v2.0 Beta**.
3. **`/v2-beta/web-sdk/`** (`'/en/v2-beta/web-sdk/'`) — Chỉ **4 trang Web SDK Beta** (`quick-start`, `npm-integration`, `push-notifications`, `api-reference`).
4. **`/v2-beta/`** (`'/en/v2-beta/'`) — Dùng cho trang tổng quan `/v2-beta/gioi-thieu` (`/en/v2-beta/overview`): hiển thị `Tổng quan & Bắt đầu nhanh` + 3 điểm vào `Web SDK Beta`, `Android SDK v2.0 Beta`, `iOS SDK v2.0 Beta`.
5. **`/open-api/v3/`** (`'/en/open-api/v3/'`) — Chỉ **22 trang Open API V3**.
6. **`/open-api/v2/`** (`'/en/open-api/v2/'`) — Chỉ **22 trang Open API V2**.
7. **`/android-sdk/`** (`'/en/android-sdk/'`) — Chỉ **6 trang Android SDK 1.x**.
8. **`/ios-sdk/`** (`'/en/ios-sdk/'`) — Chỉ **6 trang iOS SDK 1.x**.
9. **`/flutter-sdk/`** (`'/en/flutter-sdk/'`) — Chỉ **1 trang Flutter SDK 1.x** (`Integration Guide`).
10. **`/web/web-quick-dial-widget`** (`'/en/web/web-quick-dial-widget'`) — Hiển thị nhóm **Widgets** chỉ gồm `Quick Dial Widget` (giữ nguyên tập 84 active sidebar links cho `verify-i18n.mjs`).
11. **`/web/web-phone`** *(chỉ ở `root`, vì là trang off-sidebar VI chưa dịch)* — Gắn cùng nhóm **Widgets** (`Quick Dial Widget`), **không** đưa `web/web-phone` vào danh sách active links của `collectSidebarLinks`, nên vẫn giữ trang VI khỏi lạc vào sidebar Web SDK 1.x mà không làm lệch số đếm 84 trang. *(Lưu ý: `expectedSidebarPairs` chỉ yêu cầu đồng bộ các key có cả ở `root` và `en`; key riêng `'/web/web-phone'` được khai báo hợp lệ ở `root`.)*
12. **`/web/backend-provisioning`** (`'/en/web/backend-provisioning'`) — Hiển thị nhóm **Backend Provisioning (`Token & Hotline`)** chỉ gồm trang `backend-provisioning` (ngăn việc bấm từ Android/iOS/v2-beta bị nhảy sidebar sang Web SDK 1.x). Ngoài ra, cập nhật 1 callout nhỏ trong `web/backend-provisioning.md` & `en/web/backend-provisioning.md` trỏ rõ rằng Web Beta v2 dùng thêm endpoint token tại `/v2-beta/web-sdk/bat-dau-nhanh` (`/en/v2-beta/web-sdk/quick-start`).
13. **`/web/`** (`'/en/web/'`) — Hiển thị **4 trang Web SDK 1.x** (`web-sdk`, `web-sdk-reference`, `web-sdk-frameworks`, `changelog`).
14. **Fallback `'/'` (`'/en/'`)** — Mục lục tối giản (Open API v3, Web, Android, iOS, Flutter, v2.0 Beta) cho các trang không thuộc sub-prefix nào (ví dụ `webhook_sample_payload.md`).

### 2.3. Tách liên kết chéo ra `#sidebar-nav-after` (`SidebarFooterLinks.vue`) — Không làm hỏng `Prev`/`Next`

Trong VitePress `1.6.4` (`usePrevNext()` trong `composables/prev-next.js`), hệ thống làm phẳng **toàn bộ** item trong sidebar hiện hành để sinh nút `Trang trước / Trang sau` cuối bài. Vì vậy:
- Các mảng `sidebar` trong `.vitepress/config.mts` chỉ chứa **đúng các trang thuộc sản phẩm/version đó**, tuyệt đối không nhồi link chéo (`Token Provisioning`, `Chuyển nhanh SDK`) vào `VPSidebarGroup`.
- Toàn bộ liên kết phụ trợ (`Cấu hình Backend Token`, `Đổi sang SDK khác: Web / Android / iOS / Flutter`, `Quay về tài liệu 1.x / v2.0 Beta`) được render qua component mới **`SidebarFooterLinks.vue`** gắn tại slot `#sidebar-nav-after` trong `MyLayout.vue`.
- Dữ liệu đường dẫn của `SidebarFooterLinks.vue` nằm trong module khai báo `.vitepress/i18n/hub-config.ts` để `scripts/verify-i18n.mjs` kiểm chứng tự động 100% link hợp lệ.

---

## 3. Hệ thống Version Registry & Dual Context Switcher (`route-map.ts`)

### 3.1. Kiểu dữ liệu đầy đủ (`ProductId` & `PRODUCT_CONTEXTS` trong `.vitepress/i18n/route-map.ts`)

```ts
export type ProductId =
  | 'open-api'
  | 'android-sdk'
  | 'ios-sdk'
  | 'web-sdk'
  | 'flutter-sdk'
  | 'v2-beta-overview'
  | 'shared-provisioning'
  | 'widgets';
```

Mỗi entry trong `PRODUCT_CONTEXTS` định nghĩa:
- `id: ProductId`
- `category: { vi: string; en: string }` (hiển thị trong Breadcrumb, vd `'Open API'`, `'SDKs'`, `'Widgets'`, `'Shared API'`)
- `name: { vi: string; en: string }`
- `scopeLabel: { vi: string; en: string }`
- `versions: ProductVersionMeta[]`: mảng gồm `1` đến `N` phần tử (`id`, `label`, `badge: { vi, en, tone: 'stable' | 'beta' | 'legacy' | 'archived' }`, `subtitle: { vi, en }`).

**8 Context đầy đủ:**
1. **`open-api`** (`/open-api/v2/*`, `/open-api/v3/*`): 2+ versions — `v3` (`Latest`/`Mới nhất`, `stable`, `'X-API-Key · Khuyên dùng'`) và `v2` (`Legacy`/`Cũ (v2)`, `legacy`, `'OAuth Bearer Token'`).
2. **`android-sdk`** (`/android-sdk/*`, `/v2-beta/android-sdk/*`): 2+ versions — `2.0-beta` (`Beta`/`Beta`, `beta`, `'v2.0.0 · Call & Meet (Staging)'`) và `1.x` (`Stable`/`Ổn định`, `stable`, `'v1.1.5 · Voice Production'`).
3. **`ios-sdk`** (`/ios-sdk/*`, `/v2-beta/ios-sdk/*`): 2+ versions — `2.0-beta` (`Beta`/`Beta`, `beta`, `'v2.0.0 · Call & Meet (Staging)'`) và `1.x` (`Stable`/`Ổn định`, `stable`, `'v1.1.11 · Voice Production'`).
4. **`web-sdk`** (`/web/{web-sdk,web-sdk-reference,web-sdk-frameworks,changelog}`, `/v2-beta/web-sdk/*`): 2+ versions — `2.0-beta` (`Beta`/`Beta`, `beta`, `'@vbot-meet/* 0.1.1 (Staging)'`) và `1.x` (`Stable`/`Ổn định`, `stable`, `'<vbot-widget> 1.0.12 (Prod)'`).
5. **`flutter-sdk`** (`/flutter-sdk/*`): 1 version — `1.x` (`Stable`/`Ổn định`, `stable`, `'MethodChannel · 1.x Native Bridge'`).
6. **`v2-beta-overview`** (`/v2-beta/gioi-thieu`, `/en/v2-beta/overview`): 1 version — `2.0-beta` (`Staging Beta`/`Beta (Staging)`, `beta`, `'v2.0.0 SDK Preview'`).
7. **`shared-provisioning`** (`/web/backend-provisioning`): 1 context — `shared` (`Shared`/`Dùng chung`, `stable`, `'1.x & v2.0 Beta Token Setup'`).
8. **`widgets`** (`/web/web-quick-dial-widget`, `/web/web-phone`): 1 context — `widget` (`Widget`/`Tiện ích nhúng`, `stable`, `'Quick Dial & Web Plugin'`).
- **Trang fallback không khớp prefix nào** (ví dụ `webhook_sample_payload.md` hoặc 404): `resolveProductContext()` trả về `null`.

### 3.2. Ánh xạ chuyển đổi Version (`resolveProductContext` & `resolveProductVersionPath`)

1. **`resolveProductContext(currentPath: string)`**: chuẩn hóa bỏ `/vbot-documentation`, `/en/`, `.html`/`.md`; trả về `{ productId, activeVersionId, contextConfig } | null`.
2. **`resolveProductVersionPath(currentPath: string, targetVersionId: string, localeIndex: string, cleanUrls = false): string`**:
   - **`open-api`**: tái sử dụng `resolveOpenApiVersionPath` (`OPEN_API_V3_ONLY_SLUGS` ↔ `introduction`, `OPEN_API_V2_ONLY_SLUGS` ↔ `customers`).
   - **`android-sdk` & `ios-sdk`** (`1.x` ↔ `2.0-beta`): ánh xạ hai chiều theo đường dẫn chuẩn hóa (sau khi map EN→VI hoặc áp dụng `VI_TO_EN_PATH_MAP` cho locale `'en'`):
     - `cau-hinh-sdk` ↔ `cau-hinh-sdk` (`installation` ↔ `installation`)
     - `khoi-tao-sdk` ↔ `khoi-tao-sdk` (`initialization` ↔ `initialization`)
     - `huong-dan-su-dung` ↔ `cuoc-goi` (`calls` ↔ `calls`)
     - `push-notification` ↔ `push-notification`
     - `ma-loi` ↔ `ma-loi` (`error-codes` ↔ `error-codes`)
     - `changelog` ↔ `changelog`
     - Các trang chỉ có ở `2.0-beta` (`phong-hop`/`meetings`, `custom-ui`) khi chuyển sang `1.x` → fallback an toàn về trang cài đặt `1.x` (`cau-hinh-sdk` / `installation`).
   - **`web-sdk`** (`1.x` ↔ `2.0-beta`):
     - `web/web-sdk` ↔ `v2-beta/web-sdk/bat-dau-nhanh` (`quick-start`)
     - `web/web-sdk-reference` ↔ `v2-beta/web-sdk/tham-chieu-api` (`api-reference`)
     - `web/web-sdk-frameworks` ↔ `v2-beta/web-sdk/tich-hop-npm` (`npm-integration`)
     - Không có bản tương ứng (`web/changelog` → `bat-dau-nhanh`/`quick-start`; `thong-bao-day`/`push-notifications` → `web/web-sdk`).
   - Đường dẫn trả về KHÔNG có `/vbot-documentation` để Vue component luôn bọc `withBase(target)` thống nhất.

---

## 4. Thiết kế Giao diện & Thành phần Theme (`.vitepress/theme/`)

### 4.1. Component `SidebarVersionSwitcher.vue` (Kiểu A — Custom Popover ở đầu Sidebar)

- **Vị trí:** Slot `#sidebar-nav-before` trong `MyLayout.vue`. Hiển thị khi `!frontmatter.layout !== 'home'`, `!page.isNotFound`, và `activeContext !== null`.
- **Hành vi theo số lượng version (`versions.length`):**
  - **`versions.length > 1` (`open-api`, `android-sdk`, `ios-sdk`, `web-sdk`):** Render nút `<button type="button" class="vbot-ctx-trigger">` (hiển thị 2 dòng: `<Name> · <Scope>` và `<CurrentVersionLabel> + <Badge>` + chevron `▾`) mở Popover `role="listbox"` chứa N versions cuộn mượt (`max-height: 300px; overflow-y: auto`), hỗ trợ phím `Escape` & click-outside đóng menu (`onMounted`/`onBeforeUnmount`).
  - **`versions.length === 1` (`flutter-sdk`, `v2-beta-overview`, `shared-provisioning`, `widgets`):** Render **thẻ tĩnh non-interactive** (`<div class="vbot-ctx-card">`, không nút click, không chevron `▾`) hiển thị đúng tên sản phẩm + status badge (`Flutter SDK · v1.x Stable`, `Backend Token API · Shared`, `Widgets · Embed Widget`). Nhờ vậy đầu sidebar vẫn đồng bộ chiều cao & cấu trúc trên mọi trang mà không gây hiểu nhầm dropdown click rỗng.

### 4.2. Component `DocContextHeader.vue` (Dải ngữ cảnh đầu trang + `CopyPageButton`)

- **Vị trí:** Slot `#doc-before` trong `MyLayout.vue`, render trên mọi trang tài liệu thường (`frontmatter.layout !== 'home' && !page.isNotFound`).
- **Hành vi cho cả context xác định và trang fallback:**
  - Khi `activeContext !== null`: bên trái hiển thị Breadcrumb (`Category / ProductName`) + Status Pill đồng bộ màu (`Stable` / `Beta` / `Legacy`); bên phải hiển thị `<CopyPageButton mode="top" />` (ẩn ở `>=1280px` vì desktop giữ `CopyPageButton mode="aside"`).
  - Khi `activeContext === null` (trang fallback ngoài sidebar như `webhook_sample_payload.md`): giữ hiển thị `<CopyPageButton mode="top" />` căn phải gọn gàng để người dùng mobile/tablet vẫn luôn có nút Copy Markdown.

### 4.3. Hệ thống Design Tokens & CSS (`.vitepress/theme/style.css`)

Dọn sạch CSS cũ và định nghĩa chuẩn VitePress `1.6.4`:
1. **Loại bỏ hoàn toàn màu indigo/tím mặc định:**
   - Khai báo đầy đủ Brand tokens Light (`--vp-c-brand-1: #15803d`, `--vp-c-brand-2: #19b24f`, `--vp-c-brand-3: #16a34a`, `--vp-c-brand-soft: rgba(25, 178, 79, 0.10)`) và Dark (`--vp-c-brand-1: #4ade80`, `--vp-c-brand-2: #22c55e`, `--vp-c-brand-3: #16a34a`, `--vp-c-brand-soft: rgba(34, 197, 94, 0.14)`).
   - Đặt `--vp-button-brand-bg: #19b24f`, `--vp-button-brand-hover-bg: #159442`, `--vp-button-brand-active-bg: #127c37`.
   - Ghi đè `--vp-c-tip-*` theo `--vp-c-brand-*` và đổi `--vp-c-important-1/2/3/soft` sang tông xanh dương kỹ thuật (`#0284c7` / `#38bdf8`), loại bỏ `--vp-c-purple-*` của VitePress.
2. **Typography & Layout:**
   - Gán `--vp-font-family-base: "Be Vietnam Pro", "Inter", system-ui, -apple-system, sans-serif;` và `--vp-font-family-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;` (nhúng từ Google Fonts).
   - Đặt `--vp-layout-max-width: 1520px;` và `@media (min-width: 1280px) { .VPDoc.has-aside .content-container { max-width: 860px; } }` giúp bảng Open API nhiều cột dễ đọc hơn.
   - Xóa CSS chết `.sidebar-link.active`, `.tagline[data-v-c048e6d7]`, và `:deep(.VPSidebar) { --vp-sidebar-padding-top: 0px !important; }`; dùng selector chuẩn `.VPSidebarItem.is-active > .item > .link > .text` và `.VPNavBarMenuLink.active`.
3. **Polish khối Endpoint & Bảng tham số:** Nâng cấp `.api-container` (word-break/overflow an toàn cho URL dài, border nhấn theo method `GET`/`POST`/`PUT`/`DELETE`) và bảng `.vp-doc table`.

### 4.4. Nâng cấp Trang chủ (`HomeDeveloperHub.vue` + `.vitepress/i18n/hub-config.ts` + `index.md` / `en/index.md`)

1. **`index.md` & `en/index.md` Hero:**
   - Rút gọn từ 5 nút CTA xuống **2 nút CTA định hướng chính** không gây thiên vị SDK nào:
     1. `Open API v3` (`theme: brand`, link: `/open-api/v3/introduction.html` / `/en/open-api/v3/introduction.html`)
     2. `SDK v2.0 Beta (Staging)` (`theme: alt`, link: `/v2-beta/gioi-thieu.html` / `/en/v2-beta/overview.html`)
   - **Gỡ bỏ khối `features:` mặc định khỏi `index.md` và `en/index.md`** để tránh lặp 5 card phẳng phía dưới `HomeDeveloperHub.vue`.
2. **Single Source of Truth `.vitepress/i18n/hub-config.ts`:**
   - Toàn bộ dữ liệu của `HomeDeveloperHub.vue` (Ma trận phiên bản 4 dòng + 3 dải sản phẩm: *Backend REST / Open API*, *Client SDKs theo nền tảng*, *Widgets & Shared Token* + dữ liệu `SIDEBAR_CROSS_LINKS` cho `SidebarFooterLinks.vue`) được khai báo thuần TypeScript trong `.vitepress/i18n/hub-config.ts` dưới dạng `vi` / `en` + `viLink` / `enLink` chuẩn hóa.
   - `HomeDeveloperHub.vue` gắn ở `#home-features-before` (chỉ render khi `frontmatter.layout === 'home'`) và chỉ đọc dữ liệu từ `hub-config.ts` + `withBase()`.
   - `scripts/verify-i18n.mjs` import trực tiếp `.vitepress/i18n/hub-config.ts` để xác thực:
     - 100% `viLink` / `enLink` trỏ tới file `.md` tồn tại trên disk (không bao giờ lọt dead link trong `.vue`),
     - Đối xứng `viLink` ↔ `enLink` qua `VI_TO_EN_PATH_MAP`,
     - Không có từ khóa cấm VBot Meet hay sót dấu tiếng Việt ở phần `en`.

---

## 5. Rà soát Ảnh hưởng tới Hệ thống Kiểm thử (`scripts/verify-i18n.mjs`)

Ngoài các kiểm tra 85/85 trang hiện có, `scripts/verify-i18n.mjs` được mở rộng gọn gồm:
1. **`verifyConfigSync`:**
   - Kiểm tra 13 cặp `expectedSidebarPairs` (`12` cặp sub-prefix + fallback `'/'` ↔ `'/en/'`), cộng cho phép key riêng `'/web/web-phone'` ở `root`.
   - Gọi trực tiếp `getSidebar` (hoặc bản chuẩn hóa khớp y hệt `support/sidebar.js`) kiểm chứng `web/web-quick-dial-widget.md`, `web/backend-provisioning.md`, `web/web-phone.md`, `web/web-sdk.md`, `v2-beta/android-sdk/cuoc-goi.md`, `v2-beta/gioi-thieu.md` đều rơi vào **đúng sidebar sản phẩm kỳ vọng**, không bị key `/web/` nuốt nhầm.
   - Hỗ trợ so sánh đệ quy mục Top Nav dạng dropdown (`items: [...]`).
   - Vẫn thu thập từ tất cả sidebar key và xác nhận đúng **84 link độc nhất** (+ trang chủ = **85**).
2. **`verifyProductVersioningAndHub`:**
   - Kiểm tra `PRODUCT_CONTEXTS` (8 context), `resolveProductContext`, `resolveProductVersionPath` (Open API v3↔v2, Android/iOS/Web `1.x ↔ 2.0-beta` + fallback trang độc quyền), và mọi link/nội dung trong `hub-config.ts`.
3. **`checkVueComponentsBlacklist`:**
   - Quét `<template>` và chuỗi văn bản trong `<script>` của `.vitepress/theme/*.vue` và `.vitepress/theme/components/*.vue` (loại bỏ `<style>`, CSS và comment `//` / `/* */` để tránh false-positive) nhằm đảm bảo zero từ khóa cấm VBot Meet trong mọi UI mới.

---

## 6. Bảng Tác động File & Tiêu chí Kiểm chứng

### Tác động File Dự kiến
- Modify: `.gitignore` (thêm `.superpowers/`)
- Modify: `.vitepress/i18n/route-map.ts` (thêm `ProductId`, `PRODUCT_CONTEXTS`, `resolveProductContext`, `resolveProductVersionPath`)
- Create: `.vitepress/i18n/hub-config.ts` (khai báo dữ liệu `HomeDeveloperHub` + `SidebarFooterLinks` để dùng chung với `verify-i18n.mjs`)
- Modify: `.vitepress/config.mts` (Top Nav dropdowns + 14 product sidebars + Google Fonts `<link>` tối ưu)
- Modify: `.vitepress/theme/MyLayout.vue` (tích hợp `SidebarVersionSwitcher`, `DocContextHeader`, `SidebarFooterLinks`, `HomeDeveloperHub`)
- Create: `.vitepress/theme/components/SidebarVersionSwitcher.vue`
- Create: `.vitepress/theme/components/DocContextHeader.vue`
- Create: `.vitepress/theme/components/SidebarFooterLinks.vue`
- Create: `.vitepress/theme/components/HomeDeveloperHub.vue`
- Modify: `.vitepress/theme/style.css` (hệ token VBot Emerald Light/Dark, typography, layout width, polish table & `.api-container`, xóa CSS chết)
- Modify: `index.md`, `en/index.md` (rút gọn 2 Hero CTA + bỏ `features:` trùng lặp)
- Modify: `web/backend-provisioning.md`, `en/web/backend-provisioning.md` (1 callout ghi chú endpoint token cho Web SDK v2.0 Beta)
- Modify: `scripts/verify-i18n.mjs` (cập nhật Check 1b 13 cặp sidebar + test tie-break `getSidebar` + `hub-config.ts` + `.vue` template blacklist)
- Modify: `AGENTS.md` (cập nhật mô tả kiến trúc multi-sidebar & component mới)

### Tiêu chí Kiểm chứng Sau Khi Hoàn thành
1. `COREPACK_ENABLE_DOWNLOAD_PROMPT=0 pnpm docs:verify` → **PASS (`85/85`)** với mọi kiểm tra mới cho `config.mts`, `hub-config.ts`, `route-map.ts`, và `.vue` components.
2. `./node_modules/.bin/vitepress build` → **PASS (`0` dead links)** và `.vitepress/dist/` sạch `srcExclude`.
3. Kiểm tra bằng unit test Node (`resolveProductContext`, `resolveProductVersionPath`, `getSidebar` tie-break trên `/web/*`).
4. Kiểm thử thực tế trên trình duyệt (`vitepress preview` Desktop/Tablet/Mobile, Light & Dark mode, VI & EN): đúng sidebar từng sản phẩm, `Next/Prev` footer không nhảy ra ngoài SDK đang đọc, `SidebarVersionSwitcher` Kiểu A mở/đóng mượt và chuyển chính xác giữa `1.x` ↔ `2.0 Beta` & `v3` ↔ `v2`.
