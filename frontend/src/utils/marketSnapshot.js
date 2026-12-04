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
  return snapshots.filter(validQuotes).sort((a, b) => snapshotTime(b) - snapshotTime(a))[0] ?? []
}
