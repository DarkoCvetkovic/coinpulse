<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import demo from '../assets/demo-market.json'
import './public.css'
const coins = ref(demo),
  query = ref(''),
  tab = ref('Market'),
  selected = ref('BTC'),
  peer = ref('ETH'),
  units = ref(null),
  live = ref(false),
  now = ref(Date.now()),
  notice = ref('')
const route = useRoute()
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
const stars = ref(load('coinpulse-stars', [])),
  holdings = ref(load('coinpulse-units', {}))
function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    notice.value = 'Storage unavailable. Changes last for this session.'
  }
}
function toggle(s) {
  stars.value = stars.value.includes(s) ? stars.value.filter((x) => x !== s) : [...stars.value, s]
  save('coinpulse-stars', stars.value)
}
function saveUnits() {
  if (!Number.isFinite(units.value) || units.value < 0) return
  holdings.value[selected.value] = units.value
  save('coinpulse-units', holdings.value)
  units.value = null
}
const movers = computed(() =>
  coins.value
    .filter((c) => Number.isFinite(c.change))
    .sort((a, b) => Math.abs(b.change) - Math.abs(a.change))
    .slice(0, 5)
)
const visible = computed(() =>
  coins.value.filter(
    (c) =>
      (tab.value !== 'Watchlist' || stars.value.includes(c.symbol)) &&
      (c.name + ' ' + c.symbol).toLowerCase().includes(query.value.trim().toLowerCase())
  )
)
const active = computed(
  () => coins.value.find((c) => c.symbol === selected.value) ?? coins.value[0]
)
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
  if (!live.value) return 'Demo prices · simulated market'
  const time = Math.min(...coins.value.map((c) => Date.parse(c.updated)))
  return (
    (now.value - time > 600000 ? 'Delayed' : 'CoinMarketCap') +
    ' · ' +
    new Date(time).toLocaleString()
  )
})
async function refresh() {
  try {
    const r = await fetch((import.meta.env.VITE_API_BASE_URL || '') + '/api/public/market', {
      signal: AbortSignal.timeout(8000),
    })
    if (!r.ok) return
    const data = await r.json()
    if (
      !Array.isArray(data) ||
      !data.length ||
      !data.every((c) => Number.isFinite(c.price) && Number.isFinite(Date.parse(c.updated)))
    )
      return
    coins.value = data
    selected.value = active.value.symbol
    live.value = true
  } catch {
    /* The last snapshot retains its original timestamp. */
  }
}
let timer, clock
onMounted(() => {
  refresh()
  timer = setInterval(refresh, 300000)
  clock = setInterval(() => (now.value = Date.now()), 30000)
})
onUnmounted(() => {
  clearInterval(timer)
  clearInterval(clock)
})
</script>
<template>
  <div class="public">
    <header>
      <RouterLink to="/" class="wordmark">◈ CoinPulse</RouterLink>
      <div class="desk-nav">
        <RouterLink to="/">Markets</RouterLink><RouterLink to="/briefing">Market brief</RouterLink
        ><RouterLink to="/guide">Field guide</RouterLink
        >
      </div>
    </header>
    <template v-if="route.path === '/'">
      <h1>Market pulse<span>.</span></h1>
      <p class="muted" data-testid="source">{{ status }}</p>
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
              <td class="exposure">{{ holdings[c.symbol] ?? '-' }}</td>
              <td class="exposure">
                {{ holdings[c.symbol] != null ? price(holdings[c.symbol] * c.price) : '-' }}
              </td>
            </tr>
          </tbody>
        </table>
        <p v-if="!visible.length">
          No matching assets. Star an asset in Market to save it here.
        </p></template
      >
      <template v-else
        ><label
          >Asset<select v-model="selected" data-testid="primary">
            <option v-for="c in coins" :key="c.symbol">{{ c.symbol }}</option>
          </select></label
        >
        <template v-if="tab === 'Compare'"
          ><label
            >Compare with<select v-model="peer" data-testid="peer">
              <option v-for="c in coins" :key="c.symbol">{{ c.symbol }}</option>
            </select></label
          >
          <h2>24-hour change</h2>
          <p v-for="(c, i) in pair" :key="i">
            {{ c.name }} · {{ change(c.change)
            }}<meter
              v-if="c.change != null"
              :value="Math.abs(c.change)"
              min="0"
              :max="Math.max(1, ...pair.map((x) => Math.abs(x.change || 0)))"
              :aria-label="c.name + ' absolute change'"
            ></meter></p
        ></template>
        <template v-else
          ><form @submit.prevent="saveUnits">
            <label
              >Units held<input
                v-model.number="units"
                data-testid="units"
                required
                type="number"
                step="any"
                min="0" /></label
            ><button data-testid="save-units">Save on this device</button>
          </form>
          <p v-for="(qty, sym) in holdings" :key="sym">
            {{ sym }} · {{ qty }} units ·
            {{
              coins.some((c) => c.symbol === sym)
                ? price(qty * coins.find((c) => c.symbol === sym).price)
                : 'Price unavailable'
            }}
          </p></template
        ></template
      >
      <p role="status">{{ notice }}</p>
    </template>
    <div v-else class="reading">
      <RouterLink to="/">← Market overview</RouterLink>
      <template v-if="route.path === '/guide'"
        ><h1>Field guide<span>.</span></h1>
        <p class="dek">How to read the numbers on CoinPulse.</p>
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
            Enter the units you hold under Holdings. CoinPulse multiplies the quantity by its
            displayed USD price. That gives a position value. Calculating profit would also require
            the price you paid and your fees.
          </p>
          <h2>Where the figures come from</h2>
          <p>
            The server requests CoinMarketCap quotes at most once every five minutes. Delayed quotes
            keep their original time. Demo prices are a simulated dataset for exploring the site and
            running repeatable tests.
          </p>
        </article></template
      >
      <template v-else-if="route.path === '/briefing'"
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
        </article></template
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
        </article></template
      >
      <template v-else
        ><h1>Asset unavailable</h1>
        <p>This symbol is outside the current market snapshot.</p></template
      >
    </div>
    <footer>
      <RouterLink to="/login" data-testid="demo-login">Open QA demo →</RouterLink>
      <a v-if="live" href="https://coinmarketcap.com/">Data by CoinMarketCap</a>
    </footer>
  </div>
</template>
