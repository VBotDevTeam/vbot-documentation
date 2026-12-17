<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useData, withBase } from 'vitepress'
import { HOME_PRODUCT_TRACKS } from '../../i18n/hub-config'
import type { VersionTone } from '../../i18n/route-map'

type SnippetId = 'api' | 'web' | 'webhook'
type TokenKind = 'plain' | 'kw' | 'str' | 'num' | 'key' | 'tag' | 'attr' | 'comment'

interface CodeToken {
  text: string
  kind?: TokenKind
}

interface SnippetTab {
  id: SnippetId
  label: string
  raw: string
  lines: CodeToken[][]
}

const SNIPPET_TABS: SnippetTab[] = [
  {
    id: 'api',
    label: 'REST API v3',
    raw: [
      'curl -X GET \\',
      '  "https://open-api-h01.vbot.vn/v3.0/api/hotline/getAll" \\',
      '  -H "X-API-Key: YOUR_OPEN_API_KEY"',
      '',
      '# => { "error": 0, "message": "success", "data": [...] }',
    ].join('\n'),
    lines: [
      [
        { text: 'curl', kind: 'kw' },
        { text: ' -X GET \\', kind: 'plain' },
      ],
      [
        { text: '  ', kind: 'plain' },
        { text: '"https://open-api-h01.vbot.vn/v3.0/api/hotline/getAll"', kind: 'str' },
        { text: ' \\', kind: 'plain' },
      ],
      [
        { text: '  -H ', kind: 'plain' },
        { text: '"X-API-Key: YOUR_OPEN_API_KEY"', kind: 'str' },
      ],
      [{ text: '', kind: 'plain' }],
      [{ text: '# => { "error": 0, "message": "success", "data": [...] }', kind: 'comment' }],
    ],
  },
  {
    id: 'web',
    label: 'Web SDK',
    raw: [
      '<script',
      '  type="module"',
      '  src="https://cdn.vbot.vn/vbot-sdk/1.0.12/vbot-sdk.es.js"',
      '><\/script>',
      '',
      '<vbot-widget token="YOUR_ACCESS_TOKEN"></vbot-widget>',
    ].join('\n'),
    lines: [
      [{ text: '<script', kind: 'tag' }],
      [
        { text: '  ', kind: 'plain' },
        { text: 'type', kind: 'attr' },
        { text: '=', kind: 'plain' },
        { text: '"module"', kind: 'str' },
      ],
      [
        { text: '  ', kind: 'plain' },
        { text: 'src', kind: 'attr' },
        { text: '=', kind: 'plain' },
        { text: '"https://cdn.vbot.vn/vbot-sdk/1.0.12/vbot-sdk.es.js"', kind: 'str' },
      ],
      [{ text: '><\/script>', kind: 'tag' }],
      [{ text: '', kind: 'plain' }],
      [
        { text: '<vbot-widget ', kind: 'tag' },
        { text: 'token', kind: 'attr' },
        { text: '=', kind: 'plain' },
        { text: '"YOUR_ACCESS_TOKEN"', kind: 'str' },
        { text: '></vbot-widget>', kind: 'tag' },
      ],
    ],
  },
  {
    id: 'webhook',
    label: 'Webhook',
    raw: [
      '{',
      '  "manualCallLog": {',
      '    "transId": "0604202611541175360...",',
      '    "disposition": "ANSWER",',
      '    "durationCall": 21,',
      '    "hotline": "842455599940",',
      '    "callee": "0364307520"',
      '  }',
      '}',
    ].join('\n'),
    lines: [
      [{ text: '{', kind: 'plain' }],
      [
        { text: '  ', kind: 'plain' },
        { text: '"manualCallLog"', kind: 'key' },
        { text: ': {', kind: 'plain' },
      ],
      [
        { text: '    ', kind: 'plain' },
        { text: '"transId"', kind: 'key' },
        { text: ': ', kind: 'plain' },
        { text: '"0604202611541175360..."', kind: 'str' },
        { text: ',', kind: 'plain' },
      ],
      [
        { text: '    ', kind: 'plain' },
        { text: '"disposition"', kind: 'key' },
        { text: ': ', kind: 'plain' },
        { text: '"ANSWER"', kind: 'str' },
        { text: ',', kind: 'plain' },
      ],
      [
        { text: '    ', kind: 'plain' },
        { text: '"durationCall"', kind: 'key' },
        { text: ': ', kind: 'plain' },
        { text: '21', kind: 'num' },
        { text: ',', kind: 'plain' },
      ],
      [
        { text: '    ', kind: 'plain' },
        { text: '"hotline"', kind: 'key' },
        { text: ': ', kind: 'plain' },
        { text: '"842455599940"', kind: 'str' },
        { text: ',', kind: 'plain' },
      ],
      [
        { text: '    ', kind: 'plain' },
        { text: '"callee"', kind: 'key' },
        { text: ': ', kind: 'plain' },
        { text: '"0364307520"', kind: 'str' },
      ],
      [{ text: '  }', kind: 'plain' }],
      [{ text: '}', kind: 'plain' }],
    ],
  },
]

