export const VI_TO_EN_PATH_MAP: Record<string, string> = {
  'android-sdk/cau-hinh-sdk': 'android-sdk/installation',
  'android-sdk/khoi-tao-sdk': 'android-sdk/initialization',
  'android-sdk/huong-dan-su-dung': 'android-sdk/calls',
  'android-sdk/ma-loi': 'android-sdk/error-codes',
  'ios-sdk/cau-hinh-sdk': 'ios-sdk/installation',
  'ios-sdk/khoi-tao-sdk': 'ios-sdk/initialization',
  'ios-sdk/huong-dan-su-dung': 'ios-sdk/calls',
  'ios-sdk/ma-loi': 'ios-sdk/error-codes',
  'flutter-sdk/huong-dan-tich-hop': 'flutter-sdk/integration-guide',
  'v2-beta/gioi-thieu': 'v2-beta/overview',
  'v2-beta/web-sdk/bat-dau-nhanh': 'v2-beta/web-sdk/quick-start',
  'v2-beta/web-sdk/tich-hop-npm': 'v2-beta/web-sdk/npm-integration',
  'v2-beta/web-sdk/thong-bao-day': 'v2-beta/web-sdk/push-notifications',
  'v2-beta/web-sdk/tham-chieu-api': 'v2-beta/web-sdk/api-reference',
  'v2-beta/android-sdk/cau-hinh-sdk': 'v2-beta/android-sdk/installation',
  'v2-beta/android-sdk/khoi-tao-sdk': 'v2-beta/android-sdk/initialization',
  'v2-beta/android-sdk/cuoc-goi': 'v2-beta/android-sdk/calls',
  'v2-beta/android-sdk/phong-hop': 'v2-beta/android-sdk/meetings',
  'v2-beta/android-sdk/ma-loi': 'v2-beta/android-sdk/error-codes',
  'v2-beta/ios-sdk/cau-hinh-sdk': 'v2-beta/ios-sdk/installation',
  'v2-beta/ios-sdk/khoi-tao-sdk': 'v2-beta/ios-sdk/initialization',
  'v2-beta/ios-sdk/cuoc-goi': 'v2-beta/ios-sdk/calls',
  'v2-beta/ios-sdk/phong-hop': 'v2-beta/ios-sdk/meetings',
  'v2-beta/ios-sdk/ma-loi': 'v2-beta/ios-sdk/error-codes',
};

export const EN_TO_VI_PATH_MAP: Record<string, string> = Object.fromEntries(
  Object.entries(VI_TO_EN_PATH_MAP).map(([vi, en]) => [en, vi])
);

export const UNTRANSLATED_VI_PATHS: Set<string> = new Set([
  'open-api/v2/campaign-v2',
  'open-api/v3/campaign-v2',
  'open-api/v3/customer-group',
  'open-api/v3/customer-status',
  'open-api/v3/customer-type',
  'web/web-phone',
  'webhook_sample_payload',
]);

export const OPEN_API_V3_ONLY_SLUGS: Set<string> = new Set([
  'action-timeline',
  'call-session',
  'campaign-sdk-member',
]);

export const OPEN_API_V2_ONLY_SLUGS: Set<string> = new Set([
  'customer-group',
  'customer-status',
  'customer-type',
]);

const BASE_PREFIX = '/vbot-documentation';

function splitQueryAndHash(rawPath: string): { pathname: string; suffix: string } {
  const queryIndex = rawPath.indexOf('?');
  const hashIndex = rawPath.indexOf('#');
  let splitIndex = -1;

  if (queryIndex !== -1 && hashIndex !== -1) {
    splitIndex = Math.min(queryIndex, hashIndex);
  } else if (queryIndex !== -1) {
    splitIndex = queryIndex;
  } else if (hashIndex !== -1) {
    splitIndex = hashIndex;
  }

  if (splitIndex === -1) {
    return { pathname: rawPath, suffix: '' };
  }

  return {
    pathname: rawPath.slice(0, splitIndex),
    suffix: rawPath.slice(splitIndex),
  };
}

