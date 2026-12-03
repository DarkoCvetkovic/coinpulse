package com.cryptopricetrail.selenium.hybrid;

import com.cryptopricetrail.selenium.constants.SeedData;
import com.cryptopricetrail.selenium.constants.Users;
import com.cryptopricetrail.selenium.core.BaseTest;
import com.cryptopricetrail.selenium.keywords.ApiKeywords;
import com.cryptopricetrail.selenium.keywords.MarketsKeywords;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

/**
 * Hybrid API/UI: watchlist. Removing a star in the markets table is
 * persisted by the watchlist API.
 * Estimated execution time: ~6s.
 */
class HybridWatchlistApiUiTest extends BaseTest {

    private MarketsKeywords markets;
    private ApiKeywords api;

    @BeforeEach
    void signIn() {
        loginViaApi(Users.standard());
        markets = new MarketsKeywords(driver);
        api = new ApiKeywords();
    }

    @Test
    void uiStarRemovalIsPersistedByTheWatchlistApi() {
        String watchlistedSymbol = SeedData.BTC.symbol();

        markets.actionOpenMarkets();
        markets.checkWatchlistStarOn(watchlistedSymbol);
        markets.actionToggleWatchlist(watchlistedSymbol);
        markets.checkWatchlistStarOff(watchlistedSymbol);

        api.checkWatchlistExcludesCoin(Users.standard(), SeedData.BTC.id());
    }
}
