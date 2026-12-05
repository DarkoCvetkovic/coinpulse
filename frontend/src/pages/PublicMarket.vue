<script setup>
import { computed, ref, watch, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import publishedQuotes from '../assets/market-snapshot.json'
import { latestSnapshot, snapshotTime, validQuotes } from '../utils/marketSnapshot'
import news from '../assets/news.json'
import { marketPages, informationPages } from '../marketPages'
import './public.css'
import './experience.css'
import BrandAvatar from '../components/market/BrandAvatar.vue'
import CoinScene from '../components/market/CoinScene.vue'
import MarketInsights from '../components/market/MarketInsights.vue'
import AssetResearch from '../components/market/AssetResearch.vue'
import CompareResearch from '../components/market/CompareResearch.vue'
import PortfolioAnalytics from '../components/market/PortfolioAnalytics.vue'
import GuideLibrary from '../components/market/GuideLibrary.vue'
import ObservedSparkline from '../components/market/ObservedSparkline.vue'
import { coinProfiles } from '../assets/coinProfiles'
import { sortedCoins, compactMoney, percent, normalizeObservations, normalizeQuotes } from '../utils/marketAnalytics'
const category = ref(''), sort = ref('rank'), newsQuery = ref(''), newsSource = ref('')
const savedVisit = load('crypto-price-trail-last-visit', null)
const previousVisit = savedVisit && Number.isFinite(Date.parse(savedVisit.savedAt)) && Array.isArray(savedVisit.coins) ? savedVisit : null
const observationData = load('crypto-price-trail-observations', {})
const observations = ref(Object.fromEntries(Object.entries(observationData && typeof observationData === 'object' && !Array.isArray(observationData) ? observationData : {}).map(([key, points]) => [key, normalizeObservations(points)])))
let recordedVisit = false
const categories = computed(() => [...new Set(coins.value.flatMap(c => [coinProfiles[c.symbol]?.category, ...(c.tags || [])]).filter(Boolean))].sort())
const filteredNews = computed(() => news.filter(n => (!newsSource.value || n.source === newsSource.value) && (n.title+' '+n.source).toLowerCase().includes(newsQuery.value.trim().toLowerCase())))
const newsSources = [...new Set(news.map(n=>n.source))]
const motion = ref(load('crypto-price-trail-motion', true) !== false)
const showMetrics = ref(false)
function toggleMotion() {
  motion.value = !motion.value
  save('crypto-price-trail-motion', motion.value)
}
const licenseUrl = import.meta.env.BASE_URL + 'licenses/bitcoin-optech.txt'
const amount = ref(1)
const targetCurrency = ref('USD')
const snapshotKey = 'crypto-price-trail-provider-quotes-v1'
function cachedQuotes() {
  return latestSnapshot(load(snapshotKey, []), load('coinpulse-provider-quotes-v1', []))
}
const cached = cachedQuotes()
const savedQuotes = latestSnapshot(cached, publishedQuotes)
const origin = ref(savedQuotes.every(c => cached.includes(c)) ? 'Browser cache'
  : savedQuotes.every(c => publishedQuotes.includes(c)) ? 'Published snapshot' : 'Published snapshot and browser cache')
const loading = ref(false)
const coins = ref(normalizeQuotes(savedQuotes)),
  query = ref(''),
  tab = ref('Market'),
  selected = ref(coins.value[0]?.symbol ?? 'BTC'),
  peer = ref('ETH'),
  units = ref(null),
  live = ref(false),
  now = ref(Date.now()),
  notice = ref('')
const route = useRoute()
const infoDialog = ref(null)
const dialogPage = ref(informationPages[0])
function showInformation(page) {
  dialogPage.value = page
  if (!infoDialog.value.open) infoDialog.value.showModal()
  infoDialog.value.scrollTop = 0
}
const path = computed(() => route.path.replace(/\/$/, '') || '/')
const info = computed(() => informationPages.find((page) => page.path === path.value))
const converted = computed(() => {
  const target =
    targetCurrency.value === 'USD'
      ? 1
      : coins.value.find((c) => c.symbol === targetCurrency.value)?.price
  if (!Number.isFinite(amount.value) || amount.value < 0 || !active.value || !target) return null
  return (amount.value * active.value.price) / target
})
const detail = computed(() =>
  coins.value.find((c) => c.symbol.toLowerCase() === String(route.params.symbol).toLowerCase())
)
const ranked = computed(() =>
  coins.value.filter((c) => Number.isFinite(c.change)).sort((a, b) => b.change - a.change)
)
const rising = computed(() => ranked.value.filter((c) => c.change > 0).length)
const falling = computed(() => ranked.value.filter((c) => c.change < 0).length)
const median = computed(() => {
  const a = ranked.value
  const n = a.length
  return n ? (a[Math.floor(n / 2)].change + a[Math.floor((n - 1) / 2)].change) / 2 : null
})
function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}
const storedStars = load('crypto-price-trail-stars', [])
const storedHoldings = load('crypto-price-trail-units', {})
const stars = ref(Array.isArray(storedStars) ? storedStars.filter(s => typeof s === 'string') : []),
  holdings = ref(Object.fromEntries(Object.entries(storedHoldings && typeof storedHoldings === 'object' && !Array.isArray(storedHoldings) ? storedHoldings : {}).filter(([, value]) => Number.isFinite(value) && value >= 0)))
