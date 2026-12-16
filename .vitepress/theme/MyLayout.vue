<script setup>
import { computed } from 'vue'
import { useData, useRoute, useRouter, withBase } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import CopyPageButton from './CopyPageButton.vue'
import { resolveOpenApiVersionPath } from '../i18n/route-map'

const { Layout } = DefaultTheme
const { lang, localeIndex, site, page } = useData()
const route = useRoute()
const router = useRouter()

const isEnglish = computed(() => {
  return localeIndex.value === 'en' || lang.value.startsWith('en')
})

// Check if we are on an OpenAPI page
const isOpenApi = computed(() => {
  return !page.value?.isNotFound && route.path.includes('/open-api/')
})

// Detect current version ('v2' or 'v3')
const currentVersion = computed(() => {
  if (route.path.includes('/open-api/v2/')) return 'v2'
  if (route.path.includes('/open-api/v3/')) return 'v3'
  return 'v3' // default
})

const changeVersion = (event) => {
  const version = event.target.value
  const base = site.value.base || '/'
  let currentPath = route.path

  if (base !== '/' && currentPath.startsWith(base)) {
    currentPath = '/' + currentPath.slice(base.length)
  }

  const target = resolveOpenApiVersionPath(
    currentPath,
    version,
    localeIndex.value,
    !!site.value.cleanUrls
  )

  router.go(withBase(target))
}
</script>

<template>
  <Layout>
    <template #sidebar-nav-before>
      <div v-if="isOpenApi" class="version-select-container">
        <select
          id="version-select"
          :value="currentVersion"
          :aria-label="isEnglish ? 'Open API Version' : 'Phiên bản Open API'"
          @change="changeVersion"
          class="version-select"
        >
          <option value="v3">{{ isEnglish ? 'v3 (Latest)' : 'v3 (Mới nhất)' }}</option>
          <option value="v2">v2</option>
        </select>
      </div>
    </template>

    <template #doc-before>
      <CopyPageButton mode="top" />
    </template>

    <template #aside-outline-before>
      <CopyPageButton mode="aside" />
    </template>
  </Layout>
</template>

<style scoped>
.version-select-container {
  padding: 16px 0;
  display: flex;
  flex-direction: column;
  border-bottom: 1px solid var(--vp-c-divider);
}

.version-select {
  appearance: none;
  background-color: var(--vp-c-bg-alt);
  border: 1px solid var(--vp-c-brand-1, #19b24f);
  border-radius: 6px;
  padding: 8px 32px 8px 12px;
  font-family: var(--font-family, var(--vp-font-family, sans-serif));
  font-size: 14px;
  font-weight: 500;
  color: var(--vp-c-text-1);
  cursor: pointer;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%2319b24f' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>");
  background-repeat: no-repeat;
  background-position: right 12px center;
  background-size: 16px;
  transition: border-color 0.25s, background-color 0.25s;
  width: 100%;
}

.version-select:hover {
  border-color: var(--vp-c-brand-2, #22c55e);
  background-color: var(--vp-c-bg-mute);
}

.version-select:focus {
  outline: none;
  box-shadow: 0 0 0 2px var(--vp-c-brand-dimm);
}

/* Override default theme styles to make it look nicer inside the sidebar */
:deep(.VPSidebar) {
  --vp-sidebar-padding-top: 0px !important;
}
</style>
