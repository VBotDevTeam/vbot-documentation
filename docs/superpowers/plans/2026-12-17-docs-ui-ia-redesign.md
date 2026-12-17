# VBot Docs UI, Multi-Sidebar & N-Version Switcher Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tách toàn bộ VBot Documentation sang kiến trúc Product Multi-Sidebar (13 cặp key VI↔EN + `/web/web-phone` riêng ở root), thay dropdown `<select>` bằng Custom Popover Kiểu A hỗ trợ N phiên bản cho cả Open API (`v3`/`v2`) và SDK (`1.x`/`2.0 Beta`), đồng bộ hệ design tokens VBot Emerald (loại bỏ indigo/tím mặc định), và nâng cấp trang chủ thành VBot Developer Hub.

**Architecture:** Khai báo version registry (`ProductId`, `PRODUCT_CONTEXTS`, `resolveProductContext`, `resolveProductVersionPath`) trong `.vitepress/i18n/route-map.ts` (erasable TS cho cả Vite lẫn Node 22 `--experimental-strip-types`) kết hợp dữ liệu khai báo `.vitepress/i18n/hub-config.ts` làm single source of truth cho `HomeDeveloperHub.vue`, `SidebarFooterLinks.vue` (`#sidebar-nav-after` tách rời khỏi `VPDocFooter` `Prev`/`Next`), và `scripts/verify-i18n.mjs`. `.vitepress/config.mts` chia 14 sidebar keys theo đúng thứ tự đặc hiệu của VitePress `support/sidebar.js`, còn `.vitepress/theme/` hiện thực 4 component (`SidebarVersionSwitcher.vue`, `DocContextHeader.vue`, `SidebarFooterLinks.vue`, `HomeDeveloperHub.vue`) trên nền CSS tokens mới trong `style.css`.

**Tech Stack:** VitePress `1.6.4`, Vue 3 (`<script setup lang="ts">`), TypeScript (erasable syntax), Node.js `v22.22.2` (`--experimental-strip-types`), CSS Custom Properties (`Be Vietnam Pro` + `JetBrains Mono`).

**Spec:** `docs/superpowers/specs/2026-12-17-docs-ui-ia-redesign-design.md`

## Global Constraints

- **Worktree & Git hygiene:** Mọi chỉnh sửa và commit diễn ra trong `/Users/datnguyenquoc/Documents/GitHub/vbot-documentation/.worktrees/feat-english-docs` trên nhánh `feat/english-docs`. Không chạy `pnpm` trần nếu chưa set `COREPACK_ENABLE_DOWNLOAD_PROMPT=0` (dùng `./node_modules/.bin/vitepress` hoặc `node --experimental-strip-types`); không commit `.DS_Store` hay `.superpowers/`.
- **URL Compatibility 100%:** Giữ nguyên toàn bộ URL Production & `/en/` hiện hành (`/open-api/v2/*`, `/open-api/v3/*`, `/web/*`, `/android-sdk/*`, `/ios-sdk/*`, `/flutter-sdk/*`, `/v2-beta/*`, `/en/*`), không thêm prefix `/vbot-documentation/` vào dữ liệu route/link trước khi bọc `withBase()`.
- **85-page Parity:** Bảo toàn đúng `85` trang VI ↔ EN active (`84` link sidebar duy nhất + homepage) và `7` `UNTRANSLATED_VI_PATHS`.
- **VBot Meet Brand & Security Rules:** Zero thuật ngữ công nghệ/hạ tầng nội bộ cấm trong mọi UI, label, Markdown, và `.vue` component; rạch ròi `Group Call` vs `Meeting Room`; không dùng sắc tím (Purple Ban) hay indigo mặc định trong CSS tokens.
- **No `usePrevNext()` pollution:** Mảng `sidebar` trong `config.mts` chỉ chứa trang thuộc đúng sản phẩm/version; liên kết chéo (`Token Provisioning`, `Switch SDK`) chỉ nằm ở `#sidebar-nav-after` (`SidebarFooterLinks.vue`).

## Review Focus

