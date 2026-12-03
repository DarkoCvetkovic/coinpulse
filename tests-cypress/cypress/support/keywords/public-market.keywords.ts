import { publicMarketPage } from '../pages/public-market'

export function action_saveGuestFavorite(symbol: string) {
  cy.intercept('GET', '**/api/public/market', {
    body: [{ name: 'Bitcoin', symbol, price: 100, change: 1, updated: new Date().toISOString() }],
  })
  publicMarketPage.open()
  publicMarketPage.find(symbol)
  publicMarketPage.favorite(symbol)
}

export function check_guestFavoritePersists(symbol: string) {
  cy.reload()
  publicMarketPage.openWatchlist()
  publicMarketPage.asset(symbol).should('be.visible')
}
