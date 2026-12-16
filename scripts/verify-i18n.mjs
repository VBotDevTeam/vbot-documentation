import { existsSync, readdirSync, statSync } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createMarkdownRenderer, resolveConfig } from 'vitepress';
import {
  EN_TO_VI_PATH_MAP,
  UNTRANSLATED_VI_PATHS,
  VI_TO_EN_PATH_MAP,
  resolveLocalePath,
  resolveOpenApiVersionPath,
} from '../.vitepress/i18n/route-map.ts';

const VALID_SCOPES = new Set([
  'all',
  'infra',
  'home',
  'phase2',
  'phase3',
  'phase4',
  'phase5',
]);

const EXPECTED_PHASE_COUNTS = {
  home: 1,
  phase2: 22,
  phase3: 19,
  phase4: 22,
  phase5: 21,
};

const BASE_PREFIX = '/vbot-documentation';

const CALLS_DOC_PATHS = new Set([
  'en/android-sdk/calls.md',
  'en/ios-sdk/calls.md',
  'en/v2-beta/android-sdk/calls.md',
  'en/v2-beta/ios-sdk/calls.md',
]);

const TECH_BLACKLIST = [
  { label: 'LiveKit SaaS', regex: /\blivekit\s+saas\b/gi },
  { label: 'LiveKit', regex: /\blivekit\b/gi },
  { label: 'Soniox', regex: /\bsoniox\b/gi },
  { label: 'DeepL', regex: /\bdeepl\b/gi },
  { label: 'P2P WebRTC', regex: /\bp2p\s+webrtc\b/gi },
  {
    label: 'WebRTC',
    regex: /\b(?:[A-Za-z0-9_]*webrtc[A-Za-z0-9_]*|website_rtc)\b/gi,
    // Open API webhook schemas retain the backend enum literal `Website_RTC` for `typeCaller`/`typeCallee`.
    allowMatch: (relPath, lineText, matchIndex, matchedText) =>
      (relPath === 'en/open-api/v2/webhooks.md' || relPath === 'en/open-api/v3/webhooks.md') &&
      matchedText === 'Website_RTC' &&
      matchIndex > 0 &&
      lineText[matchIndex - 1] === '`' &&
      lineText[matchIndex + matchedText.length] === '`',
  },
  { label: 'SFU', regex: /\bsfu\b/gi },
  { label: 'ICE restart', regex: /\bice\s+restart\b/gi },
  { label: 'ICE', regex: /\bice\b/gi },
  { label: 'SDP', regex: /\bsdp\b/gi },
  // Match uppercase TURN (avoid false positives on English "turn on"/"in turn") and "turn server"/"coturn".
  { label: 'TURN', regex: /\bTURN\b/g },
  { label: 'TURN server', regex: /\b(?:turn\s+server|coturn)\b/gi },
  { label: 'STUN', regex: /\bstun\b/gi },
  { label: 'WebSocket', regex: /\bweb\s*socket\b/gi },
  { label: 'SSE', regex: /\bsse\b/gi },
  { label: 'Egress', regex: /\begress\b/gi },
  { label: 'MinIO', regex: /\bminio\b/gi },
  { label: 'vStorage', regex: /\bvstorage\b/gi },
  {
    label: 'Media/Audio/Video Track',
    regex: /\b(?:local|remote)?(?:audio|video|media)track\b|\b(?:local|remote)track\b|\b(?:audio|video|media)\s+track\b/gi,
    // <vbot-video-tile> exposes official DOM properties `.videoTrack` and `.audioTrack` in web-sdk/api-reference.md.
    allowMatch: (relPath, lineText, matchIndex, matchedText) =>
      relPath === 'en/v2-beta/web-sdk/api-reference.md' &&
      matchIndex > 0 &&
      lineText[matchIndex - 1] === '.' &&
      (matchedText === 'videoTrack' || matchedText === 'audioTrack'),
  },
  {
    label: 'CallKit',
    regex: /\b[A-Za-z0-9_]*callkit[A-Za-z0-9_]*\b/gi,
    // Android/iOS 1.x retain the public SDK enum case `requestCallKitActionFailed` (code 2020) in error-codes.md.
    allowMatch: (relPath, _lineText, _matchIndex, matchedText) =>
      (relPath === 'en/android-sdk/error-codes.md' || relPath === 'en/ios-sdk/error-codes.md') &&
      matchedText === 'requestCallKitActionFailed',
  },
  { label: 'ConnectionService', regex: /\b[A-Za-z0-9_]*connectionservice[A-Za-z0-9_]*\b/gi },
  { label: 'TelecomManager', regex: /\b[A-Za-z0-9_]*telecommanager[A-Za-z0-9_]*\b/gi },
  { label: 'InCallService', regex: /\b[A-Za-z0-9_]*incallservice[A-Za-z0-9_]*\b/gi },
];

const CALLS_FORBIDDEN_PHRASES = [
  { label: 'meeting room', regex: /\bmeeting\s+room\b/gi },
  { label: 'leave room', regex: /\bleave\s+room\b/gi },
  { label: 'meeting recording', regex: /\bmeeting\s+recording\b/gi },
  { label: 'meeting/room host', regex: /\b(?:host\s+room|room\s+host|meeting\s+host)\b/gi },
  { label: 'end/close room', regex: /\b(?:end|close)\s+room\b/gi },
];