1. **VitePress `getSidebar` `/web/*` tie-break:** `'/web/'` (`3` segments) và `'/web/web-quick-dial-widget'` / `'/web/backend-provisioning'` / `'/web/web-phone'` (`3` segments) bằng nhau về `.split('/').length`; khai báo đúng thứ tự trước `'/web/'` trong `config.mts` và test trực tiếp bằng `getSidebar()` trong Task 3 & Task 6.
2. **SSR & 404 Safety in Switcher/Header:** `SidebarVersionSwitcher.vue` không truy cập `document`/`window` ngoài `onMounted` (tránh lỗi SSR khi `vitepress build`), ẩn trên `home`/`isNotFound`/`activeContext === null`; `DocContextHeader.vue` vẫn giữ `<CopyPageButton mode="top" />` trên mobile/tablet với trang fallback (`activeContext === null && !isHome && !isNotFound`).
3. **`VPDocFooter` Prev/Next Isolation:** `getFlatSideBarLinks()` của mỗi SDK sidebar (`android-sdk`, `ios-sdk`, `web`, `v2-beta/*`) không được chứa trang ngoài SDK đó — test trong Task 3.
4. **Sidebar Popover Layout & Keyboard Access:** Popover `SidebarVersionSwitcher.vue` đóng khi nhấn `Escape` hoặc click ngoài, có `aria-expanded` / `role="listbox"`, không bị `.VPSidebar` `overflow-x: hidden` cắt mép hay đè sai `z-index` — verify CSS & build/browser ở Task 5 & Task 6.
5. **Dual-Locale Single Source (`hub-config.ts`):** Mọi đường dẫn trong `HomeDeveloperHub.vue` và `SidebarFooterLinks.vue` đến từ `hub-config.ts`, không có dead link, thiếu `/en/`, hay rò rỉ từ khóa VBot Meet — verify ở Task 2 & Task 6.

---

### Task 1: `.gitignore` & Mở rộng Version Registry trong `.vitepress/i18n/route-map.ts`

**Files:**
- Modify: `.gitignore`
- Modify: `.vitepress/i18n/route-map.ts:1-152`

**Interfaces:**
- Consumes: `VI_TO_EN_PATH_MAP`, `EN_TO_VI_PATH_MAP`, `normalizeDocPath`, `resolveOpenApiVersionPath` từ `.vitepress/i18n/route-map.ts`
- Produces:
  - `.gitignore` thêm `.superpowers/`
  - `export type ProductId = 'open-api' | 'android-sdk' | 'ios-sdk' | 'web-sdk' | 'flutter-sdk' | 'v2-beta-overview' | 'shared-provisioning' | 'widgets'`
  - `export type VersionTone = 'stable' | 'beta' | 'legacy' | 'archived'`
  - `export interface ProductVersionMeta { id: string; label: string; badge: { vi: string; en: string; tone: VersionTone }; subtitle: { vi: string; en: string } }`
  - `export interface ProductContextConfig { id: ProductId; category: { vi: string; en: string }; name: { vi: string; en: string }; scopeLabel: { vi: string; en: string }; versions: ProductVersionMeta[] }`
  - `export interface ResolvedProductContext { productId: ProductId; activeVersionId: string; contextConfig: ProductContextConfig }`
  - `export const PRODUCT_CONTEXTS: Record<ProductId, ProductContextConfig>`
  - `export function resolveProductContext(currentPath: string): ResolvedProductContext | null`
  - `export function resolveProductVersionPath(currentPath: string, targetVersionId: string, localeIndex: string, cleanUrls?: boolean): string`

- [ ] **Step 1: Chuẩn bị script kiểm tra thất bại (TDD) cho `resolveProductContext` và `resolveProductVersionPath`**

Xác nhận kịch bản assert cho 8 `ProductId` (`open-api`, `android-sdk`, `ios-sdk`, `web-sdk`, `flutter-sdk`, `v2-beta-overview`, `shared-provisioning`, `widgets`), fallback `null` trên `index.md` / `webhook_sample_payload.md` / 404, chuyển đổi hai chiều có/không `/vbot-documentation/` base, `cleanUrls=true|false`, `localeIndex='root'|'en'`, và fallback trang độc quyền (`open-api/v3/call-session -> open-api/v2/introduction`, `v2-beta/android-sdk/meetings -> android-sdk/installation`, `web/changelog -> v2-beta/web-sdk/quick-start`):

```bash
node --experimental-strip-types --input-type=module -e '
import assert from "node:assert/strict";
import { PRODUCT_CONTEXTS, resolveProductContext, resolveProductVersionPath } from "./.vitepress/i18n/route-map.ts";
assert.equal(Object.keys(PRODUCT_CONTEXTS).length, 8);
assert.equal(resolveProductContext("/vbot-documentation/en/android-sdk/calls.html")?.activeVersionId, "1.x");
assert.equal(resolveProductContext("/vbot-documentation/v2-beta/ios-sdk/phong-hop.html")?.activeVersionId, "2.0-beta");
assert.equal(resolveProductContext("/web/web-quick-dial-widget.md")?.productId, "widgets");
assert.equal(resolveProductContext("/web/backend-provisioning.html")?.productId, "shared-provisioning");
assert.equal(resolveProductContext("index.md"), null);
assert.equal(resolveProductContext("webhook_sample_payload.md"), null);
assert.equal(resolveProductVersionPath("/vbot-documentation/en/android-sdk/calls.html", "2.0-beta", "en"), "/en/v2-beta/android-sdk/calls.html");
assert.equal(resolveProductVersionPath("/en/v2-beta/android-sdk/meetings.html", "1.x", "en"), "/en/android-sdk/installation.html");
assert.equal(resolveProductVersionPath("/v2-beta/ios-sdk/custom-ui.html", "1.x", "root", true), "/ios-sdk/cau-hinh-sdk");
assert.equal(resolveProductVersionPath("/en/web/web-sdk-reference.html", "2.0-beta", "en"), "/en/v2-beta/web-sdk/api-reference.html");
assert.equal(resolveProductVersionPath("/en/web/changelog.html", "2.0-beta", "en"), "/en/v2-beta/web-sdk/quick-start.html");
assert.equal(resolveProductVersionPath("/en/open-api/v3/call-session.html", "v2", "en"), "/en/open-api/v2/introduction.html");
'
```

