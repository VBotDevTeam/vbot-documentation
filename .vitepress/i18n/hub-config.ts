import type { ProductId, VersionTone } from './route-map';

export interface LocalizedText {
  vi: string;
  en: string;
}

export interface HubVersionLink {
  label: LocalizedText;
  tone?: VersionTone;
  viLink: string;
  enLink: string;
}

export interface HubCardItem {
  title: LocalizedText;
  description: LocalizedText;
  viLink: string;
  enLink: string;
  versionLinks?: HubVersionLink[];
}

export interface HubTrackSection {
  id: string;
  heading: LocalizedText;
  subtitle: LocalizedText;
  cards: HubCardItem[];
}

export interface CrossLinkGroup {
  title: LocalizedText;
  items: {
    text: LocalizedText;
    viLink: string;
    enLink: string;
  }[];
}

export const HOME_PRODUCT_TRACKS: HubTrackSection[] = [
  {
    id: 'backend-integration',
    heading: {
      vi: 'Backend & Tích hợp Hệ thống',
      en: 'Backend & Integrations',
    },
    subtitle: {
      vi: 'Kết nối REST API, nhận sự kiện máy chủ theo thời gian thực và nhúng tiện ích gọi nhanh.',
      en: 'Connect REST APIs, receive real-time webhook events, and embed browser calling tools.',
    },
    cards: [
      {
        title: { vi: 'Open API', en: 'Open API' },
        description: {
          vi: 'Quản lý khách hàng, hotline, chiến dịch gọi tự động và dữ liệu cuộc gọi.',
          en: 'Manage customers, hotlines, outbound campaigns, and call records.',
        },
        viLink: '/open-api/v3/introduction.html',
        enLink: '/en/open-api/v3/introduction.html',
        versionLinks: [
          {
            label: { vi: 'v3', en: 'v3' },
            tone: 'stable',
            viLink: '/open-api/v3/introduction.html',
            enLink: '/en/open-api/v3/introduction.html',
          },
          {
            label: { vi: 'v2', en: 'v2' },
            tone: 'legacy',
            viLink: '/open-api/v2/introduction.html',
            enLink: '/en/open-api/v2/introduction.html',
          },
        ],
      },
      {
        title: { vi: 'Webhooks', en: 'Webhooks' },
        description: {
          vi: 'Nhận thông báo sự kiện cuộc gọi và chiến dịch gửi về máy chủ của bạn.',
          en: 'Receive real-time call and campaign notifications on your server.',
        },
        viLink: '/open-api/v3/webhooks.html',
        enLink: '/en/open-api/v3/webhooks.html',
      },
      {
        title: { vi: 'Cấp Token SDK', en: 'SDK Token Provisioning' },
        description: {
          vi: 'Cấp phiên xác thực an toàn từ backend cho các ứng dụng khách.',
          en: 'Issue secure authentication tokens from your backend for client apps.',
        },
        viLink: '/web/backend-provisioning.html',
        enLink: '/en/web/backend-provisioning.html',
      },
      {
        title: { vi: 'Quick Dial Widget', en: 'Quick Dial Widget' },
        description: {
          vi: 'Nhúng nút gọi nhanh trực tiếp lên website với một thẻ HTML duy nhất.',
          en: 'Embed a click-to-call dial widget on any site with a single HTML tag.',
        },
        viLink: '/web/web-quick-dial-widget.html',
        enLink: '/en/web/web-quick-dial-widget.html',
      },
    ],
  },
  {
    id: 'client-sdks',
    heading: {
      vi: 'Client SDKs',
      en: 'Client SDKs',
    },
    subtitle: {
      vi: 'Thư viện nghe gọi thoại 1.x cho tổng đài và 2.0 Beta hỗ trợ video, cuộc gọi nhóm, phòng họp.',
      en: 'Client libraries for contact center voice (1.x) and video, group calls, and online meetings (2.0 Beta).',
    },
    cards: [
      {
        title: { vi: 'Web SDK', en: 'Web SDK' },
        description: {
          vi: 'Nhúng tính năng nghe gọi và cuộc gọi nhóm trực tiếp trên trình duyệt.',
          en: 'Embed voice calling and group calls directly in modern web browsers.',
        },
        viLink: '/web/web-sdk.html',
        enLink: '/en/web/web-sdk.html',
        versionLinks: [
          {
            label: { vi: '1.x', en: '1.x' },
            tone: 'stable',
            viLink: '/web/web-sdk.html',
            enLink: '/en/web/web-sdk.html',
          },
          {
            label: { vi: '2.0 Beta', en: '2.0 Beta' },
            tone: 'beta',
            viLink: '/v2-beta/web-sdk/bat-dau-nhanh.html',
            enLink: '/en/v2-beta/web-sdk/quick-start.html',
          },
        ],
      },
      {
        title: { vi: 'Android SDK', en: 'Android SDK' },
        description: {
          vi: 'Tích hợp gọi thoại, video, cuộc gọi nhóm và phòng họp trên Android.',
          en: 'Integrate voice, video calling, group calls, and meetings on Android.',
        },
        viLink: '/android-sdk/cau-hinh-sdk.html',
        enLink: '/en/android-sdk/installation.html',
        versionLinks: [
          {
            label: { vi: '1.x', en: '1.x' },
            tone: 'stable',
            viLink: '/android-sdk/cau-hinh-sdk.html',
            enLink: '/en/android-sdk/installation.html',
          },
          {
            label: { vi: '2.0 Beta', en: '2.0 Beta' },
            tone: 'beta',
            viLink: '/v2-beta/android-sdk/cau-hinh-sdk.html',
            enLink: '/en/v2-beta/android-sdk/installation.html',
          },
        ],
      },
      {
        title: { vi: 'iOS SDK', en: 'iOS SDK' },
        description: {
          vi: 'Tích hợp gọi thoại, video, cuộc gọi nhóm và phòng họp trên iPhone, iPad.',
          en: 'Integrate voice, video calling, group calls, and meetings on iPhone and iPad.',
        },
        viLink: '/ios-sdk/cau-hinh-sdk.html',
        enLink: '/en/ios-sdk/installation.html',
        versionLinks: [
          {
            label: { vi: '1.x', en: '1.x' },
            tone: 'stable',
            viLink: '/ios-sdk/cau-hinh-sdk.html',
            enLink: '/en/ios-sdk/installation.html',
          },
          {
            label: { vi: '2.0 Beta', en: '2.0 Beta' },
            tone: 'beta',
            viLink: '/v2-beta/ios-sdk/cau-hinh-sdk.html',
            enLink: '/en/v2-beta/ios-sdk/installation.html',
          },
        ],
      },
      {
        title: { vi: 'Flutter SDK', en: 'Flutter SDK' },
        description: {
          vi: 'Cầu nối đa nền tảng gọi thoại tổng đài cho Android và iOS.',
          en: 'Cross-platform native bridge for contact center calling on Android and iOS.',
        },
        viLink: '/flutter-sdk/huong-dan-tich-hop.html',
        enLink: '/en/flutter-sdk/integration-guide.html',
        versionLinks: [
          {
            label: { vi: '1.x', en: '1.x' },
            tone: 'stable',
            viLink: '/flutter-sdk/huong-dan-tich-hop.html',
            enLink: '/en/flutter-sdk/integration-guide.html',
          },
        ],
      },
    ],
  },
];

