export const publicMarketPage = {
  open: () => cy.visit('/'),
  find: (symbol: string) => cy.get('[data-testid="asset-search"]').type(symbol),
  favorite: (symbol: string) => cy.get('[data-testid="star-' + symbol + '"]').click(),
  openWatchlist: () => cy.get('[data-testid="tab-Watchlist"]').click(),
  asset: (symbol: string) => cy.get('[data-testid="select-' + symbol + '"]'),
}
