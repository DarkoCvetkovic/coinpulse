package com.cryptopricetrail.selenium.regression;

import com.cryptopricetrail.selenium.constants.Users;
import com.cryptopricetrail.selenium.core.BaseTest;
import com.cryptopricetrail.selenium.keywords.CoinFormKeywords;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

/**
 * Regression: coin form validation. Submitting the empty form shows the
 * required-field messages for name, symbol, price and category.
 * Estimated execution time: ~5s.
 */
class CoinFormValidationTest extends BaseTest {

    private CoinFormKeywords coinForm;

    @BeforeEach
    void signInAsAdminAndOpenForm() {
        loginViaApi(Users.admin());
        coinForm = new CoinFormKeywords(driver);
        coinForm.actionOpenNewCoinForm();
    }

    @Test
    void showsRequiredFieldErrorsWhenSubmittingAnEmptyForm() {
        coinForm.actionSubmitEmptyCoinForm();
        coinForm.checkCoinFormRequiredErrors();
    }
}