function normalizeDocPath(rawPath: string): { normalized: string; suffix: string } {
  const { pathname: initialPathname, suffix } = splitQueryAndHash(rawPath.trim());
  let pathname = initialPathname;

  if (pathname === BASE_PREFIX) {
    pathname = '';
  } else if (pathname.startsWith(`${BASE_PREFIX}/`)) {
    pathname = pathname.slice(BASE_PREFIX.length);
  }

  pathname = pathname.replace(/^\/+/, '').replace(/\/+$/, '');

  if (pathname === 'en') {
    pathname = '';
  } else if (pathname.startsWith('en/')) {
    pathname = pathname.slice(3);
  }

  pathname = pathname.replace(/\.(md|html)$/, '').replace(/\/+$/, '');

  if (pathname === 'index') {
    pathname = '';
  }

  return { normalized: pathname, suffix };
}

export function resolveLocalePath(
  relativePath: string,
  targetLocale: 'root' | 'en',
  cleanUrls = false
): string {
  const { normalized, suffix } = normalizeDocPath(relativePath);

  if (targetLocale === 'en' && UNTRANSLATED_VI_PATHS.has(normalized)) {
    return '/en/';
  }

  const mapped =
    targetLocale === 'en'
      ? (VI_TO_EN_PATH_MAP[normalized] ?? normalized)
      : (EN_TO_VI_PATH_MAP[normalized] ?? normalized);

  const prefix = targetLocale === 'en' ? '/en/' : '/';

  if (mapped === '') {
    return `${prefix}${suffix}`;
  }

  const ext = cleanUrls ? '' : '.html';
  return `${prefix}${mapped}${ext}${suffix}`;
}

export function resolveOpenApiVersionPath(
  currentPath: string,
  targetVersion: 'v2' | 'v3',
  localeIndex: string,
  cleanUrls = false
): string {
  const { normalized } = normalizeDocPath(currentPath);
  const match = normalized.match(/^open-api\/v[23]\/(.+)$/);
  const slug = match ? match[1] : 'introduction';

  let targetSlug = slug;
  if (targetVersion === 'v2' && OPEN_API_V3_ONLY_SLUGS.has(slug)) {
    targetSlug = 'introduction';
  } else if (targetVersion === 'v3' && OPEN_API_V2_ONLY_SLUGS.has(slug)) {
    targetSlug = 'customers';
  }

  const localePrefix = localeIndex === 'en' ? '/en' : '';
  const ext = cleanUrls ? '' : '.html';
  return `${localePrefix}/open-api/${targetVersion}/${targetSlug}${ext}`;
}

export type ProductId =
  | 'open-api'
  | 'android-sdk'
  | 'ios-sdk'
  | 'web-sdk'
  | 'flutter-sdk'
  | 'v2-beta-overview'
  | 'shared-provisioning'
  | 'widgets';

export type VersionTone = 'stable' | 'beta' | 'legacy' | 'archived';

export interface ProductVersionMeta {
  id: string;
  label: string;
  badge: { vi: string; en: string; tone: VersionTone };
  subtitle: { vi: string; en: string };
}

export interface ProductContextConfig {
  id: ProductId;
  category: { vi: string; en: string };
  name: { vi: string; en: string };
  scopeLabel: { vi: string; en: string };
  versions: ProductVersionMeta[];
}

export interface ResolvedProductContext {
  productId: ProductId;
  activeVersionId: string;
  contextConfig: ProductContextConfig;
}

