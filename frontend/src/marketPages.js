export const marketPages = [
  {
    path: '/',
    title: 'Markets',
    heading: 'Market pulse',
    description:
      'Browse cryptocurrency prices in US dollars, compare daily moves and track your watchlist.',
  },
  {
    path: '/movers',
    title: 'Gainers & losers',
    heading: 'Gainers & losers',
    description:
      'See which tracked coins gained and lost the most over the past 24 hours. Each side is ranked by its percentage change.',
  },
  {
    path: '/converter',
    title: 'Converter',
    heading: 'Crypto converter',
    description:
      'Convert a coin amount to US dollars or another cryptocurrency using the prices in the current snapshot.',
  },
  {
    path: '/briefing',
    title: 'Market brief',
    heading: 'Market brief',
    description:
      'Read the breadth of the tracked market through advancing assets, declining assets and the median 24-hour move.',
  },
  {
    path: '/guide',
    title: 'Field guide',
    heading: 'Field guide',
    description:
      'Learn how CoinPulse measures daily price changes, market breadth and position value, and how to distinguish simulated and delayed quotes.',
  },
]

export function assetPage(coin) {
  return {
    path: '/asset/' + coin.symbol,
    title: coin.name + ' price in USD',
    heading: coin.name,
    description:
      'Explore the ' +
      coin.name +
      ' (' +
      coin.symbol +
      ') USD quote and 24-hour change, or save the asset to your watchlist.',
  }
}
