package com.cryptopricetrail.selenium.smoke;

import com.cryptopricetrail.selenium.core.BaseTest;
import com.cryptopricetrail.selenium.pages.PublicMarketPage;
import io.qameta.allure.Allure;
import org.junit.jupiter.api.Test;

public class PublicMarketSmokeTest extends BaseTest {
    @Test
    void opensAssetDetailWithoutLoggingIn() {
        PublicMarketPage market = new PublicMarketPage(driver);
        Allure.step("Open Bitcoin from the public market", () -> market.openAsset("BTC"));
        Allure.step("Reload the asset URL without a session", () -> market.verifyDeepLink("BTC", "Bitcoin"));
    }
}
