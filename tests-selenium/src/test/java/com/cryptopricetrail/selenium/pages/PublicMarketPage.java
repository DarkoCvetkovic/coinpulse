package com.cryptopricetrail.selenium.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;

public class PublicMarketPage extends BasePage {
    public PublicMarketPage(WebDriver driver) {
        super(driver);
    }

    public void openAsset(String symbol) {
        openPath("/");
        click(byTestId("select-" + symbol));
    }

    public void verifyDeepLink(String symbol, String name) {
        awaitPath("/asset/" + symbol);
        driver.navigate().refresh();
        awaitTextContains(By.tagName("h1"), name);
    }
}
