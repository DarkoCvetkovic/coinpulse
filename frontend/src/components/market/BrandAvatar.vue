<script setup>
defineProps({ animated: { type: Boolean, default: true } })
</script>
<template>
  <svg class="brand-avatar" :class="{ climbing: animated }" viewBox="0 0 100 100" role="img" aria-label="Crypto Price Trail: CPT mountain pass">
    <rect x="1" y="1" width="98" height="98" rx="23" fill="#142e2a" />
    <path d="M11 50 39 13 55 34 69 20 90 50Z" fill="#398675" />
    <path d="m11 50 28-37 16 21-11-5-5-7-6 11Z" fill="#afebd5" />
    <path d="m55 34 14-14 21 30-20-19-7 4Z" fill="#79c1aa" />
    <circle class="summit" cx="39" cy="13" r="4.4" fill="#ffdb91" />
    <g class="monogram" fill="none" stroke-width="5.5" stroke-linejoin="round" stroke-linecap="square">
      <path d="M47 62Q42 56 32 57C11 58 12 85 32 86" stroke="#afebd5" />
      <path d="M43 88V57H54C70 57 70 74 54 74H43" stroke="#e6f8ef" />
      <path d="M57 60H81M69 60V87" stroke="#ffdb91" />
      <path d="M32 86Q41 87 49 78" stroke="#142e2a" stroke-width="8" stroke-linecap="butt" />
      <path d="M32 86Q41 87 49 78" stroke="#afebd5" stroke-linecap="butt" />
    </g>
  </svg>
</template>
<style scoped>
.brand-avatar { width: 44px; height: 44px; flex: none; }
.climbing .summit { animation: ascent 1.8s ease-out both; }
@keyframes ascent {
  from { transform: translate(-28px, 37px); }
  to { transform: translate(0, 0); }
}
@media (prefers-reduced-motion: reduce) { .climbing .summit { animation: none; } }
</style>