export const PRODUCT_CONTEXTS: Record<ProductId, ProductContextConfig> = {
  'open-api': {
    id: 'open-api',
    category: { vi: 'Open API', en: 'Open API' },
    name: { vi: 'Open API', en: 'Open API' },
    scopeLabel: { vi: 'Backend REST API', en: 'Backend REST API' },
    versions: [
      {
        id: 'v3',
        label: 'v3',
        badge: { vi: 'Mới nhất', en: 'Latest', tone: 'stable' },
        subtitle: { vi: 'X-API-Key · Khuyên dùng', en: 'X-API-Key · Recommended' },
      },
      {
        id: 'v2',
        label: 'v2',
        badge: { vi: 'Cũ (v2)', en: 'Legacy', tone: 'legacy' },
        subtitle: { vi: 'OAuth Bearer Token', en: 'OAuth Bearer Token' },
      },
    ],
  },
  'android-sdk': {
    id: 'android-sdk',
    category: { vi: 'SDKs', en: 'SDKs' },
    name: { vi: 'Android SDK', en: 'Android SDK' },
    scopeLabel: { vi: 'Android Native', en: 'Android Native' },
    versions: [
      {
        id: '2.0-beta',
        label: 'v2.0 Beta',
        badge: { vi: 'Beta', en: 'Beta', tone: 'beta' },
        subtitle: { vi: 'v2.0.0 · Call & Meet (Staging)', en: 'v2.0.0 · Call & Meet (Staging)' },
      },
      {
        id: '1.x',
        label: 'v1.x',
        badge: { vi: 'Ổn định', en: 'Stable', tone: 'stable' },
        subtitle: { vi: 'v1.1.5 · Voice Production', en: 'v1.1.5 · Voice Production' },
      },
    ],
  },
  'ios-sdk': {
    id: 'ios-sdk',
    category: { vi: 'SDKs', en: 'SDKs' },
    name: { vi: 'iOS SDK', en: 'iOS SDK' },
    scopeLabel: { vi: 'iOS Native', en: 'iOS Native' },
    versions: [
      {
        id: '2.0-beta',
        label: 'v2.0 Beta',
        badge: { vi: 'Beta', en: 'Beta', tone: 'beta' },
        subtitle: { vi: 'v2.0.0 · Call & Meet (Staging)', en: 'v2.0.0 · Call & Meet (Staging)' },
      },
      {
        id: '1.x',
        label: 'v1.x',
        badge: { vi: 'Ổn định', en: 'Stable', tone: 'stable' },
        subtitle: { vi: 'v1.1.11 · Voice Production', en: 'v1.1.11 · Voice Production' },
      },
    ],
  },
  'web-sdk': {
    id: 'web-sdk',
    category: { vi: 'SDKs', en: 'SDKs' },
    name: { vi: 'Web SDK', en: 'Web SDK' },
    scopeLabel: { vi: 'Browser & JS', en: 'Browser & JS' },
    versions: [
      {
        id: '2.0-beta',
        label: 'v2.0 Beta',
        badge: { vi: 'Beta', en: 'Beta', tone: 'beta' },
        subtitle: { vi: '@vbot-meet/* 0.1.1 (Staging)', en: '@vbot-meet/* 0.1.1 (Staging)' },
      },
      {
        id: '1.x',
        label: 'v1.x',
        badge: { vi: 'Ổn định', en: 'Stable', tone: 'stable' },
        subtitle: { vi: '<vbot-widget> 1.0.12 (Prod)', en: '<vbot-widget> 1.0.12 (Prod)' },
      },
    ],
  },
  'flutter-sdk': {
    id: 'flutter-sdk',
    category: { vi: 'SDKs', en: 'SDKs' },
    name: { vi: 'Flutter SDK', en: 'Flutter SDK' },
    scopeLabel: { vi: 'Cross-Platform', en: 'Cross-Platform' },
    versions: [
      {
        id: '1.x',
        label: 'v1.x',
        badge: { vi: 'Ổn định', en: 'Stable', tone: 'stable' },
        subtitle: { vi: 'MethodChannel · 1.x Native Bridge', en: 'MethodChannel · 1.x Native Bridge' },
      },
    ],
  },
  'v2-beta-overview': {
    id: 'v2-beta-overview',
    category: { vi: 'SDKs', en: 'SDKs' },
    name: { vi: 'Tổng quan v2.0 Beta', en: 'v2.0 Beta Overview' },
    scopeLabel: { vi: 'Staging Preview', en: 'Staging Preview' },
    versions: [
      {
        id: '2.0-beta',
        label: 'v2.0 Beta',
        badge: { vi: 'Beta (Staging)', en: 'Staging Beta', tone: 'beta' },
        subtitle: { vi: 'v2.0.0 SDK Preview', en: 'v2.0.0 SDK Preview' },
      },
    ],
  },
  'shared-provisioning': {
    id: 'shared-provisioning',
    category: { vi: 'Shared API', en: 'Shared API' },
    name: { vi: 'Backend Token API', en: 'Backend Token API' },
    scopeLabel: { vi: 'Token & Hotline', en: 'Token & Hotline' },
    versions: [
      {
        id: 'shared',
        label: 'Shared',
        badge: { vi: 'Dùng chung', en: 'Shared', tone: 'stable' },
        subtitle: { vi: '1.x & v2.0 Beta Token Setup', en: '1.x & v2.0 Beta Token Setup' },
      },
    ],
  },
  widgets: {
    id: 'widgets',
    category: { vi: 'Widgets', en: 'Widgets' },
    name: { vi: 'Widgets', en: 'Widgets' },
    scopeLabel: { vi: 'Embed Widget', en: 'Embed Widget' },
    versions: [
      {
        id: 'widget',
        label: 'Widget',
        badge: { vi: 'Tiện ích nhúng', en: 'Widget', tone: 'stable' },
        subtitle: { vi: 'Quick Dial & Web Plugin', en: 'Quick Dial & Web Plugin' },
      },
    ],
  },
};

