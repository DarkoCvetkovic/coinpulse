package com.coinpulse.backend;

import com.coinpulse.backend.controller.PublicMarketController;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import java.net.InetSocketAddress;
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
}