Expected: FAIL (`SyntaxError` vì `PRODUCT_CONTEXTS`, `resolveProductContext`, `resolveProductVersionPath` chưa tồn tại).

- [ ] **Step 2: Bổ sung `.superpowers/` vào `.gitignore`**

Thêm `.superpowers/` vào cuối `.gitignore` (bên cạnh `.worktrees/`).

- [ ] **Step 3: Implement `PRODUCT_CONTEXTS`, `resolveProductContext`, và `resolveProductVersionPath` trong `.vitepress/i18n/route-map.ts`**

- Giữ nguyên toàn bộ export hiện có và **chỉ dùng cú pháp TypeScript xóa được (erasable TS)** để Node 22 chạy trực tiếp.
- Khai báo đầy đủ 8 context khớp Section 3.1 của Design Spec (`open-api`, `android-sdk`, `ios-sdk`, `web-sdk`, `flutter-sdk`, `v2-beta-overview`, `shared-provisioning`, `widgets`).
- Trong `resolveProductContext(currentPath)`: sử dụng `normalizeDocPath(currentPath)` rồi map theo quy tắc ưu tiên cụ thể (`/web/web-quick-dial-widget` & `/web/web-phone` -> `widgets`; `/web/backend-provisioning` -> `shared-provisioning`; `/web/...` -> `web-sdk`; `/v2-beta/web-sdk/...` -> `web-sdk`; `/v2-beta/android-sdk/...` & `/android-sdk/...` -> `android-sdk`; `/v2-beta/ios-sdk/...` & `/ios-sdk/...` -> `ios-sdk`; `/flutter-sdk/...` -> `flutter-sdk`; `/v2-beta/gioi-thieu` & `/v2-beta/overview` -> `v2-beta-overview`; `/open-api/v2/...` & `/open-api/v3/...` -> `open-api`; còn lại trả về `null`). (Lưu ý: nếu `normalized` là slug EN từ `EN_TO_VI_PATH_MAP`, chuẩn hóa về slug VI gốc trước khi matching để đảm bảo `v2-beta/overview` hay `android-sdk/calls` nhận diện đồng nhất ở cả VI và EN.)
- Trong `resolveProductVersionPath(currentPath, targetVersionId, localeIndex, cleanUrls = false)`: chuẩn hóa sang slug VI gốc, tìm `context`, ánh xạ bảng 1-1 `1.x ↔ 2.0-beta` (mobile: `cau-hinh-sdk`, `khoi-tao-sdk`, `huong-dan-su-dung ↔ cuoc-goi`, `push-notification`, `ma-loi`, `changelog`, fallback `1.x` -> `cau-hinh-sdk`; web: `web-sdk ↔ bat-dau-nhanh`, `web-sdk-reference ↔ tham-chieu-api`, `web-sdk-frameworks ↔ tich-hop-npm`, fallback về entry point bản đích; open-api: ủy quyền `resolveOpenApiVersionPath`), rồi định dạng qua `VI_TO_EN_PATH_MAP` khi `localeIndex === 'en'` (không kèm `/vbot-documentation`).

- [ ] **Step 4: Chạy lại lệnh kiểm tra ở Step 1 & `docs:verify`**

Run: lệnh test Step 1 + `COREPACK_ENABLE_DOWNLOAD_PROMPT=0 pnpm docs:verify --scope=all`
Expected: PASS (exit `0` cho cả 2 lệnh).

- [ ] **Step 5: Commit Task 1**

```bash
git add .gitignore .vitepress/i18n/route-map.ts
git commit -m "feat(i18n): add product version registry and cross-version resolver"
```

---

### Task 2: Khai báo Dữ liệu Hub (`hub-config.ts`) & Cập nhật Hero / Backend Provisioning

