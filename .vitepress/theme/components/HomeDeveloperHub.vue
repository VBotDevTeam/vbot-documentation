<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { HOME_PRODUCT_TRACKS, HOME_VERSION_MATRIX } from '../../i18n/hub-config'
import type { VersionTone } from '../../i18n/route-map'

const { lang, localeIndex, page, frontmatter } = useData()

const isEnglish = computed(() => localeIndex.value === 'en' || lang.value.startsWith('en'))

const isVisible = computed(() => {
  return frontmatter.value?.layout === 'home' && !page.value?.isNotFound
})

const uiText = computed(() =>
  isEnglish.value
    ? {
        matrixEyebrow: 'Release Matrix',
        matrixHeading: 'Choose the right version for your environment',
        matrixSubtitle:
          'Production workloads run on Open API v3 and Client SDKs 1.x; try 2.0 Beta on Staging for video and group communication.',
        exploreCta: 'View documentation'
      }
    : {
        matrixEyebrow: 'Ma trận Phiên bản',
        matrixHeading: 'Chọn đúng nhánh tài liệu theo môi trường triển khai',
        matrixSubtitle:
          'Hệ thống Production sử dụng Open API v3 và Client SDKs 1.x; dùng thử 2.0 Beta trên Staging cho gọi video và cuộc gọi nhóm.',
        exploreCta: 'Xem tài liệu'
      }
)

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
      <section class="vbot-hub-section vbot-matrix-section" aria-labelledby="vbot-matrix-heading">
        <div class="vbot-section-head">
          <span class="vbot-section-eyebrow">{{ uiText.matrixEyebrow }}</span>
          <h2 id="vbot-matrix-heading" class="vbot-section-title">{{ uiText.matrixHeading }}</h2>
          <p class="vbot-section-desc">{{ uiText.matrixSubtitle }}</p>
        </div>

        <div class="vbot-matrix-grid">
          <a
            v-for="item in HOME_VERSION_MATRIX"
            :key="`${item.productId}-${item.viLink}`"
            class="vbot-matrix-card"
            :href="withBase(isEnglish ? item.enLink : item.viLink)"
          >
            <div class="vbot-matrix-card-top">
              <span class="vbot-matrix-title">{{ t(item.title) }}</span>
              <span class="vbot-pill" :class="toneClass(item.tone)">
                {{ t(item.badge) }}
              </span>
            </div>
            <p class="vbot-matrix-sub">{{ t(item.subtitle) }}</p>
            <span class="vbot-card-link-cue" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </span>
          </a>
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
          <a
            v-for="card in section.cards"
            :key="card.viLink"
            class="vbot-hub-card"
            :href="withBase(isEnglish ? card.enLink : card.viLink)"
          >
            <div class="vbot-hub-card-top">
              <h3 class="vbot-hub-card-title">{{ t(card.title) }}</h3>
              <span
                v-if="card.badge"
                class="vbot-pill"
                :class="toneClass(card.tone ?? 'stable')"
              >
                {{ t(card.badge) }}
              </span>
            </div>

            <p class="vbot-hub-card-desc">{{ t(card.description) }}</p>

            <div class="vbot-hub-card-footer">
              <span>{{ uiText.exploreCta }}</span>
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
          </a>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.vbot-hub {
  position: relative;
  padding: 16px 24px 0;
}

@media (min-width: 640px) {
  .vbot-hub {
    padding: 20px 48px 0;
  }
}

@media (min-width: 960px) {
  .vbot-hub {
    padding: 24px 64px 0;
  }
}

.vbot-hub-container {
  margin: 0 auto;
  max-width: 1152px;
  display: flex;
  flex-direction: column;
  gap: 48px;
}

.vbot-hub-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.vbot-section-head {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.vbot-section-eyebrow {
  display: inline-flex;
  align-self: flex-start;
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--vp-c-brand-1);
}

.vbot-section-title {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.015em;
  color: var(--vp-c-text-1);
}

.vbot-section-desc {
  margin: 0;
  max-width: 720px;
  font-size: 14.5px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

/* Version Matrix */
.vbot-matrix-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
}

@media (min-width: 768px) {
  .vbot-matrix-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.vbot-matrix-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 16px 40px 16px 18px;
  border-radius: 12px;
  border: 1px solid var(--vp-c-divider);
  background-color: var(--vp-c-bg-soft);
  text-decoration: none;
  transition:
    border-color 0.2s ease,
    background-color 0.2s ease,
    box-shadow 0.2s ease,
    transform 0.2s ease;
}

.vbot-matrix-card:hover {
  border-color: var(--vp-c-brand-2);
  background-color: var(--vp-c-bg-elv);
  box-shadow: var(--vp-shadow-2);
  transform: translateY(-1px);
}

.vbot-matrix-card:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}

.vbot-matrix-card-top {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.vbot-matrix-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--vp-c-text-1);
  line-height: 1.4;
}

.vbot-matrix-sub {
  margin: 0;
  font-size: 13px;
  line-height: 1.5;
  color: var(--vp-c-text-2);
}

.vbot-card-link-cue {
  position: absolute;
  top: 18px;
  right: 16px;
  width: 16px;
  height: 16px;
  color: var(--vp-c-text-3);
  transition:
    color 0.2s ease,
    transform 0.2s ease;
}

.vbot-card-link-cue svg {
  width: 16px;
  height: 16px;
}

.vbot-matrix-card:hover .vbot-card-link-cue {
  color: var(--vp-c-brand-1);
  transform: translateX(3px);
}

/* Product Cards Grid */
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

  .vbot-cards-grid.cols-4 .vbot-hub-card {
    padding: 18px;
  }

  .vbot-cards-grid.cols-4 .vbot-hub-card-top {
    gap: 6px;
  }

  .vbot-cards-grid.cols-4 .vbot-hub-card-title {
    font-size: 15px;
    white-space: nowrap;
  }

  .vbot-cards-grid.cols-4 .vbot-hub-card-top .vbot-pill {
    font-size: 10.5px;
    padding: 2px 7px;
  }
}

.vbot-hub-card {
  display: flex;
  flex-direction: column;
  padding: 20px;
  border-radius: 12px;
  border: 1px solid var(--vp-c-divider);
  background-color: var(--vp-c-bg-soft);
  text-decoration: none;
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

.vbot-hub-card:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}

.vbot-hub-card-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 10px;
}

.vbot-hub-card-title {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  line-height: 1.4;
  color: var(--vp-c-text-1);
}

.vbot-hub-card-desc {
  margin: 0 0 16px;
  flex: 1;
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.vbot-hub-card-footer {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
  color: var(--vp-c-brand-1);
}

.vbot-hub-arrow {
  width: 15px;
  height: 15px;
  transition: transform 0.2s ease;
}

.vbot-hub-card:hover .vbot-hub-arrow {
  transform: translateX(3px);
}
</style>
