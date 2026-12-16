import { fileURLToPath } from "node:url";
import { defineConfig, type DefaultTheme } from "vitepress";
import { VI_TO_EN_PATH_MAP } from "./i18n/route-map";

type LocaleLang = "vi" | "en";

const VI_SIDEBAR_TEXT = {
  introduction: "Giới thiệu",
  changelog: "Changelog",
  authentication: "Xác thực",
  account: "Tài khoản",
  webhooks: "Webhooks",
  customersGroup: "Khách hàng",
  customerManagement: "Quản lý khách hàng",
  customerGroup: "Nhóm khách hàng",
  customerStatus: "Trạng thái khách hàng",
  customerType: "Kiểu khách hàng",
  customerField: "Trường thông tin động",
  actionTimeline: "Lịch sử tương tác",
  membersGroup: "Thành viên",
  memberManagement: "Quản lý thành viên",
  memberSdk: "Tài khoản SDK",
  memberSip: "Tài khoản SIP",
  memberGroupsGroup: "Nhóm thành viên",
  groupManagement: "Quản lý nhóm",
  groupMembers: "Thành viên trong nhóm",
  hotlineGroup: "Hotline",
  hotlineList: "Danh sách hotline",
  hotlineMember: "Hotline thành viên",
  callsGroup: "Cuộc gọi",
  callHistory: "Lịch sử cuộc gọi",
  callSession: "Phiên cuộc gọi",
  autocallGroup: "Gọi tự động",
  createCall: "Tạo cuộc gọi",
  callSdkMembers: "Gọi thành viên SDK",
  campaignCustomField: "Trường tùy chỉnh",
  campaignTemplate: "Kịch bản gọi",
  campaignCdr: "Lịch sử gọi",
  webGroup: "Web",
  webQuickStart: "Bắt đầu nhanh & Cấu hình",
  webReference: "Tham chiếu API & Mã lỗi",
  webFrameworks: "Headless, Theme & Framework",
  backendProvisioning: "Cấu hình Backend (Token)",
  quickDialWidget: "Quick Dial Widget",
  androidSdk: "Android SDK",
  iosSdk: "iOS SDK",
  flutterSdk: "Flutter SDK",
  installation: "Cài đặt",
  initialization: "Khởi tạo & Kết nối",
  calls: "Cuộc gọi",
  pushNotification: "Thông báo đẩy",
  errorCodes: "Mã lỗi & Enum",
  integrationGuide: "Hướng dẫn tích hợp",
  v2Beta: "SDK v2.0 Beta (Staging)",
  overviewQuickStart: "Tổng quan & Bắt đầu nhanh",
  webSdkBeta: "Web SDK Beta",
  androidSdkBeta: "Android SDK v2.0 Beta",
  iosSdkBeta: "iOS SDK v2.0 Beta",
  webBetaQuickStart: "Bắt đầu nhanh & CDN",
  webBetaNpm: "Tích hợp npm",
  apiReference: "Tham chiếu API",
  onlineMeetings: "Phòng họp trực tuyến",
  customUi: "Tùy biến giao diện",
  upgradeChangelog: "Nâng cấp & Changelog",
  stableDocs: "Tài liệu Ổn định (Production)",
  webSdk1x: "Web SDK (1.x)",
  androidSdk1x: "Android SDK (1.x)",
  iosSdk1x: "iOS SDK (1.x)",
} as const;

