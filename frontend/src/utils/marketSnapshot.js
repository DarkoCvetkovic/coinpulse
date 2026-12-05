export function validQuotes(data) {
  return (
    Array.isArray(data) &&
    data.length > 0 &&
    data.every(
      (c) =>
        typeof c?.name === 'string' &&
        c.name.length &&
        typeof c.symbol === 'string' &&
        c.symbol.length &&
        Number.isFinite(c.price) &&
        c.price > 0 &&
        (c.change == null || Number.isFinite(c.change)) &&
        typeof c.updated === 'string' &&
        Number.isFinite(Date.parse(c.updated))
    )
  )
}

export function snapshotTime(quotes) {
  return Math.min(...quotes.map(coin => Date.parse(coin.updated)))
}

export function latestSnapshot(...snapshots) {
  const valid = snapshots.filter(validQuotes).sort((a, b) => snapshotTime(b) - snapshotTime(a))
  const newest = new Map()
  for (const quotes of valid) {
    for (const coin of quotes) {
      const prior = newest.get(coin.symbol)
      if (!prior || Date.parse(coin.updated) > Date.parse(prior.updated)) newest.set(coin.symbol, coin)
    }
  }
  return (valid[0] ?? []).map(coin => newest.get(coin.symbol))
}

export function assertHealthyMarket(quotes, now = Date.now()) {
  if (!validQuotes(quotes)) throw new Error('Invalid market quotes or provider timestamps')
  if (quotes.length !== 20 || new Set(quotes.map(c => c.symbol)).size !== 20)
    throw new Error('Expected 20 distinct market assets')
  if (now - snapshotTime(quotes) > 30 * 60000) throw new Error('Market quotes are over 30 minutes old')
  if (quotes.some(c => Date.parse(c.updated) > now + 60000)) throw new Error('Market quote timestamp is in the future')
}