**Files:**
- Create: `.vitepress/i18n/hub-config.ts`
- Modify: `index.md:1-48`
- Modify: `en/index.md:1-48`
- Modify: `web/backend-provisioning.md`
- Modify: `en/web/backend-provisioning.md`

**Interfaces:**
- Consumes: `VersionTone`, `ProductId` từ `./route-map`
- Produces:
  - `export interface LocalizedText { vi: string; en: string }`
  - `export interface VersionMatrixItem { productId: ProductId; title: LocalizedText; subtitle: LocalizedText; badge: LocalizedText; tone: VersionTone; viLink: string; enLink: string }`
  - `export interface HubCardItem { title: LocalizedText; description: LocalizedText; badge?: LocalizedText; tone?: VersionTone; viLink: string; enLink: string }`
  - `export interface HubTrackSection { id: string; heading: LocalizedText; subtitle: LocalizedText; cards: HubCardItem[] }`
  - `export interface CrossLinkGroup { title: LocalizedText; items: { text: LocalizedText; viLink: string; enLink: string }[] }`
  - `export const HOME_VERSION_MATRIX: VersionMatrixItem[]`
  - `export const HOME_PRODUCT_TRACKS: HubTrackSection[]`
  - `export function getSidebarCrossLinks(productId: ProductId): CrossLinkGroup[]`

- [ ] **Step 1: Tạo `.vitepress/i18n/hub-config.ts` (erasable TS, Single Source of Truth)**

- Định nghĩa `HOME_VERSION_MATRIX` (4 dòng: `Open API v3`, `Open API v2`, `Client SDKs 1.x`, `SDK 2.0 Beta`) và `HOME_PRODUCT_TRACKS` (3 dải: *Backend REST — Open API*, *Client SDKs theo nền tảng*, *Widgets & Tài nguyên dùng chung*).
- Định nghĩa `getSidebarCrossLinks(productId)` cho nhóm liên kết phụ dưới chân sidebar (`Backend Token Provisioning` + chuyển nhanh SDK khác cho các mobile/web SDK; quay lại Open API/SDK từ `shared-provisioning` và `widgets`).
- Mọi `viLink` / `enLink` chỉ là site-root path không kèm `/vbot-documentation/` (ví dụ `'/open-api/v3/introduction.html'`, `'/en/open-api/v3/introduction.html'`, khớp `VI_TO_EN_PATH_MAP` và `85` trang active) và **tuyệt đối không dùng từ khóa cấm VBot Meet**.

- [ ] **Step 2: Cập nhật `index.md` và `en/index.md`**

- Rút gọn `hero.actions` xuống 2 nút chính (`Open API v3` [brand] → `/open-api/v3/introduction.html` / `/en/open-api/v3/introduction.html`, `SDK v2.0 Beta (Staging)` [alt] → `/v2-beta/gioi-thieu.html` / `/en/v2-beta/overview.html`), giữ `layout: home` và `hero.image` (`/icon-pages.svg`).
- Xóa mảng `features:` 5 card cũ khỏi `index.md` và `en/index.md` (vì `HomeDeveloperHub.vue` render ở `#home-features-before`).

- [ ] **Step 3: Thêm callout tham chiếu Web Beta token endpoint trong `web/backend-provisioning.md` & `en/web/backend-provisioning.md`**

- Bổ sung 1 khối `::: tip` ngắn hướng dẫn lập trình viên dùng Web SDK v2.0 Beta kiểm tra endpoint cấp token mới tại `/v2-beta/web-sdk/bat-dau-nhanh` (bản EN: `/en/v2-beta/web-sdk/quick-start`), giữ nguyên 100% nội dung `1.x` hiện có.

- [ ] **Step 4: Chạy kiểm tra dữ liệu `hub-config.ts`, `docs:verify`, và `vitepress build`**

Run:
1. Script Node inline (`--experimental-strip-types`) kiểm tra mọi `viLink` / `enLink` trong `HOME_VERSION_MATRIX`, `HOME_PRODUCT_TRACKS`, và `getSidebarCrossLinks()` cho cả 8 `ProductId` tồn tại file `.md` tương ứng trên disk và khớp `resolveLocalePath()`.
2. `COREPACK_ENABLE_DOWNLOAD_PROMPT=0 pnpm docs:verify --scope=all`
3. `./node_modules/.bin/vitepress build`
Expected: Tất cả PASS (exit `0`, `0` dead links).

- [ ] **Step 5: Commit Task 2**

```bash
git add .vitepress/i18n/hub-config.ts index.md en/index.md web/backend-provisioning.md en/web/backend-provisioning.md
git commit -m "feat(docs): add declarative developer hub config and streamline homepage hero"
```

---