const EN_SIDEBAR_TEXT: Record<keyof typeof VI_SIDEBAR_TEXT, string> = {
  introduction: "Introduction",
  changelog: "Changelog",
  authentication: "Authentication",
  account: "Account",
  webhooks: "Webhooks",
  customersGroup: "Customers",
  customerManagement: "Customer Management",
  customerGroup: "Customer Groups",
  customerStatus: "Customer Statuses",
  customerType: "Customer Types",
  customerField: "Custom Fields",
  actionTimeline: "Action Timeline",
  membersGroup: "Members",
  memberManagement: "Member Management",
  memberSdk: "SDK Accounts",
  memberSip: "SIP Accounts",
  memberGroupsGroup: "Member Groups",
  groupManagement: "Group Management",
  groupMembers: "Group Members",
  hotlineGroup: "Hotline",
  hotlineList: "Hotline List",
  hotlineMember: "Member Hotlines",
  callsGroup: "Calls",
  callHistory: "Call History",
  callSession: "Call Sessions",
  autocallGroup: "Autocall",
  createCall: "Create Call",
  callSdkMembers: "Call SDK Members",
  campaignCustomField: "Custom Fields",
  campaignTemplate: "Call Templates",
  campaignCdr: "Call Logs",
  webGroup: "Web",
  webQuickStart: "Quick Start & Configuration",
  webReference: "API Reference & Error Codes",
  webFrameworks: "Headless, Theme & Frameworks",
  backendProvisioning: "Backend Provisioning (Token)",
  quickDialWidget: "Quick Dial Widget",
  androidSdk: "Android SDK",
  iosSdk: "iOS SDK",
  flutterSdk: "Flutter SDK",
  installation: "Installation",
  initialization: "Initialization & Connection",
  calls: "Calls",
  pushNotification: "Push Notifications",
  errorCodes: "Error Codes & Enums",
  integrationGuide: "Integration Guide",
  v2Beta: "SDK v2.0 Beta (Staging)",
  overviewQuickStart: "Overview & Quick Start",
  webSdkBeta: "Web SDK Beta",
  androidSdkBeta: "Android SDK v2.0 Beta",
  iosSdkBeta: "iOS SDK v2.0 Beta",
  webBetaQuickStart: "Quick Start & CDN",
  webBetaNpm: "npm Integration",
  apiReference: "API Reference",
  onlineMeetings: "Online Meetings",
  customUi: "Custom UI",
  upgradeChangelog: "Upgrade & Changelog",
  stableDocs: "Stable Documentation (Production)",
  webSdk1x: "Web SDK (1.x)",
  androidSdk1x: "Android SDK (1.x)",
  iosSdk1x: "iOS SDK (1.x)",
};

const SIDEBAR_TEXT = {
  vi: VI_SIDEBAR_TEXT,
  en: EN_SIDEBAR_TEXT,
} as const;

function localeLink(viRelativePath: string, lang: LocaleLang): string {
  const normalized = viRelativePath.replace(/^\/+/, "").replace(/\/+$/, "");
  if (lang === "vi") {
    return normalized ? `/${normalized}` : "/";
  }
  const enPath = VI_TO_EN_PATH_MAP[normalized] ?? normalized;
  return enPath ? `/en/${enPath}` : "/en/";
}

function makeMobileSdk1xItems(
  platform: "android-sdk" | "ios-sdk",
  lang: LocaleLang
): DefaultTheme.SidebarItem[] {
  const t = SIDEBAR_TEXT[lang];
  const link = (slug: string) => localeLink(`${platform}/${slug}`, lang);

  return [
    { text: t.installation, link: link("cau-hinh-sdk") },
    { text: t.initialization, link: link("khoi-tao-sdk") },
    { text: t.calls, link: link("huong-dan-su-dung") },
    { text: t.pushNotification, link: link("push-notification") },
    { text: t.errorCodes, link: link("ma-loi") },
    { text: t.changelog, link: link("changelog") },
  ];
}

function makeMobileSdkBetaItems(
  platform: "android-sdk" | "ios-sdk",
  lang: LocaleLang
): DefaultTheme.SidebarItem[] {
  const t = SIDEBAR_TEXT[lang];
  const link = (slug: string) => localeLink(`v2-beta/${platform}/${slug}`, lang);

  return [
    { text: t.installation, link: link("cau-hinh-sdk") },
    { text: t.initialization, link: link("khoi-tao-sdk") },
    { text: t.calls, link: link("cuoc-goi") },
    { text: t.onlineMeetings, link: link("phong-hop") },
    { text: t.pushNotification, link: link("push-notification") },
    { text: t.customUi, link: link("custom-ui") },
    { text: t.errorCodes, link: link("ma-loi") },
    { text: t.upgradeChangelog, link: link("changelog") },
  ];
}

