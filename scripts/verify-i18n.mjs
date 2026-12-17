import { existsSync, readdirSync, statSync } from 'node:fs';
import fs from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createMarkdownRenderer, resolveConfig } from 'vitepress';
import {
  EN_TO_VI_PATH_MAP,
  PRODUCT_CONTEXTS,
  UNTRANSLATED_VI_PATHS,
  VI_TO_EN_PATH_MAP,
  resolveLocalePath,
  resolveOpenApiVersionPath,
  resolveProductContext,
  resolveProductVersionPath,
} from '../.vitepress/i18n/route-map.ts';
import {
  HOME_PRODUCT_TRACKS,
  getSidebarCrossLinks,
} from '../.vitepress/i18n/hub-config.ts';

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

    checkVietnameseTextHygiene(`sidebar (vi) "${pathLabel}"`, viItem?.text, errors);
    checkEnglishTextHygiene(`sidebar (en) "${pathLabel}"`, enItem?.text, errors);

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

function walkFilesByExt(dirAbs, baseRel, ext, out = []) {
  if (!existsSync(dirAbs)) return out;
  for (const entry of readdirSync(dirAbs, { withFileTypes: true })) {
    const absPath = path.join(dirAbs, entry.name);
    const relPath = baseRel ? path.posix.join(baseRel, entry.name) : entry.name;
    if (entry.isDirectory()) {
      walkFilesByExt(absPath, relPath, ext, out);
    } else if (entry.isFile() && entry.name.endsWith(ext)) {
      out.push(relPath);
    }
  }
  return out;
}

