package com.cryptopricetrail.backend.controller;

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
    public record Coin(String name, String symbol, double price, Double change, String updated,
                       Long id, Double marketCap, Double volume24h, Double supply, Integer rank,
                       Double change7d, Double change30d, List<String> tags) {
        public Coin(String name, String symbol, double price, Double change, String updated) {
            this(name, symbol, price, change, updated, null, null, null, null, null, null, null, List.of());
        }
    }
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(PublicMarketController.class);
    private final Clock clock;
    private final String key;
    private final RestClient client;
    private List<Coin> snapshot = List.of();
    private Instant nextAttempt = Instant.MIN;

    @org.springframework.beans.factory.annotation.Autowired
    public PublicMarketController(@Value("${CMC_API_KEY:}") String key,
                                  @Value("${crypto.price.trail.market.base-url:https://pro-api.coinmarketcap.com}") String baseUrl) {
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
                                ? quote.get("percent_change_24h").asDouble() : null, quote.get("last_updated").asText(),
                                row.path("id").isIntegralNumber() ? row.get("id").asLong() : null,
                                numeric(quote, "market_cap"), numeric(quote, "volume_24h"),
                                numeric(row, "circulating_supply"), row.path("cmc_rank").isIntegralNumber() ? row.get("cmc_rank").asInt() : null,
                                numeric(quote, "percent_change_7d"), numeric(quote, "percent_change_30d"), tags(row)));
                }
                if (!fresh.isEmpty()) snapshot = List.copyOf(fresh);
                else log.warn("Market provider returned no usable USD quotes");
            } catch (org.springframework.web.client.RestClientResponseException error) {
                log.warn("Market provider returned HTTP {}", error.getStatusCode().value());
            } catch (org.springframework.web.client.RestClientException error) {
                log.warn("Market provider request failed ({})", error.getClass().getSimpleName());
            }
            if (snapshot.isEmpty()) nextAttempt = now.plusSeconds(30);
        }
        if (snapshot.isEmpty()) throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE);
        return snapshot;
    }

    private static Double numeric(JsonNode node, String field) {
        return node.path(field).isNumber() && Double.isFinite(node.get(field).asDouble()) ? node.get(field).asDouble() : null;
    }

    private static List<String> tags(JsonNode row) {
        var result = new ArrayList<String>();
        for (JsonNode tag : row.path("tags")) {
            String value = tag.isTextual() ? tag.asText() : tag.path("slug").asText();
            if (!value.isBlank() && result.size() < 20) result.add(value);
        }
        return List.copyOf(result);
    }
}

