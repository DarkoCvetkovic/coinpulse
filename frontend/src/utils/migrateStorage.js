// Keep settings and sessions created before the project was renamed.
export function migrateStorage(storage, suffixes) {
  for (const suffix of suffixes) {
    const previousKey = 'coinpulse' + suffix
    const currentKey = 'crypto-price-trail' + suffix
    const value = storage.getItem(previousKey)
    if (value === null) continue
    if (storage.getItem(currentKey) === null) storage.setItem(currentKey, value)
    storage.removeItem(previousKey)
  }
}
