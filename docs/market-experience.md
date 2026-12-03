# Public market experience

The public dashboard uses provider quotes. The authenticated QA application remains a separate deterministic environment.

## Delivered scope

1. Asset profiles explain purpose and project risks, link first-party sources, and show available supply, rank, cap, volume and period changes.
2. Historical charts load on request from TradingView. Ranges are 24h, 7d and the provider's one-month range (1M). Missing symbol mappings stay unavailable.
3. Price board supports category filters and sorting by price, capitalization, volume and period changes. Optional provider fields remain unavailable when absent.
4. Equal-sized market-map tiles show signed daily changes. Mini charts show only actual quote observations collected on this browser, never an invented price history.
5. The daily brief describes this selected basket, with coverage counts and a personal watchlist summary.
6. Comparison includes fundamentals and a shared percentage-scale historical chart for mapped assets.
7. Holdings support average purchase price, total purchase fees, unrealized profit/loss and allocation. Totals disclose unpriced holdings and the number of positions with known costs. This is not transaction or tax accounting.
8. News includes Ethereum Foundation, Bitcoin Optech and Bitcoin Core with publisher filters/search, dates and source links. Licensed feeds include short plain-text excerpts. The existing deployment schedule refreshes at 04:23 and 16:23 UTC; source outages retain the previous snapshot.
9. A searchable glossary, worked cost example and FAQ explain metrics and limitations.
10. The mountain-pass avatar sets three separate CPT initials below a single ridgeline. On the Market Trail homepage, a gold waypoint follows the ridgeline to the far end and back once in nine seconds, then rests at the start. The small header mark climbs once. Pause and reduced motion keep the mark still.
11. Responsive cards and a scrollable expanded mobile metrics table add information without page overflow.
12. Returning visitors can compare the previous visit with newer provider timestamps and restrict the recap to their watchlist. Data stays in the browser; this is not a claim of market uniqueness.

## Data and privacy

Quotes and optional fundamentals use the same cached CoinMarketCap request. No additional paid feed is required. Embedded charts use TradingView's separate price methodology and connect only after explicit loading. Holdings and purchase costs are not transmitted to that widget. Browser snapshots, observations and optional fields are validated before consumption. Clearing site storage removes personal data.

## Verification

- Backend controller tests cover optional provider fundamentals and missing fields.
- Analytics unit tests cover cost basis, fees, unavailable values, timestamp comparisons, sorting and corrupt saved state.
- Browser regression covers filters, watchlist briefing, motion persistence, cost persistence, excluded holdings, visit comparisons, external-chart failure/retry/configuration, asset links, glossary, publisher filtering and narrow layouts.
- Existing public navigation, outage recovery and WCAG checks remain enabled. Updated mobile reference images reflect the intentional table layout and privacy text changes; pixel tolerances are unchanged.
- Publisher feed tests verify plain-text excerpt handling, source-domain restrictions and retention during outages.

Provider uptime, symbol coverage and quotas remain external dependencies; failures are presented as unavailable/delayed, never replaced with demo data.
