# Inventory Management System

```bash
pnpm install
pnpm dev
pnpm test
```

## Decyzje techniczne

### Baza lowdb
Zero setupu, dobry dla zadania rekrutacyjnego. Na produkcji PostgreSQL (MongoDB dla inventory nie pasuje przez brak ACID). Trade-off: brak transakcji, stock update przez optimistic validation.

### Zod zamiast Joi
Zadanie mówiło "Joi or express-validator", ale Zod to nowoczesny odpowiednik.

### Polskie święta - lookup table
Prosta tablica dat (2025-2035). Tymczasowe rozwiązanie, dla pełnej kompatybilności trzeba będzie użyć biblioteki np. date-holidays.

### DDD + Value Objects
Zadanie nie wymagało DDD, ale:
- Value Objects (Price, Stock, Money) enkapsulują walidację
- Agregaty (Product, Order)
- Łatwiej testować logikę w izolacji

Można było prościej (plain objects), ale DDD lepiej pokazuje separation of concerns.

### CQRS
Commands (zmieniają stan): CreateProduct, Restock, Sell, CreateOrder
Queries (tylko odczyt): GetAllProducts

Rozdzielenie w application/commands/ vs application/queries/

### Struktura projektu
```
src
  - modules          // bounded contexts (products, orders, customers)
    - domain         // agregaty, vo, błędy domenowe
    - application    // commands, queries, handlery
    - infrastructure // kontrolery, repozytoria
  - shared/domain    // współdzielone (result, BaseId, polish-holidays)
  - infrastructure   // express app, db connection
```

## Założenia

- Volume discount: liczy total z całego zamówienia
- Discounts cannot be combined: wybieramy najlepszy dla klienta. EU VAT to "ujemny rabat"
- Holiday Sales: 24-26 grudnia, tylko ELECTRONICS i CLOTHING
- Black Friday: dzień po 4 czwartku listopada

## Logika rabatów

Wszystkie polityki się wykonują, wygrywa najwyższy procent:

- Volume: 5+/10+/50+ sztuk -> 10/20/30%
- Black Friday -> 25%
- Holiday (24-26.12 + eligible category) -> 15%
- Asia -> 5%
- EU VAT -> -15% (dopłata)

### Edge cases
- Puste zamówienie -> EmptyOrderError
- Nieistniejący klient/produkt -> 404
- Za mało stocku -> 400
- Cena <= 0 -> odrzucone w VO
- Ten sam produkt 2x w zamówieniu -> stock sprawdzany dla łącznej liczby sztuk

## Testy

### Pokryte
Unit: Value Objects, discount calculator, Polish holidays
Integration: wszystkie endpointy, HTTP status codes, discount application, stock update

### Niepokryte (produkcja)
- Race conditions (równoczesne zamówienia)
- Load testing
- Contract tests

## TODO (Out of Scope)
Customer CRUD: tylko pre-seeded, pełny moduł niepotrzebny do pokazania logiki
GET /orders: tylko POST, query pattern analogiczny
Auth, pagination, rate limiting, logging itp. dla zadania overkill

## Trade-offs

### Rabaty w kodzie vs w bazie
Kod (src/modules/orders/domain/discount/*.policy.ts) bo łatwiej testować, admin UI podwoiłby scope.
Minus: zmiana procentów = deploy.

### Value Objects vs plain objects
VO (src/modules/*/domain/value-objects/) bo walidacja w jednym miejscu, type safety.
Minus: więcej kodu. Dla prostego CRUD overkill, ale przy logice rabatów ma sens.

## Komendy

Klienci:
US 11111111-1111-1111-1111-111111111111
EU 22222222-2222-2222-2222-222222222222
ASIA 33333333-3333-3333-3333-333333333333

```bash
# health check
curl http://localhost:3000/health
# lista produktów
curl http://localhost:3000/products
# nowy produkt
curl -X POST http://localhost:3000/products -H "Content-Type: application/json" -d '{"name":"Laptop","description":"Gaming laptop","price":1000,"stock":100,"category":"ELECTRONICS"}'
# restock
curl -X POST http://localhost:3000/products/de2f7183-aee5-4201-a693-fdbdd9e5e105/restock -H "Content-Type: application/json" -d '{"amount":25}'
# sell
curl -X POST http://localhost:3000/products/de2f7183-aee5-4201-a693-fdbdd9e5e105/sell -H "Content-Type: application/json" -d '{"amount":5}'
# zamówienie US
curl -X POST http://localhost:3000/orders -H "Content-Type: application/json" -d '{"customerId":"11111111-1111-1111-1111-111111111111","products":[{"productId":"de2f7183-aee5-4201-a693-fdbdd9e5e105","quantity":3}]}'
# zamówienie EU (+15% VAT)
curl -X POST http://localhost:3000/orders -H "Content-Type: application/json" -d '{"customerId":"22222222-2222-2222-2222-222222222222","products":[{"productId":"de2f7183-aee5-4201-a693-fdbdd9e5e105","quantity":3}]}'
# zamówienie ASIA (-5%)
curl -X POST http://localhost:3000/orders -H "Content-Type: application/json" -d '{"customerId":"33333333-3333-3333-3333-333333333333","products":[{"productId":"de2f7183-aee5-4201-a693-fdbdd9e5e105","quantity":3}]}'
# zniżka 10%
curl -X POST http://localhost:3000/orders -H "Content-Type: application/json" -d '{"customerId":"11111111-1111-1111-1111-111111111111","products":[{"productId":"de2f7183-aee5-4201-a693-fdbdd9e5e105","quantity":5}]}'
#zniżka 20%
curl -X POST http://localhost:3000/orders -H "Content-Type: application/json" -d '{"customerId":"11111111-1111-1111-1111-111111111111","products":[{"productId":"de2f7183-aee5-4201-a693-fdbdd9e5e105","quantity":10}]}'
# zniżka 30%
curl -X POST http://localhost:3000/orders -H "Content-Type: application/json" -d '{"customerId":"11111111-1111-1111-1111-111111111111","products":[{"productId":"de2f7183-aee5-4201-a693-fdbdd9e5e105","quantity":50}]}'
# ujemna cena
curl -X POST http://localhost:3000/products -H "Content-Type: application/json" -d '{"name":"Bad","description":"Test","price":-10,"stock":10,"category":"OTHER"}'
# za mało stocku
curl -X POST http://localhost:3000/products/de2f7183-aee5-4201-a693-fdbdd9e5e105/sell -H "Content-Type: application/json" -d '{"amount":99999}'
# nieistniejący produkt
curl -X POST http://localhost:3000/orders -H "Content-Type: application/json" -d '{"customerId":"11111111-1111-1111-1111-111111111111","products":[{"productId":"00000000-0000-0000-0000-000000000000","quantity":1}]}'
# nieistniejący klient
curl -X POST http://localhost:3000/orders -H "Content-Type: application/json" -d '{"customerId":"99999999-9999-9999-9999-999999999999","products":[{"productId":"de2f7183-aee5-4201-a693-fdbdd9e5e105","quantity":1}]}'
# brakujące pola
curl -X POST http://localhost:3000/products -H "Content-Type: application/json" -d '{"name":"Test"}'
# nieprawidłowy UUID
curl -X POST http://localhost:3000/products/invalid-uuid/restock -H "Content-Type: application/json" -d '{"amount":10}'
```