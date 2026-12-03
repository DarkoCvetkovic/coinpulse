<script setup>
import { computed, ref, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { coinProfiles } from '../../assets/coinProfiles'
const props = defineProps({ coins: { type: Array, required: true } })
const host = ref(null), period = ref('7d'), loaded = ref(false), failed = ref(false)
const supported = computed(() => props.coins.filter(c => coinProfiles[c.symbol]?.chart))
let timer, generation = 0
async function render() {
  const current = ++generation
  clearTimeout(timer)
  await nextTick()
  if (!host.value || current !== generation) return
  host.value.replaceChildren()
  if (!loaded.value || !supported.value.length) return
  failed.value = false
  const widget = document.createElement('div')
  widget.className = 'tradingview-widget-container__widget'
  host.value.append(widget)
  const script = document.createElement('script')
  script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-symbol-overview.js'
  script.async = true
  const compare = supported.value[1]
  script.textContent = JSON.stringify({ symbols: supported.value.slice(0,1).map(c => [c.name, coinProfiles[c.symbol].chart+'|1D']), compareSymbol: compare ? { symbol: coinProfiles[compare.symbol].chart, lineColor: '#f2b85b', lineWidth: 2 } : undefined, chartOnly: false, width: '100%', height: '100%', locale: 'en', colorTheme: 'dark', autosize: true, showVolume: !compare, showMA: false, hideDateRanges: false, hideMarketStatus: false, hideSymbolLogo: true, scalePosition: 'right', scaleMode: compare ? 'Percentage' : 'Normal', fontFamily: 'Arial, sans-serif', chartType: compare ? 'line' : 'area', lineWidth: 2, lineType: 0, dateRanges: [period.value === '24h' ? '1d|15' : period.value === '7d' ? '1w|15' : '1m|60'], isTransparent: true })
  script.onerror = () => { if (current === generation) failed.value = true }
  host.value.append(script)
  timer = setTimeout(() => { if (!host.value?.querySelector('iframe')) failed.value = true }, 15000)
}
watch([period, () => props.coins.map(c=>c.symbol).join(','), loaded], render)
onMounted(render)
onUnmounted(() => { generation++; clearTimeout(timer) })
</script>
<template>
  <section class="history-panel" data-testid="history-chart">
    <div class="section-heading"><div><p class="eyebrow">PRICE THROUGH TIME</p><h2>Historical chart</h2></div><div class="period-controls" aria-label="Chart period"><button v-for="p in ['24h','7d','1M']" :key="p" :data-testid="'chart-'+p" :aria-pressed="period===p" @click="period=p">{{ p }}</button></div></div>
    <p>Explore {{ supported.map(c=>c.name).join(' and ') || 'this asset' }} over {{ period }}. {{ supported.length > 1 ? 'Both assets share a percentage scale for the selected period.' : '1M is the provider’s one-month range.' }}</p>
    <template v-if="supported.length">
      <button v-if="!loaded" data-testid="load-chart" @click="loaded=true">Load interactive chart</button>
      <div v-show="loaded" ref="host" class="tradingview-widget-container chart-host" :aria-label="'Historical price chart for '+supported.map(c=>c.name).join(', ')"></div>
      <p v-if="failed" role="status">The chart provider could not load. Try again or open the source. <button data-testid="retry-chart" @click="render">Retry chart</button></p>
      <p class="chart-credit"><a :href="'https://www.tradingview.com/symbols/'+coinProfiles[supported[0].symbol].chart.replace(':','-')+'/'" target="_blank" rel="noopener noreferrer">Charts by TradingView ↗</a>. External chart prices may differ from CoinMarketCap snapshots. Loading the chart connects to TradingView.</p>
    </template>
    <p v-else>No verified chart mapping is available for this asset. We do not substitute a different token or draw an invented history.</p>
  </section>
</template>