const { lang, localeIndex, page, frontmatter } = useData()

const activeSnippetId = ref<SnippetId>('api')
const isCopied = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | undefined

const isEnglish = computed(() => localeIndex.value === 'en' || lang.value.startsWith('en'))

const isVisible = computed(() => {
  return frontmatter.value?.layout === 'home' && !page.value?.isNotFound
})

const heroCopy = computed(() =>
  isEnglish.value
    ? {
        eyebrow: 'VBot Developer Platform',
        title: 'VBot Developer Docs',
        tagline:
          'REST APIs, real-time webhooks, and cross-platform SDKs for enterprise communications.',
        primaryText: 'Quick Start',
        primaryLink: '/en/open-api/v3/introduction.html',
        secondaryText: 'Client SDKs',
        copyText: 'Copy',
        copiedText: 'Copied',
      }
    : {
        eyebrow: 'VBot Developer Platform',
        title: 'Tài liệu tích hợp VBot',
        tagline:
          'REST API, Webhooks và SDK đa nền tảng cho hệ thống liên lạc doanh nghiệp.',
        primaryText: 'Bắt đầu nhanh',
        primaryLink: '/open-api/v3/introduction.html',
        secondaryText: 'Tích hợp Client SDK',
        copyText: 'Sao chép',
        copiedText: 'Đã chép',
      }
)

const activeSnippet = computed(
  () => SNIPPET_TABS.find((tab) => tab.id === activeSnippetId.value) ?? SNIPPET_TABS[0]
)

function selectTab(id: SnippetId) {
  activeSnippetId.value = id
  isCopied.value = false
}

async function copySnippet() {
  if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) return
  try {
    await navigator.clipboard.writeText(activeSnippet.value.raw)
    isCopied.value = true
    if (copyTimer) clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      isCopied.value = false
    }, 1800)
  } catch {
    isCopied.value = false
  }
}

onBeforeUnmount(() => {
  if (copyTimer) clearTimeout(copyTimer)
})

function t(text: { vi: string; en: string }): string {
  return isEnglish.value ? text.en : text.vi
}

function toneClass(tone: VersionTone = 'stable'): string {
  return `vbot-pill--${tone}`
}
</script>

