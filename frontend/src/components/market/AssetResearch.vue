<script setup>
import { computed } from 'vue'
import { coinProfiles } from '../../assets/coinProfiles'
import { compactMoney, percent } from '../../utils/marketAnalytics'
import HistoryChart from './HistoryChart.vue'
const props = defineProps({ coin: { type: Object, required: true } })
const profile = computed(() => coinProfiles[props.coin.symbol])
</script>
<template>
  <section class="asset-research" data-testid="asset-research">
    <p class="eyebrow">BEYOND THE PRICE</p><h2>Understanding {{ coin.name }}</h2>
    <p>{{ profile?.description || 'This asset is included in the provider’s current market selection. A researched project profile is not yet available; verify its identity and documentation before drawing conclusions from price data.' }}</p>
    <dl class="research-metrics"><div><dt>Category</dt><dd>{{ profile?.category || coin.tags?.[0] || 'Unclassified' }}</dd></div><div><dt>Market rank</dt><dd>{{ coin.rank ? '#'+coin.rank : 'Unavailable' }}</dd></div><div><dt>Market capitalization</dt><dd>{{ compactMoney(coin.marketCap) }}</dd></div><div><dt>24-hour volume</dt><dd>{{ compactMoney(coin.volume24h) }}</dd></div><div><dt>Circulating supply</dt><dd>{{ Number.isFinite(coin.supply) ? coin.supply.toLocaleString('en-US')+' '+coin.symbol : 'Unavailable' }}</dd></div><div><dt>7-day change</dt><dd>{{ percent(coin.change7d) }}</dd></div><div><dt>30-day change</dt><dd>{{ percent(coin.change30d) }}</dd></div></dl>
    <template v-if="profile"><h3>What to understand</h3><p>{{ profile.risk }}</p><div class="resource-links"><a :href="profile.website" target="_blank" rel="noopener noreferrer">Official project ↗</a><a :href="profile.learn" target="_blank" rel="noopener noreferrer">Documentation & disclosures ↗</a></div><small>Crypto Price Trail editorial overview. Consult the linked first-party sources for current project details.</small></template>
    <p class="muted">Metrics are from the displayed CoinMarketCap snapshot. Missing fields stay unavailable; they are never replaced with demo values.</p>
  </section>
  <HistoryChart :coins="[coin]" />
</template>
