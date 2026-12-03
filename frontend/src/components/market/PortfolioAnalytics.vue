<script setup>
import { computed, ref, watch } from 'vue'
import { money, percent, positionValue } from '../../utils/marketAnalytics'
const props = defineProps({ coins: { type: Array, required: true }, holdings: { type: Object, required: true } })
let saved
try { saved = JSON.parse(localStorage.getItem('crypto-price-trail-costs') || '{}') } catch { saved = {} }
const costs = ref(saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {})
const symbol = ref(''), cost = ref(''), fees = ref(0), notice = ref('')
const symbols = computed(() => Object.keys(props.holdings).filter(s => Number.isFinite(props.holdings[s]) && props.holdings[s] > 0))
const positions = computed(() => symbols.value.map(s => ({ symbol: s, quantity: props.holdings[s], ...positionValue(props.holdings[s], props.coins.find(c=>c.symbol===s)?.price, costs.value[s]) })))
const valued = computed(() => positions.value.filter(p=>Number.isFinite(p.value)))
const total = computed(() => valued.value.reduce((sum,p)=>sum+p.value,0))
const costed = computed(() => valued.value.filter(p=>p.basis !== null && Number.isFinite(p.basis)))
const profit = computed(() => costed.value.reduce((sum,p)=>sum+p.profit,0))
function selectCost() { cost.value = costs.value[symbol.value]?.price ?? ''; fees.value = costs.value[symbol.value]?.fees ?? 0 }
watch(symbols, list => { if (!list.includes(symbol.value)) symbol.value = list[0] || '' }, { immediate: true })
watch(symbol, selectCost, { immediate: true })
function saveCost() {
  if (!symbol.value || cost.value === '' || !Number.isFinite(Number(cost.value)) || Number(cost.value) < 0 || !Number.isFinite(Number(fees.value)) || Number(fees.value) < 0) { notice.value = 'Enter a non-negative purchase price and fee amount.'; return }
  costs.value[symbol.value] = { price: Number(cost.value), fees: Number(fees.value) }
  try { localStorage.setItem('crypto-price-trail-costs', JSON.stringify(costs.value)); notice.value = 'Cost basis saved on this device.' } catch { notice.value = 'Storage unavailable. Cost basis lasts for this session.' }
}
</script>
<template>
  <div class="portfolio-analytics" data-testid="portfolio-analytics">
    <h3>Cost basis & performance</h3>
    <p v-if="!symbols.length">Add a positive holding quantity above to start tracking its cost basis.</p>
    <template v-else>
      <form class="cost-form" @submit.prevent="saveCost">
        <label>Holding<select v-model="symbol" data-testid="cost-symbol"><option v-for="s in symbols" :key="s">{{ s }}</option></select></label>
        <label>Average purchase price (USD)<input v-model="cost" data-testid="cost-price" type="number" min="0" step="any" required /></label>
        <label>Total purchase fees (USD)<input v-model="fees" data-testid="cost-fees" type="number" min="0" step="any" required /></label>
        <button data-testid="save-cost" type="submit">Save cost basis</button>
      </form>
      <p role="status">{{ notice }}</p>
      <div class="metric-pairs"><div><span>Valued holdings</span><strong>{{ money(total) }}</strong></div><div><span>Unrealized P/L · {{ costed.length }} priced positions with costs</span><strong data-testid="portfolio-profit" :class="profit < 0 ? 'negative' : 'positive'">{{ costed.length ? money(profit) : 'Add your purchase costs' }}</strong></div></div>
      <p v-if="valued.length !== positions.length">{{ positions.length - valued.length }} holding(s) have no quote and are excluded from totals and allocation.</p>
      <ul class="allocation-list"><li v-for="p in positions" :key="p.symbol"><div><strong>{{ p.symbol }}</strong><span>{{ money(p.value) }} · {{ total && Number.isFinite(p.value) ? (p.value/total*100).toFixed(1)+'%' : 'No valuation' }}</span></div><div class="allocation-track" aria-hidden="true"><i :style="{ width: (total && Number.isFinite(p.value) ? p.value/total*100 : 0)+'%' }"></i></div><p>Cost {{ money(p.basis) }} · P/L {{ money(p.profit) }} · Return {{ percent(p.returnPct) }}</p></li></ul>
      <p class="muted">Unrealized P/L = current value minus quantity × average purchase price minus entered purchase fees. This is a position estimate, not tax accounting. Update your average cost after quantity changes; sales and realized returns are not tracked.</p>
    </template>
  </div>
</template>
