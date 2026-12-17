<script setup lang="ts">
import { computed } from 'vue'
import { useData, useRoute, withBase } from 'vitepress'
import { getSidebarCrossLinks } from '../../i18n/hub-config'
import { resolveProductContext } from '../../i18n/route-map'

const { lang, localeIndex, site, page, frontmatter } = useData()
const route = useRoute()

const isEnglish = computed(() => localeIndex.value === 'en' || lang.value.startsWith('en'))

const currentAppPath = computed(() => {
  const base = site.value.base || '/'
  let p = route.path || '/'
  if (base !== '/' && p.startsWith(base)) {
    p = '/' + p.slice(base.length)
  }
  return p
})

const resolvedContext = computed(() => resolveProductContext(currentAppPath.value))

const isVisible = computed(() => {
  if (frontmatter.value?.layout === 'home') return false
  if (page.value?.isNotFound) return false
  return resolvedContext.value !== null
})

const groups = computed(() => {
  if (!resolvedContext.value) return []
  return getSidebarCrossLinks(resolvedContext.value.productId)
})

function t(text: { vi: string; en: string }): string {
  return isEnglish.value ? text.en : text.vi
}
</script>

<template>
  <div v-if="isVisible && groups.length > 0" class="vbot-sidebar-footer">
    <div v-for="(group, idx) in groups" :key="idx" class="vbot-sf-group">
      <p class="vbot-sf-title">{{ t(group.title) }}</p>
      <ul class="vbot-sf-list">
        <li v-for="item in group.items" :key="item.viLink" class="vbot-sf-item">
          <a
            class="vbot-sf-link"
            :href="withBase(isEnglish ? item.enLink : item.viLink)"
          >
            <span class="vbot-sf-text">{{ t(item.text) }}</span>
            <svg
              class="vbot-sf-arrow"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <line x1="7" y1="17" x2="17" y2="7" />
              <polyline points="7 7 17 7 17 17" />
            </svg>
          </a>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.vbot-sidebar-footer {
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid var(--vp-c-divider);
  display: flex;
  flex-direction: column;
  gap: 16px;
}

@media (min-width: 960px) {
  .vbot-sidebar-footer {
    width: calc(var(--vp-sidebar-width) - 64px);
  }
}

.vbot-sf-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.vbot-sf-title {
  margin: 0;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--vp-c-text-3);
  line-height: 1.4;
}

.vbot-sf-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.vbot-sf-item {
  margin: 0;
  padding: 0;
}

.vbot-sf-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 5px 8px;
  margin: 0 -8px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.45;
  color: var(--vp-c-text-2);
  text-decoration: none;
  transition:
    color 0.2s ease,
    background-color 0.2s ease;
}

.vbot-sf-link:hover {
  color: var(--vp-c-brand-1);
  background-color: var(--vp-c-brand-soft);
}

.vbot-sf-link:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: -2px;
}

.vbot-sf-text {
  min-width: 0;
}

.vbot-sf-arrow {
  width: 13px;
  height: 13px;
  flex-shrink: 0;
  opacity: 0.45;
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.vbot-sf-link:hover .vbot-sf-arrow {
  opacity: 1;
  transform: translate(1px, -1px);
}
</style>
