package com.coinpulse.backend.controller;

import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;
import java.time.Clock;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@RestController
public class PublicMarketController {
    public record Coin(String name, String symbol, double price, Double change, String updated) {}
    private final Clock clock;
    private final String key;
    private final RestClient client;
    private List<Coin> snapshot = List.of();
    private Instant nextAttempt = Instant.MIN;

    @org.springframework.beans.factory.annotation.Autowired
    public PublicMarketController(@Value("${CMC_API_KEY:}") String key,
                                  @Value("${coinpulse.market.base-url:https://pro-api.coinmarketcap.com}") String baseUrl) {
        this(key, baseUrl, Clock.systemUTC());
    }

    public PublicMarketController(String key, String baseUrl, Clock clock) {
        this.clock = clock;
        this.key = key;
        var factory = new org.springframework.http.client.SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(3000);
        factory.setReadTimeout(5000);
        client = RestClient.builder().requestFactory(factory)
                .baseUrl(baseUrl).build();
    }

    @GetMapping("/api/public/market")
    public synchronized List<Coin> market() {
        Instant now = clock.instant();
        if (!now.isBefore(nextAttempt)) {
            nextAttempt = now.plusSeconds(300);
            try {
                var request = client.get().uri((key.isBlank() ? "/public-api" : "") + "/v3/cryptocurrency/listings/latest?limit=20&convert=USD");
                if (!key.isBlank()) request.header("X-CMC_PRO_API_KEY", key);
                JsonNode body = request.accept(org.springframework.http.MediaType.APPLICATION_JSON).retrieve().body(JsonNode.class);
                var fresh = new ArrayList<Coin>();
                if (body != null) for (JsonNode row : body.path("data")) {
                    var quote = row.path("quote").path(0);
                    if ("USD".equals(quote.path("symbol").asText()) && quote.path("price").isNumber() && quote.path("last_updated").isTextual())
                        fresh.add(new Coin(row.path("name").asText(), row.path("symbol").asText(),
                                quote.get("price").asDouble(), quote.path("percent_change_24h").isNumber()
                                ? quote.get("percent_change_24h").asDouble() : null, quote.get("last_updated").asText()));
                }
                if (!fresh.isEmpty()) snapshot = List.copyOf(fresh);
            } catch (org.springframework.web.client.RestClientException ignored) {
                // Keep the provider timestamp on the last successful snapshot.
            }
        }
        if (snapshot.isEmpty()) throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE);
        return snapshot;
    }
}