<template>
  <div v-if="isVisible" class="vbot-hub">
    <div class="vbot-hub-container">
      <section class="vbot-hero" aria-labelledby="vbot-hero-title">
        <div class="vbot-hero-copy">
          <div class="vbot-hero-eyebrow">
            <span class="vbot-hero-dot" aria-hidden="true" />
            <span>{{ heroCopy.eyebrow }}</span>
          </div>

          <h1 id="vbot-hero-title" class="vbot-hero-title">
            {{ heroCopy.title }}
          </h1>

          <p class="vbot-hero-tagline">
            {{ heroCopy.tagline }}
          </p>

          <div class="vbot-hero-actions">
            <a class="vbot-btn-primary" :href="withBase(heroCopy.primaryLink)">
              <span>{{ heroCopy.primaryText }}</span>
              <svg
                class="vbot-btn-arrow"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </a>

            <a class="vbot-btn-secondary" href="#vbot-hub-client-sdks">
              {{ heroCopy.secondaryText }}
            </a>
          </div>
        </div>

        <div class="vbot-code-panel">
          <div class="vbot-code-header">
            <div class="vbot-code-tabs" role="tablist" aria-label="Quickstart examples">
              <button
                v-for="tab in SNIPPET_TABS"
                :key="tab.id"
                type="button"
                role="tab"
                class="vbot-code-tab"
                :class="{ 'is-active': tab.id === activeSnippetId }"
                :aria-selected="tab.id === activeSnippetId"
                @click="selectTab(tab.id)"
              >
                {{ tab.label }}
              </button>
            </div>

            <button
              type="button"
              class="vbot-code-copy"
              :class="{ 'is-copied': isCopied }"
              @click="copySnippet"
            >
              <span>{{ isCopied ? heroCopy.copiedText : heroCopy.copyText }}</span>
            </button>
          </div>

          <pre class="vbot-code-pre"><code><span
            v-for="(line, lineIdx) in activeSnippet.lines"
            :key="`${activeSnippet.id}-${lineIdx}`"
            class="vbot-code-line"
          ><template v-if="line.length === 1 && line[0].text === ''">&nbsp;</template><span
            v-for="(token, tokIdx) in line"
            v-else
            :key="tokIdx"
            :class="token.kind && token.kind !== 'plain' ? `tok-${token.kind}` : undefined"
          >{{ token.text }}</span></span></code></pre>
        </div>
      </section>

      <section
        v-for="section in HOME_PRODUCT_TRACKS"
        :key="section.id"
        class="vbot-hub-section"
        :aria-labelledby="`vbot-hub-${section.id}`"
      >
        <div class="vbot-section-head">
          <h2 :id="`vbot-hub-${section.id}`" class="vbot-section-title">
            {{ t(section.heading) }}
          </h2>
          <p class="vbot-section-desc">{{ t(section.subtitle) }}</p>
        </div>

        <div class="vbot-cards-grid" :class="`cols-${section.cards.length}`">
          <article
            v-for="card in section.cards"
            :key="card.viLink"
            class="vbot-hub-card"
          >
            <div class="vbot-hub-card-top">
              <h3 class="vbot-hub-card-title">
                <a
                  class="vbot-hub-card-link"
                  :href="withBase(isEnglish ? card.enLink : card.viLink)"
                >
                  {{ t(card.title) }}
                </a>
              </h3>
              <svg
                class="vbot-hub-arrow"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </div>

            <p class="vbot-hub-card-desc">{{ t(card.description) }}</p>

            <div v-if="card.versionLinks?.length" class="vbot-hub-versions">
              <a
                v-for="ver in card.versionLinks"
                :key="`${card.viLink}-${ver.viLink}`"
                class="vbot-version-chip vbot-pill"
                :class="toneClass(ver.tone)"
                :href="withBase(isEnglish ? ver.enLink : ver.viLink)"
              >
                {{ t(ver.label) }}
              </a>
            </div>
          </article>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.vbot-hub {
  position: relative;
  padding: 20px 24px 0;
}

@media (min-width: 640px) {
  .vbot-hub {
    padding: 28px 48px 0;
  }
}

@media (min-width: 960px) {
  .vbot-hub {
    padding: 36px 64px 0;
  }
}

.vbot-hub-container {
  margin: 0 auto;
  max-width: 1152px;
  display: flex;
  flex-direction: column;
  gap: 40px;
}

/* ==========================================================================
   B2B Developer Hero
   ========================================================================== */

.vbot-hero {
  display: grid;
  grid-template-columns: 1fr;
  gap: 28px;
  align-items: center;
  padding-bottom: 40px;
  border-bottom: 1px solid var(--vp-c-divider);
}

@media (min-width: 960px) {
  .vbot-hero {
    grid-template-columns: minmax(0, 1.02fr) minmax(0, 0.98fr);
    gap: 44px;
    padding-bottom: 44px;
  }
}

.vbot-hero-copy {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  max-width: 540px;
}

.vbot-hero-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 4px 11px;
  margin-bottom: 16px;
  border-radius: 999px;
  border: 1px solid var(--vp-c-divider);
  background-color: var(--vp-c-bg-soft);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.01em;
  color: var(--vp-c-text-2);
}