const PLATFORM_STABLE_LINKS: {
  id: Extract<ProductId, 'web-sdk' | 'android-sdk' | 'ios-sdk' | 'flutter-sdk'>;
  text: LocalizedText;
  viLink: string;
  enLink: string;
}[] = [
  {
    id: 'web-sdk',
    text: { vi: 'Web SDK (1.x)', en: 'Web SDK (1.x)' },
    viLink: '/web/web-sdk.html',
    enLink: '/en/web/web-sdk.html',
  },
  {
    id: 'android-sdk',
    text: { vi: 'Android SDK (1.x)', en: 'Android SDK (1.x)' },
    viLink: '/android-sdk/cau-hinh-sdk.html',
    enLink: '/en/android-sdk/installation.html',
  },
  {
    id: 'ios-sdk',
    text: { vi: 'iOS SDK (1.x)', en: 'iOS SDK (1.x)' },
    viLink: '/ios-sdk/cau-hinh-sdk.html',
    enLink: '/en/ios-sdk/installation.html',
  },
  {
    id: 'flutter-sdk',
    text: { vi: 'Flutter SDK (1.x)', en: 'Flutter SDK (1.x)' },
    viLink: '/flutter-sdk/huong-dan-tich-hop.html',
    enLink: '/en/flutter-sdk/integration-guide.html',
  },
];

