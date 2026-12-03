<script setup>
import { computed } from 'vue'
import { normalizeObservations } from '../../utils/marketAnalytics'
const props = defineProps({ points: { type: Array, default: () => [] }, symbol: { type: String, default: '' } })
const valid = computed(() => normalizeObservations(props.points))
const line = computed(() => {
  const data = valid.value
  if (data.length < 2) return ''
  const min = Math.min(...data.map(p=>p.price)), max = Math.max(...data.map(p=>p.price))
  const first = data[0].time, span = data.at(-1).time - first
  return data.map(p=>`${4+(span ? (p.time-first)/span : 0)*82},${max===min ? 15 : 27-(p.price-min)/(max-min)*24}`).join(' ')
})
</script>
<template>
  <svg v-if="line" class="observed-sparkline" viewBox="0 0 90 32" role="img" :aria-label="symbol+' observed price trend on this device'"><title>{{ valid.length }} actual observations saved on this device; not a full market history.</title><polyline :points="line" fill="none" stroke="currentColor" stroke-width="2" /></svg>
  <span v-else class="sparkline-empty" title="A line appears after a second distinct provider timestamp is observed.">Collecting observations</span>
</template>