### Task 3: Refactor Top Nav & Product Multi-Sidebars trong `.vitepress/config.mts`

**Files:**
- Modify: `.vitepress/config.mts:1-545`

**Interfaces:**
- Consumes: `VI_TO_EN_PATH_MAP` từ `./i18n/route-map`
- Produces:
  - Google Fonts `<link>` cho `Be Vietnam Pro` & `JetBrains Mono` trong `head`
  - Top Nav phân nhóm `Open API` (dropdown `v3`/`v2`), `SDKs` (dropdown `Web`, `Android`, `iOS`, `Flutter`, `v2.0 Beta`, `Backend Token Provisioning`), `Widgets` (`Quick Dial Widget`) cho cả `locales.root` và `locales.en`
  - `sidebar` gồm 13 cặp key VI↔EN + key `root`-only `'/web/web-phone'` khai báo **đúng thứ tự đặc hiệu** (`web-quick-dial-widget`, `web-phone`, `backend-provisioning` TRƯỚC `/web/`) và thuần sản phẩm (không chứa link chéo SDK khác)

- [ ] **Step 1: Cập nhật `head`, `SIDEBAR_TEXT`, builders & `nav`/`sidebar` trong `.vitepress/config.mts`**

- Thêm Google Fonts stylesheet `<link>` (`Be Vietnam Pro` + `JetBrains Mono`) vào `head`.
- Chia các hàm sidebar thuần sản phẩm:
  - `getOpenApiSidebar(version: 'v2' | 'v3', lang: LocaleLang)` (22 trang Open API, không kèm SDK)
  - `getWeb1xSidebar(lang: LocaleLang)` (4 trang Web SDK 1.x: `web-sdk`, `web-sdk-reference`, `web-sdk-frameworks`, `changelog`)
  - `getMobile1xSidebar(platform: 'android-sdk' | 'ios-sdk', lang: LocaleLang)` (6 trang SDK 1.x)
  - `getFlutterSidebar(lang: LocaleLang)` (1 trang Flutter)
  - `getBetaPlatformSidebar(platform: 'web-sdk' | 'android-sdk' | 'ios-sdk', lang: LocaleLang)` (4 trang Web Beta hoặc 8 trang Mobile Beta)
  - `getBetaOverviewSidebar(lang: LocaleLang)` (`overview` + 3 entry points Web/Android/iOS Beta)
  - `getWidgetsSidebar(lang: LocaleLang)` (`web-quick-dial-widget` — cũng gán cho key `'/web/web-phone'` ở `root`)
  - `getProvisioningSidebar(lang: LocaleLang)` (`backend-provisioning`)
  - `getFallbackSidebar(lang: LocaleLang)` (tối giản link gốc cho trang ngoài prefix)
- Bảo đảm thứ tự khai báo key trong `locales.root.themeConfig.sidebar` và `locales.en.themeConfig.sidebar`: đặt `web-quick-dial-widget`, `web-phone` (`root` only), `backend-provisioning` TRƯỚC `/web/`, và đặt `/v2-beta/*` cụ thể TRƯỚC `/v2-beta/`, kết thúc bằng `/` (hay `/en/`).
- Cấu hình Top Nav dropdowns (`Open API`, `SDKs`, `Widgets`) với `activeMatch` rõ ràng để highlight đúng tab khi đọc bất kỳ trang nào trong nhóm.

- [ ] **Step 2: Kiểm chứng tự động bằng VitePress `resolveConfig`, `getSidebar`, `getFlatSideBarLinks` & Build**

Run script Node inline:
1. Gọi `resolveConfig` của VitePress và `getSidebar` từ `node_modules/vitepress/dist/client/theme-default/support/sidebar.js` + `getFlatSideBarLinks` kiểm chứng:
   - `web/web-quick-dial-widget.md` & `en/web/web-quick-dial-widget.md` khớp đúng sidebar `Widgets` (KHÔNG khớp `Web SDK`).
   - `web/backend-provisioning.md` & `en/web/backend-provisioning.md` khớp đúng sidebar `Backend Provisioning`.
   - `web/web-phone.md` khớp đúng sidebar `Widgets`.
   - `web/web-sdk.md` khớp đúng sidebar `Web SDK 1.x` (4 items).
   - `android-sdk/huong-dan-su-dung.md` (`en/android-sdk/calls.md`) `getFlatSideBarLinks` chỉ chứa đúng 6 trang Android 1.x (không có `backend-provisioning` hay `ios-sdk`).
   - `v2-beta/android-sdk/cuoc-goi.md` (`en/v2-beta/android-sdk/calls.md`) `getFlatSideBarLinks` chỉ chứa đúng 8 trang Android 2.0 Beta.
   - Tập hợp tất cả sidebar link trong `root` (không tính trang off-sidebar `web-phone` vì sidebar chỉ chứa `web-quick-dial-widget`) vẫn đủ đúng **84 link độc nhất** (và khớp 84 link ở `en`)!
