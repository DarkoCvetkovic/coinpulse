import { publicMarketPage } from '../pages/public-market'

export function action_saveGuestFavorite(symbol: string) {
  cy.intercept('GET', '**/api/public/market', { statusCode: 503, body: {} })
  publicMarketPage.open()
  publicMarketPage.find(symbol)
  publicMarketPage.favorite(symbol)
}

export function check_guestFavoritePersists(symbol: string) {
  cy.reload()
  publicMarketPage.openWatchlist()
  publicMarketPage.asset(symbol).should('be.visible')
}