function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    notice.value = 'Storage unavailable. Changes last for this session.'
  }
}
function toggle(s) {
  stars.value = stars.value.includes(s) ? stars.value.filter((x) => x !== s) : [...stars.value, s]
  save('crypto-price-trail-stars', stars.value)
}
function saveUnits() {
  if (!Number.isFinite(units.value) || units.value < 0) return
  holdings.value[selected.value] = units.value
  save('crypto-price-trail-units', holdings.value)
  if (!notice.value.startsWith('Storage unavailable'))
    notice.value = selected.value + ' quantity saved.'
}
const movers = computed(() =>
  coins.value
    .filter((c) => Number.isFinite(c.change))
    .sort((a, b) => Math.abs(b.change) - Math.abs(a.change))
    .slice(0, 5)
)
const visible = computed(() => sortedCoins(coins.value.filter(c => tab.value !== 'Watchlist' || stars.value.includes(c.symbol)), query.value, category.value, sort.value, coinProfiles))
const active = computed(
  () => coins.value.find((c) => c.symbol === selected.value) ?? coins.value[0]
)
const peers = computed(() => coins.value.filter((c) => c.symbol !== selected.value))
watch(
  peers,
  (available) => {
    if (!available.some((c) => c.symbol === peer.value)) peer.value = available[0]?.symbol ?? ''
  },
  { immediate: true }
)
watch([selected, tab], () => {
  units.value = holdings.value[selected.value] ?? null
  notice.value = ''
})
const pair = computed(() =>
  [active.value, coins.value.find((c) => c.symbol === peer.value)].filter(Boolean)
)
const price = (n) =>
  n.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: n < 1 ? 6 : 2,
  })
