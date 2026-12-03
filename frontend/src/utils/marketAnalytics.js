export const money = (value) => Number.isFinite(value)
  ? value.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: value < 1 ? 6 : 2 }) : 'Unavailable'
export const compactMoney = (value) => Number.isFinite(value)
  ? '$' + Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 2 }).format(value) : 'Unavailable'
export const percent = (value) => Number.isFinite(value) ? `${value > 0 ? '+' : ''}${value.toFixed(2)}%` : 'Unavailable'
export function positionValue(quantity, price, cost) {
  if (!Number.isFinite(quantity) || quantity < 0 || !Number.isFinite(price) || price <= 0) return null
  const value = quantity * price
  const knownCost = Number.isFinite(cost?.price) && cost.price >= 0 && Number.isFinite(cost?.fees) && cost.fees >= 0
  const basis = knownCost ? quantity * cost.price + cost.fees : null
  return { value, basis, profit: basis === null ? null : value - basis, returnPct: basis > 0 ? (value - basis) / basis * 100 : null }
}
export function visitChanges(coins, previous) {
  if (!previous || !Array.isArray(previous.coins)) return []
  return coins.flatMap(coin => {
    const old = previous.coins.find(item => item?.symbol === coin.symbol)
    if (!old || !Number.isFinite(old.price) || old.price <= 0 || !Number.isFinite(coin.price) || coin.price <= 0 || !Number.isFinite(Date.parse(coin.updated)) || !Number.isFinite(Date.parse(old.updated)) || Date.parse(coin.updated) <= Date.parse(old.updated)) return []
    return [{ symbol: coin.symbol, before: old.price, after: coin.price, change: (coin.price / old.price - 1) * 100 }]
  }).sort((a, b) => Math.abs(b.change) - Math.abs(a.change))
}
export function normalizeObservations(points) {
  if (!Array.isArray(points)) return []
  return [...new Map(points.filter(p => p && Number.isFinite(p.price) && p.price > 0 && Number.isFinite(p.time)).map(p => [p.time, { time: p.time, price: p.price }])).values()].sort((a,b) => a.time-b.time).slice(-720)
}
export function normalizeQuotes(coins) {
  return coins.map(c => ({ ...c, tags: Array.isArray(c.tags) ? c.tags.filter(t => typeof t === 'string') : [] }))
}
export function sortedCoins(coins, query, category, sort, profiles) {
  const fields = { price: 'price', cap: 'marketCap', volume: 'volume24h', gain: 'change', week: 'change7d' }
  const filtered = coins.filter(c => `${c.name} ${c.symbol}`.toLowerCase().includes(query.trim().toLowerCase()) &&
    (!category || profiles[c.symbol]?.category === category || c.tags?.includes(category)))
  if (sort === 'name') return filtered.sort((a, b) => a.name.localeCompare(b.name))
  const field = fields[sort]
  return field ? filtered.sort((a, b) => (Number.isFinite(b[field]) ? b[field] : -Infinity) - (Number.isFinite(a[field]) ? a[field] : -Infinity)) : filtered
}
