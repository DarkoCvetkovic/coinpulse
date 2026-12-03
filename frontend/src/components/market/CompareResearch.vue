<script setup>
import { compactMoney, money, percent } from '../../utils/marketAnalytics'
import { coinProfiles } from '../../assets/coinProfiles'
import HistoryChart from './HistoryChart.vue'
defineProps({ coins: { type: Array, required: true } })
const rows = [ ['Price', c=>money(c.price)], ['Market cap', c=>compactMoney(c.marketCap)], ['24h volume', c=>compactMoney(c.volume24h)], ['24h change', c=>percent(c.change)], ['7d change', c=>percent(c.change7d)], ['30d change', c=>percent(c.change30d)], ['Category', c=>coinProfiles[c.symbol]?.category || 'Unclassified'] ]
</script>
<template>
  <div class="compare-research" data-testid="compare-research">
    <h3>Side-by-side fundamentals</h3>
    <div class="table-scroll" tabindex="0" role="region" aria-label="Scrollable asset comparison"><table class="comparison-table"><caption>Comparison of selected assets</caption><thead><tr><th scope="col">Metric</th><th v-for="c in coins" :key="c.symbol" scope="col">{{ c.name }}</th></tr></thead><tbody><tr v-for="[label,format] in rows" :key="label"><th scope="row">{{ label }}</th><td v-for="c in coins" :key="c.symbol">{{ format(c) }}</td></tr></tbody></table></div>
    <p class="muted">A low unit price does not mean an asset is cheaper in valuation. Compare capitalization, supply and liquidity together.</p>
    <HistoryChart :coins="coins" />
  </div>
</template>
