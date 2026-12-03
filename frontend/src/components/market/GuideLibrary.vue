<script setup>
import { computed, ref } from 'vue'
const query = ref('')
const terms = [
  ['Market capitalization', 'Price multiplied by circulating supply. A token with a low unit price can still have a large valuation if its supply is large.'],
  ['Trading volume', 'The value reported as traded over a period. Volume is activity, not cash entering the asset, and is not the same as liquidity.'],
  ['Circulating supply', 'The provider’s estimate of units circulating in the market. It differs from total supply and any maximum supply cap.'],
  ['Liquidity', 'How readily an asset can be traded without moving its price. A large market capitalization does not guarantee a deep order book.'],
  ['Spread', 'The difference between the best available buy and sell prices at a venue. The market snapshot is not a guaranteed execution price.'],
  ['Volatility', 'How much prices fluctuate. A 24-hour percentage change compares two endpoints and cannot describe all movement between them.'],
  ['Cost basis', 'The amount paid for a position, including entered purchase fees. An average unit cost is useful when a position was bought in several purchases.'],
  ['Unrealized return', 'The difference between a position’s current estimated value and its cost. It becomes realized only after a sale, with actual execution prices and fees.'],
  ['Stablecoin', 'A token designed to track a reference such as the US dollar. A price target is not a guarantee; issuer, reserve and redemption arrangements matter.'],
  ['Market breadth', 'How many tracked assets are rising or falling. Crypto Price Trail counts each asset once and does not call a selected basket the entire market.'],
  ['Self-custody', 'Controlling the keys used to authorize transactions. Losing keys or a recovery phrase can mean losing access; never enter either into Crypto Price Trail.'],
  ['Smart contract', 'Code executed by a blockchain. Its published rules do not guarantee freedom from bugs, governance changes or external dependencies.'],
]
const filtered = computed(() => terms.filter(t=>t.join(' ').toLowerCase().includes(query.value.trim().toLowerCase())))
const questions = [
  ['Why can two sites show different prices?', 'Providers aggregate different venues, use different methods and update at different times. Check the source, trading pair and timestamp before comparing.'],
  ['Why is a price marked Delayed?', 'The last successful quote is still shown but its timestamp has aged or the latest request failed. Crypto Price Trail preserves that timestamp rather than making old data appear new.'],
  ['What does a missing value mean?', 'The source did not provide a usable value. Crypto Price Trail displays Unavailable rather than zero or a made-up replacement.'],
  ['Does Crypto Price Trail trade or hold funds?', 'No. Public holdings are quantities and costs entered in this browser. Crypto Price Trail does not connect to your wallet, execute real trades or ask for private keys.'],
  ['Can I use the same watchlist on another device?', 'This version keeps your watchlist and holdings in local browser storage. They do not automatically sync; clearing site data removes them.'],
  ['Why do charts use a separate provider?', 'TradingView supplies the embedded historical chart. It has its own symbol coverage and source methodology, so its prices may differ from the CoinMarketCap table.'],
]
</script>
<template>
  <section class="guide-library" data-testid="guide-library">
    <p class="eyebrow">BUILD YOUR UNDERSTANDING</p><h2>Crypto, in plain language</h2>
    <label>Find a term<input v-model="query" data-testid="glossary-search" type="search" placeholder="Try liquidity or cost basis" /></label>
    <div class="glossary-grid"><article v-for="[term,meaning] in filtered" :key="term"><h3>{{ term }}</h3><p>{{ meaning }}</p></article></div>
    <p v-if="!filtered.length">No matching term. Try a shorter search.</p>
    <h2>A worked example</h2><p>You buy 2 units at $100 each and pay $4 in purchase fees. Your cost is $204. At a quoted price of $120, the position is worth $240: an unrealized gain of $36, or 17.65%. Selling fees and taxes are not included.</p>
    <h2>Common questions</h2><details v-for="([question,answer],i) in questions" :key="question"><summary :data-testid="'faq-'+i">{{ question }}</summary><p>{{ answer }}</p></details>
    <p class="muted">Educational explanations, not recommendations to buy or sell. For project-specific details, start with the official sources linked from each asset page.</p>
  </section>
</template>
