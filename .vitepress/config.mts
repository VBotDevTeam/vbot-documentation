import { defineConfig } from "vitepress";

// https://vitepress.dev/reference/site-config
function getSidebar(version: 'v2' | 'v3') {
  return [
    {
      text: `Open API ${version.toUpperCase()}`,
      collapsed: false,
      items: [
        { text: "Giới thiệu", link: `/open-api/${version}/introduction` },
        { text: "Changelog", link: `/open-api/${version}/changelog` },
        { text: "Xác thực", link: `/open-api/${version}/authentication` },
        { text: "Tài khoản", link: `/open-api/${version}/account` },
        { text: "Webhooks", link: `/open-api/${version}/webhooks` },
        {
          text: "Khách hàng",
          collapsed: true,
          items: [
            { text: "Quản lý khách hàng", link: `/open-api/${version}/customers` },
            ...(version === 'v2' ? [
              { text: "Nhóm khách hàng", link: `/open-api/${version}/customer-group` },
              { text: "Trạng thái khách hàng", link: `/open-api/${version}/customer-status` },
              { text: "Kiểu khách hàng", link: `/open-api/${version}/customer-type` },
            ] : []),
            { text: "Trường thông tin động", link: `/open-api/${version}/customer-field` },
            ...(version === 'v3' ? [{ text: "Lịch sử tương tác", link: `/open-api/${version}/action-timeline` }] : []),
          ],
        },
        {
          text: "Thành viên",
          collapsed: true,
          items: [
            { text: "Quản lý thành viên", link: `/open-api/${version}/member` },
            { text: "Tài khoản SDK", link: `/open-api/${version}/member-sdk` },
            { text: "Tài khoản SIP", link: `/open-api/${version}/member-sip` },
          ],
        },
        {
          text: "Nhóm thành viên",
          collapsed: true,
          items: [
            { text: "Quản lý nhóm", link: `/open-api/${version}/group-member` },
            { text: "Thành viên trong nhóm", link: `/open-api/${version}/group-member-action` },
          ],
        },
        {
          text: "Hotline",
          collapsed: true,
          items: [
            { text: "Danh sách hotline", link: `/open-api/${version}/hotline` },
            { text: "Hotline thành viên", link: `/open-api/${version}/hotline-member` },
          ],
        },
        {
          text: "Cuộc gọi",
          collapsed: true,
          items: [
            { text: "Lịch sử cuộc gọi", link: `/open-api/${version}/call-transaction` },
            ...(version === 'v3' ? [{ text: "Phiên cuộc gọi", link: `/open-api/${version}/call-session` }] : []),
          ],
        },
        {
          text: "Gọi tự động",
          collapsed: true,
          items: [
            { text: "Tạo cuộc gọi", link: `/open-api/${version}/campaign-call` },
            ...(version === 'v3' ? [{ text: "Gọi thành viên SDK", link: `/open-api/${version}/campaign-sdk-member` }] : []),
            { text: "Trường tùy chỉnh", link: `/open-api/${version}/campaign-custom-field` },
            { text: "Kịch bản gọi", link: `/open-api/${version}/campaign-template` },
            { text: "Lịch sử gọi", link: `/open-api/${version}/campaign-cdr` },
          ],
        },
      ],
    },
    {
      text: "Web",
      collapsed: false,
      items: [
        { text: "Bắt đầu nhanh & Cấu hình", link: "/web/web-sdk" },
        { text: "Tham chiếu API & Mã lỗi", link: "/web/web-sdk-reference" },
        { text: "Headless, Theme & Framework", link: "/web/web-sdk-frameworks" },
        { text: "Cấu hình Backend (Token)", link: "/web/backend-provisioning" },
        { text: "Quick Dial Widget", link: "/web/web-quick-dial-widget" },
        { text: "Changelog", link: "/web/changelog" },
      ],
    },
    {
      text: "Android SDK",
      collapsed: false,
      items: [
        { text: "Cài đặt", link: "/android-sdk/cau-hinh-sdk" },
        { text: "Khởi tạo & Kết nối", link: "/android-sdk/khoi-tao-sdk" },
        { text: "Cuộc gọi", link: "/android-sdk/huong-dan-su-dung" },
        { text: "Thông báo đẩy", link: "/android-sdk/push-notification" },
        { text: "Mã lỗi & Enum", link: "/android-sdk/ma-loi" },
        { text: "Changelog", link: "/android-sdk/changelog" },
      ],
    },
    {
      text: "iOS SDK",
      collapsed: false,
      items: [
        { text: "Cài đặt", link: "/ios-sdk/cau-hinh-sdk" },
        { text: "Khởi tạo & Kết nối", link: "/ios-sdk/khoi-tao-sdk" },
        { text: "Cuộc gọi", link: "/ios-sdk/huong-dan-su-dung" },
        { text: "Thông báo đẩy", link: "/ios-sdk/push-notification" },
        { text: "Mã lỗi & Enum", link: "/ios-sdk/ma-loi" },
        { text: "Changelog", link: "/ios-sdk/changelog" },
      ],
    },
    {
      text: "Flutter SDK",
      collapsed: false,
      items: [
        { text: "Hướng dẫn tích hợp", link: "/flutter-sdk/huong-dan-tich-hop" },
      ],
    },
    {
      text: "SDK v2.0 Beta (Staging)",
      collapsed: true,
      items: [
        { text: "Tổng quan & Bắt đầu nhanh", link: "/v2-beta/gioi-thieu" },
        { text: "Web SDK Beta", link: "/v2-beta/web-sdk/bat-dau-nhanh" },
        { text: "Android SDK v2.0 Beta", link: "/v2-beta/android-sdk/cau-hinh-sdk" },
        { text: "iOS SDK v2.0 Beta", link: "/v2-beta/ios-sdk/cau-hinh-sdk" },
      ],
    },
  ];
}

