<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useData, useRoute, useRouter, withBase } from 'vitepress'
import {
  resolveProductContext,
  resolveProductVersionPath,
  type VersionTone
} from '../../i18n/route-map'

const { lang, localeIndex, site, page, frontmatter } = useData()
const route = useRoute()
const router = useRouter()

const isOpen = ref(false)
const containerRef = ref<HTMLElement | null>(null)
const triggerRef = ref<HTMLButtonElement | null>(null)
const menuRef = ref<HTMLElement | null>(null)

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

const contextConfig = computed(() => resolvedContext.value?.contextConfig ?? null)
const versions = computed(() => contextConfig.value?.versions ?? [])
const isMultiVersion = computed(() => versions.value.length > 1)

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

const staticVersionText = computed(() => {
  const ver = activeVersion.value
  if (!ver) return ''
  const badgeText = t(ver.badge)
  if (badgeText.toLowerCase() === ver.label.toLowerCase()) {
    return t(ver.subtitle)
  }
  return ver.label
})

function toggleMenu() {
  if (!isMultiVersion.value) return
  isOpen.value = !isOpen.value
}

function closeMenu(restoreFocus = false) {
  if (!isOpen.value) return
  isOpen.value = false
  if (restoreFocus) {
    triggerRef.value?.focus()
  }
}

function onContainerFocusOut(event: FocusEvent) {
  if (!isOpen.value) return
  const next = event.relatedTarget
  if (next instanceof Node && containerRef.value && !containerRef.value.contains(next)) {
    isOpen.value = false
  }
}

async function selectVersion(versionId: string) {
  if (!resolvedContext.value || versionId === resolvedContext.value.activeVersionId) {
    closeMenu(true)
    return
  }
  isOpen.value = false
  const target = resolveProductVersionPath(
    currentAppPath.value,
    versionId,
    localeIndex.value,
    !!site.value.cleanUrls
  )
  await router.go(withBase(target))
}

async function onTriggerKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    if (!isOpen.value) {
      isOpen.value = true
      await nextTick()
    }
    const firstOption = menuRef.value?.querySelector<HTMLButtonElement>('button[role="option"]')
    firstOption?.focus()
  }
}

function onMenuKeydown(event: KeyboardEvent) {
  const options = Array.from(
    menuRef.value?.querySelectorAll<HTMLButtonElement>('button[role="option"]') ?? []
  )
  if (options.length === 0) return

  const currentIndex = options.findIndex((el) => el === document.activeElement)
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    const nextIndex = currentIndex >= 0 ? (currentIndex + 1) % options.length : 0
    options[nextIndex]?.focus()
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    const prevIndex = currentIndex > 0 ? currentIndex - 1 : options.length - 1
    options[prevIndex]?.focus()
  } else if (event.key === 'Home') {
    event.preventDefault()
    options[0]?.focus()
  } else if (event.key === 'End') {
    event.preventDefault()
    options[options.length - 1]?.focus()
  }
}

function handleDocumentClick(event: MouseEvent) {
  if (!isOpen.value) return
  const target = event.target as Node | null
  if (containerRef.value && target && !containerRef.value.contains(target)) {
    isOpen.value = false
  }
}

function handleDocumentKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && isOpen.value) {
    event.preventDefault()
    closeMenu(true)
  }
}

watch(
  () => route.path,
  () => {
    isOpen.value = false
  }
)

onMounted(() => {
  // Capture phase ensures clicks inside VitePress VPSidebar (@click.stop) also close the popover.
  document.addEventListener('click', handleDocumentClick, true)
  document.addEventListener('keydown', handleDocumentKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleDocumentClick, true)
  document.removeEventListener('keydown', handleDocumentKeydown)
})
</script>

