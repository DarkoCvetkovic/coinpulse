<script setup>
import { computed, ref } from 'vue'
import { compactMoney, percent, visitChanges } from '../../utils/marketAnalytics'
const props = defineProps({ coins: { type: Array, required: true }, stars: { type: Array, required: true }, previous: { type: Object, default: null } })
const onlyStars = ref(false)
const changes = computed(() => visitChanges(props.coins, props.previous).filter(c => !onlyStars.value || props.stars.includes(c.symbol)))
const tracked = computed(() => props.coins.filter(c => Number.isFinite(c.change)))
const winners = computed(() => tracked.value.filter(c => c.change > 0).length)
const capCoins = computed(() => props.coins.filter(c => Number.isFinite(c.marketCap)))
const cap = computed(() => capCoins.value.length ? capCoins.value.reduce((sum, c) => sum + c.marketCap, 0) : null)
const volumeCoins = computed(() => props.coins.filter(c => Number.isFinite(c.volume24h)))
const volume = computed(() => volumeCoins.value.length ? volumeCoins.value.reduce((sum, c) => sum + c.volume24h, 0) : null)
const watch = computed(() => tracked.value.filter(c => props.stars.includes(c.symbol)))
const best = computed(() => [...tracked.value].sort((a,b) => b.change-a.change)[0])
const worst = computed(() => [...tracked.value].sort((a,b) => a.change-b.change)[0])
</script>
<template>
  <div class="insight-grid">
    <section class="insight-card" data-testid="daily-brief">
      <p class="eyebrow">THE BIG PICTURE</p><h2>Your market briefing</h2>
      <p>{{ winners }} of {{ tracked.length }} tracked assets are advancing over 24 hours. {{ tracked.length - winners }} are flat or declining.</p>
      <p v-if="best && worst"><RouterLink :to="'/asset/'+best.symbol">{{ best.name }}</RouterLink> leads this selection at {{ percent(best.change) }}; <RouterLink :to="'/asset/'+worst.symbol">{{ worst.name }}</RouterLink> sits at the other end with {{ percent(worst.change) }}.</p>
      <dl class="metric-pairs"><div><dt>Tracked capitalization</dt><dd>{{ compactMoney(cap) }}</dd></div><div><dt>Tracked 24h volume</dt><dd>{{ compactMoney(volume) }}</dd></div></dl>
      <small>Snapshot coverage: {{ capCoins.length }}/{{ coins.length }} capitalization and {{ volumeCoins.length }}/{{ coins.length }} volume records. This is a selected basket, not the entire crypto market. Volume can include overlapping trading activity.</small>
      <h3>Your watchlist today</h3>
      <p v-if="!stars.length">Star assets in the price board to build a personal briefing.</p>
      <p v-else-if="!watch.length">Your saved assets have no daily-change data in this snapshot.</p>
      <ul v-else class="compact-list"><li v-for="c in watch" :key="c.symbol"><RouterLink :to="'/asset/'+c.symbol">{{ c.name }}</RouterLink><strong :class="c.change < 0 ? 'negative' : 'positive'">{{ percent(c.change) }}</strong></li></ul>
    </section>
    <section class="insight-card" data-testid="return-brief">
      <p class="eyebrow">YOUR NEXT VISIT, EXPLAINED</p><h2>Since your last visit</h2>
      <p v-if="!previous">Your first snapshot becomes your starting point. Come back for a comparison with newly timestamped quotes.</p>
      <template v-else>
        <p>Compared with your saved visit on {{ new Date(previous.savedAt).toLocaleString() }}.</p>
        <label class="inline-check"><input v-model="onlyStars" data-testid="changes-watchlist" type="checkbox" /> Watchlist only</label>
        <ul v-if="changes.length" class="compact-list"><li v-for="c in changes.slice(0,6)" :key="c.symbol"><RouterLink :to="'/asset/'+c.symbol">{{ c.symbol }}</RouterLink><strong :class="c.change < 0 ? 'negative' : 'positive'">{{ percent(c.change) }}</strong></li></ul>
        <p v-else>No newer comparable quotes{{ onlyStars ? ' for your watchlist' : '' }} yet. An unchanged timestamp is not a new market observation.</p>
      </template>
      <small>Private to this browser. These changes compare two observed prices, not your investment return.</small>
      <RouterLink class="text-link" to="/guide">Learn how to read these numbers →</RouterLink>
    </section>
  </div>
  <section class="heatmap-section" data-testid="market-heatmap">
    <div class="section-heading"><div><p class="eyebrow">MARKET AT A GLANCE</p><h2>24-hour market map</h2></div><RouterLink to="/movers">Explore movers →</RouterLink></div>
    <div class="market-heatmap"><RouterLink v-for="c in coins" :key="c.symbol" :to="'/asset/'+c.symbol" :class="{ gain: c.change > 0, loss: c.change < 0 }" :style="{ '--strength': Math.min(Math.abs(c.change || 0) / 10, .55) }"><strong>{{ c.symbol }}</strong><span>{{ percent(c.change) }}</span></RouterLink></div>
    <small>Equal-sized tiles; color intensity shows the magnitude of the daily move, not market capitalization. Signs and values remain visible without color.</small>
  </section>
</template>
