# Crypto Price Trail — funkcije i konkurencija

| Oblast | Postojeće funkcije | Dodato u ovoj verziji |
| --- | --- | --- |
| Tržište | USD cene, pretraga, promena za 24 sata, stranice valuta | Traka sa kotacijama i istaknuta tabela |
| Kretanje | Najveća pomeranja, medijana, broj valuta u rastu i padu, tržišni pregled | Posebna stranica sa dve rang-liste i linkovima do svake valute |
| Lični alati | Watchlist, poređenje, količine i vrednost pozicija u USD, lokalno čuvanje | Konverter između praćenih valuta i u USD |
| Sadržaj | Vodič za metrike i izvore | Pet javnih sekcija, 20 početnih stranica valuta, zasebni naslovi, opisi i sitemap |
| Promocija | World Time Help pored pregleda tržišta | Druga pozicija iznad footera i grupisana navigacija |
| QA demo | Prijava, dashboard, filteri, administracija, simulirane trgovine, API explorer i fajlovi | Dostupan iz footera |

Posetilac može koristiti sve javne alate bez naloga. Osvežavanje se traži svakih pet minuta. Prikaz razlikuje demo, aktuelne i zakasnele cene.

## Poređenje

| Servis | Preklapanje | Šta Crypto Price Trail još nema |
| --- | --- | --- |
| [CoinGecko](https://www.coingecko.com/en) | Tabela cena, poređenje valuta i konverter | Kapitalizacija, obim trgovanja, višednevni trendovi i kategorije |
| [CoinMarketCap](https://coinmarketcap.com/gainers-losers/) | Rangiranje dobitnika i gubitnika | Izbor perioda i šireg skupa valuta za rangiranje |
| [CoinStats](https://coinstats.app/portfolio/) | Prikaz vrednosti ličnih pozicija | Povezivanje novčanika i berzi i analiza dobiti/gubitka |

Za mali budžet, prioritet su produkcijske kotacije sa pravima za javni prikaz uz oglase, zatim sedmodnevni graf iz stvarnih istorijskih podataka. Odluku o plaćenoj promociji odložiti dok Search Console ne pokaže koje stranice privlače posete.

### Custom domain

Set the repository variable CRYPTO_PRICE_TRAIL_PUBLIC_SITE_URL to the full public URL before deploying to a new domain. The build uses its pathname for assets and routes and its origin for canonical links and the sitemap. On Render, include the new HTTPS origin in CRYPTO_PRICE_TRAIL_CORS_ALLOWEDORIGINS (Spring property crypto.price.trail.cors.allowed-origins). Configure DNS and hosting for that domain when it is selected. The current deployment continues to use the existing Pages URL by default.
