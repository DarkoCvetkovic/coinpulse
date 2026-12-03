export const marketPages = [
  {
    path: '/',
    title: 'Crypto Prices Today',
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
    path: '/news',
    title: 'Latest news',
    heading: 'Latest crypto news',
    description:
      'Recent Ethereum Foundation announcements, Bitcoin Core releases and Bitcoin Optech newsletters, with dates and links to the original publications.',
  },
  {
    path: '/guide',
    title: 'Field guide',
    heading: 'Field guide',
    description:
      'Learn how Crypto Price Trail measures daily price changes, market breadth and position value, and how to recognize delayed quotes.',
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
export const informationPages = [
  {
    path: '/contact',
    title: 'Contact us',
    heading: 'Contact us',
    sections: [
      [
        'Questions and feedback',
        'Contact Darko, the Crypto Price Trail maintainer, about the market dashboard, watchlist or converter.',
      ],
      [
        'Report a price discrepancy',
        'Include the symbol, displayed price, quote time and source label. If a control behaves unexpectedly, include your browser and the steps you took.',
      ],
    ],
    description:
      'Have a question about Crypto Price Trail or a price that looks wrong? Contact Darko, the project maintainer. For a quote discrepancy, include the symbol, displayed price, source label and time.',
  },
  {
    path: '/privacy',
    title: 'Privacy',
    heading: 'Privacy',
    sections: [
      [
        'Saved on your device',
        'Watchlist symbols, holding quantities, purchase costs, animation preferences and observed price snapshots are saved in this browser. To remove them, clear the stored site data for Crypto Price Trail in your browser settings.',
      ],
      [
        'Quote requests',
        'Opening the market requests a snapshot from the Crypto Price Trail API. The hosting and API providers receive connection information, including your IP address.',
      ],
      [
        'Optional historical charts',
        'Charts connect to TradingView only after you choose Load interactive chart. TradingView receives connection information and applies its own privacy policy. Crypto Price Trail does not send your entered holdings or purchase costs to the chart provider.',
      ],
      [
        'Advertising and external links',
        'The advertising spaces currently promote World Time Help. Opening a promotion or visiting LinkedIn takes you to a different provider.',
      ],
    ],
    description:
      'Crypto Price Trail stores watchlist symbols and entered holdings in your browser. Clear this site’s browser data to remove them. The public market requests quotes from the Crypto Price Trail API. The hosting and API providers receive connection information, including your IP address, when serving requests. The current advertising spaces display links to World Time Help. Following an external link takes you to that provider’s site.',
  },
  {
    path: '/disclaimer',
    title: 'Disclaimer',
    heading: 'Market data disclaimer',
    sections: [
      [
        'Prices and timestamps',
        'Read the source label alongside each quote. A delayed quote keeps its original timestamp.',
      ],
      [
        'Conversions and holdings',
        'Displayed values are estimates based on the available snapshot. Trading fees and exchange spreads are excluded. Verify the executable price with your venue.',
      ],
      [
        'Use of the service',
        'Crypto Price Trail provides market information for educational use. It does not provide investment advice or execute real trades.',
      ],
    ],
    description:
      'Crypto Price Trail provides market information for educational use. Quotes can be delayed. Conversions and position values are estimates that exclude fees and spreads. Verify prices with your trading venue before making a decision. Crypto Price Trail does not provide investment advice or execute real trades.',
  },
]