const MOBILE_V1_TO_V2_SLUG_MAP: Record<string, string> = {
  'cau-hinh-sdk': 'cau-hinh-sdk',
  'khoi-tao-sdk': 'khoi-tao-sdk',
  'huong-dan-su-dung': 'cuoc-goi',
  'push-notification': 'push-notification',
  'ma-loi': 'ma-loi',
  changelog: 'changelog',
};

const MOBILE_V2_TO_V1_SLUG_MAP: Record<string, string> = {
  'cau-hinh-sdk': 'cau-hinh-sdk',
  'khoi-tao-sdk': 'khoi-tao-sdk',
  'cuoc-goi': 'huong-dan-su-dung',
  'push-notification': 'push-notification',
  'ma-loi': 'ma-loi',
  changelog: 'changelog',
};

const WEB_V1_TO_V2_PATH_MAP: Record<string, string> = {
  'web/web-sdk': 'v2-beta/web-sdk/bat-dau-nhanh',
  'web/web-sdk-reference': 'v2-beta/web-sdk/tham-chieu-api',
  'web/web-sdk-frameworks': 'v2-beta/web-sdk/tich-hop-npm',
};

const WEB_V2_TO_V1_PATH_MAP: Record<string, string> = {
  'v2-beta/web-sdk/bat-dau-nhanh': 'web/web-sdk',
  'v2-beta/web-sdk/tham-chieu-api': 'web/web-sdk-reference',
  'v2-beta/web-sdk/tich-hop-npm': 'web/web-sdk-frameworks',
};

function toCanonicalViPath(currentPath: string): string {
  const { normalized } = normalizeDocPath(currentPath);
  return EN_TO_VI_PATH_MAP[normalized] ?? normalized;
}

function makeResolvedContext(productId: ProductId, activeVersionId: string): ResolvedProductContext {
  return {
    productId,
    activeVersionId,
    contextConfig: PRODUCT_CONTEXTS[productId],
  };
}

export function resolveProductContext(currentPath: string): ResolvedProductContext | null {
  const canonicalViPath = toCanonicalViPath(currentPath);
  if (!canonicalViPath) {
    return null;
  }

  if (canonicalViPath === 'web/web-quick-dial-widget' || canonicalViPath === 'web/web-phone') {
    return makeResolvedContext('widgets', 'widget');
  }
  if (canonicalViPath === 'web/backend-provisioning') {
    return makeResolvedContext('shared-provisioning', 'shared');
  }
  if (canonicalViPath.startsWith('web/')) {
    return makeResolvedContext('web-sdk', '1.x');
  }
  if (canonicalViPath.startsWith('v2-beta/web-sdk/')) {
    return makeResolvedContext('web-sdk', '2.0-beta');
  }
  if (canonicalViPath.startsWith('v2-beta/android-sdk/')) {
    return makeResolvedContext('android-sdk', '2.0-beta');
  }
  if (canonicalViPath.startsWith('android-sdk/')) {
    return makeResolvedContext('android-sdk', '1.x');
  }
  if (canonicalViPath.startsWith('v2-beta/ios-sdk/')) {
    return makeResolvedContext('ios-sdk', '2.0-beta');
  }
  if (canonicalViPath.startsWith('ios-sdk/')) {
    return makeResolvedContext('ios-sdk', '1.x');
  }
  if (canonicalViPath.startsWith('flutter-sdk/')) {
    return makeResolvedContext('flutter-sdk', '1.x');
  }
  if (canonicalViPath === 'v2-beta/gioi-thieu' || canonicalViPath === 'v2-beta/overview') {
    return makeResolvedContext('v2-beta-overview', '2.0-beta');
  }
  if (canonicalViPath.startsWith('open-api/v3/')) {
    return makeResolvedContext('open-api', 'v3');
  }
  if (canonicalViPath.startsWith('open-api/v2/')) {
    return makeResolvedContext('open-api', 'v2');
  }

  return null;
}