.vbot-hero-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background-color: var(--vp-c-brand-1);
}

.vbot-hero-title {
  margin: 0;
  font-size: clamp(32px, 4vw, 44px);
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -0.03em;
  color: var(--vp-c-text-1);
}

.vbot-hero-tagline {
  margin: 14px 0 0;
  font-size: 16px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.vbot-hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 24px;
}

.vbot-btn-primary,
.vbot-btn-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 42px;
  padding: 0 18px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  transition:
    background-color 0.16s ease,
    border-color 0.16s ease,
    color 0.16s ease,
    box-shadow 0.16s ease,
    transform 0.16s ease;
}

.vbot-btn-primary {
  border: 1px solid #15803d;
  background-color: #15803d;
  color: #ffffff;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
}

.vbot-btn-primary:hover {
  border-color: #166534;
  background-color: #166534;
  color: #ffffff;
  transform: translateY(-1px);
}

:global(.dark) .vbot-btn-primary {
  border-color: #22c55e;
  background-color: #22c55e;
  color: #052e16;
}

:global(.dark) .vbot-btn-primary:hover {
  border-color: #4ade80;
  background-color: #4ade80;
  color: #052e16;
}

.vbot-btn-secondary {
  border: 1px solid var(--vp-c-divider);
  background-color: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
}

.vbot-btn-secondary:hover {
  border-color: var(--vp-c-brand-1);
  background-color: var(--vp-c-bg-soft);
  color: var(--vp-c-brand-1);
}

.vbot-btn-primary:focus-visible,
.vbot-btn-secondary:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}

.vbot-btn-arrow {
  width: 15px;
  height: 15px;
  transition: transform 0.16s ease;
}

.vbot-btn-primary:hover .vbot-btn-arrow {
  transform: translateX(2px);
}

/* Quickstart Code Panel */
.vbot-code-panel {
  border-radius: 12px;
  border: 1px solid #1e293b;
  background-color: #0f172a;
  box-shadow: 0 18px 40px -20px rgba(15, 23, 42, 0.35);
  overflow: hidden;
  min-width: 0;
}

:global(.dark) .vbot-code-panel {
  border-color: #273043;
  background-color: #131722;
  box-shadow: 0 18px 40px -20px rgba(0, 0, 0, 0.65);
}

.vbot-code-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 0 14px;
  height: 42px;
  background-color: #162033;
  border-bottom: 1px solid rgba(148, 163, 184, 0.16);
}

.vbot-code-tabs {
  display: flex;
  align-items: center;
  gap: 4px;
  height: 100%;
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: none;
}

.vbot-code-tabs::-webkit-scrollbar {
  display: none;
}

.vbot-code-tab {
  position: relative;
  height: 100%;
  padding: 0 10px;
  border: 0;
  background: transparent;
  font-size: 12.5px;
  font-weight: 500;
  color: #94a3b8;
  white-space: nowrap;
  cursor: pointer;
  transition: color 0.15s ease;
}

.vbot-code-tab:hover {
  color: #e2e8f0;
}

.vbot-code-tab.is-active {
  color: #f8fafc;
  font-weight: 600;
}

.vbot-code-tab.is-active::after {
  content: '';
  position: absolute;
  left: 8px;
  right: 8px;
  bottom: 0;
  height: 2px;
  border-radius: 2px 2px 0 0;
  background-color: #4ade80;
}

.vbot-code-tab:focus-visible,
.vbot-code-copy:focus-visible {
  outline: 2px solid #4ade80;
  outline-offset: -2px;
  border-radius: 4px;
}

.vbot-code-copy {
  flex-shrink: 0;
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid rgba(148, 163, 184, 0.24);
  background-color: rgba(15, 23, 42, 0.55);
  font-size: 11.5px;
  font-weight: 500;
  color: #cbd5e1;
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    color 0.15s ease,
    background-color 0.15s ease;
}

.vbot-code-copy:hover {
  border-color: rgba(74, 222, 128, 0.5);
  color: #f8fafc;
}

.vbot-code-copy.is-copied {
  border-color: rgba(74, 222, 128, 0.65);
  color: #4ade80;
}