<template>
  <div
    v-if="isVisible && contextConfig && activeVersion"
    ref="containerRef"
    class="vbot-ctx-switcher"
    :class="{ 'is-open': isOpen }"
    @focusout="onContainerFocusOut"
  >
    <template v-if="isMultiVersion">
      <button
        ref="triggerRef"
        type="button"
        class="vbot-ctx-trigger"
        :class="{ 'is-open': isOpen }"
        :aria-expanded="isOpen"
        aria-haspopup="listbox"
        :aria-label="
          isEnglish
            ? `${t(contextConfig.name)} version selector`
            : `Chọn phiên bản ${t(contextConfig.name)}`
        "
        @click="toggleMenu"
        @keydown="onTriggerKeydown"
      >
        <span class="vbot-ctx-meta">
          <span class="vbot-ctx-title-row">
            <span class="vbot-ctx-name">{{ t(contextConfig.name) }}</span>
            <span class="vbot-ctx-scope">{{ t(contextConfig.scopeLabel) }}</span>
          </span>
          <span class="vbot-ctx-version-row">
            <span class="vbot-ctx-version">{{ activeVersion.label }}</span>
            <span class="vbot-pill" :class="toneClass(activeVersion.badge.tone)">
              {{ t(activeVersion.badge) }}
            </span>
          </span>
        </span>

        <svg
          class="vbot-ctx-chevron"
          :class="{ 'is-rotated': isOpen }"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      <div
        v-if="isOpen"
        ref="menuRef"
        class="vbot-ctx-menu"
        role="listbox"
        :aria-label="
          isEnglish
            ? `${t(contextConfig.name)} versions`
            : `Danh sách phiên bản ${t(contextConfig.name)}`
        "
        @keydown="onMenuKeydown"
      >
        <button
          v-for="ver in versions"
          :key="ver.id"
          type="button"
          class="vbot-ctx-option"
          :class="{ 'is-selected': ver.id === activeVersion.id }"
          role="option"
          :aria-selected="ver.id === activeVersion.id"
          @click="selectVersion(ver.id)"
        >
          <span class="vbot-ctx-option-top">
            <span class="vbot-ctx-option-label">{{ ver.label }}</span>
            <span class="vbot-pill" :class="toneClass(ver.badge.tone)">
              {{ t(ver.badge) }}
            </span>
          </span>
          <span class="vbot-ctx-option-sub">{{ t(ver.subtitle) }}</span>
        </button>
      </div>
    </template>

    <div v-else class="vbot-ctx-card">
      <div class="vbot-ctx-title-row">
        <span class="vbot-ctx-name">{{ t(contextConfig.name) }}</span>
        <span class="vbot-ctx-scope">{{ t(contextConfig.scopeLabel) }}</span>
      </div>
      <div class="vbot-ctx-version-row">
        <span class="vbot-ctx-version vbot-ctx-version--static">{{ staticVersionText }}</span>
        <span class="vbot-pill" :class="toneClass(activeVersion.badge.tone)">
          {{ t(activeVersion.badge) }}
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.vbot-ctx-switcher {
  position: relative;
  margin: 12px 0 14px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--vp-c-divider);
}

.vbot-ctx-switcher.is-open {
  z-index: 20;
}

@media (min-width: 960px) {
  .vbot-ctx-switcher {
    width: calc(var(--vp-sidebar-width) - 64px);
  }
}

.vbot-ctx-trigger,
.vbot-ctx-card {
  width: 100%;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--vp-c-divider);
  background-color: var(--vp-c-bg);
  text-align: left;
  box-sizing: border-box;
}

.vbot-ctx-trigger {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    background-color 0.2s ease,
    box-shadow 0.2s ease;
}

.vbot-ctx-trigger:hover {
  border-color: var(--vp-c-brand-2);
  background-color: var(--vp-c-bg-soft);
}

.vbot-ctx-trigger.is-open,
.vbot-ctx-trigger:focus-visible {
  outline: none;
  border-color: var(--vp-c-brand-1);
  box-shadow: 0 0 0 3px var(--vp-c-brand-soft);
}

.vbot-ctx-meta {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
  flex: 1;
}

.vbot-ctx-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.vbot-ctx-title-row {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  min-width: 0;
  line-height: 1.3;
}

.vbot-ctx-name {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--vp-c-text-1);
}

.vbot-ctx-scope {
  font-size: 11.5px;
  font-weight: 500;
  color: var(--vp-c-text-2);
}

.vbot-ctx-version-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px;
}

.vbot-ctx-version {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.vbot-ctx-version--static {
  font-size: 11.5px;
  font-weight: 500;
  color: var(--vp-c-text-2);
}

.vbot-ctx-chevron {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  color: var(--vp-c-text-2);
  transition: transform 0.2s ease, color 0.2s ease;
}

.vbot-ctx-trigger:hover .vbot-ctx-chevron,
.vbot-ctx-trigger.is-open .vbot-ctx-chevron {
  color: var(--vp-c-brand-1);
}

.vbot-ctx-chevron.is-rotated {
  transform: rotate(180deg);
}

.vbot-ctx-menu {
  position: absolute;
  top: calc(100% - 8px);
  left: 0;
  right: 0;
  z-index: 30;
  max-height: 296px;
  overflow-y: auto;
  padding: 6px;
  border-radius: 10px;
  border: 1px solid var(--vp-c-border);
  background-color: var(--vp-c-bg-elv);
  box-shadow: var(--vp-shadow-3);
  display: flex;
  flex-direction: column;
  gap: 4px;
  box-sizing: border-box;
}

.vbot-ctx-option {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  text-align: left;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 3px;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease;
}

.vbot-ctx-option:hover {
  background-color: var(--vp-c-bg-soft);
}

.vbot-ctx-option:focus-visible {
  outline: none;
  border-color: var(--vp-c-brand-1);
  background-color: var(--vp-c-bg-soft);
}

.vbot-ctx-option.is-selected {
  background-color: var(--vp-c-brand-soft);
  border-color: rgba(25, 178, 79, 0.25);
}

.vbot-ctx-option-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.vbot-ctx-option-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.vbot-ctx-option.is-selected .vbot-ctx-option-label {
  color: var(--vp-c-brand-1);
}

.vbot-ctx-option-sub {
  font-size: 11.5px;
  line-height: 1.35;
  color: var(--vp-c-text-2);
}
</style>
