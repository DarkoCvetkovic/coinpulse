<script setup>
import BrandAvatar from './BrandAvatar.vue'
defineProps({ motion: Boolean })
</script>
<template>
  <div class="coin-scene" aria-hidden="true">
    <BrandAvatar follow-trail :animated="motion" />
    <span class="scene-caption">A clearer view of crypto</span>
  </div>
</template>
<style scoped>
.coin-scene { position: relative; width: min(100%, 320px); height: 220px; margin: auto; display: grid; place-items: center; padding-bottom: 24px; }
.coin-scene :deep(.brand-avatar) { width: 160px; height: 160px; filter: drop-shadow(0 12px 28px #0008); }
.scene-caption { position: absolute; bottom: 0; color: #a7bdb5; font-size: 12px; letter-spacing: .08em; }
</style>