2. Chạy `./node_modules/.bin/vitepress build` → Expected: PASS (exit `0`, `0` dead links).
*(Lưu ý: `verify-i18n.mjs` sẽ được cập nhật ở Task 6 để hiểu 13 cặp sidebar mới; trong Task 3 chỉ kiểm bằng script test riêng + `vitepress build`.)*

- [ ] **Step 3: Commit Task 3**

```bash
git add .vitepress/config.mts
git commit -m "feat(nav): split product-scoped multi-sidebars and grouped top navigation"
```

---

### Task 4: Thiết kế lại Hệ thống Token VBot Emerald & CSS (`.vitepress/theme/style.css`)

**Files:**
- Modify: `.vitepress/theme/style.css:1-134`

**Interfaces:**
- Produces: Clean VitePress `1.6.4` token & utility CSS rules (`.api-container`, `.vbot-pill-*`, typography & table spacing) cho Light & Dark mode.

- [ ] **Step 1: Viết lại `.vitepress/theme/style.css` chuẩn VitePress `1.6.4`**

- Khai báo đầy đủ `--vp-c-brand-1/2/3/soft`, `--vp-button-brand-*`, `--vp-c-tip-*`, và ghi đè `--vp-c-important-1/2/3/soft` sang sky-blue kỹ thuật (`#0284c7` light / `#38bdf8` dark) cho cả `:root` và `.dark`, loại bỏ hoàn toàn sắc indigo/purple mặc định.
- Gán `--vp-font-family-base: "Be Vietnam Pro", "Inter", system-ui, -apple-system, sans-serif;` và `--vp-font-family-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;`.
- Đặt `--vp-layout-max-width: 1520px;`, `@media (min-width: 1280px) { .VPDoc.has-aside .content-container { max-width: 860px; } }`.
- Xóa CSS chết `.sidebar-link.active`, `.tagline[data-v-c048e6d7]`, và sử dụng selector chính xác `.VPSidebarItem.is-active > .item > .link > .text`, `.VPNavBarMenuLink.active`, `.VPNavBarMenuGroup.active > .button`.
- Nâng cấp `.api-container` (`overflow-x: auto`, `word-break: break-word` cho mobile), `.vp-doc table` (border hairline sạch, header `var(--vp-c-bg-alt)`), và `.note` / badge tokens dùng chung (`.vbot-pill`, `.vbot-pill--stable`, `.vbot-pill--beta`, `.vbot-pill--legacy`).

- [ ] **Step 2: Build & Kiểm tra CSS bundle**

Run: `./node_modules/.bin/vitepress build` và kiểm tra file CSS trong `.vitepress/dist/assets/style.*.css` có chứa `--vp-c-brand-2`, `--vp-c-important-1`, không còn `.sidebar-link.active` hay `data-v-c048e6d7`.
Expected: PASS (exit `0`).

- [ ] **Step 3: Commit Task 4**

```bash
git add .vitepress/theme/style.css
git commit -m "style(theme): establish VBot Emerald design tokens and fix VitePress 1.6.4 styles"
```

---

### Task 5: Xây dựng Các Component UI Mới & Tích hợp `MyLayout.vue`

**Files:**
- Create: `.vitepress/theme/components/SidebarVersionSwitcher.vue`
- Create: `.vitepress/theme/components/DocContextHeader.vue`
- Create: `.vitepress/theme/components/SidebarFooterLinks.vue`
- Create: `.vitepress/theme/components/HomeDeveloperHub.vue`
- Modify: `.vitepress/theme/MyLayout.vue:1-117`

**Interfaces:**
- Consumes:
  - `PRODUCT_CONTEXTS`, `resolveProductContext`, `resolveProductVersionPath` từ `../../i18n/route-map`
  - `HOME_VERSION_MATRIX`, `HOME_PRODUCT_TRACKS`, `getSidebarCrossLinks` từ `../../i18n/hub-config`
  - `useData, useRoute, useRouter, withBase` từ `'vitepress'`
- Produces: Tích hợp đầy đủ trong `MyLayout.vue` (`#sidebar-nav-before`, `#sidebar-nav-after`, `#doc-before`, `#home-features-before`, `#aside-outline-before`).

- [ ] **Step 1: Tạo `.vitepress/theme/components/SidebarVersionSwitcher.vue`**