function getBetaSidebar() {
  return [
    {
      text: "SDK v2.0 Beta (Staging)",
      collapsed: false,
      items: [
        { text: "Tổng quan & Bắt đầu nhanh", link: "/v2-beta/gioi-thieu" },
      ],
    },
    {
      text: "Web SDK Beta",
      collapsed: false,
      items: [
        { text: "Bắt đầu nhanh & CDN", link: "/v2-beta/web-sdk/bat-dau-nhanh" },
        { text: "Tích hợp npm", link: "/v2-beta/web-sdk/tich-hop-npm" },
        { text: "Thông báo đẩy", link: "/v2-beta/web-sdk/thong-bao-day" },
        { text: "Tham chiếu API", link: "/v2-beta/web-sdk/tham-chieu-api" },
      ],
    },
    {
      text: "Android SDK v2.0 Beta",
      collapsed: false,
      items: [
        { text: "Cài đặt", link: "/v2-beta/android-sdk/cau-hinh-sdk" },
        { text: "Khởi tạo & Kết nối", link: "/v2-beta/android-sdk/khoi-tao-sdk" },
        { text: "Cuộc gọi", link: "/v2-beta/android-sdk/cuoc-goi" },
        { text: "Phòng họp trực tuyến", link: "/v2-beta/android-sdk/phong-hop" },
        { text: "Thông báo đẩy", link: "/v2-beta/android-sdk/push-notification" },
        { text: "Tùy biến giao diện", link: "/v2-beta/android-sdk/custom-ui" },
        { text: "Mã lỗi & Enum", link: "/v2-beta/android-sdk/ma-loi" },
        { text: "Nâng cấp & Changelog", link: "/v2-beta/android-sdk/changelog" },
      ],
    },
    {
      text: "iOS SDK v2.0 Beta",
      collapsed: false,
      items: [
        { text: "Cài đặt", link: "/v2-beta/ios-sdk/cau-hinh-sdk" },
        { text: "Khởi tạo & Kết nối", link: "/v2-beta/ios-sdk/khoi-tao-sdk" },
        { text: "Cuộc gọi", link: "/v2-beta/ios-sdk/cuoc-goi" },
        { text: "Phòng họp trực tuyến", link: "/v2-beta/ios-sdk/phong-hop" },
        { text: "Thông báo đẩy", link: "/v2-beta/ios-sdk/push-notification" },
        { text: "Tùy biến giao diện", link: "/v2-beta/ios-sdk/custom-ui" },
        { text: "Mã lỗi & Enum", link: "/v2-beta/ios-sdk/ma-loi" },
        { text: "Nâng cấp & Changelog", link: "/v2-beta/ios-sdk/changelog" },
      ],
    },
    {
      text: "Tài liệu Ổn định (Production)",
      collapsed: true,
      items: [
        { text: "Web SDK (1.x)", link: "/web/web-sdk" },
        { text: "Android SDK (1.x)", link: "/android-sdk/cau-hinh-sdk" },
        { text: "iOS SDK (1.x)", link: "/ios-sdk/cau-hinh-sdk" },
      ],
    },
  ];
}
export default defineConfig({
  title: "VBot Documentation",
  description: "Official documentation for VBot",
  head: [
    [
      "link",
      {
        rel: "icon",
        type: "image/png",
        href: "/vbot-documentation/app-logo.png",
      },
    ],
  ],
  base: "/vbot-documentation/",
  themeConfig: {
    docFooter: {
      prev: "Trang trước",
      next: "Trang sau",
    },
    nav: [
      { text: "Trang chủ", link: "/" },
      { text: "SDK v2.0 Beta (Staging)", link: "/v2-beta/gioi-thieu" },
    ],

    sidebar: {
      '/v2-beta/': getBetaSidebar(),
      '/open-api/v2/': getSidebar('v2'),
      '/open-api/v3/': getSidebar('v3'),
      '/': getSidebar('v3')
    },
    outlineTitle: "Mục lục",
    logo: "/app-logo.png",
    search: {
      provider: "local",
      options: {
        translations: {
          button: {
            buttonText: "Tìm kiếm",
            buttonAriaLabel: "Tìm kiếm",
          },
          modal: {
            displayDetails: "Hiển thị danh sách chi tiết",
            resetButtonTitle: "Đặt lại tìm kiếm",
            backButtonTitle: "Đóng tìm kiếm",
            noResultsText: "Không có kết quả",
            footer: {
              selectText: "Chọn",
              selectKeyAriaLabel: "Nhập",
              navigateText: "Điều hướng",
              navigateUpKeyAriaLabel: "Mũi tên lên",
              navigateDownKeyAriaLabel: "Mũi tên xuống",
              closeText: "Đóng",
              closeKeyAriaLabel: "Esc",
            },
          },
        },
      },
    },
  },
  async buildEnd(siteConfig) {
    const fs = await import("node:fs/promises");
    const path = await import("node:path");

    for (const page of siteConfig.pages) {
      try {
        const srcPath = path.resolve(siteConfig.srcDir, page);
        const destPath = path.resolve(siteConfig.outDir, page);
        await fs.mkdir(path.dirname(destPath), { recursive: true });
        await fs.copyFile(srcPath, destPath);
      } catch (err) {
        console.warn(`[buildEnd] Không thể sao chép file markdown: ${page}`, err);
      }
    }
  },
});
