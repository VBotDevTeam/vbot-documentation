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