export function getSidebarCrossLinks(productId: ProductId): CrossLinkGroup[] {
  if (productId === 'v2-beta-overview') {
    return [
      {
        title: { vi: 'Thiết lập dùng chung', en: 'Shared Setup' },
        items: [
          {
            text: { vi: 'Backend Token Provisioning', en: 'Backend Token Provisioning' },
            viLink: '/web/backend-provisioning.html',
            enLink: '/en/web/backend-provisioning.html',
          },
        ],
      },
      {
        title: { vi: 'Chuyển nhanh nền tảng (2.0 Beta)', en: 'Quick Switch Platform (2.0 Beta)' },
        items: [
          {
            text: { vi: 'Web SDK Beta', en: 'Web SDK Beta' },
            viLink: '/v2-beta/web-sdk/bat-dau-nhanh.html',
            enLink: '/en/v2-beta/web-sdk/quick-start.html',
          },
          {
            text: { vi: 'Android SDK v2.0 Beta', en: 'Android SDK v2.0 Beta' },
            viLink: '/v2-beta/android-sdk/cau-hinh-sdk.html',
            enLink: '/en/v2-beta/android-sdk/installation.html',
          },
          {
            text: { vi: 'iOS SDK v2.0 Beta', en: 'iOS SDK v2.0 Beta' },
            viLink: '/v2-beta/ios-sdk/cau-hinh-sdk.html',
            enLink: '/en/v2-beta/ios-sdk/installation.html',
          },
          {
            text: { vi: 'Flutter SDK (Chỉ 1.x)', en: 'Flutter SDK (1.x Only)' },
            viLink: '/flutter-sdk/huong-dan-tich-hop.html',
            enLink: '/en/flutter-sdk/integration-guide.html',
          },
        ],
      },
    ];
  }

  if (
    productId === 'android-sdk' ||
    productId === 'ios-sdk' ||
    productId === 'web-sdk' ||
    productId === 'flutter-sdk'
  ) {
    return [
      {
        title: { vi: 'Thiết lập dùng chung', en: 'Shared Setup' },
        items: [
          {
            text: { vi: 'Backend Token Provisioning', en: 'Backend Token Provisioning' },
            viLink: '/web/backend-provisioning.html',
            enLink: '/en/web/backend-provisioning.html',
          },
          {
            text: { vi: 'SDK v2.0 Beta (Staging)', en: 'SDK v2.0 Beta (Staging)' },
            viLink: '/v2-beta/gioi-thieu.html',
            enLink: '/en/v2-beta/overview.html',
          },
        ],
      },
      {
        title: { vi: 'Chuyển nhanh nền tảng', en: 'Quick Switch Platform' },
        items: PLATFORM_STABLE_LINKS.filter((item) => item.id !== productId).map(
          ({ text, viLink, enLink }) => ({
            text,
            viLink,
            enLink,
          })
        ),
      },
    ];
  }

  if (productId === 'open-api') {
    return [
      {
        title: { vi: 'Liên kết nhanh', en: 'Quick Links' },
        items: [
          {
            text: { vi: 'Webhooks Reference', en: 'Webhooks Reference' },
            viLink: '/open-api/v3/webhooks.html',
            enLink: '/en/open-api/v3/webhooks.html',
          },
          {
            text: { vi: 'Backend Token Provisioning', en: 'Backend Token Provisioning' },
            viLink: '/web/backend-provisioning.html',
            enLink: '/en/web/backend-provisioning.html',
          },
        ],
      },
    ];
  }

  return [
    {
      title: { vi: 'Tài liệu liên quan', en: 'Related Documentation' },
      items: [
        {
          text: { vi: 'Open API v3', en: 'Open API v3' },
          viLink: '/open-api/v3/introduction.html',
          enLink: '/en/open-api/v3/introduction.html',
        },
        ...PLATFORM_STABLE_LINKS.map(({ text, viLink, enLink }) => ({
          text,
          viLink,
          enLink,
        })),
        {
          text: { vi: 'SDK v2.0 Beta (Staging)', en: 'SDK v2.0 Beta (Staging)' },
          viLink: '/v2-beta/gioi-thieu.html',
          enLink: '/en/v2-beta/overview.html',
        },
      ],
    },
  ];
}
