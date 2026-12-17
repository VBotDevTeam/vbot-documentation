<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import CopyPageButton from './CopyPageButton.vue'
import DocContextHeader from './components/DocContextHeader.vue'
import HomeDeveloperHub from './components/HomeDeveloperHub.vue'
import SidebarFooterLinks from './components/SidebarFooterLinks.vue'
import SidebarVersionSwitcher from './components/SidebarVersionSwitcher.vue'

const { Layout } = DefaultTheme
</script>

<template>
  <Layout>
    <template #sidebar-nav-before>
      <SidebarVersionSwitcher />
    </template>

    <template #sidebar-nav-after>
      <SidebarFooterLinks />
    </template>

    <template #doc-before>
      <DocContextHeader />
    </template>

    <template #home-features-before>
      <HomeDeveloperHub />
    </template>

    <template #aside-outline-before>
      <CopyPageButton mode="aside" />
    </template>
  </Layout>
</template>