const change = (n) => (n == null ? 'Unavailable' : (n > 0 ? '+' : '') + n.toFixed(2) + '%')
const status = computed(() => {
  if (!coins.value.length)
    return loading.value ? 'Loading market prices…' : 'Market prices are currently unavailable.'
  const time = snapshotTime(coins.value)
  const minutes = Math.max(0, Math.floor((now.value - time) / 60000))
  const age = minutes ? minutes + ' min ago' : 'less than a minute ago'
  return (live.value && minutes < 10 ? '' : 'Delayed · ') + origin.value +
    ' · ' + new Date(time).toLocaleString() + ' · ' + age
})
function recordVisit() {
  if (recordedVisit || !coins.value.length) return
  const stored = load('crypto-price-trail-last-visit', null)
  const baseline = new Map()
  for (const c of [...(Array.isArray(stored?.coins) ? stored.coins : []), ...coins.value]) {
    if (!c?.symbol || !Number.isFinite(c.price) || c.price <= 0 || !Number.isFinite(Date.parse(c.updated))) continue
    const prior = baseline.get(c.symbol)
    if (!prior || Date.parse(c.updated) > Date.parse(prior.updated)) {
      baseline.set(c.symbol, { symbol: c.symbol, price: c.price, updated: c.updated })
    }
  }
  save('crypto-price-trail-last-visit', { savedAt: new Date().toISOString(), coins: [...baseline.values()] })
  recordedVisit = true
}
async function refresh() {
  if (loading.value) return
  clearTimeout(timer)
  loading.value = true
  try {
    const r = await fetch((import.meta.env.VITE_API_BASE_URL || '') + '/api/public/market', {
      signal: AbortSignal.timeout(75000),
    })
    if (!r.ok) throw new Error(String(r.status))
    const data = await r.json()
    if (!validQuotes(data)) throw new Error('Invalid market response')
    if (!mounted) return
    const cache = cachedQuotes()
    const accepted = latestSnapshot(data, coins.value, cache, publishedQuotes)
    const apiQuotes = accepted.filter(c => data.includes(c))
    const apiCount = apiQuotes.length
    if (apiCount || accepted.some(c => cache.includes(c))) {
      origin.value = apiCount === accepted.length ? 'CoinMarketCap API'
        : apiCount ? 'CoinMarketCap API and saved quotes' : 'Browser cache'
    }
    coins.value = normalizeQuotes(accepted)
    live.value = apiCount === accepted.length
    if (apiCount) {
      for (const c of apiQuotes) {
        const time = Date.parse(c.updated)
        const points = normalizeObservations(observations.value[c.symbol])
        if (points.length && time <= points.at(-1).time) continue
        points.push({ time, price: c.price })
        observations.value[c.symbol] = points.filter(p => p.time >= time - 30 * 86400000).slice(-720)
      }
      save('crypto-price-trail-observations', observations.value)
      save(snapshotKey, accepted)
    }
    selected.value = active.value.symbol
  } catch {
    live.value = false
  } finally {
    if (mounted) recordVisit()
    loading.value = false
    if (mounted) timer = setTimeout(refresh, live.value ? 300000 : 30000)
  }
}
let timer, clock
let mounted = false
onMounted(() => {
  mounted = true
  window.addEventListener('pagehide', recordVisit)
  refresh()
  clock = setInterval(() => (now.value = Date.now()), 30000)
})
onUnmounted(() => {
  recordVisit()
  window.removeEventListener('pagehide', recordVisit)
  mounted = false
  clearTimeout(timer)
  clearInterval(clock)
})
</script>
<template>
  <div class="public">
    <header>
      <RouterLink to="/" class="wordmark"><BrandAvatar aria-hidden="true" :animated="motion" /> Crypto Price Trail</RouterLink>
      <nav class="desk-nav" aria-label="Main navigation">
        <RouterLink
          v-for="page in marketPages"
          :key="page.path"
          :data-testid="'header-' + (page.path.slice(1) || 'markets')"
          :to="page.path"
          >{{ page.title }}</RouterLink
        >
      </nav>
    </header>
    <div v-if="path === '/'" class="market-hero">
      <div>
        <h1>{{ marketPages[0].heading }}<span>.</span></h1>
        <p class="hero-dek">Understand the market. Follow what matters to you.</p>
        <p class="muted" data-testid="source" role="status">{{ status }}</p>
        <button v-if="!live && !loading" type="button" @click="refresh">Retry prices</button>
        <template v-if="!coins.length">
          <p><RouterLink to="/news">Read the latest crypto news →</RouterLink></p>
        </template>
        <button class="motion-toggle" data-testid="motion-toggle" :aria-pressed="motion" @click="toggleMotion">{{ motion ? 'Pause' : 'Resume' }} animation</button>
      </div>
      <CoinScene :motion="motion" />
    </div>
    <section
      v-if="
        !coins.length &&
        (['/movers', '/converter', '/briefing'].includes(path) || path.startsWith('/asset/'))
      "
      class="reading"
    >
      <h1>
        {{ marketPages.find((page) => page.path === path)?.heading ?? route.params.symbol
        }}<span>.</span>
      </h1>
      <p data-testid="source" role="status">{{ status }}</p>
      <button v-if="!loading" type="button" @click="refresh">Retry prices</button>
      <p><RouterLink to="/news">Read the latest crypto news →</RouterLink></p>
    </section>
    <template v-else-if="path === '/' && coins.length">
      <div class="ticker" aria-label="Selected quotes">
        <RouterLink
          v-for="coin in coins.slice(0, 5)"
          :key="coin.symbol"
          :to="'/asset/' + coin.symbol"
          ><strong>{{ coin.symbol }}</strong> {{ price(coin.price) }}
          <span :class="coin.change < 0 ? 'down' : 'up'">{{
            change(coin.change)
          }}</span></RouterLink
        >
      </div>
      <div class="market-panels">
        <section>
          <small>MARKET SNAPSHOT</small>
          <h2>{{ active.name }} · {{ active.symbol }}</h2>
          <b>{{ price(active.price) }}</b>
          <p>{{ change(active.change) }} over 24 hours</p>
          <RouterLink :to="'/asset/' + active.symbol">Explore {{ active.symbol }} →</RouterLink>
        </section>
        <details open class="leaders">
          <summary>Top 24h movers</summary>
          <div v-for="c in movers" :key="c.symbol" class="movement">
            <strong>{{ c.symbol }}</strong
            ><span class="track"
              ><i
                :class="{ loss: c.change < 0 }"
                :style="{
                  width:
                    (Math.abs(c.change) / Math.max(Math.abs(movers[0].change), 0.01)) * 100 + '%',
                }"
              ></i></span
            ><span>{{ change(c.change) }}</span>
          </div>
        </details>
      </div>
      <div class="editorial">
        <div class="digest">
          <small>MARKET BREADTH · 24 HOURS</small>
          <h2>{{ rising }} advancing <span>/</span> {{ falling }} declining</h2>
          <p>
            Median change across {{ ranked.length }} tracked assets: <b>{{ change(median) }}</b
            >.
          </p>
          <RouterLink to="/briefing">Read the market brief →</RouterLink>
        </div>
        <aside class="house-ad">
          <small>ADVERTISEMENT SPACE · HOUSE PROMOTION</small><strong>World Time Help</strong>
          <p>Find a meeting hour across time zones.</p>
          <a href="https://www.worldtimehelp.com/">Open planner ↗</a>
        </aside>
      </div>
      <h2 class="board-title">Price board</h2>
      <nav aria-label="Market views">
        <button
          v-for="t in ['Market', 'Watchlist', 'Compare', 'Holdings']"
          :key="t"
          :data-testid="'tab-' + t"
          :aria-pressed="tab === t"
          @click="tab = t"
        >
          {{ t }}
        </button>
      </nav>
      <template v-if="['Market', 'Watchlist'].includes(tab)"
        ><label
          >Find an asset<input
            v-model="query"
            data-testid="asset-search"
            type="search"
            placeholder="Bitcoin, ETH…"
        /></label>
        <div class="board-controls">
          <label>Category<select v-model="category" data-testid="market-category"><option value="">All categories</option><option v-for="c in categories" :key="c">{{ c }}</option></select></label>
          <label>Sort by<select v-model="sort" data-testid="market-sort"><option value="rank">Provider rank</option><option value="name">Name A-Z</option><option value="price">Price: high to low</option><option value="cap">Market cap: high to low</option><option value="volume">Volume: high to low</option><option value="gain">24h change: high to low</option><option value="week">7d change: high to low</option></select></label>
          <button v-if="query || category" type="button" @click="query=''; category=''">Clear filters</button>
          <span class="muted">{{ visible.length }} assets · USD</span>
        </div>
        <button class="mobile-metrics-toggle" data-testid="more-metrics" :aria-expanded="showMetrics" @click="showMetrics=!showMetrics">{{ showMetrics ? 'Fewer' : 'More' }} table metrics</button>
        <div class="table-scroll" :class="{ 'show-metrics': showMetrics }" tabindex="0" role="region" aria-label="Scrollable price board" data-testid="price-board-scroll">
        <table class="quotes">
          <caption>
            Market quotes in US dollars
          </caption>
          <thead>
            <tr>
              <th scope="col">Save</th>
              <th scope="col">Asset</th>
              <th scope="col">Price</th>
              <th scope="col">24h change</th>
              <th class="extended-metric" scope="col">7d change</th>
              <th class="extended-metric" scope="col">Market cap</th>
              <th class="extended-metric" scope="col">24h volume</th>
              <th class="extended-metric" scope="col">Observed trend</th>
              <th class="exposure">Units held</th>
              <th class="exposure">Holding value</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="c in visible" :key="c.symbol" :class="{ chosen: c.symbol === selected }">
              <td>
                <button
                  :data-testid="'star-' + c.symbol"
                  :aria-label="'Favorite ' + c.symbol"
                  :aria-pressed="stars.includes(c.symbol)"
                  @click="toggle(c.symbol)"
                >
                  {{ stars.includes(c.symbol) ? '★' : '☆' }}
                </button>
              </td>
              <th scope="row">
                <RouterLink
                  class="asset-name"
                  :data-testid="'select-' + c.symbol"
                  :to="'/asset/' + c.symbol"
                >
                  <i aria-hidden="true">{{ c.symbol.slice(0, 1) }}</i
                  ><span
                    >{{ c.name }}<small>{{ c.symbol }}</small></span
                  >
                </RouterLink>
              </th>
              <td>{{ price(c.price) }}</td>
              <td>
                <span :class="c.change < 0 ? 'down' : 'up'">{{ change(c.change) }}</span>
              </td>
              <td class="extended-metric">{{ percent(c.change7d) }}</td>
              <td class="extended-metric">{{ compactMoney(c.marketCap) }}</td>
              <td class="extended-metric">{{ compactMoney(c.volume24h) }}</td>
              <td class="extended-metric"><ObservedSparkline :points="Array.isArray(observations[c.symbol]) ? observations[c.symbol] : []" :symbol="c.symbol" /></td>
              <td class="exposure">{{ holdings[c.symbol] ?? '-' }}</td>
              <td class="exposure">
                {{ holdings[c.symbol] != null ? price(holdings[c.symbol] * c.price) : '-' }}
              </td>
            </tr>
          </tbody>
        </table></div>
        <p v-if="!visible.length">
          {{
            tab === 'Watchlist' && !stars.length ? 'Star an asset in Market to save it here.'
              : query.trim() || category ? 'No matching assets for these filters.'
              : 'No saved assets in the current market snapshot.'
          }}
        </p></template
      >
      <section v-else class="market-tool">
        <h2>{{ tab === 'Compare' ? 'Compare assets' : 'Your holdings' }}</h2>
        <component
          :is="tab === 'Holdings' ? 'form' : 'div'"
          class="tool-controls"
          @submit.prevent="saveUnits"
        >
          <label
            >Asset<select v-model="selected" data-testid="primary">
              <option v-for="c in coins" :key="c.symbol" :value="c.symbol">
                {{ c.symbol }} · {{ c.name }}
              </option>
            </select></label
          >
          <label v-if="tab === 'Compare'"
            >Compare with<select v-model="peer" data-testid="peer" :disabled="!peers.length">
              <option v-if="!peers.length" value="">No second asset</option>
              <option v-for="c in peers" :key="c.symbol" :value="c.symbol">
                {{ c.symbol }} · {{ c.name }}
              </option>
            </select></label
          >
          <template v-else>
            <label
              >Units held<input
                v-model.number="units"
                data-testid="units"
                required
                type="number"
                step="any"
                min="0"
                placeholder="0.00"
            /></label>
            <button type="submit" data-testid="save-units">Save on this device</button>
          </template>
        </component>
        <template v-if="tab === 'Compare'">
          <CompareResearch :coins="pair" />
          <h3>24-hour change</h3>
          <div v-for="c in pair" :key="c.symbol" class="compare-result">
            <strong>{{ c.name }}</strong
            ><span :class="c.change < 0 ? 'down' : 'up'">{{ change(c.change) }}</span>
            <meter
              v-if="c.change != null"
              :value="Math.abs(c.change)"
              min="0"
              :max="Math.max(1, ...pair.map((x) => Math.abs(x.change || 0)))"
              :aria-label="c.name + ' absolute change'"
            ></meter>
          </div>
        </template>
        <template v-else>
          <PortfolioAnalytics :coins="coins" :holdings="holdings" />
          <p v-if="!Object.keys(holdings).length" class="muted">
            Enter a quantity to see its value in US dollars.
          </p>
          <p v-for="(qty, sym) in holdings" :key="sym" class="holding-row">
            {{ sym }} · {{ qty }} units ·
            <strong>{{
              coins.some((c) => c.symbol === sym)
                ? price(qty * coins.find((c) => c.symbol === sym).price)
                : 'Price unavailable'
            }}</strong>
          </p>
        </template>
      </section>
      <p role="status">{{ notice }}</p>
      <MarketInsights :coins="coins" :stars="stars" :previous="previousVisit" />
      <div class="learn-strip"><div><p class="eyebrow">CONFIDENCE STARTS WITH CONTEXT</p><h2>A price is only the beginning.</h2><p>Understand market cap, liquidity and cost basis before comparing assets.</p></div><RouterLink to="/guide">Explore the field guide →</RouterLink></div>
    </template>
    <div v-else-if="path !== '/'" class="reading">
      <RouterLink to="/">← Market overview</RouterLink>
      <template v-if="path === '/news'">
        <h1>Latest crypto news<span>.</span></h1>
        <p>First-party project updates and technical newsletters, newest first.</p>
        <div class="board-controls"><label>Search headlines<input v-model="newsQuery" data-testid="news-search" type="search" placeholder="Bitcoin, scaling, security…" /></label><label>Publisher<select v-model="newsSource" data-testid="news-source"><option value="">All publishers</option><option v-for="source in newsSources" :key="source">{{ source }}</option></select></label></div>
        <p class="muted">{{ filteredNews.length }} sourced headlines. Scheduled refresh twice daily; publication dates are shown on each item. Original reporting remains with the publisher.</p>
        <ul class="news-list">
          <li v-for="item in filteredNews" :key="item.url">
            <div>
              <time :datetime="item.date">{{ item.date }}</time> · {{ item.source }}
            </div>
            <a :data-testid="'news-' + item.url.split('/').filter(Boolean).at(-1)" :href="item.url"
              >{{ item.title }} ↗</a
            ><p v-if="item.excerpt" class="news-excerpt">{{ item.excerpt }} <small>Publisher excerpt</small></p>
          </li>
        </ul>
        <p v-if="!filteredNews.length">No matching headlines. Try another publisher or search.</p>
        <p class="news-credit">
          Publisher headlines link to the original articles. Ethereum Foundation ·
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Bitcoin Optech ·
          <a :href="licenseUrl">MIT license</a>.
        </p>
      </template>
      <template v-else-if="info"
        ><h1>{{ info.heading }}<span>.</span></h1>
        <article>
          <div v-for="[heading, body] in info.sections" :key="heading">
            <h2>{{ heading }}</h2>
            <p>{{ body }}</p>
          </div>
          <a v-if="path === '/contact'" href="https://www.linkedin.com/in/darkocvetkovic/"
            >Contact the maintainer on LinkedIn ↗</a
          >
        </article></template
      >
      <template v-else-if="path === '/movers'">
        <h1>Gainers &amp; losers<span>.</span></h1>
        <p class="muted">{{ status }}</p>
        <p>Ranked by percentage change over 24 hours across the tracked market.</p>
        <div class="rank-columns">
          <article
            v-for="group in [
              { title: 'Gainers', rows: ranked.filter((c) => c.change > 0) },
              { title: 'Losers', rows: ranked.filter((c) => c.change < 0).reverse() },
            ]"
            :key="group.title"
          >
            <h2>{{ group.title }}</h2>
            <ol>
              <li v-for="coin in group.rows" :key="coin.symbol">
                <RouterLink :to="'/asset/' + coin.symbol">{{ coin.name }}</RouterLink
                ><b :class="coin.change < 0 ? 'down' : 'up'">{{ change(coin.change) }}</b>
              </li>
            </ol>
            <p v-if="!group.rows.length">No qualifying assets in this snapshot.</p>
          </article>
        </div>
      </template>
      <template v-else-if="path === '/converter'">
        <h1>Crypto converter<span>.</span></h1>
        <p class="muted">{{ status }}</p>
        <article class="converter">
          <label>Amount<input v-model.number="amount" type="number" min="0" step="any" /></label>
          <label
            >From<select v-model="selected">
              <option v-for="coin in coins" :key="coin.symbol" :value="coin.symbol">
                {{ coin.symbol }} · {{ coin.name }}
              </option>
            </select></label
          >
          <label
            >To<select v-model="targetCurrency">
              <option>USD</option>
              <option v-for="coin in coins" :key="coin.symbol" :value="coin.symbol">
                {{ coin.symbol }} · {{ coin.name }}
              </option>
            </select></label
          >
          <output aria-live="polite">{{
            converted === null
              ? 'Enter a valid amount'
              : converted.toLocaleString('en-US', { maximumSignificantDigits: 10 }) +
                ' ' +
                targetCurrency
          }}</output>
          <p>
            Indicative value using the displayed quotes. Trading fees and exchange spreads are
            excluded.
          </p>
        </article>
      </template>
      <template v-else-if="path === '/guide'"
        ><h1>Field guide<span>.</span></h1>
        <p class="dek">How to read the numbers on Crypto Price Trail.</p>
        <article>
          <h2>What the 24-hour change measures</h2>
          <p>
            A move from $100 to $105 is a 5% gain. The percentage compares the latest quote with the
            price 24 hours earlier. It tells you nothing about the path between those two prices.
          </p>
          <h2>Why look at breadth?</h2>
          <p>
            A large gain in one coin can mask declines in many others. The brief counts rising and
            falling assets and reports their median change. Each asset counts once regardless of
            size. A missing change is excluded, while a zero counts as flat.
          </p>
          <h2>Tracking a position</h2>
          <p>
            Enter the units you hold under Holdings. Crypto Price Trail multiplies the quantity by its
            displayed USD price. That gives a position value. Calculating profit would also require
            the price you paid and your fees.
          </p>
          <h2>Where the figures come from</h2>
          <p>
            The server requests CoinMarketCap quotes at most once every five minutes. Delayed quotes
            keep their original time. Your browser saves the last successful update so you can still
            view it during an outage.
          </p>
        </article><GuideLibrary /></template
      >
      <template v-else-if="path === '/briefing'"
        ><h1>Market brief<span>.</span></h1>
        <p class="muted">{{ status }}</p>
        <article>
          <h2>The past 24 hours</h2>
          <p>
            Of the {{ ranked.length }} assets with a recorded change, {{ rising }} advanced,
            {{ falling }} declined and {{ ranked.length - rising - falling }} finished flat. The
            median move was {{ change(median) }}.
          </p>
          <h2>Largest moves by magnitude</h2>
          <ol>
            <li v-for="c in movers" :key="c.symbol">
              <RouterLink :to="'/asset/' + c.symbol">{{ c.name }}</RouterLink> ·
              {{ change(c.change) }}
            </li>
          </ol>
          <RouterLink to="/guide">How to interpret these figures →</RouterLink>
        </article><MarketInsights :coins="coins" :stars="stars" :previous="previousVisit" /></template
      >
      <template v-else-if="detail"
        ><h1>{{ detail.name }}<span>.</span></h1>
        <p class="muted">{{ status }}</p>
        <article>
          <small>{{ detail.symbol }} / USD</small>
          <h2>{{ price(detail.price) }}</h2>
          <p>24-hour change: {{ change(detail.change) }}.</p>
          <p v-if="detail.change != null && detail.change > -100">
            Implied price 24 hours earlier: {{ price(detail.price / (1 + detail.change / 100)) }},
            calculated from the current quote and percentage change.
          </p>
          <p v-if="holdings[detail.symbol]">
            Your {{ holdings[detail.symbol] }} units are valued at
            {{ price(detail.price * holdings[detail.symbol]) }}.
          </p>
          <button :aria-pressed="stars.includes(detail.symbol)" @click="toggle(detail.symbol)">
            {{ stars.includes(detail.symbol) ? 'Remove from watchlist' : 'Add to watchlist' }}
          </button>
        </article><AssetResearch :coin="detail" /></template
      >
      <template v-else
        ><h1>Asset unavailable</h1>
        <p>This symbol is outside the current market snapshot.</p></template
      >
    </div>
    <aside class="edition-ad" aria-label="House advertisement">
      <small>HOUSE ADVERTISEMENT</small
      ><a href="https://www.worldtimehelp.com/">Plan across time zones with World Time Help ↗</a>
    </aside>
    <footer class="market-footer">
      <div>
        <strong>◈ Crypto Price Trail</strong>
        <p>Cryptocurrency prices, tools and market analysis.</p>
        <small>{{ status }}</small>
        <button v-if="path !== '/' && coins.length && !live && !loading" type="button" @click="refresh">Retry prices</button>
      </div>
      <div>
        <strong>Explore</strong
        ><RouterLink v-for="page in marketPages" :key="page.path" :to="page.path">{{
          page.title
        }}</RouterLink>
      </div>
      <div>
        <strong>Site information</strong
        ><button
          v-for="page in informationPages"
          :key="page.path"
          type="button"
          aria-haspopup="dialog"
          @click="showInformation(page)"
        >
          {{ page.title }}
        </button>
        <p>Watchlists and holdings are saved in this browser.</p>
        <RouterLink to="/guide">Data and methodology</RouterLink>
        <RouterLink to="/login" data-testid="demo-login">Open QA demo →</RouterLink>
        <a v-if="coins.length" href="https://coinmarketcap.com/">Data by CoinMarketCap</a>
      </div>
    </footer>
    <dialog ref="infoDialog" class="market-info-dialog" aria-labelledby="market-info-heading">
      <header>
        <strong>◈ Crypto Price Trail</strong
        ><button autofocus aria-label="Close" @click="infoDialog.close()">×</button>
      </header>
      <nav aria-label="Site information">
        <button
          v-for="page in informationPages"
          :key="page.path"
          :aria-pressed="dialogPage.path === page.path"
          @click="showInformation(page)"
        >
          {{ page.title }}
        </button>
      </nav>
      <div class="info-body">
        <h2 id="market-info-heading">{{ dialogPage.heading }}</h2>
        <div v-for="[heading, body] in dialogPage.sections" :key="heading">
          <h3>{{ heading }}</h3>
          <p>{{ body }}</p>
        </div>
        <a v-if="dialogPage.path === '/contact'" href="https://www.linkedin.com/in/darkocvetkovic/"
          >Contact the maintainer on LinkedIn ↗</a
        >
      </div>
    </dialog>
  </div>
</template>