function walkMarkdownFiles(dirAbs, baseRel, out = []) {
  return walkFilesByExt(dirAbs, baseRel, '.md', out);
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

function checkLinesAgainstBlacklist(relPath, lines, { allowExemptions = true, labelPrefix = '[Check 4]' } = {}) {
  const errors = [];
  for (let idx = 0; idx < lines.length; idx += 1) {
    const lineText = lines[idx];
    const lineNum = idx + 1;

    for (const rule of TECH_BLACKLIST) {
      rule.regex.lastIndex = 0;
      let match;
      while ((match = rule.regex.exec(lineText)) !== null) {
        if (
          allowExemptions &&
          rule.allowMatch &&
          rule.allowMatch(relPath, lineText, match.index, match[0])
        ) {
          continue;
        }
        errors.push(
          `${labelPrefix} ${relPath}:${lineNum} contains forbidden technical term "${match[0]}" (rule: ${rule.label}).`
        );
      }
    }
  }
  return errors;
}

export function checkVBotMeetTerms(relPath, rawContent) {
  const errors = [];
  const shouldCheckTechBlacklist = relPath.startsWith('en/');

  const isCallsDoc = CALLS_DOC_PATHS.has(relPath);
  if (!shouldCheckTechBlacklist && !isCallsDoc) {
    return errors;
  }

  const lines = rawContent.split(/\r?\n/);
  if (shouldCheckTechBlacklist) {
    errors.push(...checkLinesAgainstBlacklist(relPath, lines, { allowExemptions: true }));
  }

  if (isCallsDoc) {
    for (let idx = 0; idx < lines.length; idx += 1) {
      const lineText = lines[idx];
      const lineNum = idx + 1;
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

const REGEX_PRECEDING_KEYWORDS = new Set([
  'return',
  'throw',
  'case',
  'default',
  'typeof',
  'void',
  'delete',
  'await',
  'yield',
  'else',
  'do',
  'in',
  'of',
  'instanceof',
]);

function canPrecedeRegex(prevToken) {
  if (!prevToken) return true;
  if (prevToken.type === 'keyword') return REGEX_PRECEDING_KEYWORDS.has(prevToken.value);
  if (prevToken.type === 'punct') {
    return !')]}`"\''.includes(prevToken.value) && prevToken.value !== '++' && prevToken.value !== '--';
  }
  return false;
}

function stripJsCommentsPreserveLines(code) {
  const out = [];
  let i = 0;
  const len = code.length;
  let state = 'code';
  let templateBraceDepth = 0;
  const braceStack = [];
  let lastToken = null;
  let inRegexClass = false;

  const pushSpacesForBlock = (text) => {
    for (let k = 0; k < text.length; k += 1) {
      const ch = text[k];
      out.push(ch === '\n' || ch === '\r' ? ch : ' ');
    }
  };

  while (i < len) {
    const ch = code[i];
    const next = i + 1 < len ? code[i + 1] : '';

    if (state === 'line-comment') {
      if (ch === '\n' || ch === '\r') {
        out.push(ch);
        state = 'code';
      } else {
        out.push(' ');
      }
      i += 1;
      continue;
    }

    if (state === 'block-comment') {
      if (ch === '*' && next === '/') {
        out.push(' ', ' ');
        i += 2;
        state = 'code';
      } else {
        out.push(ch === '\n' || ch === '\r' ? ch : ' ');
        i += 1;
      }
      continue;
    }

    if (state === 'single' || state === 'double') {
      const quote = state === 'single' ? "'" : '"';
      out.push(ch);
      if (ch === '\\' && i + 1 < len) {
        out.push(next);
        i += 2;
        continue;
      }
      if (ch === quote) {
        state = 'code';
        lastToken = { type: 'punct', value: quote };
      }
      i += 1;
      continue;
    }

    if (state === 'template') {
      out.push(ch);
      if (ch === '\\' && i + 1 < len) {
        out.push(next);
        i += 2;
        continue;
      }
      if (ch === '$' && next === '{') {
        out.push(next);
        i += 2;
        braceStack.push('template');
        templateBraceDepth += 1;
        state = 'code';
        lastToken = { type: 'punct', value: '{' };
        continue;
      }
      if (ch === '`') {
        state = 'code';
        lastToken = { type: 'punct', value: '`' };
      }
      i += 1;
      continue;
    }

    if (state === 'regex') {
      out.push(ch);
      if (ch === '\\' && i + 1 < len) {
        out.push(next);
        i += 2;
        continue;
      }
      if (ch === '[') {
        inRegexClass = true;
      } else if (ch === ']' && inRegexClass) {
        inRegexClass = false;
      } else if (ch === '/' && !inRegexClass) {
        state = 'code';
        lastToken = { type: 'punct', value: ')' };
      }
      i += 1;
      continue;
    }

    // state === 'code'
    if (ch === '/' && next === '/') {
      pushSpacesForBlock('//');
      i += 2;
      state = 'line-comment';
      continue;
    }
    if (ch === '/' && next === '*') {
      pushSpacesForBlock('/*');
      i += 2;
      state = 'block-comment';
      continue;
    }
    if (ch === '/' && canPrecedeRegex(lastToken)) {
      out.push(ch);
      i += 1;
      inRegexClass = false;
      state = 'regex';
      continue;
    }
    if (ch === "'") {
      out.push(ch);
      i += 1;
      state = 'single';
      continue;
    }
    if (ch === '"') {
      out.push(ch);
      i += 1;
      state = 'double';
      continue;
    }
    if (ch === '`') {
      out.push(ch);
      i += 1;
      state = 'template';
      continue;
    }

    if (ch === '{') {
      if (templateBraceDepth > 0) braceStack.push('code');
      out.push(ch);
      lastToken = { type: 'punct', value: '{' };
      i += 1;
      continue;
    }
    if (ch === '}') {
      out.push(ch);
      if (braceStack.length > 0) {
        const top = braceStack.pop();
        if (top === 'template') {
          templateBraceDepth -= 1;
          state = 'template';
          i += 1;
          continue;
        }
      }
      lastToken = { type: 'punct', value: '}' };
      i += 1;
      continue;
    }

    out.push(ch);
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }
    if (/[0-9]/.test(ch)) {
      let end = i + 1;
      while (end < len && /[0-9A-Za-z_.]/.test(code[end])) {
        out.push(code[end]);
        end += 1;
      }
      lastToken = { type: 'number', value: code.slice(i, end) };
      i = end;
      continue;
    }
    if (/[A-Za-z_$]/.test(ch)) {
      let end = i + 1;
      while (end < len && /[A-Za-z0-9_$]/.test(code[end])) {
        out.push(code[end]);
        end += 1;
      }
      const word = code.slice(i, end);
      lastToken = { type: 'keyword', value: word };
      i = end;
      continue;
    }
    if ((ch === '+' && next === '+') || (ch === '-' && next === '-')) {
      out.push(next);
      lastToken = { type: 'punct', value: ch + next };
      i += 2;
      continue;
    }
    lastToken = { type: 'punct', value: ch };
    i += 1;
  }

  return out.join('');
}

export function stripVueStyleAndScriptComments(vueSource) {
  const withoutStyles = vueSource.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, (block) =>
    block.replace(/[^\r\n]/g, ' ')
  );
  return withoutStyles.replace(
    /(<script\b[^>]*>)([\s\S]*?)(<\/script>)/gi,
    (_full, openTag, scriptBody, closeTag) =>
      `${openTag}${stripJsCommentsPreserveLines(scriptBody)}${closeTag}`
  );
}

export async function checkVueComponentsBlacklist(resolvedRoot, errors) {
  const themeDir = path.join(resolvedRoot, '.vitepress', 'theme');
  const vueRelFiles = walkFilesByExt(themeDir, '.vitepress/theme', '.vue').sort();

  if (vueRelFiles.length === 0) {
    errors.push('[Check 4] No .vue files found under .vitepress/theme/ for blacklist inspection.');
    return 0;
  }

  for (const relPath of vueRelFiles) {
    const absPath = path.join(resolvedRoot, relPath);
    const raw = await fs.readFile(absPath, 'utf8');
    const stripped = stripVueStyleAndScriptComments(raw);
    const lines = stripped.split(/\r?\n/);
    errors.push(...checkLinesAgainstBlacklist(relPath, lines, { allowExemptions: false }));
  }

  return vueRelFiles.length;
}

export async function checkDashStylePolicy(resolvedRoot, activePages, errors) {
  const targetFiles = new Set(['AGENTS.md', '.vitepress/config.mts', '.vitepress/theme/style.css']);
  for (const page of activePages) {
    targetFiles.add(page.viFile);
    targetFiles.add(page.enFile);
  }
  for (const viSlug of UNTRANSLATED_VI_PATHS) {
    const mdRel = `${viSlug}.md`;
    if (existsSync(path.join(resolvedRoot, mdRel))) {
      targetFiles.add(mdRel);
    }
  }
  for (const rel of walkFilesByExt(path.join(resolvedRoot, '.vitepress/theme'), '.vitepress/theme', '.vue')) {
    targetFiles.add(rel);
  }
  for (const rel of walkFilesByExt(path.join(resolvedRoot, '.vitepress/i18n'), '.vitepress/i18n', '.ts')) {
    targetFiles.add(rel);
  }

  const emDashRegex = /\u2014/;
  const dashLowerRegex = /(?<!\/\/\s*)[^\s|(`-] - (?!(?:ms|epoch milliseconds)\b)(\p{Ll})/u;

  for (const relPath of [...targetFiles].sort()) {
    const absPath = path.join(resolvedRoot, relPath);
    if (!existsSync(absPath)) continue;
    const raw = await fs.readFile(absPath, 'utf8');
    const lines = raw.split(/\r?\n/);
    let inFence = false;

    for (let idx = 0; idx < lines.length; idx += 1) {
      const line = lines[idx];
      if (relPath.endsWith('.md') && /^\s*```/.test(line)) {
        inFence = !inFence;
        continue;
      }
      if (emDashRegex.test(line)) {
        errors.push(`[Check 4] ${relPath}:${idx + 1} uses forbidden em dash (U+2014); use "-" with capitalized text instead.`);
      }
      if (relPath.endsWith('.md') && !inFence) {
        const lowerMatch = dashLowerRegex.exec(line);
        if (lowerMatch) {
          errors.push(`[Check 4] ${relPath}:${idx + 1} must capitalize after " - " (found " - ${lowerMatch[1]}...").`);
        }
      }
    }
  }

  return targetFiles.size;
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

let cachedSidebarSupport = null;

async function loadVitePressSidebarSupport() {
  if (cachedSidebarSupport) return cachedSidebarSupport;

  const req = createRequire(import.meta.url);
  const vpPkgPath = req.resolve('vitepress/package.json');
  const vpReq = createRequire(vpPkgPath);
  const viteReq = createRequire(vpReq.resolve('vite/package.json'));
  const esbuild = viteReq('esbuild');
  const sidebarModulePath = vpReq.resolve(
    'vitepress/dist/client/theme-default/support/sidebar.js'
  );

  const result = await esbuild.build({
    entryPoints: [sidebarModulePath],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'neutral',
    plugins: [
      {
        name: 'stub-vitepress-client',
        setup(build) {
          build.onResolve({ filter: /^vitepress$/ }, () => ({
            path: 'vitepress',
            namespace: 'vp-stub',
          }));
          build.onLoad({ filter: /.*/, namespace: 'vp-stub' }, () => ({
            contents:
              'export const withBase = (p) => p; export const useData = () => ({ site: { value: { cleanUrls: false } } });',
            loader: 'js',
          }));
        },
      },
    ],
  });

  const bundledCode = result.outputFiles[0].text;
  const dataUrl = `data:text/javascript;base64,${Buffer.from(bundledCode).toString('base64')}`;
  cachedSidebarSupport = await import(dataUrl);
  return cachedSidebarSupport;
}

function checkEnglishTextHygiene(label, text, errors) {
  if (typeof text !== 'string' || text.trim() === '') {
    errors.push(`[Check 1] ${label} must be a non-empty English string.`);
    return;
  }
  let sanitized = text.normalize('NFC');
  for (const pattern of VIETNAMESE_ALLOWLIST) {
    sanitized = sanitized.replace(pattern, '');
  }
  const match = sanitized.match(VIETNAMESE_DIACRITIC_RE);
  if (match) {
    errors.push(
      `[Check 5] ${label} contains stray Vietnamese character "${match[0]}": "${text}"`
    );
  }
  errors.push(...checkLinesAgainstBlacklist(label, [text], { allowExemptions: false }));
}

function checkVietnameseTextHygiene(label, text, errors) {
  if (typeof text !== 'string' || text.trim() === '') {
    errors.push(`[Check 1] ${label} must be a non-empty Vietnamese string.`);
    return;
  }
  errors.push(...checkLinesAgainstBlacklist(label, [text], { allowExemptions: false }));
}

export function compareNav(
  viNav,
  enNav,
  pathLabel = 'nav',
  errors = [],
  resolvedRoot = null,
  checkEnDisk = true
) {
  if (!Array.isArray(viNav) || !Array.isArray(enNav)) {
    errors.push(`[Check 1] Nav section "${pathLabel}" must be an array in both locales.`);
    return errors;
  }
  if (viNav.length !== enNav.length) {
    errors.push(
      `[Check 1] Nav item count mismatch at "${pathLabel}": VI=${viNav.length}, EN=${enNav.length}.`
    );
  }

  const len = Math.min(viNav.length, enNav.length);
  for (let i = 0; i < len; i += 1) {
    const viItem = viNav[i];
    const enItem = enNav[i];
    const itemLabel = `${pathLabel}[${i}] (${enItem?.text ?? viItem?.text ?? 'unnamed'})`;

    checkVietnameseTextHygiene(`${itemLabel}.vi.text`, viItem?.text, errors);
    checkEnglishTextHygiene(`${itemLabel}.en.text`, enItem?.text, errors);

    const hasViLink = viItem?.link !== undefined;
    const hasEnLink = enItem?.link !== undefined;
    if (hasViLink || hasEnLink) {
      if (typeof viItem?.link !== 'string' || typeof enItem?.link !== 'string') {
        errors.push(`[Check 1] Nav link presence mismatch at "${itemLabel}".`);
      } else {
        const viSlug = normalizeSlug(viItem.link);
        const expected = expectedEnUrl(viSlug);
        if (enItem.link !== expected) {
          errors.push(
            `[Check 1] Nav link mismatch at "${itemLabel}": expected "${expected}", got "${enItem.link}".`
          );
        }
        if (resolvedRoot) {
          const viMd = docUrlToMdRelPath(viItem.link);
          const enMd = docUrlToMdRelPath(enItem.link);
          if (!isRegularFile(path.join(resolvedRoot, viMd))) {
            errors.push(`[Check 1] VI nav link target missing on disk at "${itemLabel}": "${viMd}".`);
          }
          if (checkEnDisk && !isRegularFile(path.join(resolvedRoot, enMd))) {
            errors.push(`[Check 1] EN nav link target missing on disk at "${itemLabel}": "${enMd}".`);
          }
        }
      }
    }

    const hasViActive = viItem?.activeMatch !== undefined;
    const hasEnActive = enItem?.activeMatch !== undefined;
    if (hasViActive || hasEnActive) {
      if (typeof viItem?.activeMatch !== 'string' || typeof enItem?.activeMatch !== 'string') {
        errors.push(`[Check 1] Nav activeMatch presence mismatch at "${itemLabel}".`);
      } else {
        let viRe = null;
        let enRe = null;
        try {
          viRe = new RegExp(viItem.activeMatch);
        } catch (err) {
          errors.push(
            `[Check 1] Invalid VI nav activeMatch regex at "${itemLabel}": ${err.message}`
          );
        }
        try {
          enRe = new RegExp(enItem.activeMatch);
        } catch (err) {
          errors.push(
            `[Check 1] Invalid EN nav activeMatch regex at "${itemLabel}": ${err.message}`
          );
        }
        if (viItem.activeMatch.startsWith('^/') && !enItem.activeMatch.startsWith('^/en/')) {
          errors.push(
            `[Check 1] EN nav activeMatch at "${itemLabel}" must start with "^/en/": got "${enItem.activeMatch}".`
          );
        }
        if (viRe && typeof viItem?.link === 'string' && !viRe.test(viItem.link)) {
          errors.push(
            `[Check 1] VI nav activeMatch "${viItem.activeMatch}" at "${itemLabel}" does not match its own link "${viItem.link}".`
          );
        }
        if (enRe && typeof enItem?.link === 'string' && !enRe.test(enItem.link)) {
          errors.push(
            `[Check 1] EN nav activeMatch "${enItem.activeMatch}" at "${itemLabel}" does not match its own link "${enItem.link}".`
          );
        }
      }
    }

    const hasViItems = viItem?.items !== undefined;
    const hasEnItems = enItem?.items !== undefined;
    if (hasViItems || hasEnItems) {
      if (!Array.isArray(viItem?.items) || !Array.isArray(enItem?.items)) {
        errors.push(`[Check 1] Nav dropdown items mismatch at "${itemLabel}".`);
      } else {
        compareNav(viItem.items, enItem.items, itemLabel, errors, resolvedRoot, checkEnDisk);
      }
    } else if (!hasViLink && !hasEnLink) {
      errors.push(`[Check 1] Nav item "${itemLabel}" must define either "link" or "items".`);
    }
  }

  return errors;
}

const EXPECTED_SIDEBAR_PAIRS = [
  ['/v2-beta/android-sdk/', '/en/v2-beta/android-sdk/'],
  ['/v2-beta/ios-sdk/', '/en/v2-beta/ios-sdk/'],
  ['/v2-beta/web-sdk/', '/en/v2-beta/web-sdk/'],
  ['/v2-beta/', '/en/v2-beta/'],
  ['/open-api/v3/', '/en/open-api/v3/'],
  ['/open-api/v2/', '/en/open-api/v2/'],
  ['/android-sdk/', '/en/android-sdk/'],
  ['/ios-sdk/', '/en/ios-sdk/'],
  ['/flutter-sdk/', '/en/flutter-sdk/'],
  ['/web/web-quick-dial-widget', '/en/web/web-quick-dial-widget'],
  ['/web/backend-provisioning', '/en/web/backend-provisioning'],
  ['/web/', '/en/web/'],
  ['/', '/en/'],
];

const ROOT_ONLY_SIDEBAR_KEYS = ['/web/web-phone'];

export async function verifyConfigSync(
  siteConfig,
  errors,
  resolvedRoot = null,
  scope = 'all'
) {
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

  const viKeys = Object.keys(viSidebar);
  const enKeys = Object.keys(enSidebar);
  const expectedViKeySet = new Set([
    ...EXPECTED_SIDEBAR_PAIRS.map(([viKey]) => viKey),
    ...ROOT_ONLY_SIDEBAR_KEYS,
  ]);
  const expectedEnKeySet = new Set(EXPECTED_SIDEBAR_PAIRS.map(([, enKey]) => enKey));

  const extraViKeys = viKeys.filter((k) => !expectedViKeySet.has(k));
  const missingViKeys = [...expectedViKeySet].filter((k) => !viKeys.includes(k));
  if (extraViKeys.length > 0 || missingViKeys.length > 0 || viKeys.length !== expectedViKeySet.size) {
    errors.push(
      `[Check 1] Unexpected VI sidebar keys. Extra: [${extraViKeys.join(', ')}], Missing: [${missingViKeys.join(', ')}], Total: ${viKeys.length} (expected ${expectedViKeySet.size}).`
    );
  }

  const extraEnKeys = enKeys.filter((k) => !expectedEnKeySet.has(k));
  const missingEnKeys = [...expectedEnKeySet].filter((k) => !enKeys.includes(k));
  if (extraEnKeys.length > 0 || missingEnKeys.length > 0 || enKeys.length !== expectedEnKeySet.size) {
    errors.push(
      `[Check 1] Unexpected EN sidebar keys. Extra: [${extraEnKeys.join(', ')}], Missing: [${missingEnKeys.join(', ')}], Total: ${enKeys.length} (expected ${expectedEnKeySet.size}).`
    );
  }

  // Verify VitePress tie-break insertion ordering (specific keys precede parent prefixes)
  const checkKeyOrder = (keys, beforeKeys, afterKey, label) => {
    const afterIdx = keys.indexOf(afterKey);
    if (afterIdx === -1) return;
    for (const beforeKey of beforeKeys) {
      const beforeIdx = keys.indexOf(beforeKey);
      if (beforeIdx !== -1 && beforeIdx > afterIdx) {
        errors.push(
          `[Check 1] ${label} sidebar key "${beforeKey}" (index ${beforeIdx}) must precede "${afterKey}" (index ${afterIdx}) for VitePress tie-break.`
        );
      }
    }
  };

  checkKeyOrder(
    viKeys,
    ['/web/web-quick-dial-widget', '/web/web-phone', '/web/backend-provisioning'],
    '/web/',
    'VI'
  );
  checkKeyOrder(
    viKeys,
    ['/v2-beta/android-sdk/', '/v2-beta/ios-sdk/', '/v2-beta/web-sdk/'],
    '/v2-beta/',
    'VI'
  );
  checkKeyOrder(
    enKeys,
    ['/en/web/web-quick-dial-widget', '/en/web/backend-provisioning'],
    '/en/web/',
    'EN'
  );
  checkKeyOrder(
    enKeys,
    ['/en/v2-beta/android-sdk/', '/en/v2-beta/ios-sdk/', '/en/v2-beta/web-sdk/'],
    '/en/v2-beta/',
    'EN'
  );

  for (const [viKey, enKey] of EXPECTED_SIDEBAR_PAIRS) {
    if (!viSidebar[viKey] || !enSidebar[enKey]) {
      errors.push(`[Check 1] Missing sidebar section pair "${viKey}" <-> "${enKey}".`);
      continue;
    }
    compareSidebarTrees(viSidebar[viKey], enSidebar[enKey], enKey, errors);
  }

  const sidebarSupport = await loadVitePressSidebarSupport();
  const { getSidebar, getFlatSideBarLinks } = sidebarSupport;

  // Root-only /web/web-phone must mirror Widgets sidebar and not include web/web-phone itself
  if (viSidebar['/web/web-phone'] && viSidebar['/web/web-quick-dial-widget']) {
    const webPhoneLinks = getFlatSideBarLinks(viSidebar['/web/web-phone']).map((l) => l.link);
    const widgetLinks = getFlatSideBarLinks(viSidebar['/web/web-quick-dial-widget']).map(
      (l) => l.link
    );
    if (
      webPhoneLinks.length !== widgetLinks.length ||
      webPhoneLinks.some((link, idx) => link !== widgetLinks[idx])
    ) {
      errors.push(
        `[Check 1] Sidebar "/web/web-phone" must mirror "/web/web-quick-dial-widget": got [${webPhoneLinks.join(', ')}].`
      );
    }
  }

  const viNav = rootLocale?.themeConfig?.nav ?? [];
  const enNav = enLocale?.themeConfig?.nav ?? [];
  compareNav(viNav, enNav, 'nav', errors, resolvedRoot, scope !== 'infra');

  // Verify SDKs vs Widgets nav activeMatch boundaries for /web/* pages (VI & EN)
  const viSdksNav = viNav.find((item) => item?.text === 'SDKs');
  const viWidgetsNav = viNav.find((item) => item?.text === 'Widgets');
  if (viSdksNav?.activeMatch && viWidgetsNav?.activeMatch) {
    const sdksRe = new RegExp(viSdksNav.activeMatch);
    const widgetsRe = new RegExp(viWidgetsNav.activeMatch);
    if (sdksRe.test('/web/web-quick-dial-widget') || sdksRe.test('/web/web-phone')) {
      errors.push('[Check 1] VI SDKs nav activeMatch must exclude widget routes.');
    }
    if (!widgetsRe.test('/web/web-quick-dial-widget') || !widgetsRe.test('/web/web-phone')) {
      errors.push('[Check 1] VI Widgets nav activeMatch must match both widget routes.');
    }
  }
  const enSdksNav = enNav.find((item) => item?.text === 'SDKs');
  const enWidgetsNav = enNav.find((item) => item?.text === 'Widgets');
  if (enSdksNav?.activeMatch && enWidgetsNav?.activeMatch) {
    const enSdksRe = new RegExp(enSdksNav.activeMatch);
    const enWidgetsRe = new RegExp(enWidgetsNav.activeMatch);
    if (enSdksRe.test('/en/web/web-quick-dial-widget') || !enSdksRe.test('/en/web/web-sdk')) {
      errors.push('[Check 1] EN SDKs nav activeMatch failed /en/web/* SDK vs widget isolation.');
    }
    if (!enWidgetsRe.test('/en/web/web-quick-dial-widget') || enWidgetsRe.test('/en/web/web-sdk')) {
      errors.push('[Check 1] EN Widgets nav activeMatch failed /en/web/* widget vs SDK isolation.');
    }
  }

  // Verify collectSidebarLinks (both full map and ignoring duplicate /web/web-phone key)
  const viSidebarSlugs = collectSidebarLinks(viSidebar);
  const viSidebarWithoutWebPhone = Object.fromEntries(
    Object.entries(viSidebar).filter(([key]) => !ROOT_ONLY_SIDEBAR_KEYS.includes(key))
  );
  const viSidebarSlugsNoDupKey = collectSidebarLinks(viSidebarWithoutWebPhone);
  const enSidebarSlugs = collectSidebarLinks(enSidebar);

  if (viSidebarSlugs.length !== 84) {
    errors.push(`[Check 1] Expected 84 unique VI sidebar links, found ${viSidebarSlugs.length}.`);
  }
  if (viSidebarSlugsNoDupKey.length !== 84) {
    errors.push(
      `[Check 1] Expected 84 unique VI sidebar links excluding root-only keys, found ${viSidebarSlugsNoDupKey.length}.`
    );
  }
  if (enSidebarSlugs.length !== 84) {
    errors.push(`[Check 1] Expected 84 unique EN sidebar links, found ${enSidebarSlugs.length}.`);
  }

  const assertResolvedSidebar = (
    label,
    sidebarObj,
    relPath,
    { expectedLinks, allowedPrefix, expectedCount }
  ) => {
    const resolved = getSidebar(sidebarObj, relPath);
    const flatLinks = getFlatSideBarLinks(resolved).map((item) => item.link);
    if (flatLinks.length === 0) {
      errors.push(`[Check 1] getSidebar("${relPath}") [${label}] returned empty sidebar.`);
      return;
    }
    if (expectedCount !== undefined && flatLinks.length !== expectedCount) {
      errors.push(
        `[Check 1] getSidebar("${relPath}") [${label}] expected ${expectedCount} links, got ${flatLinks.length} (${flatLinks.join(', ')}).`
      );
    }
    if (expectedLinks) {
      const actualSet = new Set(flatLinks);
      const missing = expectedLinks.filter((link) => !actualSet.has(link));
      const extra = flatLinks.filter((link) => !expectedLinks.includes(link));
      if (missing.length > 0 || extra.length > 0) {
        errors.push(
          `[Check 1] getSidebar("${relPath}") [${label}] link mismatch. Missing: [${missing.join(', ')}], Extra: [${extra.join(', ')}].`
        );
      }
    }
    if (allowedPrefix) {
      const leaked = flatLinks.filter((link) => !link.startsWith(allowedPrefix));
      if (leaked.length > 0) {
        errors.push(
          `[Check 1] getSidebar("${relPath}") [${label}] leaked cross-product links outside "${allowedPrefix}": ${leaked.join(', ')}`
        );
      }
    }
  };

  // Explicit getSidebar() tie-break & cross-SDK isolation checks
  const sidebarIsolationCases = [
    [
      'VI Widgets',
      viSidebar,
      'web/web-quick-dial-widget.md',
      { expectedLinks: ['/web/web-quick-dial-widget'], expectedCount: 1 },
    ],
    [
      'EN Widgets',
      enSidebar,
      'en/web/web-quick-dial-widget.md',
      { expectedLinks: ['/en/web/web-quick-dial-widget'], expectedCount: 1 },
    ],
    [
      'VI Provisioning',
      viSidebar,
      'web/backend-provisioning.md',
      { expectedLinks: ['/web/backend-provisioning'], expectedCount: 1 },
    ],
    [
      'EN Provisioning',
      enSidebar,
      'en/web/backend-provisioning.md',
      { expectedLinks: ['/en/web/backend-provisioning'], expectedCount: 1 },
    ],
    [
      'VI Web Phone',
      viSidebar,
      'web/web-phone.md',
      { expectedLinks: ['/web/web-quick-dial-widget'], expectedCount: 1 },
    ],
    [
      'VI Web SDK 1.x',
      viSidebar,
      'web/web-sdk.md',
      {
        expectedLinks: [
          '/web/web-sdk',
          '/web/web-sdk-reference',
          '/web/web-sdk-frameworks',
          '/web/changelog',
        ],
        expectedCount: 4,
      },
    ],
    [
      'EN Web SDK 1.x',
      enSidebar,
      'en/web/web-sdk.md',
      {
        expectedLinks: [
          '/en/web/web-sdk',
          '/en/web/web-sdk-reference',
          '/en/web/web-sdk-frameworks',
          '/en/web/changelog',
        ],
        expectedCount: 4,
      },
    ],
    [
      'VI Android 2.0 Beta',
      viSidebar,
      'v2-beta/android-sdk/cuoc-goi.md',
      { allowedPrefix: '/v2-beta/android-sdk/', expectedCount: 8 },
    ],
    [
      'EN Android 2.0 Beta',
      enSidebar,
      'en/v2-beta/android-sdk/calls.md',
      { allowedPrefix: '/en/v2-beta/android-sdk/', expectedCount: 8 },
    ],
    [
      'VI v2-beta Overview',
      viSidebar,
      'v2-beta/gioi-thieu.md',
      {
        expectedLinks: [
          '/v2-beta/gioi-thieu',
          '/v2-beta/web-sdk/bat-dau-nhanh',
          '/v2-beta/android-sdk/cau-hinh-sdk',
          '/v2-beta/ios-sdk/cau-hinh-sdk',
        ],
        allowedPrefix: '/v2-beta/',
        expectedCount: 4,
      },
    ],
    [
      'EN v2-beta Overview',
      enSidebar,
      'en/v2-beta/overview.md',
      {
        expectedLinks: [
          '/en/v2-beta/overview',
          '/en/v2-beta/web-sdk/quick-start',
          '/en/v2-beta/android-sdk/installation',
          '/en/v2-beta/ios-sdk/installation',
        ],
        allowedPrefix: '/en/v2-beta/',
        expectedCount: 4,
      },
    ],
    [
      'VI Android 1.x',
      viSidebar,
      'android-sdk/huong-dan-su-dung.md',
      { allowedPrefix: '/android-sdk/', expectedCount: 6 },
    ],
    [
      'EN Android 1.x',
      enSidebar,
      'en/android-sdk/calls.md',
      { allowedPrefix: '/en/android-sdk/', expectedCount: 6 },
    ],
    [
      'VI iOS 1.x',
      viSidebar,
      'ios-sdk/huong-dan-su-dung.md',
      { allowedPrefix: '/ios-sdk/', expectedCount: 6 },
    ],
    [
      'EN iOS 1.x',
      enSidebar,
      'en/ios-sdk/calls.md',
      { allowedPrefix: '/en/ios-sdk/', expectedCount: 6 },
    ],
    [
      'VI Flutter 1.x',
      viSidebar,
      'flutter-sdk/huong-dan-tich-hop.md',
      { allowedPrefix: '/flutter-sdk/', expectedCount: 1 },
    ],
    [
      'EN Flutter 1.x',
      enSidebar,
      'en/flutter-sdk/integration-guide.md',
      { allowedPrefix: '/en/flutter-sdk/', expectedCount: 1 },
    ],
    [
      'VI iOS 2.0 Beta',
      viSidebar,
      'v2-beta/ios-sdk/cuoc-goi.md',
      { allowedPrefix: '/v2-beta/ios-sdk/', expectedCount: 8 },
    ],
    [
      'EN iOS 2.0 Beta',
      enSidebar,
      'en/v2-beta/ios-sdk/calls.md',
      { allowedPrefix: '/en/v2-beta/ios-sdk/', expectedCount: 8 },
    ],
    [
      'VI Web 2.0 Beta',
      viSidebar,
      'v2-beta/web-sdk/bat-dau-nhanh.md',
      { allowedPrefix: '/v2-beta/web-sdk/', expectedCount: 4 },
    ],
    [
      'EN Web 2.0 Beta',
      enSidebar,
      'en/v2-beta/web-sdk/quick-start.md',
      { allowedPrefix: '/en/v2-beta/web-sdk/', expectedCount: 4 },
    ],
    [
      'VI Open API v3',
      viSidebar,
      'open-api/v3/introduction.md',
      { allowedPrefix: '/open-api/v3/', expectedCount: 22 },
    ],
    [
      'EN Open API v3',
      enSidebar,
      'en/open-api/v3/introduction.md',
      { allowedPrefix: '/en/open-api/v3/', expectedCount: 22 },
    ],
    [
      'VI Open API v2',
      viSidebar,
      'open-api/v2/introduction.md',
      { allowedPrefix: '/open-api/v2/', expectedCount: 22 },
    ],
    [
      'EN Open API v2',
      enSidebar,
      'en/open-api/v2/introduction.md',
      { allowedPrefix: '/en/open-api/v2/', expectedCount: 22 },
    ],
    ['VI Fallback', viSidebar, 'webhook_sample_payload.md', { expectedCount: 7 }],
  ];

  for (const [label, sidebarObj, relPath, expectations] of sidebarIsolationCases) {
    assertResolvedSidebar(label, sidebarObj, relPath, expectations);
  }

  return {
    viSidebar,
    enSidebar,
    viSidebarSlugs,
    enSidebarSlugs,
    sidebarSupport,
  };
}

function docUrlToMdRelPath(docUrl) {
  const { pathname } = splitUrlParts(docUrl.trim());
  const clean = pathname.replace(/^\/+/, '').replace(/\/+$/, '');
  if (!clean) return 'index.md';
  if (clean === 'en') return 'en/index.md';
  if (clean.endsWith('.md')) return clean;
  if (clean.endsWith('.html')) return `${clean.slice(0, -5)}.md`;
  return `${clean}.md`;
}

const EXPECTED_PRODUCT_IDS = [
  'open-api',
  'android-sdk',
  'ios-sdk',
  'web-sdk',
  'flutter-sdk',
  'v2-beta-overview',
  'shared-provisioning',
  'widgets',
];

const VALID_VERSION_TONES = new Set(['stable', 'beta', 'legacy', 'archived']);

export function verifyProductVersioningAndHub(
  resolvedRoot,
  activePages,
  plannedEnFiles,
  scope,
  errors
) {
  // 1. Validate PRODUCT_CONTEXTS (8 contexts)
  const actualContextIds = Object.keys(PRODUCT_CONTEXTS);
  if (actualContextIds.length !== EXPECTED_PRODUCT_IDS.length) {
    errors.push(
      `[Check 1] Expected ${EXPECTED_PRODUCT_IDS.length} PRODUCT_CONTEXTS, found ${actualContextIds.length}.`
    );
  }
  for (const expectedId of EXPECTED_PRODUCT_IDS) {
    const ctx = PRODUCT_CONTEXTS[expectedId];
    if (!ctx) {
      errors.push(`[Check 1] Missing PRODUCT_CONTEXTS entry "${expectedId}".`);
      continue;
    }
    if (ctx.id !== expectedId) {
      errors.push(`[Check 1] PRODUCT_CONTEXTS["${expectedId}"].id mismatch: got "${ctx.id}".`);
    }
    checkVietnameseTextHygiene(`PRODUCT_CONTEXTS.${expectedId}.category.vi`, ctx.category?.vi, errors);
    checkEnglishTextHygiene(`PRODUCT_CONTEXTS.${expectedId}.category.en`, ctx.category?.en, errors);
    checkVietnameseTextHygiene(`PRODUCT_CONTEXTS.${expectedId}.name.vi`, ctx.name?.vi, errors);
    checkEnglishTextHygiene(`PRODUCT_CONTEXTS.${expectedId}.name.en`, ctx.name?.en, errors);
    checkVietnameseTextHygiene(
      `PRODUCT_CONTEXTS.${expectedId}.scopeLabel.vi`,
      ctx.scopeLabel?.vi,
      errors
    );
    checkEnglishTextHygiene(
      `PRODUCT_CONTEXTS.${expectedId}.scopeLabel.en`,
      ctx.scopeLabel?.en,
      errors
    );

    if (!Array.isArray(ctx.versions) || ctx.versions.length === 0) {
      errors.push(`[Check 1] PRODUCT_CONTEXTS.${expectedId}.versions must be non-empty.`);
      continue;
    }
    for (const ver of ctx.versions) {
      if (typeof ver.id !== 'string' || !ver.id) {
        errors.push(`[Check 1] Missing version id in PRODUCT_CONTEXTS.${expectedId}.`);
      }
      if (typeof ver.label !== 'string' || !ver.label) {
        errors.push(`[Check 1] Missing version label in PRODUCT_CONTEXTS.${expectedId}.${ver.id}.`);
      }
      if (!VALID_VERSION_TONES.has(ver.badge?.tone)) {
        errors.push(
          `[Check 1] Invalid badge tone "${ver.badge?.tone}" in PRODUCT_CONTEXTS.${expectedId}.${ver.id}.`
        );
      }
      checkVietnameseTextHygiene(
        `PRODUCT_CONTEXTS.${expectedId}.${ver.id}.badge.vi`,
        ver.badge?.vi,
        errors
      );
      checkEnglishTextHygiene(
        `PRODUCT_CONTEXTS.${expectedId}.${ver.id}.badge.en`,
        ver.badge?.en,
        errors
      );
      checkVietnameseTextHygiene(
        `PRODUCT_CONTEXTS.${expectedId}.${ver.id}.subtitle.vi`,
        ver.subtitle?.vi,
        errors
      );
      checkEnglishTextHygiene(
        `PRODUCT_CONTEXTS.${expectedId}.${ver.id}.subtitle.en`,
        ver.subtitle?.en,
        errors
      );
    }
  }

  // 2. Validate resolveProductContext()
  const contextCases = [
    ['/vbot-documentation/en/open-api/v3/call-session.html', 'open-api', 'v3'],
    ['/open-api/v2/introduction.md', 'open-api', 'v2'],
    ['/vbot-documentation/en/android-sdk/calls.html', 'android-sdk', '1.x'],
    ['/vbot-documentation/v2-beta/android-sdk/cuoc-goi.html', 'android-sdk', '2.0-beta'],
    ['/ios-sdk/cau-hinh-sdk.md', 'ios-sdk', '1.x'],
    ['/vbot-documentation/en/v2-beta/ios-sdk/meetings.html', 'ios-sdk', '2.0-beta'],
    ['/web/web-sdk.html', 'web-sdk', '1.x'],
    ['/en/v2-beta/web-sdk/quick-start.html', 'web-sdk', '2.0-beta'],
    ['/flutter-sdk/huong-dan-tich-hop.md', 'flutter-sdk', '1.x'],
    ['/en/flutter-sdk/integration-guide.html', 'flutter-sdk', '1.x'],
    ['/v2-beta/gioi-thieu.html', 'v2-beta-overview', '2.0-beta'],
    ['/en/v2-beta/overview.html', 'v2-beta-overview', '2.0-beta'],
    ['/web/backend-provisioning.html', 'shared-provisioning', 'shared'],
    ['/en/web/backend-provisioning.html', 'shared-provisioning', 'shared'],
    ['/web/web-quick-dial-widget.md', 'widgets', 'widget'],
    ['/en/web/web-quick-dial-widget.html', 'widgets', 'widget'],
    ['/web/web-phone.md', 'widgets', 'widget'],
  ];

  for (const [inputPath, expectedProductId, expectedVersionId] of contextCases) {
    const resolved = resolveProductContext(inputPath);
    if (
      !resolved ||
      resolved.productId !== expectedProductId ||
      resolved.activeVersionId !== expectedVersionId
    ) {
      errors.push(
        `[Check 1] resolveProductContext("${inputPath}") expected ${expectedProductId}@${expectedVersionId}, got ${resolved ? `${resolved.productId}@${resolved.activeVersionId}` : 'null'}.`
      );
    }
  }

  const nullContextCases = [
    'index.md',
    '/en/index.html',
    '/',
    '/en/',
    'webhook_sample_payload.md',
    '/vbot-documentation/en/non-existent.html',
  ];
  for (const inputPath of nullContextCases) {
    const resolved = resolveProductContext(inputPath);
    if (resolved !== null) {
      errors.push(
        `[Check 1] resolveProductContext("${inputPath}") expected null, got ${resolved.productId}@${resolved.activeVersionId}.`
      );
    }
  }

  // 3. Validate resolveProductVersionPath() for open-api, android-sdk, ios-sdk, web-sdk, flutter-sdk & single-version contexts
  const versionSwitchCases = [
    [
      '/vbot-documentation/en/open-api/v3/call-session.html',
      'v2',
      'en',
      false,
      '/en/open-api/v2/introduction.html',
    ],
    ['/open-api/v2/customer-group.html', 'v3', 'root', false, '/open-api/v3/customers.html'],
    ['/en/open-api/v2/customers.html', 'v3', 'en', true, '/en/open-api/v3/customers'],
    [
      '/vbot-documentation/en/android-sdk/calls.html',
      '2.0-beta',
      'en',
      false,
      '/en/v2-beta/android-sdk/calls.html',
    ],
    [
      '/en/v2-beta/android-sdk/meetings.html',
      '1.x',
      'en',
      false,
      '/en/android-sdk/installation.html',
    ],
    [
      '/v2-beta/android-sdk/cuoc-goi.html',
      '1.x',
      'root',
      false,
      '/android-sdk/huong-dan-su-dung.html',
    ],
    [
      '/android-sdk/huong-dan-su-dung.html',
      '2.0-beta',
      'root',
      true,
      '/v2-beta/android-sdk/cuoc-goi',
    ],
    ['/v2-beta/ios-sdk/custom-ui.html', '1.x', 'root', true, '/ios-sdk/cau-hinh-sdk'],
    ['/en/ios-sdk/calls.html', '2.0-beta', 'en', false, '/en/v2-beta/ios-sdk/calls.html'],
    ['/en/v2-beta/ios-sdk/calls.html', '1.x', 'en', false, '/en/ios-sdk/calls.html'],
    [
      '/en/web/web-sdk-reference.html',
      '2.0-beta',
      'en',
      false,
      '/en/v2-beta/web-sdk/api-reference.html',
    ],
    ['/en/web/changelog.html', '2.0-beta', 'en', false, '/en/v2-beta/web-sdk/quick-start.html'],
    [
      '/en/v2-beta/web-sdk/push-notifications.html',
      '1.x',
      'en',
      false,
      '/en/web/web-sdk.html',
    ],
    ['/v2-beta/web-sdk/tich-hop-npm.html', '1.x', 'root', false, '/web/web-sdk-frameworks.html'],
    [
      '/flutter-sdk/huong-dan-tich-hop.html',
      '1.x',
      'root',
      false,
      '/flutter-sdk/huong-dan-tich-hop.html',
    ],
    [
      '/en/flutter-sdk/integration-guide.html',
      '1.x',
      'en',
      false,
      '/en/flutter-sdk/integration-guide.html',
    ],
    ['/en/v2-beta/overview.html', '2.0-beta', 'en', false, '/en/v2-beta/overview.html'],
    [
      '/en/web/backend-provisioning.html',
      'shared',
      'en',
      false,
      '/en/web/backend-provisioning.html',
    ],
    [
      '/en/web/web-quick-dial-widget.html',
      'widget',
      'en',
      false,
      '/en/web/web-quick-dial-widget.html',
    ],
    ['/web/web-phone.html', 'widget', 'root', false, '/web/web-phone.html'],
  ];

  for (const [inputPath, targetVersion, localeIdx, cleanUrls, expectedOutput] of versionSwitchCases) {
    const actual = resolveProductVersionPath(inputPath, targetVersion, localeIdx, cleanUrls);
    if (actual !== expectedOutput) {
      errors.push(
        `[Check 1] resolveProductVersionPath("${inputPath}", "${targetVersion}", "${localeIdx}", ${cleanUrls}) expected "${expectedOutput}", got "${actual}".`
      );
    }
  }

  // Sweep all 84 non-home active pages to verify every product version transition lands on an existing page
  const checkEnDisk = scope !== 'infra';
  for (const page of activePages) {
    if (page.viSlug === '') continue;
    const viCtx = resolveProductContext(page.viFile);
    const enCtx = resolveProductContext(page.enFile);
    if (!viCtx || !enCtx) {
      errors.push(`[Check 1] Active doc "${page.viFile}" / "${page.enFile}" failed resolveProductContext.`);
      continue;
    }
    if (viCtx.productId !== enCtx.productId || viCtx.activeVersionId !== enCtx.activeVersionId) {
      errors.push(
        `[Check 1] Context mismatch between "${page.viFile}" (${viCtx.productId}@${viCtx.activeVersionId}) and "${page.enFile}" (${enCtx.productId}@${enCtx.activeVersionId}).`
      );
    }
    for (const ver of viCtx.contextConfig.versions) {
      const targetVi = resolveProductVersionPath(page.viFile, ver.id, 'root');
      const targetEn = resolveProductVersionPath(page.enFile, ver.id, 'en');
      if (targetVi.startsWith(`${BASE_PREFIX}/`) || targetEn.startsWith(`${BASE_PREFIX}/`)) {
        errors.push(
          `[Check 1] resolveProductVersionPath returned base-prefixed route for "${page.viFile}" -> "${targetVi}" / "${targetEn}".`
        );
        continue;
      }
      const targetViMd = docUrlToMdRelPath(targetVi);
      const targetEnMd = docUrlToMdRelPath(targetEn);
      if (!isRegularFile(path.join(resolvedRoot, targetViMd))) {
        errors.push(
          `[Check 1] Version switch "${page.viFile}" -> "${ver.id}" points to missing VI file "${targetViMd}".`
        );
      }
      if (!plannedEnFiles.has(targetEnMd)) {
        errors.push(
          `[Check 1] Version switch "${page.enFile}" -> "${ver.id}" resolves to unplanned EN target "${targetEnMd}".`
        );
      }
      if (checkEnDisk && !isRegularFile(path.join(resolvedRoot, targetEnMd))) {
        errors.push(
          `[Check 1] Version switch "${page.enFile}" -> "${ver.id}" points to missing EN file "${targetEnMd}".`
        );
      }
    }
  }

  // 4. Validate hub-config.ts (HOME_PRODUCT_TRACKS + versionLinks, getSidebarCrossLinks)
  const validateHubLinkPair = (viLink, enLink, label) => {
    if (typeof viLink !== 'string' || typeof enLink !== 'string') {
      errors.push(`[Check 1] ${label} must define both viLink and enLink strings.`);
      return;
    }
    if (
      viLink === BASE_PREFIX ||
      viLink.startsWith(`${BASE_PREFIX}/`) ||
      enLink === BASE_PREFIX ||
      enLink.startsWith(`${BASE_PREFIX}/`)
    ) {
      errors.push(
        `[Check 1] ${label} link must not include base prefix "${BASE_PREFIX}/": "${viLink}" / "${enLink}".`
      );
      return;
    }
    if (!viLink.startsWith('/') || viLink.startsWith('/en/')) {
      errors.push(`[Check 1] ${label}.viLink must be a VI root path: "${viLink}".`);
    }
    if (!enLink.startsWith('/en/')) {
      errors.push(`[Check 1] ${label}.enLink must start with "/en/": "${enLink}".`);
    }

    const expectedEn = resolveLocalePath(viLink, 'en');
    const expectedVi = resolveLocalePath(enLink, 'root');
    if (expectedEn !== enLink) {
      errors.push(
        `[Check 1] ${label} VI->EN locale mismatch: resolveLocalePath("${viLink}", "en") returned "${expectedEn}", expected "${enLink}".`
      );
    }
    if (expectedVi !== viLink) {
      errors.push(
        `[Check 1] ${label} EN->VI locale mismatch: resolveLocalePath("${enLink}", "root") returned "${expectedVi}", expected "${viLink}".`
      );
    }

    const viMdRel = docUrlToMdRelPath(viLink);
    const enMdRel = docUrlToMdRelPath(enLink);
    if (!isRegularFile(path.join(resolvedRoot, viMdRel))) {
      errors.push(`[Check 1] ${label}.viLink target missing on disk: "${viMdRel}" (from "${viLink}").`);
    }
    if (!plannedEnFiles.has(enMdRel)) {
      errors.push(
        `[Check 1] ${label}.enLink target "${enMdRel}" is not one of the 85 planned EN pages.`
      );
    }
    if (checkEnDisk && !isRegularFile(path.join(resolvedRoot, enMdRel))) {
      errors.push(`[Check 1] ${label}.enLink target missing on disk: "${enMdRel}" (from "${enLink}").`);
    }
  };

  if (!Array.isArray(HOME_PRODUCT_TRACKS) || HOME_PRODUCT_TRACKS.length === 0) {
    errors.push('[Check 1] HOME_PRODUCT_TRACKS must be a non-empty array.');
  } else {
    HOME_PRODUCT_TRACKS.forEach((section, sIdx) => {
      const secLabel = `hub-config.HOME_PRODUCT_TRACKS[${sIdx}] (${section?.id ?? 'unknown'})`;
      checkVietnameseTextHygiene(`${secLabel}.heading.vi`, section?.heading?.vi, errors);
      checkEnglishTextHygiene(`${secLabel}.heading.en`, section?.heading?.en, errors);
      checkVietnameseTextHygiene(`${secLabel}.subtitle.vi`, section?.subtitle?.vi, errors);
      checkEnglishTextHygiene(`${secLabel}.subtitle.en`, section?.subtitle?.en, errors);
      if (!Array.isArray(section?.cards) || section.cards.length === 0) {
        errors.push(`[Check 1] ${secLabel}.cards must be a non-empty array.`);
        return;
      }
      section.cards.forEach((card, cIdx) => {
        const cardLabel = `${secLabel}.cards[${cIdx}]`;
        checkVietnameseTextHygiene(`${cardLabel}.title.vi`, card?.title?.vi, errors);
        checkEnglishTextHygiene(`${cardLabel}.title.en`, card?.title?.en, errors);
        checkVietnameseTextHygiene(`${cardLabel}.description.vi`, card?.description?.vi, errors);
        checkEnglishTextHygiene(`${cardLabel}.description.en`, card?.description?.en, errors);
        validateHubLinkPair(card?.viLink, card?.enLink, cardLabel);
        if (card?.versionLinks !== undefined) {
          if (!Array.isArray(card.versionLinks) || card.versionLinks.length === 0) {
            errors.push(`[Check 1] ${cardLabel}.versionLinks must be a non-empty array when present.`);
          } else {
            card.versionLinks.forEach((ver, vIdx) => {
              const verLabel = `${cardLabel}.versionLinks[${vIdx}]`;
              checkVietnameseTextHygiene(`${verLabel}.label.vi`, ver?.label?.vi, errors);
              checkEnglishTextHygiene(`${verLabel}.label.en`, ver?.label?.en, errors);
              if (ver?.tone !== undefined && !VALID_VERSION_TONES.has(ver.tone)) {
                errors.push(`[Check 1] ${verLabel}.tone "${ver.tone}" is invalid.`);
              }
              validateHubLinkPair(ver?.viLink, ver?.enLink, verLabel);
            });
          }
        }
      });
    });
  }

  for (const productId of EXPECTED_PRODUCT_IDS) {
    const groups = getSidebarCrossLinks(productId);
    if (!Array.isArray(groups) || groups.length === 0) {
      errors.push(`[Check 1] getSidebarCrossLinks("${productId}") must return at least 1 group.`);
      continue;
    }
    groups.forEach((group, gIdx) => {
      const grpLabel = `hub-config.getSidebarCrossLinks(${productId})[${gIdx}]`;
      checkVietnameseTextHygiene(`${grpLabel}.title.vi`, group?.title?.vi, errors);
      checkEnglishTextHygiene(`${grpLabel}.title.en`, group?.title?.en, errors);
      if (!Array.isArray(group?.items) || group.items.length === 0) {
        errors.push(`[Check 1] ${grpLabel}.items must be non-empty.`);
        return;
      }
      group.items.forEach((item, iIdx) => {
        const itemLabel = `${grpLabel}.items[${iIdx}]`;
        checkVietnameseTextHygiene(`${itemLabel}.text.vi`, item?.text?.vi, errors);
        checkEnglishTextHygiene(`${itemLabel}.text.en`, item?.text?.en, errors);
        validateHubLinkPair(item?.viLink, item?.enLink, itemLabel);
      });
    });
  }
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

  // Check 1b: VitePress config.mts locales, nav & multi-sidebar sync + VitePress getSidebar() resolution
  const { viSidebar, enSidebar, viSidebarSlugs, sidebarSupport } = await verifyConfigSync(
    siteConfig,
    errors,
    resolvedRoot,
    scope
  );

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

  // Verify every non-home active page resolves to a sidebar containing itself
  for (const page of activePages) {
    if (page.viSlug === '') continue;
    const viResolvedLinks = sidebarSupport
      .getFlatSideBarLinks(sidebarSupport.getSidebar(viSidebar, page.viFile))
      .map((item) => item.link);
    const enResolvedLinks = sidebarSupport
      .getFlatSideBarLinks(sidebarSupport.getSidebar(enSidebar, page.enFile))
      .map((item) => item.link);

    if (!viResolvedLinks.includes(`/${page.viSlug}`)) {
      errors.push(
        `[Check 1] getSidebar("${page.viFile}") does not contain self-link "/${page.viSlug}".`
      );
    }
    if (!enResolvedLinks.includes(`/en/${page.enSlug}`)) {
      errors.push(
        `[Check 1] getSidebar("${page.enFile}") does not contain self-link "/en/${page.enSlug}".`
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

  // Check 1d: Product version registry, cross-version resolvers & hub-config.ts
  verifyProductVersioningAndHub(resolvedRoot, activePages, plannedEnFiles, scope, errors);

  // Check 4b: Vue components VBot Meet technology/vendor blacklist
  const vueComponentsChecked = await checkVueComponentsBlacklist(resolvedRoot, errors);

  // Check 4c: No em-dash (U+2014) and capitalize after " - " across live docs & UI files
  await checkDashStylePolicy(resolvedRoot, activePages, errors);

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
  const appendHomeHubSectionIds = (relFile, ids) => {
    if (relFile === 'index.md' || relFile === 'en/index.md') {
      for (const sec of HOME_PRODUCT_TRACKS) {
        ids.add(`vbot-hub-${sec.id}`);
      }
    }
    return ids;
  };

  const renderedIdsCache = new Map();
  const getIdsForRelFile = async (relFile) => {
    if (renderedIdsCache.has(relFile)) {
      return renderedIdsCache.get(relFile);
    }
    const absPath = path.join(resolvedRoot, relFile);
    const raw = await fs.readFile(absPath, 'utf8');
    const html = md.render(raw, {});
    const ids = appendHomeHubSectionIds(relFile, extractRenderedIds(html));
    renderedIdsCache.set(relFile, ids);
    return ids;
  };

  // Checks 2–5 on in-scope EN files
  for (const page of scopedPages) {
    const absPath = path.join(resolvedRoot, page.enFile);
    if (!isRegularFile(absPath)) continue;

    const rawContent = await fs.readFile(absPath, 'utf8');
    const doc = extractDocumentRefs(md, rawContent);
    appendHomeHubSectionIds(page.enFile, doc.ids);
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
      vueComponentsChecked,
      productContexts: Object.keys(PRODUCT_CONTEXTS).length,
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
      `untranslated=${stats.untranslatedPaths} | productContexts=${stats.productContexts} | ` +
      `vue=${stats.vueComponentsChecked} | VitePress renderer=ready | ` +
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