- Đọc `route.path`, `page`, `frontmatter`, `site`, `localeIndex`, `lang`.
- Guard: ẩn khi `frontmatter.value.layout === 'home' || page.value?.isNotFound || !resolvedContext.value`.
- Khi `context.versions.length > 1`: render `<button type="button" class="vbot-ctx-trigger">` với `aria-expanded`, `aria-haspopup="listbox"`, mở Popover `<div class="vbot-ctx-menu" role="listbox">` (cuộn dọc `max-height: 296px; overflow-y: auto`), gắn listener `click` ngoài & `keydown` (`Escape`) bên trong `onMounted` / gỡ ở `onBeforeUnmount` để an toàn SSR. Chọn version gọi `resolveProductVersionPath(currentPath, targetVersionId, localeIndex.value, !!site.value.cleanUrls)` và `router.go(withBase(target))`.
- Khi `context.versions.length === 1`: render thẻ tĩnh `<div class="vbot-ctx-card">` (không dropdown/chevron) hiển thị đúng tên sản phẩm & status pill.

- [ ] **Step 2: Tạo `.vitepress/theme/components/DocContextHeader.vue` & `.vitepress/theme/components/SidebarFooterLinks.vue`**

- `DocContextHeader.vue`: gắn ở `#doc-before` (render khi `frontmatter.value.layout !== 'home' && !page.value?.isNotFound`). Nếu `resolvedContext !== null`, hiển thị bên trái Breadcrumb (`category / name`) + Status Pill (`badge + versionLabel`); luôn đặt `<CopyPageButton mode="top" />` ở phía phải (chỉ hiển thị `<1280px`) để trang fallback như `webhook_sample_payload` vẫn giữ nút Copy trên mobile/tablet.
- `SidebarFooterLinks.vue`: gắn ở `#sidebar-nav-after`, render các nhóm từ `getSidebarCrossLinks(resolvedContext.productId)` với `withBase(en ? item.enLink : item.viLink)` (ẩn trên 404 / home / `resolvedContext === null`).

- [ ] **Step 3: Tạo `.vitepress/theme/components/HomeDeveloperHub.vue` & cập nhật `MyLayout.vue`**

- `HomeDeveloperHub.vue`: gắn ở `#home-features-before`, render khi `frontmatter.value.layout === 'home'`, trình bày `HOME_VERSION_MATRIX` và `HOME_PRODUCT_TRACKS` bằng semantic links `<a :href="withBase(...)">` sạch, hỗ trợ Light/Dark, zero forbidden VBot Meet terms.
- `MyLayout.vue`: xóa `<select id="version-select">` cũ và xóa CSS rule `:deep(.VPSidebar) { --vp-sidebar-padding-top: 0px !important; }`; gắn 4 component mới vào đúng slot alongside `<CopyPageButton mode="aside" />`.

- [ ] **Step 4: Build & Kiểm tra SSR HTML / Bundles**

Run: `./node_modules/.bin/vitepress build`
Kiểm tra bằng Node script trên `.vitepress/dist/`:
- `en/index.html` có `HomeDeveloperHub` (Ma trận Phiên bản + 3 Dải sản phẩm), không có 5 card `features:` cũ trùng lặp, và toàn bộ `href` đều có đúng prefix `/vbot-documentation/` (không double-prefix `/vbot-documentation/vbot-documentation/`).
- `en/android-sdk/calls.html` chứa `SidebarVersionSwitcher` (interactive `aria-haspopup="listbox"`) + `DocContextHeader`, KHÔNG chứa sidebar của `Open API`.
- `flutter-sdk/huong-dan-tich-hop.html` chứa thẻ tĩnh `vbot-ctx-card` (không có dropdown rỗng).
- `webhook_sample_payload.html` vẫn render `CopyPageButton` ở `#doc-before` (`copy-page-top`) cho mobile.
- Zero từ khóa cấm VBot Meet trong `.vitepress/theme/**/*.vue`.
Expected: PASS (exit `0`).

- [ ] **Step 5: Commit Task 5**

```bash
git add .vitepress/theme/MyLayout.vue .vitepress/theme/components/SidebarVersionSwitcher.vue .vitepress/theme/components/DocContextHeader.vue .vitepress/theme/components/SidebarFooterLinks.vue .vitepress/theme/components/HomeDeveloperHub.vue
git commit -m "feat(ui): implement multi-version sidebar popover, doc context header, and developer hub"
```

---

### Task 6: Nâng cấp `scripts/verify-i18n.mjs`, Cập nhật `AGENTS.md` & Kiểm chứng E2E Toàn Diện

**Files:**
- Modify: `scripts/verify-i18n.mjs`
- Modify: `AGENTS.md`

**Interfaces:**
- Consumes: `.vitepress/i18n/route-map.ts`, `.vitepress/i18n/hub-config.ts`, `.vitepress/config.mts`, `.vitepress/theme/**/*.vue`, `node_modules/vitepress/dist/client/theme-default/support/sidebar.js`