// Full NFC range of Vietnamese letters with diacritics (including đ/Đ, ă/Ă, ô/Ô, ơ/Ơ, ư/Ư, and ế/Ế).
const VIETNAMESE_DIACRITIC_RE =
  /[\u00C0-\u00C3\u00C8-\u00CA\u00CC\u00CD\u00D2-\u00D5\u00D9\u00DA\u00DD\u00E0-\u00E3\u00E8-\u00EA\u00EC\u00ED\u00F2-\u00F5\u00F9\u00FA\u00FD\u0102\u0103\u0110\u0111\u0128\u0129\u0168\u0169\u01A0\u01A1\u01AF\u01B0\u1EA0-\u1EF9]/;

const VIETNAMESE_ALLOWLIST = [/\bTiếng Việt\b/g];

export function parseArgs(argv) {
  let scope = 'all';

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg.startsWith('--scope=')) {
      scope = arg.slice('--scope='.length);
    } else if (arg === '--scope') {
      const next = argv[i + 1];
      if (!next || next.startsWith('-')) {
        throw new Error('Missing value for --scope');
      }
      scope = next;
      i += 1;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  if (!VALID_SCOPES.has(scope)) {
    throw new Error(
      `Invalid --scope "${scope}". Expected one of: ${[...VALID_SCOPES].join(', ')}`
    );
  }

  return { scope };
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function safeDecodeURIComponent(str) {
  try {
    return decodeURIComponent(str);
  } catch {
    return str;
  }
}

function isRegularFile(filePath) {
  try {
    return existsSync(filePath) && statSync(filePath).isFile();
  } catch {
    return false;
  }
}

function isPathInside(parentDir, targetPath) {
  const rel = path.relative(parentDir, targetPath);
  return rel !== '..' && !rel.startsWith(`..${path.sep}`) && !path.isAbsolute(rel);
}

export function normalizeSlug(rawLink) {
  return rawLink.replace(/^\/+/, '').replace(/\/+$/, '');
}

export function classifyPhase(viSlug) {
  if (viSlug === '') return 'home';
  if (viSlug.startsWith('open-api/v3/')) return 'phase2';
  if (
    viSlug.startsWith('web/') ||
    viSlug.startsWith('android-sdk/') ||
    viSlug.startsWith('ios-sdk/') ||
    viSlug.startsWith('flutter-sdk/')
  ) {
    return 'phase3';
  }
  if (viSlug.startsWith('open-api/v2/')) return 'phase4';
  if (viSlug.startsWith('v2-beta/')) return 'phase5';
  return null;
}

export function collectSidebarLinks(sidebarValue) {
  const ordered = [];
  const seen = new Set();

  const walk = (items) => {
    if (!Array.isArray(items)) return;
    for (const item of items) {
      if (item && typeof item.link === 'string') {
        const slug = normalizeSlug(item.link);
        if (!seen.has(slug)) {
          seen.add(slug);
          ordered.push(slug);
        }
      }
      if (item && Array.isArray(item.items)) {
        walk(item.items);
      }
    }
  };

  if (Array.isArray(sidebarValue)) {
    walk(sidebarValue);
  } else if (sidebarValue && typeof sidebarValue === 'object') {
    for (const groupItems of Object.values(sidebarValue)) {
      walk(groupItems);
    }
  }

  return ordered;
}

function expectedEnUrl(viSlug) {
  const mapped = VI_TO_EN_PATH_MAP[viSlug] ?? viSlug;
  return mapped ? `/en/${mapped}` : '/en/';
}

function compareSidebarTrees(viItems, enItems, sectionLabel, errors) {
  if (!Array.isArray(viItems) || !Array.isArray(enItems)) {
    errors.push(`[Check 1] Sidebar section "${sectionLabel}" must be an array in both locales.`);
    return;
  }
  if (viItems.length !== enItems.length) {
    errors.push(
      `[Check 1] Sidebar section "${sectionLabel}" item count mismatch: VI=${viItems.length}, EN=${enItems.length}.`
    );
  }

  const len = Math.min(viItems.length, enItems.length);
  for (let i = 0; i < len; i += 1) {
    const viItem = viItems[i];
    const enItem = enItems[i];
    const pathLabel = `${sectionLabel} > ${enItem?.text ?? viItem?.text ?? `#${i}`}`;

    if (typeof viItem?.link === 'string' || typeof enItem?.link === 'string') {
      if (typeof viItem?.link !== 'string' || typeof enItem?.link !== 'string') {
        errors.push(`[Check 1] Sidebar link presence mismatch at "${pathLabel}".`);
      } else {
        const viSlug = normalizeSlug(viItem.link);
        const expected = expectedEnUrl(viSlug);
        if (enItem.link !== expected) {
          errors.push(
            `[Check 1] Sidebar link mismatch at "${pathLabel}": expected "${expected}", got "${enItem.link}".`
          );
        }
      }
    }

    if (Array.isArray(viItem?.items) || Array.isArray(enItem?.items)) {
      compareSidebarTrees(viItem?.items ?? [], enItem?.items ?? [], pathLabel, errors);
    }
  }
}

function walkMarkdownFiles(dirAbs, baseRel, out = []) {
  if (!existsSync(dirAbs)) return out;
  for (const entry of readdirSync(dirAbs, { withFileTypes: true })) {
    const absPath = path.join(dirAbs, entry.name);
    const relPath = baseRel ? path.posix.join(baseRel, entry.name) : entry.name;
    if (entry.isDirectory()) {
      walkMarkdownFiles(absPath, relPath, out);
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      out.push(relPath);
    }
  }
  return out;
}

export function extractRenderedIds(html) {
  const cleanHtml = html
    .replace(/<pre\b[\s\S]*?<\/pre>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');
  const ids = new Set();
  for (const match of cleanHtml.matchAll(/\bid\s*=\s*(?:"([^"]+)"|'([^']+)')/gi)) {
    const rawId = match[1] ?? match[2] ?? '';
    const decoded = decodeHtmlEntities(rawId);
    if (decoded) ids.add(decoded);
  }
  return ids;
}

function countFrontmatterLines(rawContent, bodyContent) {
  if (bodyContent === rawContent) return 0;
  const fmMatch = rawContent.match(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/);
  if (!fmMatch) return 0;
  return fmMatch[0].split(/\r?\n/).length - 1;
}

export function extractDocumentRefs(md, rawContent) {
  const env = {};
  const html = md.render(rawContent, env);
  const bodyContent = typeof env.content === 'string' ? env.content : rawContent;
  const fmLines = countFrontmatterLines(rawContent, bodyContent);
  const tokens = md.parse(bodyContent, {});

  const links = [];
  const images = [];

  const fm = env.frontmatter ?? {};
  if (Array.isArray(fm.hero?.actions)) {
    for (const action of fm.hero.actions) {
      if (typeof action?.link === 'string' && action.link.trim()) {
        links.push({ href: action.link.trim(), line: 1, source: 'frontmatter.hero.actions' });
      }
    }
  }
  if (Array.isArray(fm.features)) {
    for (const feature of fm.features) {
      if (typeof feature?.link === 'string' && feature.link.trim()) {
        links.push({ href: feature.link.trim(), line: 1, source: 'frontmatter.features' });
      }
    }
  }

  const heroImg = fm.hero?.image;
  if (typeof heroImg === 'string' && heroImg.trim()) {
    images.push({ src: heroImg.trim(), line: 1, source: 'frontmatter.hero.image' });
  } else if (heroImg && typeof heroImg === 'object') {
    for (const key of ['src', 'light', 'dark']) {
      if (typeof heroImg[key] === 'string' && heroImg[key].trim()) {
        images.push({ src: heroImg[key].trim(), line: 1, source: `frontmatter.hero.image.${key}` });
      }
    }
  }

  const walkTokens = (tokenList, currentLine) => {
    for (const token of tokenList) {
      const line = token.map ? fmLines + token.map[0] + 1 : currentLine;

      if (token.type === 'link_open' && token.attrGet('class') !== 'header-anchor') {
        const href = token.attrGet('href');
        if (typeof href === 'string' && href.trim()) {
          links.push({ href: href.trim(), line, source: 'markdown' });
        }
      } else if (token.type === 'image') {
        const src = token.attrGet('src');
        if (typeof src === 'string' && src.trim()) {
          images.push({ src: src.trim(), line, source: 'markdown' });
        }
      } else if (token.type === 'html_block' || token.type === 'html_inline') {
        const htmlSnippet = token.content
          .replace(/<!--[\s\S]*?-->/g, '')
          .replace(/<pre\b[\s\S]*?<\/pre>/gi, '');

        for (const m of htmlSnippet.matchAll(/<a\b[^>]*\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
          const href = decodeHtmlEntities((m[1] ?? m[2] ?? '').trim());
          if (href) {
            links.push({ href, line, source: 'html' });
          }
        }
        for (const m of htmlSnippet.matchAll(/<img\b[^>]*\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
          const src = decodeHtmlEntities((m[1] ?? m[2] ?? '').trim());
          if (src) {
            images.push({ src, line, source: 'html' });
          }
        }
      }

      if (Array.isArray(token.children) && token.children.length > 0) {
        walkTokens(token.children, line);
      }
    }
  };

  walkTokens(tokens, fmLines + 1);

  return {
    env,
    html,
    ids: extractRenderedIds(html),
    links,
    images,
  };
}

function splitUrlParts(rawUrl) {
  const hashIndex = rawUrl.indexOf('#');
  const anchor = hashIndex !== -1 ? safeDecodeURIComponent(rawUrl.slice(hashIndex + 1)) : undefined;
  const beforeHash = hashIndex !== -1 ? rawUrl.slice(0, hashIndex) : rawUrl;
  const queryIndex = beforeHash.indexOf('?');
  const rawPathname = queryIndex !== -1 ? beforeHash.slice(0, queryIndex) : beforeHash;
  const pathname = safeDecodeURIComponent(rawPathname);
  return { pathname, anchor };
}

export function resolveLinkTarget(rawHref, currentRelFile) {
  const trimmed = rawHref.trim();
  if (/^(https?:|mailto:|tel:|\/\/)/i.test(trimmed)) {
    return { kind: 'external' };
  }

  const { pathname, anchor } = splitUrlParts(trimmed);

  if (pathname === BASE_PREFIX || pathname.startsWith(`${BASE_PREFIX}/`)) {
    return { kind: 'base-prefix-error', rawHref: trimmed };
  }

  if (pathname === '' && anchor !== undefined) {
    return { kind: 'same-page-anchor', anchor };
  }

  let resolvedRoute;
  if (pathname.startsWith('/')) {
    resolvedRoute = path.posix.normalize(pathname).replace(/^\/+/, '');
  } else {
    const dir = path.posix.dirname(currentRelFile);
    resolvedRoute = path.posix.normalize(path.posix.join(dir, pathname));
  }

  if (resolvedRoute === '..' || resolvedRoute.startsWith('../')) {
    return { kind: 'escape-root-error', rawHref: trimmed };
  }

  if (resolvedRoute === 'public' || resolvedRoute.startsWith('public/')) {
    return { kind: 'public-prefix-error', rawHref: trimmed };
  }

  const cleanNoTrailing = resolvedRoute.replace(/\/+$/, '');
  const ext = path.posix.extname(cleanNoTrailing).toLowerCase();
  if (ext !== '' && ext !== '.md' && ext !== '.html') {
    return {
      kind: 'public-asset',
      publicRelPath: cleanNoTrailing,
      anchor,
    };
  }

  let targetMdRelPath;
  if (resolvedRoute === '' || resolvedRoute === '.') {
    targetMdRelPath = 'index.md';
  } else if (resolvedRoute.endsWith('/')) {
    targetMdRelPath = `${resolvedRoute}index.md`;
  } else if (resolvedRoute.endsWith('.html')) {
    targetMdRelPath = `${resolvedRoute.slice(0, -5)}.md`;
  } else if (resolvedRoute.endsWith('.md')) {
    targetMdRelPath = resolvedRoute;
  } else {
    targetMdRelPath = `${resolvedRoute}.md`;
  }

  if (!targetMdRelPath.startsWith('en/')) {
    const viSlug = targetMdRelPath === 'index.md'
      ? ''
      : targetMdRelPath.replace(/\.md$/, '').replace(/\/index$/, '');
    if (UNTRANSLATED_VI_PATHS.has(viSlug)) {
      return {
        kind: 'untranslated-vi',
        viSlug,
        viMdRelPath: targetMdRelPath,
        anchor,
      };
    }
    return {
      kind: 'forbidden-vi-doc',
      viSlug,
      viMdRelPath: targetMdRelPath,
    };
  }

  return {
    kind: 'en-doc',
    enMdRelPath: targetMdRelPath,
    anchor,
  };
}

export function resolveImageTarget(rawSrc, currentRelFile, rootDir) {
  const trimmed = rawSrc.trim();
  if (/^(https?:|data:|\/\/)/i.test(trimmed)) {
    return { kind: 'external' };
  }

  const { pathname } = splitUrlParts(trimmed);
  if (pathname === BASE_PREFIX || pathname.startsWith(`${BASE_PREFIX}/`)) {
    return { kind: 'base-prefix-error', rawSrc: trimmed };
  }

  if (pathname.startsWith('/public/') || pathname === '/public' || pathname.startsWith('public/')) {
    return { kind: 'public-prefix-error', rawSrc: trimmed };
  }

  const publicDir = path.join(rootDir, 'public');
  if (pathname.startsWith('/')) {
    const rel = pathname.replace(/^\/+/, '');
    const candidate = path.resolve(publicDir, rel);
    if (!isPathInside(publicDir, candidate)) {
      return { kind: 'escape-root-error', rawSrc: trimmed };
    }
    return { kind: 'local', candidates: [candidate] };
  }

  const docDir = path.join(rootDir, path.posix.dirname(currentRelFile));
  const relCandidate = path.resolve(docDir, pathname);
  const publicCandidate = path.resolve(publicDir, pathname);
  const candidates = [];
  if (isPathInside(rootDir, relCandidate)) candidates.push(relCandidate);
  if (isPathInside(publicDir, publicCandidate)) candidates.push(publicCandidate);

  if (candidates.length === 0) {
    return { kind: 'escape-root-error', rawSrc: trimmed };
  }

  return { kind: 'local', candidates };
}

export function checkVBotMeetTerms(relPath, rawContent) {
  const errors = [];
  const shouldCheckTechBlacklist = relPath.startsWith('en/');

  const isCallsDoc = CALLS_DOC_PATHS.has(relPath);
  if (!shouldCheckTechBlacklist && !isCallsDoc) {
    return errors;
  }

  const lines = rawContent.split(/\r?\n/);
  for (let idx = 0; idx < lines.length; idx += 1) {
    const lineText = lines[idx];
    const lineNum = idx + 1;

    if (shouldCheckTechBlacklist) {
      for (const rule of TECH_BLACKLIST) {
        rule.regex.lastIndex = 0;
        let match;
        while ((match = rule.regex.exec(lineText)) !== null) {
          if (rule.allowMatch && rule.allowMatch(relPath, lineText, match.index, match[0])) {
            continue;
          }
          errors.push(
            `[Check 4] ${relPath}:${lineNum} contains forbidden technical term "${match[0]}" (rule: ${rule.label}).`
          );
        }
      }
    }

    if (isCallsDoc) {
      for (const rule of CALLS_FORBIDDEN_PHRASES) {
        rule.regex.lastIndex = 0;
        let match;
        while ((match = rule.regex.exec(lineText)) !== null) {
          errors.push(
            `[Check 4] ${relPath}:${lineNum} contains forbidden meeting/room wording "${match[0]}" in Group Call doc (rule: ${rule.label}).`
          );
        }
      }
    }
  }

  return errors;
}

function stripInlineCode(line) {
  let result = '';
  let i = 0;
  while (i < line.length) {
    if (line[i] !== '`') {
      result += line[i];
      i += 1;
      continue;
    }

    let tickCount = 0;
    while (i + tickCount < line.length && line[i + tickCount] === '`') {
      tickCount += 1;
    }

    const closing = '`'.repeat(tickCount);
    let searchPos = i + tickCount;
    let foundIndex = -1;
    while (searchPos <= line.length - tickCount) {
      const candidate = line.indexOf(closing, searchPos);
      if (candidate === -1) break;
      const before = candidate > 0 ? line[candidate - 1] : '';
      const after = candidate + tickCount < line.length ? line[candidate + tickCount] : '';
      if (before !== '`' && after !== '`') {
        foundIndex = candidate;
        break;
      }
      searchPos = candidate + 1;
    }

    if (foundIndex !== -1) {
      i = foundIndex + tickCount;
    } else {
      result += line.slice(i, i + tickCount);
      i += tickCount;
    }
  }
  return result;
}

function collectFrontmatterStrings(value, prefix, out = []) {
  if (typeof value === 'string') {
    out.push({ key: prefix, text: value });
  } else if (Array.isArray(value)) {
    value.forEach((item, idx) => collectFrontmatterStrings(item, `${prefix}[${idx}]`, out));
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      collectFrontmatterStrings(v, prefix ? `${prefix}.${k}` : k, out);
    }
  }
  return out;
}

export function checkStrayVietnamese(relPath, rawContent, frontmatter = {}, bodyContentOverride = null) {
  const errors = [];

  const applyAllowlist = (str) => {
    let sanitized = str.normalize('NFC');
    for (const pattern of VIETNAMESE_ALLOWLIST) {
      sanitized = sanitized.replace(pattern, '');
    }
    return sanitized;
  };

  for (const { key, text } of collectFrontmatterStrings(frontmatter, 'frontmatter')) {
    const cleaned = applyAllowlist(text);
    if (VIETNAMESE_DIACRITIC_RE.test(cleaned)) {
      errors.push(
        `[Check 5] ${relPath} (${key}) contains stray Vietnamese characters: "${text.trim()}"`
      );
    }
  }

  let body = bodyContentOverride;
  let fmLines = 0;
  if (body === null) {
    const fmMatch = rawContent.match(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/);
    if (fmMatch) {
      fmLines = fmMatch[0].split(/\r?\n/).length - 1;
      body = rawContent.slice(fmMatch[0].length);
    } else {
      body = rawContent;
    }
  } else {
    fmLines = countFrontmatterLines(rawContent, body);
  }

  const lines = body.split(/\r?\n/);
  let activeFence = null;
  let inPreBlock = false;

  for (let idx = 0; idx < lines.length; idx += 1) {
    const lineText = lines[idx];
    const lineNum = fmLines + idx + 1;

    if (activeFence) {
      const closeMatch = lineText.match(/^\s*(`{3,}|~{3,})\s*$/);
      if (
        closeMatch &&
        closeMatch[1][0] === activeFence.char &&
        closeMatch[1].length >= activeFence.length
      ) {
        activeFence = null;
      }
      continue;
    }

    const openMatch = lineText.match(/^\s*(`{3,}|~{3,})/);
    if (openMatch) {
      const fence = openMatch[1];
      const rest = lineText.slice(openMatch[0].length);
      if (fence[0] !== '`' || !rest.includes('`')) {
        activeFence = { char: fence[0], length: fence.length };
        continue;
      }
    }

    if (/<pre\b/i.test(lineText)) {
      inPreBlock = true;
    }
    if (inPreBlock) {
      if (/<\/pre>/i.test(lineText)) {
        inPreBlock = false;
      }
      continue;
    }

    const withoutCode = stripInlineCode(lineText).replace(/<!--[\s\S]*?-->/g, '');
    const cleaned = applyAllowlist(withoutCode);
    const match = cleaned.match(VIETNAMESE_DIACRITIC_RE);
    if (match) {
      errors.push(
        `[Check 5] ${relPath}:${lineNum} contains stray Vietnamese character "${match[0]}": ${lineText.trim()}`
      );
    }
  }

  return errors;
}

export async function runVerifyI18n({ scope = 'all', rootDir } = {}) {
  if (!VALID_SCOPES.has(scope)) {
    throw new Error(`Invalid scope "${scope}"`);
  }

  const resolvedRoot =
    rootDir ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

  const errors = [];
  const infos = [];

  const siteConfig = await resolveConfig(resolvedRoot, 'build', 'production');
  const md = await createMarkdownRenderer(
    siteConfig.srcDir,
    siteConfig.markdown,
    siteConfig.site.base
  );

  // Check 1a: route-map.ts bijection & invariants
  const viMapEntries = Object.entries(VI_TO_EN_PATH_MAP);
  const enMapEntries = Object.entries(EN_TO_VI_PATH_MAP);

  if (viMapEntries.length !== 24) {
    errors.push(`[Check 1] Expected 24 pairs in VI_TO_EN_PATH_MAP, found ${viMapEntries.length}.`);
  }
  if (enMapEntries.length !== 24) {
    errors.push(`[Check 1] Expected 24 pairs in EN_TO_VI_PATH_MAP, found ${enMapEntries.length}.`);
  }

  for (const [vi, en] of viMapEntries) {
    if (!vi || !en || vi.startsWith('/') || vi.endsWith('/') || en.startsWith('/') || en.endsWith('/')) {
      errors.push(`[Check 1] Invalid route-map entry formatting: "${vi}" -> "${en}".`);
    }
    if (/\.(md|html)$/.test(vi) || /\.(md|html)$/.test(en)) {
      errors.push(`[Check 1] route-map entry must omit extension: "${vi}" -> "${en}".`);
    }
    if (EN_TO_VI_PATH_MAP[en] !== vi) {
      errors.push(`[Check 1] Bijection failure in EN_TO_VI_PATH_MAP for "${en}" -> expected "${vi}".`);
    }
    if (UNTRANSLATED_VI_PATHS.has(vi)) {
      errors.push(`[Check 1] Route "${vi}" cannot be in both VI_TO_EN_PATH_MAP and UNTRANSLATED_VI_PATHS.`);
    }
    const sampleEn = resolveLocalePath(`${vi}.md`, 'en');
    const sampleVi = resolveLocalePath(`en/${en}.md`, 'root');
    if (sampleEn !== `/en/${en}.html`) {
      errors.push(`[Check 1] resolveLocalePath("${vi}.md", "en") returned "${sampleEn}", expected "/en/${en}.html".`);
    }
    if (sampleVi !== `/${vi}.html`) {
      errors.push(`[Check 1] resolveLocalePath("en/${en}.md", "root") returned "${sampleVi}", expected "/${vi}.html".`);
    }
  }

  for (const [en, vi] of enMapEntries) {
    if (VI_TO_EN_PATH_MAP[vi] !== en) {
      errors.push(`[Check 1] Bijection failure in VI_TO_EN_PATH_MAP for "${vi}" -> expected "${en}".`);
    }
  }

  if (UNTRANSLATED_VI_PATHS.size !== 7) {
    errors.push(`[Check 1] Expected 7 UNTRANSLATED_VI_PATHS, found ${UNTRANSLATED_VI_PATHS.size}.`);
  }

  // Spot check resolveOpenApiVersionPath fallback
  const v3ToV2Fallback = resolveOpenApiVersionPath('/vbot-documentation/en/open-api/v3/call-session.html', 'v2', 'en');
  if (v3ToV2Fallback !== '/en/open-api/v2/introduction.html') {
    errors.push(`[Check 1] resolveOpenApiVersionPath v3->v2 fallback failed: got "${v3ToV2Fallback}".`);
  }
  const v2ToV3Fallback = resolveOpenApiVersionPath('/vbot-documentation/en/open-api/v2/customer-group.html', 'v3', 'en');
  if (v2ToV3Fallback !== '/en/open-api/v3/customers.html') {
    errors.push(`[Check 1] resolveOpenApiVersionPath v2->v3 fallback failed: got "${v2ToV3Fallback}".`);
  }

  // Check 1b: VitePress config.mts locales, nav & sidebar sync
  const rootLocale = siteConfig.site.locales?.root;
  const enLocale = siteConfig.site.locales?.en;
  if (!rootLocale || !enLocale) {
    errors.push('[Check 1] VitePress config.mts must define both locales.root and locales.en.');
  }
  if (enLocale?.link !== '/en/') {
    errors.push(`[Check 1] locales.en.link expected "/en/", got "${enLocale?.link}".`);
  }

  const viSidebar = rootLocale?.themeConfig?.sidebar ?? {};
  const enSidebar = enLocale?.themeConfig?.sidebar ?? {};
  const expectedSidebarPairs = [
    ['/v2-beta/', '/en/v2-beta/'],
    ['/open-api/v2/', '/en/open-api/v2/'],
    ['/open-api/v3/', '/en/open-api/v3/'],
    ['/', '/en/'],
  ];

  if (Object.keys(viSidebar).length !== expectedSidebarPairs.length) {
    errors.push(
      `[Check 1] Unexpected VI sidebar root keys: ${Object.keys(viSidebar).join(', ')}`
    );
  }
  if (Object.keys(enSidebar).length !== expectedSidebarPairs.length) {
    errors.push(
      `[Check 1] Unexpected EN sidebar root keys: ${Object.keys(enSidebar).join(', ')}`
    );
  }

  for (const [viKey, enKey] of expectedSidebarPairs) {
    if (!viSidebar[viKey] || !enSidebar[enKey]) {
      errors.push(`[Check 1] Missing sidebar section pair "${viKey}" <-> "${enKey}".`);
      continue;
    }
    compareSidebarTrees(viSidebar[viKey], enSidebar[enKey], enKey, errors);
  }

  const viNav = rootLocale?.themeConfig?.nav ?? [];
  const enNav = enLocale?.themeConfig?.nav ?? [];
  if (viNav.length !== enNav.length) {
    errors.push(`[Check 1] Nav item count mismatch: VI=${viNav.length}, EN=${enNav.length}.`);
  } else {
    for (let i = 0; i < viNav.length; i += 1) {
      const viSlug = normalizeSlug(viNav[i].link ?? '');
      const expected = expectedEnUrl(viSlug);
      if (enNav[i].link !== expected) {
        errors.push(
          `[Check 1] EN nav[${i}] link mismatch: expected "${expected}", got "${enNav[i].link}".`
        );
      }
    }
  }

  // Build active 85-page catalog from VI sidebar + homepage
  const viSidebarSlugs = collectSidebarLinks(viSidebar);
  const enSidebarSlugs = collectSidebarLinks(enSidebar);

  if (viSidebarSlugs.length !== 84) {
    errors.push(`[Check 1] Expected 84 unique VI sidebar links, found ${viSidebarSlugs.length}.`);
  }
  if (enSidebarSlugs.length !== 84) {
    errors.push(`[Check 1] Expected 84 unique EN sidebar links, found ${enSidebarSlugs.length}.`);
  }

  const activePages = [];
  const phaseCounts = { home: 0, phase2: 0, phase3: 0, phase4: 0, phase5: 0 };

  for (const viSlug of ['', ...viSidebarSlugs]) {
    const phase = classifyPhase(viSlug);
    if (!phase) {
      errors.push(`[Check 1] Could not classify VI sidebar page "${viSlug}" into a phase.`);
      continue;
    }
    phaseCounts[phase] += 1;
    const viFile = viSlug === '' ? 'index.md' : `${viSlug}.md`;
    const enSlug = VI_TO_EN_PATH_MAP[viSlug] ?? viSlug;
    const enFile = enSlug === '' ? 'en/index.md' : `en/${enSlug}.md`;
    activePages.push({ viSlug, enSlug, viFile, enFile, phase });
  }

  for (const [phaseName, expectedCount] of Object.entries(EXPECTED_PHASE_COUNTS)) {
    if (phaseCounts[phaseName] !== expectedCount) {
      errors.push(
        `[Check 1] Phase "${phaseName}" page count mismatch: expected ${expectedCount}, found ${phaseCounts[phaseName]}.`
      );
    }
  }

  const activeViSlugSet = new Set(activePages.map((p) => p.viSlug));
  for (const [vi] of viMapEntries) {
    if (!activeViSlugSet.has(vi)) {
      errors.push(`[Check 1] route-map key "${vi}" is missing from the 85 active VI sidebar pages.`);
    }
  }

  // Verify all 85 VI source files exist on disk
  for (const page of activePages) {
    if (!isRegularFile(path.join(resolvedRoot, page.viFile))) {
      errors.push(`[Check 1] Missing VI source file: ${page.viFile}`);
    }
  }

  // Verify all 7 UNTRANSLATED_VI_PATHS exist on disk and are NOT duplicated into en/
  for (const untranslatedSlug of UNTRANSLATED_VI_PATHS) {
    const viRel = `${untranslatedSlug}.md`;
    const enDuplicateRel = `en/${untranslatedSlug}.md`;
    if (activeViSlugSet.has(untranslatedSlug)) {
      errors.push(`[Check 1] Untranslated path "${untranslatedSlug}" must not be in the active sidebar.`);
    }
    if (!isRegularFile(path.join(resolvedRoot, viRel))) {
      errors.push(`[Check 1] Untranslated VI file missing on disk: ${viRel}`);
    }
    if (existsSync(path.join(resolvedRoot, enDuplicateRel))) {
      errors.push(`[Check 1] Untranslated VI path must NOT exist under en/: ${enDuplicateRel}`);
    }
    if (resolveLocalePath(viRel, 'en') !== '/en/') {
      errors.push(`[Check 1] resolveLocalePath("${viRel}", "en") must fallback to "/en/".`);
    }
  }

  // Check 1c: Ensure no VI-only slug leaked under en/
  for (const [vi] of viMapEntries) {
    const leakedEnViPath = `en/${vi}.md`;
    if (existsSync(path.join(resolvedRoot, leakedEnViPath))) {
      errors.push(`[Check 1] Unmapped Vietnamese slug exists under en/: ${leakedEnViPath}`);
    }
  }

  const plannedEnFiles = new Set(activePages.map((p) => p.enFile));

  let scopedPages = [];
  if (scope === 'home') {
    scopedPages = activePages.filter((p) => p.phase === 'home');
  } else if (scope === 'phase2') {
    scopedPages = activePages.filter((p) => p.phase === 'home' || p.phase === 'phase2');
  } else if (scope === 'phase3') {
    scopedPages = activePages.filter((p) => p.phase === 'phase3');
  } else if (scope === 'phase4') {
    scopedPages = activePages.filter((p) => p.phase === 'phase4');
  } else if (scope === 'phase5') {
    scopedPages = activePages.filter((p) => p.phase === 'phase5');
  } else if (scope === 'all') {
    scopedPages = activePages;
  }

  const scopedEnFileSet = new Set(scopedPages.map((p) => p.enFile));

  if (scope !== 'infra') {
    for (const page of scopedPages) {
      if (!isRegularFile(path.join(resolvedRoot, page.enFile))) {
        errors.push(`[Check 1] Missing scoped EN file: ${page.enFile} (source: ${page.viFile})`);
      }
    }

    if (scope === 'all') {
      const actualEnFiles = walkMarkdownFiles(path.join(resolvedRoot, 'en'), 'en');
      for (const actualFile of actualEnFiles) {
        if (!plannedEnFiles.has(actualFile)) {
          errors.push(`[Check 1] Unexpected orphan file under en/: ${actualFile}`);
        }
      }
    }
  }

  // Cache of rendered DOM IDs per relative markdown path
  const renderedIdsCache = new Map();
  const getIdsForRelFile = async (relFile) => {
    if (renderedIdsCache.has(relFile)) {
      return renderedIdsCache.get(relFile);
    }
    const absPath = path.join(resolvedRoot, relFile);
    const raw = await fs.readFile(absPath, 'utf8');
    const html = md.render(raw, {});
    const ids = extractRenderedIds(html);
    renderedIdsCache.set(relFile, ids);
    return ids;
  };

  // Checks 2–5 on in-scope EN files
  for (const page of scopedPages) {
    const absPath = path.join(resolvedRoot, page.enFile);
    if (!isRegularFile(absPath)) continue;

    const rawContent = await fs.readFile(absPath, 'utf8');
    const doc = extractDocumentRefs(md, rawContent);
    renderedIdsCache.set(page.enFile, doc.ids);

    // Check 2: Internal Links & #anchor
    for (const { href, line } of doc.links) {
      const target = resolveLinkTarget(href, page.enFile);

      if (target.kind === 'external') continue;
      if (target.kind === 'base-prefix-error') {
        errors.push(
          `[Check 2] ${page.enFile}:${line} link "${href}" embeds VitePress base prefix "${BASE_PREFIX}/".`
        );
        continue;
      }
      if (target.kind === 'public-prefix-error') {
        errors.push(
          `[Check 2] ${page.enFile}:${line} link "${href}" uses invalid "/public/" prefix.`
        );
        continue;
      }
      if (target.kind === 'escape-root-error') {
        errors.push(
          `[Check 2] ${page.enFile}:${line} link "${href}" escapes documentation root.`
        );
        continue;
      }
      if (target.kind === 'same-page-anchor') {
        if (!target.anchor || !doc.ids.has(target.anchor)) {
          errors.push(
            `[Check 2] ${page.enFile}:${line} broken same-page anchor "${href}" (decoded id: "${target.anchor}").`
          );
        }
        continue;
      }
      if (target.kind === 'public-asset') {
        const publicDir = path.join(resolvedRoot, 'public');
        const assetAbs = path.resolve(publicDir, target.publicRelPath);
        if (!isPathInside(publicDir, assetAbs) || !isRegularFile(assetAbs)) {
          errors.push(
            `[Check 2] ${page.enFile}:${line} missing linked asset "${href}" (expected public/${target.publicRelPath}).`
          );
        }
        continue;
      }
      if (target.kind === 'forbidden-vi-doc') {
        errors.push(
          `[Check 2] ${page.enFile}:${line} links to Vietnamese doc "${href}" instead of "/en/...".`
        );
        continue;
      }
      if (target.kind === 'untranslated-vi') {
        const viAbs = path.join(resolvedRoot, target.viMdRelPath);
        if (!isRegularFile(viAbs)) {
          errors.push(
            `[Check 2] ${page.enFile}:${line} missing untranslated VI target "${target.viMdRelPath}".`
          );
          continue;
        }
        if (target.anchor !== undefined) {
          const targetIds = await getIdsForRelFile(target.viMdRelPath);
          if (!target.anchor || !targetIds.has(target.anchor)) {
            errors.push(
              `[Check 2] ${page.enFile}:${line} broken anchor "#${target.anchor}" on "${target.viMdRelPath}".`
            );
          }
        }
        continue;
      }
      if (target.kind === 'en-doc') {
        if (!plannedEnFiles.has(target.enMdRelPath)) {
          errors.push(
            `[Check 2] ${page.enFile}:${line} link "${href}" resolves to "${target.enMdRelPath}", which is not one of the 85 planned EN pages.`
          );
          continue;
        }

        const targetAbs = path.join(resolvedRoot, target.enMdRelPath);
        const targetIsInScope = scope === 'all' || scopedEnFileSet.has(target.enMdRelPath);
        const targetExists = isRegularFile(targetAbs);

        if (targetIsInScope && !targetExists) {
          errors.push(
            `[Check 2] ${page.enFile}:${line} target file missing: "${target.enMdRelPath}" (from "${href}").`
          );
          continue;
        }

        if (!targetIsInScope && !targetExists) {
          infos.push(
            `[deferred cross-phase link] ${page.enFile}:${line} -> ${href} (valid planned target: ${target.enMdRelPath})`
          );
          continue;
        }

        if (target.anchor !== undefined) {
          const targetIds = await getIdsForRelFile(target.enMdRelPath);
          if (!target.anchor || !targetIds.has(target.anchor)) {
            errors.push(
              `[Check 2] ${page.enFile}:${line} broken anchor "#${target.anchor}" on "${target.enMdRelPath}" (from "${href}").`
            );
          }
        }
      }
    }

    // Check 3: Image Path Existence
    for (const { src, line } of doc.images) {
      const imgTarget = resolveImageTarget(src, page.enFile, resolvedRoot);
      if (imgTarget.kind === 'external') continue;
      if (imgTarget.kind === 'base-prefix-error') {
        errors.push(
          `[Check 3] ${page.enFile}:${line} image "${src}" embeds VitePress base prefix "${BASE_PREFIX}/".`
        );
        continue;
      }
      if (imgTarget.kind === 'public-prefix-error') {
        errors.push(
          `[Check 3] ${page.enFile}:${line} image "${src}" uses invalid "/public/" prefix.`
        );
        continue;
      }
      if (imgTarget.kind === 'escape-root-error') {
        errors.push(
          `[Check 3] ${page.enFile}:${line} image "${src}" escapes repository root.`
        );
        continue;
      }
      if (!imgTarget.candidates.some((c) => isRegularFile(c))) {
        errors.push(
          `[Check 3] ${page.enFile}:${line} missing image "${src}" (checked: ${imgTarget.candidates
            .map((c) => path.relative(resolvedRoot, c))
            .join(', ')}).`
        );
      }
    }

    // Check 4: VBot Meet & Tech Blacklist
    errors.push(...checkVBotMeetTerms(page.enFile, rawContent));

    // Check 5: Stray Vietnamese Diacritics
    errors.push(
      ...checkStrayVietnamese(page.enFile, rawContent, doc.env.frontmatter, doc.env.content)
    );
  }

  return {
    ok: errors.length === 0,
    errors,
    infos,
    stats: {
      scope,
      activeViPages: activePages.length,
      mappedPairs: viMapEntries.length,
      untranslatedPaths: UNTRANSLATED_VI_PATHS.size,
      phaseCounts,
      scopedEnPages: scopedPages.length,
      renderedPages: renderedIdsCache.size,
    },
  };
}

async function main() {
  const { scope } = parseArgs(process.argv.slice(2));
  const result = await runVerifyI18n({ scope });
  const { stats, infos, errors } = result;

  console.log(
    `[verify-i18n] scope=${stats.scope} | VI pages=${stats.activeViPages} ` +
      `(home:${stats.phaseCounts.home}, v3:${stats.phaseCounts.phase2}, ` +
      `sdk1x/web:${stats.phaseCounts.phase3}, v2:${stats.phaseCounts.phase4}, ` +
      `v2-beta:${stats.phaseCounts.phase5}) | mappedPairs=${stats.mappedPairs} | ` +
      `untranslated=${stats.untranslatedPaths} | VitePress renderer=ready | ` +
      `checked EN pages=${stats.scopedEnPages}`
  );

  for (const info of infos) {
    console.log(`INFO: ${info}`);
  }

  if (errors.length > 0) {
    console.error(`\nFAILED with ${errors.length} error(s):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exitCode = 1;
    return;
  }

  console.log('PASS: All i18n checks succeeded.');
}

const isCliEntry =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isCliEntry) {
  main().catch((err) => {
    console.error(`[verify-i18n] Error: ${err?.message ?? err}`);
    process.exitCode = 1;
  });
}
