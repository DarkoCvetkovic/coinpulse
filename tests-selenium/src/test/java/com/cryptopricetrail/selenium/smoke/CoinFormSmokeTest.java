package com.cryptopricetrail.selenium.smoke;

import com.cryptopricetrail.selenium.constants.Users;
import com.cryptopricetrail.selenium.core.BaseTest;
import com.cryptopricetrail.selenium.keywords.CoinFormKeywords;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

/**
 * Smoke: coin form page. Signs in as the admin over the API and verifies the
 * new-coin form shell renders with its fields and submit button.
 * Estimated execution time: ~6s.
 */
class CoinFormSmokeTest extends BaseTest {

    private CoinFormKeywords coinForm;

    @BeforeEach
    void signIn() {
        loginViaApi(Users.admin());
        coinForm = new CoinFormKeywords(driver);
    }

    @Test
    void rendersTheNewCoinFormShell() {
        coinForm.actionOpenNewCoinForm();
        coinForm.checkCoinFormShellReady();
    }
}
