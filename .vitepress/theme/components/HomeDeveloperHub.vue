<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { HOME_PRODUCT_TRACKS } from '../../i18n/hub-config'
import type { VersionTone } from '../../i18n/route-map'

const { lang, localeIndex, page, frontmatter } = useData()

const isEnglish = computed(() => localeIndex.value === 'en' || lang.value.startsWith('en'))

const isVisible = computed(() => {
  return frontmatter.value?.layout === 'home' && !page.value?.isNotFound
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
  padding: 12px 24px 0;
}

@media (min-width: 640px) {
  .vbot-hub {
    padding: 16px 48px 0;
  }
}

@media (min-width: 960px) {
  .vbot-hub {
    padding: 20px 64px 0;
  }
}

.vbot-hub-container {
  margin: 0 auto;
  max-width: 1152px;
  display: flex;
  flex-direction: column;
  gap: 44px;
}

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