// https://vitepress.dev/reference/site-config
function getSidebar(
  version: "v2" | "v3",
  lang: LocaleLang
): DefaultTheme.SidebarItem[] {
  const t = SIDEBAR_TEXT[lang];
  const link = (viPath: string) => localeLink(viPath, lang);
  const apiLink = (slug: string) => link(`open-api/${version}/${slug}`);

  return [
    {
      text: `Open API ${version.toUpperCase()}`,
      collapsed: false,
      items: [
        { text: t.introduction, link: apiLink("introduction") },
        { text: t.changelog, link: apiLink("changelog") },
        { text: t.authentication, link: apiLink("authentication") },
        { text: t.account, link: apiLink("account") },
        { text: t.webhooks, link: apiLink("webhooks") },
        {
          text: t.customersGroup,
          collapsed: true,
          items: [
            { text: t.customerManagement, link: apiLink("customers") },
            ...(version === "v2"
              ? [
                  { text: t.customerGroup, link: apiLink("customer-group") },
                  { text: t.customerStatus, link: apiLink("customer-status") },
                  { text: t.customerType, link: apiLink("customer-type") },
                ]
              : []),
            { text: t.customerField, link: apiLink("customer-field") },
            ...(version === "v3"
              ? [{ text: t.actionTimeline, link: apiLink("action-timeline") }]
              : []),
          ],
        },
        {
          text: t.membersGroup,
          collapsed: true,
          items: [
            { text: t.memberManagement, link: apiLink("member") },
            { text: t.memberSdk, link: apiLink("member-sdk") },
            { text: t.memberSip, link: apiLink("member-sip") },
          ],
        },
        {
          text: t.memberGroupsGroup,
          collapsed: true,
          items: [
            { text: t.groupManagement, link: apiLink("group-member") },
            { text: t.groupMembers, link: apiLink("group-member-action") },
          ],
        },
        {
          text: t.hotlineGroup,
          collapsed: true,
          items: [
            { text: t.hotlineList, link: apiLink("hotline") },
            { text: t.hotlineMember, link: apiLink("hotline-member") },
          ],
        },
        {
          text: t.callsGroup,
          collapsed: true,
          items: [
            { text: t.callHistory, link: apiLink("call-transaction") },
            ...(version === "v3"
              ? [{ text: t.callSession, link: apiLink("call-session") }]
              : []),
          ],
        },
        {
          text: t.autocallGroup,
          collapsed: true,
          items: [
            { text: t.createCall, link: apiLink("campaign-call") },
            ...(version === "v3"
              ? [
                  {
                    text: t.callSdkMembers,
                    link: apiLink("campaign-sdk-member"),
                  },
                ]
              : []),
            {
              text: t.campaignCustomField,
              link: apiLink("campaign-custom-field"),
            },
            { text: t.campaignTemplate, link: apiLink("campaign-template") },
            { text: t.campaignCdr, link: apiLink("campaign-cdr") },
          ],
        },
      ],
    },
    {
      text: t.webGroup,
      collapsed: false,
      items: [
        { text: t.webQuickStart, link: link("web/web-sdk") },
        { text: t.webReference, link: link("web/web-sdk-reference") },
        { text: t.webFrameworks, link: link("web/web-sdk-frameworks") },
        { text: t.backendProvisioning, link: link("web/backend-provisioning") },
        { text: t.quickDialWidget, link: link("web/web-quick-dial-widget") },
        { text: t.changelog, link: link("web/changelog") },
      ],
    },
    {
      text: t.androidSdk,
      collapsed: false,
      items: makeMobileSdk1xItems("android-sdk", lang),
    },
    {
      text: t.iosSdk,
      collapsed: false,
      items: makeMobileSdk1xItems("ios-sdk", lang),
    },
    {
      text: t.flutterSdk,
      collapsed: false,
      items: [
        {
          text: t.integrationGuide,
          link: link("flutter-sdk/huong-dan-tich-hop"),
        },
      ],
    },
    {
      text: t.v2Beta,
      collapsed: true,
      items: [
        { text: t.overviewQuickStart, link: link("v2-beta/gioi-thieu") },
        { text: t.webSdkBeta, link: link("v2-beta/web-sdk/bat-dau-nhanh") },
        {
          text: t.androidSdkBeta,
          link: link("v2-beta/android-sdk/cau-hinh-sdk"),
        },
        { text: t.iosSdkBeta, link: link("v2-beta/ios-sdk/cau-hinh-sdk") },
      ],
    },
  ];
}

