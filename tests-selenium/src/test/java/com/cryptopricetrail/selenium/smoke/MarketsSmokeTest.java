package com.cryptopricetrail.selenium.smoke;

import com.cryptopricetrail.selenium.constants.Users;
import com.cryptopricetrail.selenium.core.BaseTest;
import com.cryptopricetrail.selenium.keywords.MarketsKeywords;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

/**
 * Smoke: markets page. Signs in as the standard user over the API and
 * verifies the markets table, search and filters render.
 * Estimated execution time: ~6s.
 */
class MarketsSmokeTest extends BaseTest {

    private MarketsKeywords markets;

    @BeforeEach
    void signIn() {
        loginViaApi(Users.standard());
        markets = new MarketsKeywords(driver);
    }

    @Test
    void rendersTheMarketsTableSearchAndFilters() {
        markets.actionOpenMarkets();
        markets.checkMarketsShellReady();
    }
}
