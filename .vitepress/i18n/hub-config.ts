import type { ProductId, VersionTone } from './route-map';

export interface LocalizedText {
  vi: string;
  en: string;
}

export interface VersionMatrixItem {
  productId: ProductId;
  title: LocalizedText;
  subtitle: LocalizedText;
  badge: LocalizedText;
  tone: VersionTone;
  viLink: string;
  enLink: string;
}

export interface HubCardItem {
  title: LocalizedText;
  description: LocalizedText;
  badge?: LocalizedText;
  tone?: VersionTone;
  viLink: string;
  enLink: string;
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

export const HOME_VERSION_MATRIX: VersionMatrixItem[] = [
  {
    productId: 'open-api',
    title: { vi: 'Open API v3', en: 'Open API v3' },
    subtitle: {
      vi: 'X-API-Key · Phiên bản khuyên dùng cho Production',
      en: 'X-API-Key · Recommended Production Release',
    },
    badge: { vi: 'Mới nhất', en: 'Latest' },
    tone: 'stable',
    viLink: '/open-api/v3/introduction.html',
    enLink: '/en/open-api/v3/introduction.html',
  },
  {
    productId: 'open-api',
    title: { vi: 'Open API v2 (Legacy)', en: 'Open API v2 (Legacy)' },
    subtitle: {
      vi: 'OAuth Bearer Token · Hệ thống tích hợp cũ',
      en: 'OAuth Bearer Token · Existing Legacy Integrations',
    },
    badge: { vi: 'Cũ (v2)', en: 'Legacy' },
    tone: 'legacy',
    viLink: '/open-api/v2/introduction.html',
    enLink: '/en/open-api/v2/introduction.html',
  },
  {
    productId: 'web-sdk',
    title: { vi: 'Client SDKs (1.x Stable)', en: 'Client SDKs (1.x Stable)' },
    subtitle: {
      vi: 'Web, Android, iOS & Flutter · Gọi thoại tổng đài Production',
      en: 'Web, Android, iOS & Flutter · Production Contact Center Voice',
    },
    badge: { vi: 'Ổn định', en: 'Stable' },
    tone: 'stable',
    viLink: '/web/web-sdk.html',
    enLink: '/en/web/web-sdk.html',
  },
  {
    productId: 'v2-beta-overview',
    title: { vi: 'Client SDKs (2.0 Beta Staging)', en: 'Client SDKs (2.0 Beta Staging)' },
    subtitle: {
      vi: 'Web, Android & iOS · Gọi video 1-1, Cuộc gọi nhóm & Phòng họp trực tuyến',
      en: 'Web, Android & iOS · 1-on-1 Video, Group Calls & Online Meetings',
    },
    badge: { vi: 'Beta', en: 'Beta' },
    tone: 'beta',
    viLink: '/v2-beta/gioi-thieu.html',
    enLink: '/en/v2-beta/overview.html',
  },
];

export const HOME_PRODUCT_TRACKS: HubTrackSection[] = [
  {
    id: 'backend-integration',
    heading: {
      vi: 'Tích hợp Backend (Open API)',
      en: 'Backend Integration (Open API)',
    },
    subtitle: {
      vi: 'Quản lý khách hàng, thành viên, hotline, chiến dịch gọi tự động và cấp phát token SDK từ máy chủ.',
      en: 'Manage customers, members, hotlines, autocall campaigns, and server-side SDK token provisioning.',
    },
    cards: [
      {
        title: { vi: 'Open API v3', en: 'Open API v3' },
        description: {
          vi: 'Chuẩn REST API hiện tại sử dụng X-API-Key, bổ sung lịch sử tương tác, phiên cuộc gọi và gọi thành viên SDK.',
          en: 'Current REST API standard using X-API-Key, adding action timelines, call sessions, and SDK member dialing.',
        },
        badge: { vi: 'Mới nhất', en: 'Latest' },
        tone: 'stable',
        viLink: '/open-api/v3/introduction.html',
        enLink: '/en/open-api/v3/introduction.html',
      },
      {
        title: { vi: 'Open API v2', en: 'Open API v2' },
        description: {
          vi: 'Phiên bản kế thừa dùng OAuth Bearer Token, duy trì tương thích cho các hệ thống đã triển khai trước đó.',
          en: 'Legacy version using OAuth Bearer Token, maintained for compatibility with earlier backend integrations.',
        },
        badge: { vi: 'Cũ (v2)', en: 'Legacy' },
        tone: 'legacy',
        viLink: '/open-api/v2/introduction.html',
        enLink: '/en/open-api/v2/introduction.html',
      },
      {
        title: { vi: 'Backend Token Provisioning', en: 'Backend Token Provisioning' },
        description: {
          vi: 'Quy trình chuẩn bị hotline, kiểm tra số dư và cấp phát JWT Token SDK an toàn cho Web, Android và iOS.',
          en: 'Server workflow to prepare hotlines, verify balance, and securely issue JWT SDK tokens for Web, Android, and iOS.',
        },
        badge: { vi: 'Dùng chung', en: 'Shared' },
        tone: 'stable',
        viLink: '/web/backend-provisioning.html',
        enLink: '/en/web/backend-provisioning.html',
      },
    ],
  },
  {
    id: 'client-sdks',
    heading: {
      vi: 'Client SDKs (Theo nền tảng)',
      en: 'Client SDKs (By Platform)',
    },
    subtitle: {
      vi: 'Chọn nền tảng ứng dụng của bạn: ổn định 1.x cho tổng đài Production hoặc 2.0 Beta trên Staging.',
      en: 'Pick your application platform: stable 1.x for Production contact center voice or 2.0 Beta on Staging.',
    },
    cards: [
      {
        title: { vi: 'Android SDK', en: 'Android SDK' },
        description: {
          vi: '1.x Ổn định (v1.1.5) cho thoại tổng đài Production; 2.0 Beta (Staging) bổ sung gọi video, Cuộc gọi nhóm và Phòng họp trực tuyến.',
          en: '1.x Stable (v1.1.5) for Production contact center voice; 2.0 Beta (Staging) adds video calls, Group Calls, and Online Meetings.',
        },
        badge: { vi: '1.x Ổn định · 2.0 Beta', en: '1.x Stable · 2.0 Beta' },
        tone: 'stable',
        viLink: '/android-sdk/cau-hinh-sdk.html',
        enLink: '/en/android-sdk/installation.html',
      },
      {
        title: { vi: 'iOS SDK', en: 'iOS SDK' },
        description: {
          vi: '1.x Ổn định (v1.1.11) qua CocoaPods cho thoại Production; 2.0 Beta (Staging) hỗ trợ SwiftPM, gọi video, Cuộc gọi nhóm và Phòng họp.',
          en: '1.x Stable (v1.1.11) via CocoaPods for Production voice; 2.0 Beta (Staging) adds SwiftPM, video calls, Group Calls, and Online Meetings.',
        },
        badge: { vi: '1.x Ổn định · 2.0 Beta', en: '1.x Stable · 2.0 Beta' },
        tone: 'stable',
        viLink: '/ios-sdk/cau-hinh-sdk.html',
        enLink: '/en/ios-sdk/installation.html',
      },
      {
        title: { vi: 'Web SDK', en: 'Web SDK' },
        description: {
          vi: '1.x Ổn định (<vbot-widget> 1.0.12) cho trình duyệt Production; 2.0 Beta (@vbot-meet/* trên Staging) hỗ trợ Cuộc gọi nhóm và Phòng họp.',
          en: '1.x Stable (<vbot-widget> 1.0.12) for Production browsers; 2.0 Beta (@vbot-meet/* on Staging) adds Group Calls and Online Meetings.',
        },
        badge: { vi: '1.x Ổn định · 2.0 Beta', en: '1.x Stable · 2.0 Beta' },
        tone: 'stable',
        viLink: '/web/web-sdk.html',
        enLink: '/en/web/web-sdk.html',
      },
      {
        title: { vi: 'Flutter SDK', en: 'Flutter SDK' },
        description: {
          vi: 'Chỉ khả dụng 1.x Ổn định qua cầu nối gốc Android/iOS (chưa có bản 2.0 Beta). Hỗ trợ gọi tổng đài và lắng nghe sự kiện cuộc gọi.',
          en: 'Available as 1.x Stable only via Android/iOS native bridge (2.0 Beta not yet available). Supports contact center calling and call events.',
        },
        badge: { vi: 'Chỉ 1.x Ổn định', en: '1.x Stable Only' },
        tone: 'stable',
        viLink: '/flutter-sdk/huong-dan-tich-hop.html',
        enLink: '/en/flutter-sdk/integration-guide.html',
      },
    ],
  },
  {
    id: 'widgets-references',
    heading: {
      vi: 'Widgets nhúng & Tài liệu tham chiếu',
      en: 'Embedded Widgets & References',
    },
    subtitle: {
      vi: 'Tiện ích gọi nhanh trên website và tài liệu tra cứu cấu trúc sự kiện Webhook thời gian thực.',
      en: 'Embeddable quick-dial website widgets and real-time Webhook event payload references.',
    },
    cards: [
      {
        title: { vi: 'Quick Dial Widget', en: 'Quick Dial Widget' },
        description: {
          vi: 'Web Component <vbot-quick-dial-widget> hỗ trợ chế độ Popover và Headless, bảo vệ chống bot và tùy biến giao diện.',
          en: 'Web Component <vbot-quick-dial-widget> supporting Popover and Headless modes, bot protection, and custom theming.',
        },
        badge: { vi: 'Widget nhúng', en: 'Embed Widget' },
        tone: 'stable',
        viLink: '/web/web-quick-dial-widget.html',
        enLink: '/en/web/web-quick-dial-widget.html',
      },
      {
        title: { vi: 'Webhooks Reference', en: 'Webhooks Reference' },
        description: {
          vi: 'Hướng dẫn cấu hình endpoint và tra cứu cấu trúc dữ liệu sự kiện cuộc gọi, chiến dịch từ Open API v3.',
          en: 'Endpoint setup guide and payload schemas for real-time call and campaign webhook events in Open API v3.',
        },
        badge: { vi: 'Tham chiếu', en: 'Reference' },
        tone: 'stable',
        viLink: '/open-api/v3/webhooks.html',
        enLink: '/en/open-api/v3/webhooks.html',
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