function resolveMobileVersionViPath(
  platform: 'android-sdk' | 'ios-sdk',
  canonicalViPath: string,
  activeVersionId: string,
  targetVersionId: string
): string {
  if (targetVersionId === activeVersionId) {
    return canonicalViPath;
  }

  const currentPrefix = activeVersionId === '2.0-beta' ? `v2-beta/${platform}/` : `${platform}/`;
  const slug = canonicalViPath.startsWith(currentPrefix)
    ? canonicalViPath.slice(currentPrefix.length)
    : '';

  if (targetVersionId === '2.0-beta') {
    const targetSlug = MOBILE_V1_TO_V2_SLUG_MAP[slug] ?? 'cau-hinh-sdk';
    return `v2-beta/${platform}/${targetSlug}`;
  }
  if (targetVersionId === '1.x') {
    const targetSlug = MOBILE_V2_TO_V1_SLUG_MAP[slug] ?? 'cau-hinh-sdk';
    return `${platform}/${targetSlug}`;
  }

  return canonicalViPath;
}

function resolveWebVersionViPath(
  canonicalViPath: string,
  activeVersionId: string,
  targetVersionId: string
): string {
  if (targetVersionId === activeVersionId) {
    return canonicalViPath;
  }
  if (targetVersionId === '2.0-beta') {
    return WEB_V1_TO_V2_PATH_MAP[canonicalViPath] ?? 'v2-beta/web-sdk/bat-dau-nhanh';
  }
  if (targetVersionId === '1.x') {
    return WEB_V2_TO_V1_PATH_MAP[canonicalViPath] ?? 'web/web-sdk';
  }
  return canonicalViPath;
}

function formatProductOutputPath(
  viPath: string,
  localeIndex: string,
  cleanUrls: boolean
): string {
  if (localeIndex === 'en' && UNTRANSLATED_VI_PATHS.has(viPath)) {
    return '/en/';
  }
  const mappedPath = localeIndex === 'en' ? (VI_TO_EN_PATH_MAP[viPath] ?? viPath) : viPath;
  const localePrefix = localeIndex === 'en' ? '/en' : '';
  const ext = cleanUrls ? '' : '.html';
  return `${localePrefix}/${mappedPath}${ext}`;
}

export function resolveProductVersionPath(
  currentPath: string,
  targetVersionId: string,
  localeIndex: string,
  cleanUrls = false
): string {
  const context = resolveProductContext(currentPath);
  if (!context) {
    return localeIndex === 'en' ? '/en/' : '/';
  }

  if (context.productId === 'open-api') {
    const openApiTarget =
      targetVersionId === 'v2' || targetVersionId === 'v3'
        ? targetVersionId
        : (context.activeVersionId as 'v2' | 'v3');
    return resolveOpenApiVersionPath(currentPath, openApiTarget, localeIndex, cleanUrls);
  }

  const canonicalViPath = toCanonicalViPath(currentPath);
  let targetViPath = canonicalViPath;

  if (context.productId === 'android-sdk' || context.productId === 'ios-sdk') {
    targetViPath = resolveMobileVersionViPath(
      context.productId,
      canonicalViPath,
      context.activeVersionId,
      targetVersionId
    );
  } else if (context.productId === 'web-sdk') {
    targetViPath = resolveWebVersionViPath(
      canonicalViPath,
      context.activeVersionId,
      targetVersionId
    );
  }

  return formatProductOutputPath(targetViPath, localeIndex, cleanUrls);
}