.vbot-code-pre {
  margin: 0;
  padding: 20px;
  min-height: 210px;
  overflow-x: auto;
  font-family: var(--vp-font-family-mono);
  font-size: 12.5px;
  line-height: 1.65;
  color: #e2e8f0;
}

@media (max-width: 479px) {
  .vbot-code-header {
    padding: 0 10px;
    gap: 6px;
  }

  .vbot-code-tabs {
    gap: 2px;
  }

  .vbot-code-tab {
    padding: 0 5px;
    font-size: 11px;
  }

  .vbot-code-copy {
    padding: 3px 7px;
    font-size: 11px;
  }

  .vbot-code-pre {
    padding: 16px 14px;
    min-height: 196px;
    font-size: 11.5px;
  }
}

.vbot-code-pre code {
  display: block;
  width: 100%;
  font-family: inherit;
}

.vbot-code-line {
  display: block;
}

.tok-kw {
  color: #4ade80;
  font-weight: 600;
}

.tok-str {
  color: #86efac;
}

.tok-num {
  color: #fbbf24;
}

.tok-key {
  color: #7dd3fc;
}

.tok-tag {
  color: #38bdf8;
}

.tok-attr {
  color: #cbd5e1;
}

.tok-comment {
  color: #64748b;
}

/* ==========================================================================
   Product Tracks
   ========================================================================== */

.vbot-hub-section {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.vbot-section-head {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.vbot-section-title {
  margin: 0;
  scroll-margin-top: calc(var(--vp-nav-height) + 24px);
  font-size: 20px;
  font-weight: 700;
  line-height: 1.35;
  letter-spacing: -0.015em;
  color: var(--vp-c-text-1);
}

.vbot-section-desc {
  margin: 0;
  max-width: 720px;
  font-size: 14px;
  line-height: 1.55;
  color: var(--vp-c-text-2);
}

.vbot-cards-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}

@media (min-width: 640px) {
  .vbot-cards-grid.cols-2,
  .vbot-cards-grid.cols-3,
  .vbot-cards-grid.cols-4 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 960px) {
  .vbot-cards-grid.cols-3 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (min-width: 1080px) {
  .vbot-cards-grid.cols-4 {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.vbot-hub-card {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 18px 20px;
  border-radius: 12px;
  border: 1px solid var(--vp-c-divider);
  background-color: var(--vp-c-bg-soft);
  transition:
    border-color 0.2s ease,
    background-color 0.2s ease,
    box-shadow 0.2s ease,
    transform 0.2s ease;
}

.vbot-hub-card:hover {
  border-color: var(--vp-c-brand-2);
  background-color: var(--vp-c-bg-elv);
  box-shadow: var(--vp-shadow-2);
  transform: translateY(-2px);
}

.vbot-hub-card:has(.vbot-hub-card-link:focus-visible) {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}

.vbot-hub-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 8px;
}

.vbot-hub-card-title {
  margin: 0;
  font-size: 15.5px;
  font-weight: 700;
  line-height: 1.4;
  color: var(--vp-c-text-1);
}

.vbot-hub-card-link {
  color: inherit;
  text-decoration: none;
}

.vbot-hub-card-link:focus-visible {
  outline: none;
}

.vbot-hub-card-link::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 12px;
}

.vbot-hub-arrow {
  flex-shrink: 0;
  width: 15px;
  height: 15px;
  color: var(--vp-c-text-3);
  transition:
    color 0.2s ease,
    transform 0.2s ease;
}

.vbot-hub-card:hover .vbot-hub-arrow {
  color: var(--vp-c-brand-1);
  transform: translateX(3px);
}

.vbot-hub-card-desc {
  margin: 0;
  flex: 1;
  font-size: 13.5px;
  line-height: 1.55;
  color: var(--vp-c-text-2);
}

.vbot-hub-versions {
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 14px;
}

.vbot-version-chip {
  text-decoration: none;
  font-size: 11.5px;
  padding: 2px 9px;
  transition:
    filter 0.15s ease,
    transform 0.15s ease;
}

.vbot-version-chip:hover {
  filter: brightness(0.95);
  transform: translateY(-1px);
}

.vbot-version-chip:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}
</style>
