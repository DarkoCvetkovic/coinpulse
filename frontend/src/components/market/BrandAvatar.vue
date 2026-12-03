<script setup>
defineProps({ animated: { type: Boolean, default: true } })
</script>
<template>
  <svg class="brand-avatar" :class="{ beating: animated }" viewBox="0 0 100 100" role="img" aria-label="CoinPulse market pulse">
    <circle cx="50" cy="50" r="47" fill="#11251f" />
    <path d="M82 29A37 37 0 1 0 82 71" fill="none" stroke="#a9e7cf" stroke-width="8" />
    <path class="pulse-stroke" d="M15 51h20l8-12 9 22 11-32 11 22h15" fill="none" stroke="#a9e7cf" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" />
  </svg>
</template>
<style scoped>
.brand-avatar { width: 44px; height: 44px; flex: none; overflow: visible; }
.beating { animation: heartbeat 8s ease-in-out infinite; transform-origin: center; }
.pulse-stroke { stroke-dasharray: 160; }
.beating .pulse-stroke { animation: pulse-line 8s ease-in-out infinite; }
@keyframes heartbeat { 0%, 76%, 90%, 100% { transform: scale(1); } 80%, 86% { transform: scale(1.08); } 83% { transform: scale(1.01); } }
@keyframes pulse-line { 0%, 76%, 94%, 100% { opacity: 1; } 81% { opacity: .55; } 86% { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .beating, .beating .pulse-stroke { animation: none; } }
</style>
