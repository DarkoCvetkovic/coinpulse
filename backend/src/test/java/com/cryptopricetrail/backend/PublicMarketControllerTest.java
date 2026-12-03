package com.cryptopricetrail.backend;

import com.cryptopricetrail.backend.controller.PublicMarketController;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import java.net.InetSocketAddress;
import java.time.Clock;
import java.time.Instant;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicInteger;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class PublicMarketControllerTest {
    private HttpServer upstream;
    private PublicMarketController market;
    private final AtomicInteger calls = new AtomicInteger();

    @BeforeEach
    void setup() throws Exception {
        upstream = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        market = new PublicMarketController("", "http://127.0.0.1:" + upstream.getAddress().getPort());
    }

    @AfterEach
    void stop() {
        upstream.stop(0);
    }

    private void respond(int status, String json) {
        upstream.createContext("/public-api/v3/cryptocurrency/listings/latest", exchange -> {
            calls.incrementAndGet();
            byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().add("Content-Type", "application/json");
            exchange.sendResponseHeaders(status, bytes.length);
            try (var stream = exchange.getResponseBody()) {
                stream.write(bytes);
            }
        });
        upstream.start();
    }

    @Test
    void exposesProviderFundamentalsWithoutDefaultingMissingValuesToZero() {
        respond(200, """
                {"data":[{"id":1,"name":"Bitcoin","symbol":"BTC","cmc_rank":1,"circulating_supply":20000000,
                "tags":["mineable",{"slug":"pow"}],"quote":[{"symbol":"USD","price":100,
                "market_cap":2000000000,"volume_24h":500000,"percent_change_7d":-2,"percent_change_30d":5,
                "last_updated":"2026-12-01T00:00:00Z"}]}]}
                """);
        var coin = market.market().getFirst();
        assertThat(coin.id()).isEqualTo(1);
        assertThat(coin.marketCap()).isEqualTo(2000000000);
        assertThat(coin.volume24h()).isEqualTo(500000);
        assertThat(coin.supply()).isEqualTo(20000000);
        assertThat(coin.change7d()).isEqualTo(-2);
        assertThat(coin.change30d()).isEqualTo(5);
        assertThat(coin.tags()).containsExactly("mineable", "pow");
        assertThat(coin.change()).isNull();
    }

    @Test
    void sharesAQuoteAcrossReadersAndPreservesItsTimestamp() {
        respond(200, """
                {"data":[{"name":"Bitcoin","symbol":"BTC","quote":[{"symbol":"USD","price":123.5,
                "last_updated":"2026-01-01T00:00:00Z"}]},{"name":"No quote","quote":[]}]}
                """);
        var expected = new PublicMarketController.Coin("Bitcoin", "BTC", 123.5, null, "2026-01-01T00:00:00Z");
        assertThat(market.market()).containsExactly(expected);
        assertThat(market.market()).containsExactly(expected);
        assertThat(calls.get()).isOne();
    }

    @Test
    void backsOffAfterUpstreamThrottlingWithoutInventingQuotes() {
        respond(429, "{}");
        for (int reader = 0; reader < 2; reader++) {
            assertThatThrownBy(market::market).isInstanceOfSatisfying(ResponseStatusException.class,
                    error -> assertThat(error.getStatusCode().value()).isEqualTo(503));
        }
        assertThat(calls.get()).isOne();
    }

    @Test
    void sendsTheConfiguredKeyOnTheProRouteAndReadsNegativeChanges() {
        var receivedKey = new java.util.concurrent.atomic.AtomicReference<String>();
        upstream.createContext("/v3/cryptocurrency/listings/latest", exchange -> {
            receivedKey.set(exchange.getRequestHeaders().getFirst("X-CMC_PRO_API_KEY"));
            byte[] bytes = """
                    {"data":[{"name":"Ethereum","symbol":"ETH","quote":[{"symbol":"USD","price":20,
                    "percent_change_24h":-1.5,"last_updated":"2026-01-01T00:00:00Z"}]}]}
                    """.getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().add("Content-Type", "application/json");
            exchange.sendResponseHeaders(200, bytes.length);
            try (var stream = exchange.getResponseBody()) { stream.write(bytes); }
        });
        upstream.start();
        var pro = new PublicMarketController("fixture-key", "http://127.0.0.1:" + upstream.getAddress().getPort());
        assertThat(pro.market()).containsExactly(new PublicMarketController.Coin(
                "Ethereum", "ETH", 20, -1.5, "2026-01-01T00:00:00Z"));
        assertThat(receivedKey.get()).isEqualTo("fixture-key");
    }

    @Test
    void rejectsAnEntirelyUnusableSnapshot() {
        respond(200, """
                {"data":[{"quote":[{"symbol":"EUR","price":4,"last_updated":"2026-01-01T00:00:00Z"}]},
                         {"quote":[{"symbol":"USD","price":"bad","last_updated":"2026-01-01T00:00:00Z"}]},
                         {"quote":[{"symbol":"USD","price":5}]}]}
                """);
        assertThatThrownBy(market::market).isInstanceOfSatisfying(ResponseStatusException.class,
                error -> assertThat(error.getStatusCode().value()).isEqualTo(503));
    }

    @Test
    void retainsTheLastQuoteDuringAnOutageAndRefreshesAfterBackoff() {
        Clock clock = mock(Clock.class);
        Instant first = Instant.parse("2026-12-01T12:00:00Z");
        Instant recovered = first.plusSeconds(600);
        when(clock.instant()).thenReturn(first, first.plusSeconds(300), first.plusSeconds(599), recovered);
        market = new PublicMarketController("", "http://127.0.0.1:" + upstream.getAddress().getPort(), clock);
        upstream.createContext("/public-api/v3/cryptocurrency/listings/latest", exchange -> {
            int attempt = calls.incrementAndGet();
            if (attempt == 2) {
                exchange.sendResponseHeaders(503, -1);
                exchange.close();
                return;
            }
            byte[] bytes = """
                    {"data":[{"name":"Bitcoin","symbol":"BTC","quote":[{"symbol":"USD","price":%d,"last_updated":"%s"}]}]}
                    """.formatted(attempt == 1 ? 100 : 125, attempt == 1 ? first : recovered).getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().add("Content-Type", "application/json");
            exchange.sendResponseHeaders(200, bytes.length);
            try (var stream = exchange.getResponseBody()) { stream.write(bytes); }
        });
        upstream.start();
        var initial = market.market();
        assertThat(initial).containsExactly(new PublicMarketController.Coin("Bitcoin", "BTC", 100, null, first.toString()));
        assertThat(market.market()).isEqualTo(initial);
        assertThat(market.market()).isEqualTo(initial);
        assertThat(calls.get()).isEqualTo(2);
        assertThat(market.market()).containsExactly(new PublicMarketController.Coin("Bitcoin", "BTC", 125, null, recovered.toString()));
        assertThat(calls.get()).isEqualTo(3);
    }
}
