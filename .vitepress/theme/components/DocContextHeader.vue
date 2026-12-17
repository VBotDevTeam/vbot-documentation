<script setup lang="ts">
import { computed } from 'vue'
import { useData, useRoute } from 'vitepress'
import CopyPageButton from '../CopyPageButton.vue'
import { resolveProductContext, type VersionTone } from '../../i18n/route-map'

const { lang, localeIndex, site, page, frontmatter } = useData()
const route = useRoute()

const isEnglish = computed(() => localeIndex.value === 'en' || lang.value.startsWith('en'))

const isDoc = computed(() => {
  if (frontmatter.value?.layout === 'home') return false
  if (page.value?.isNotFound) return false
  if (!page.value?.relativePath) return false
  return true
})

const currentAppPath = computed(() => {
  const base = site.value.base || '/'
  let p = route.path || '/'
  if (base !== '/' && p.startsWith(base)) {
    p = '/' + p.slice(base.length)
  }
  return p
})

const resolvedContext = computed(() => resolveProductContext(currentAppPath.value))
const contextConfig = computed(() => resolvedContext.value?.contextConfig ?? null)

const activeVersion = computed(() => {
  const cfg = contextConfig.value
  const activeId = resolvedContext.value?.activeVersionId
  if (!cfg) return null
  return cfg.versions.find((ver) => ver.id === activeId) ?? cfg.versions[0] ?? null
})

function t(text: { vi: string; en: string }): string {
  return isEnglish.value ? text.en : text.vi
}

function toneClass(tone: VersionTone): string {
  return `vbot-pill--${tone}`
}

const breadcrumbSecondary = computed(() => {
  const cfg = contextConfig.value
  if (!cfg) return ''
  const cat = t(cfg.category)
  const name = t(cfg.name)
  return cat === name ? t(cfg.scopeLabel) : name
})

const pillLabel = computed(() => {
  const ver = activeVersion.value
  if (!ver) return ''
  const badge = t(ver.badge)
  if (badge.toLowerCase().includes(ver.label.toLowerCase())) {
    return badge
  }
  return `${ver.label} · ${badge}`
})
</script>

<template>
  <div
    v-if="isDoc"
    class="vbot-doc-context"
    :class="{ 'is-fallback': !contextConfig || !activeVersion }"
  >
    <div v-if="contextConfig && activeVersion" class="vbot-doc-context-left">
      <nav
        class="vbot-doc-breadcrumb"
        :aria-label="isEnglish ? 'Document context' : 'Ngữ cảnh tài liệu'"
      >
        <span class="vbot-doc-category">{{ t(contextConfig.category) }}</span>
        <span class="vbot-doc-sep" aria-hidden="true">/</span>
        <span class="vbot-doc-name">{{ breadcrumbSecondary }}</span>
      </nav>
      <span class="vbot-pill" :class="toneClass(activeVersion.badge.tone)">
        {{ pillLabel }}
      </span>
    </div>

    <div class="vbot-doc-context-right">
      <CopyPageButton mode="top" />
    </div>
  </div>
</template>

<style scoped>
.vbot-doc-context {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px 16px;
  margin-bottom: 18px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--vp-c-divider);
}

.vbot-doc-context.is-fallback {
  justify-content: flex-end;
  margin-bottom: 12px;
  padding-bottom: 0;
  border-bottom: none;
}

@media (min-width: 1280px) {
  .vbot-doc-context.is-fallback {
    display: none;
  }
}

.vbot-doc-context-left {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 10px;
  min-width: 0;
}

.vbot-doc-breadcrumb {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  line-height: 1.4;
}

.vbot-doc-category {
  font-weight: 500;
  color: var(--vp-c-text-2);
}

.vbot-doc-sep {
  color: var(--vp-c-text-3);
}

.vbot-doc-name {
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.vbot-doc-context-right {
  display: flex;
  align-items: center;
  margin-left: auto;
}

.vbot-doc-context-right :deep(.copy-page-top) {
  margin-bottom: 0;
}
</style>
