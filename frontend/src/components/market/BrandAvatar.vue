<script setup>
import { useId } from 'vue'
const pulseClipId = useId()
defineProps({ animated: { type: Boolean, default: true } })
</script>
<template>
  <svg class="brand-avatar" :class="{ beating: animated }" viewBox="0 0 100 100" role="img" aria-label="Crypto Price Trail market pulse">
    <circle cx="50" cy="50" r="47" fill="#11251f" />
    <path d="M82 29A37 37 0 1 0 82 71" fill="none" stroke="#a9e7cf" stroke-width="8" />
    <defs><clipPath :id="pulseClipId"><rect x="15" y="20" width="75" height="50" /></clipPath></defs>
    <g :clip-path="`url(#${pulseClipId})`">
      <g class="pulse-trace" fill="none" stroke="#a9e7cf" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
        <path d="M5 51H35l8-12 9 22 11-32 11 22H95" />
        <path d="M5 51H35l8-12 9 22 11-32 11 22H95" transform="translate(-90 0)" />
      </g>
    </g>
  </svg>
</template>
<style scoped>
.brand-avatar { width: 44px; height: 44px; flex: none; overflow: visible; }
.beating .pulse-trace { animation: pulse-travel 6s linear infinite; }
@keyframes pulse-travel { 0%, 65% { transform: translateX(0); } 100% { transform: translateX(90px); } }
@media (prefers-reduced-motion: reduce) { .beating .pulse-trace { animation: none; } }
</style>
