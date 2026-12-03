<script setup>
defineProps({ animated: { type: Boolean, default: true } })
</script>
<template>
  <svg class="brand-avatar" :class="{ climbing: animated }" viewBox="0 0 100 100" role="img" aria-label="Crypto Price Trail: CPT mountain pass">
    <rect x="1" y="1" width="98" height="98" rx="23" fill="#142e2a" />
    <path d="M17 52 45 21 58 36 68 28 83 44" fill="none" stroke="#a4dfc8" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
    <circle class="summit" cx="45" cy="21" r="4.5" fill="#ffdb91" />
    <g class="monogram" fill="none" stroke="#e6f8ef" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M35 65C31 60 20 61 20 71S30 83 35 78" />
      <path d="M46 81V63H53C62 63 62 74 53 74H46" />
      <path d="M67 63H81M74 63V81" />
    </g>
  </svg>
</template>
<style scoped>
.brand-avatar { width: 44px; height: 44px; flex: none; }
.climbing .summit { animation: ascent 1.8s ease-out both; }
@keyframes ascent {
  from { transform: translate(-28px, 31px); }
  to { transform: translate(0, 0); }
}
@media (prefers-reduced-motion: reduce) { .climbing .summit { animation: none; } }
</style>