function getBetaSidebar(lang: LocaleLang): DefaultTheme.SidebarItem[] {
  const t = SIDEBAR_TEXT[lang];
  const link = (viPath: string) => localeLink(viPath, lang);

  return [
    {
      text: t.v2Beta,
      collapsed: false,
      items: [
        { text: t.overviewQuickStart, link: link("v2-beta/gioi-thieu") },
      ],
    },
    {
      text: t.webSdkBeta,
      collapsed: false,
      items: [
        { text: t.webBetaQuickStart, link: link("v2-beta/web-sdk/bat-dau-nhanh") },
        { text: t.webBetaNpm, link: link("v2-beta/web-sdk/tich-hop-npm") },
        { text: t.pushNotification, link: link("v2-beta/web-sdk/thong-bao-day") },
        { text: t.apiReference, link: link("v2-beta/web-sdk/tham-chieu-api") },
      ],
    },
    {
      text: t.androidSdkBeta,
      collapsed: false,
      items: makeMobileSdkBetaItems("android-sdk", lang),
    },
    {
      text: t.iosSdkBeta,
      collapsed: false,
      items: makeMobileSdkBetaItems("ios-sdk", lang),
    },
    {
      text: t.stableDocs,
      collapsed: true,
      items: [
        { text: t.webSdk1x, link: link("web/web-sdk") },
        { text: t.androidSdk1x, link: link("android-sdk/cau-hinh-sdk") },
        { text: t.iosSdk1x, link: link("ios-sdk/cau-hinh-sdk") },
      ],
    },
  ];
}

export default defineConfig({
  title: "VBot Documentation",
  description: "Tài liệu kỹ thuật chính thức của VBot",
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
  srcExclude: [
    "AGENTS.md",
    "README.md",
    "docs/**",
    "api-examples.md",
    "markdown-examples.md",
  ],
  locales: {
    root: {
      label: "Tiếng Việt",
      lang: "vi-VN",
      title: "VBot Documentation",
      description: "Tài liệu kỹ thuật chính thức của VBot",
      themeConfig: {
        docFooter: {
          prev: "Trang trước",
          next: "Trang sau",
        },
        nav: [
          { text: "Trang chủ", link: localeLink("", "vi") },
          {
            text: "SDK v2.0 Beta (Staging)",
            link: localeLink("v2-beta/gioi-thieu", "vi"),
          },
        ],
        sidebar: {
          "/v2-beta/": getBetaSidebar("vi"),
          "/open-api/v2/": getSidebar("v2", "vi"),
          "/open-api/v3/": getSidebar("v3", "vi"),
          "/": getSidebar("v3", "vi"),
        },
        outlineTitle: "Mục lục",
        langMenuLabel: "Đổi ngôn ngữ",
        returnToTopLabel: "Về đầu trang",
        sidebarMenuLabel: "Danh mục",
        darkModeSwitchLabel: "Giao diện",
      },
    },
    en: {
      label: "English",
      lang: "en-US",
      link: "/en/",
      title: "VBot Documentation",
      description: "Official technical documentation for VBot",
      themeConfig: {
        docFooter: {
          prev: "Previous page",
          next: "Next page",
        },
        nav: [
          { text: "Home", link: localeLink("", "en") },
          {
            text: "SDK v2.0 Beta (Staging)",
            link: localeLink("v2-beta/gioi-thieu", "en"),
          },
        ],
        sidebar: {
          "/en/v2-beta/": getBetaSidebar("en"),
          "/en/open-api/v2/": getSidebar("v2", "en"),
          "/en/open-api/v3/": getSidebar("v3", "en"),
          "/en/": getSidebar("v3", "en"),
        },
        outlineTitle: "On this page",
        langMenuLabel: "Change language",
        returnToTopLabel: "Return to top",
        sidebarMenuLabel: "Menu",
        darkModeSwitchLabel: "Appearance",
      },
    },
  },
  themeConfig: {
    logo: "/app-logo.png",
    search: {
      provider: "local",
      options: {
        locales: {
          root: {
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
          en: {
            translations: {
              button: {
                buttonText: "Search",
                buttonAriaLabel: "Search",
              },
              modal: {
                displayDetails: "Display detailed list",
                resetButtonTitle: "Reset search",
                backButtonTitle: "Close search",
                noResultsText: "No results for",
                footer: {
                  selectText: "to select",
                  selectKeyAriaLabel: "enter",
                  navigateText: "to navigate",
                  navigateUpKeyAriaLabel: "up arrow",
                  navigateDownKeyAriaLabel: "down arrow",
                  closeText: "to close",
                  closeKeyAriaLabel: "escape",
                },
              },
            },
          },
        },
      },
    },
  },
  vite: {
    plugins: [
      {
        name: "vbot-custom-langs",
        enforce: "pre",
        resolveId(source, importer) {
          if (
            importer?.includes("vitepress") &&
            /[/\\]composables[/\\]langs(\.js)?$/.test(source)
          ) {
            return fileURLToPath(
              new URL("./theme/composables/langs.ts", import.meta.url)
            );
          }
        },
      },
    ],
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
