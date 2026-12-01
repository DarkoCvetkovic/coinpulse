<script setup>
import { useRoute } from 'vue-router'
import AppHeader from './components/layout/AppHeader.vue'
import AppFooter from './components/layout/AppFooter.vue'

const route = useRoute()
</script>

<template>
  <div class="app-shell">
    <AppHeader v-if="!route.meta.hideChrome" />
    <main class="app-main">
      <RouterView :key="route.name === 'coin-edit' || route.name === 'coin-new' ? route.path : undefined" />
    </main>
    <AppFooter v-if="!route.meta.publicView" />
  </div>
</template>

<style scoped>
.app-shell {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.app-main {
  flex: 1;
  padding: 24px 0 48px;
}
</style>