- [ ] **Step 1: Cập nhật `scripts/verify-i18n.mjs`**

- Cập nhật `verifyConfigSync()`:
  - Kiểm tra **13 cặp** `expectedSidebarPairs` (`12` product prefixes + fallback `'/'`↔`'/en/'`) và cho phép key `root`-only `'/web/web-phone'`.
  - Gọi `getSidebar()` của VitePress xác thực `web/web-quick-dial-widget.md`, `web/backend-provisioning.md`, `web/web-phone.md`, `web/web-sdk.md`, `v2-beta/android-sdk/cuoc-goi.md`, `v2-beta/gioi-thieu.md` khớp đúng sidebar mong muốn; kiểm tra `getFlatSideBarLinks()` cho sidebar SDK không lẫn trang ngoài SDK.
  - Cập nhật `compareNav(viNav, enNav)` duyệt đệ quy cả top-level nav link lẫn dropdown `items: [...]`.
  - Kiểm tra `collectSidebarLinks` vẫn đạt chính xác **84 link độc nhất** cho cả VI và EN (bỏ qua key `'/web/web-phone'` trùng `Widgets` vì nó chỉ giữ trang `web-quick-dial-widget`).
- Bổ sung kiểm tra `verifyProductVersioningAndHub()`:
  - Kiểm tra `PRODUCT_CONTEXTS` (`8` contexts), `resolveProductContext`, `resolveProductVersionPath` cho `open-api`, `android-sdk`, `ios-sdk`, `web-sdk`, `flutter-sdk`.
  - Import `hub-config.ts`, xác thực mọi `viLink` / `enLink` trong `HOME_VERSION_MATRIX`, `HOME_PRODUCT_TRACKS`, và `getSidebarCrossLinks()` trỏ tới file `.md` tồn tại, đúng đối xứng `VI_TO_EN_PATH_MAP`, không sót dấu tiếng Việt ở trường `en`.
- Bổ sung `checkVueComponentsBlacklist()`:
  - Quét `<template>` và chuỗi văn bản `<script>` (loại bỏ `<style>` và comment `//` / `/* */`) trong `.vitepress/theme/**/*.vue` bảo đảm 0 từ khóa cấm VBot Meet.

- [ ] **Step 2: Cập nhật `AGENTS.md`**

- Cập nhật mô tả cấu trúc `.vitepress/` (Multi-sidebar 13 cặp + `/web/web-phone`, `hub-config.ts`, 4 component mới, `SidebarVersionSwitcher` Kiểu A N-versions, `resolveProductContext` / `resolveProductVersionPath`, hệ token VBot Emerald trong `style.css`), vẫn tuân thủ tuyệt đối không đề cập tên công nghệ cấm.

- [ ] **Step 3: Chạy toàn bộ bộ kiểm thử tĩnh & Build**

Run:
1. `COREPACK_ENABLE_DOWNLOAD_PROMPT=0 pnpm docs:verify --scope=all`
2. `./node_modules/.bin/vitepress build`
Expected: Exit `0`, `85/85` trang PASS, `0` dead links, `0` từ khóa cấm trong cả Markdown & Vue components.

- [ ] **Step 4: Kiểm thử trực quan & tương tác trên trình duyệt (`vitepress preview`)**

Chạy `./node_modules/.bin/vitepress preview --port 4174 --host 127.0.0.1` và xác thực qua Chrome (`browser` subagent hoặc người dùng xem trực tiếp):
1. Trang chủ `/` & `/en/` (Light & Dark mode): không còn sắc tím/indigo, hiển thị Hero 2 CTA + Developer Hub (Ma trận Phiên bản + 3 Dải sản phẩm).
2. Trang `/en/android-sdk/calls.html`: sidebar trái CHỈ chứa Android SDK, nút Popover `v1.x` mở menu đổi sang `v2.0 Beta` → nhảy đúng `/en/v2-beta/android-sdk/calls.html` (và ngược lại), footer `Next`/`Prev` không nhảy ra ngoài Android.
3. Trang `/en/open-api/v3/call-session.html`: sidebar chỉ chứa Open API, Popover đổi `v3` ↔ `v2` fallback an toàn về `/en/open-api/v2/introduction.html`.
4. Mobile (`375x812`) & Tablet (`1024x768`): Popover, drawer, và `Copy Markdown` trên `DocContextHeader` hoạt động mượt (kể cả trên `/webhook_sample_payload.html`).

- [ ] **Step 5: Commit Task 6**

```bash
git add scripts/verify-i18n.mjs AGENTS.md
git commit -m "docs(i18n): update verifier for multi-sidebars, hub config, and AGENTS.md"
```
