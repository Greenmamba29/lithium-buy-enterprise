# Entity Relationship Diagram (ERD) - LithiumBuy Enterprise

## Visual ERD

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              AUTH.USERS (Supabase)                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐   │
│  │ id (UUID)    │  │ email        │  │ password     │  │ created_at   │   │
│  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘   │
└───────────────────────────┬─────────────────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┬───────────────────┐
        │                   │                   │                   │
        ▼                   ▼                   ▼                   ▼
┌──────────────┐   ┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│ USER_PROFILE │   │   QUOTES     │   │   ORDERS     │   │   REVIEWS    │
│              │   │              │   │              │   │              │
│ user_id ─────┼───┼──► user_id   │   │ user_id ─────┼───┼──► user_id   │
│ company_name │   │ supplier_id  │   │ supplier_id  │   │ supplier_id  │
│ phone        │   │ product_id   │   │ quote_id      │   │ rating       │
│ role         │   │ quantity     │   │ status        │   │ content      │
│ preferences  │   │ status       │   │ total_amount  │   │ verified_    │
└──────────────┘   └──────┬───────┘   └──────────────┘   │   purchase   │
                          │                              │              │
                          ▼                              │              │
                  ┌──────────────┐                      │              │
                  │   PRODUCTS   │                      │              │
                  │              │                      │              │
                  │ supplier_id ─┼──────────────────────┼──────────────┘
                  │ name         │                      │
                  │ product_type │                      │
                  │ purity_level │                      │
                  │ price_per_   │                      │
                  │   unit       │                      │
                  │ availability │                      │
                  └──────┬───────┘                      │
                         │                              │
                         ▼                              │
                  ┌──────────────┐                      │
                  │  SUPPLIERS   │                      │
                  │              │                      │
                  │ id (UUID)    │                      │
                  │ name         │                      │
                  │ logo_url     │                      │
                  │ verification │                      │
                  │   _tier      │                      │
                  │ rating       │                      │
                  │ review_count │                      │
                  └──────┬───────┘                      │
                         │                              │
        ┌─────────────────┼─────────────────┐          │
        │                 │                 │          │
        ▼                 ▼                 ▼          │
┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  LOCATIONS   │  │ CERTIFICAT-  │  │ SUPPLIER_    │  │
│              │  │   IONS       │  │ PROFILES     │  │
│ supplier_id  │  │ supplier_id  │  │ supplier_id  │  │
│ country      │  │ cert_type    │  │ description  │  │
│ city         │  │ issued_by    │  │ website      │  │
│ coordinates  │  │ expiry_date   │  │ specialties  │  │
└──────────────┘  └──────────────┘  └──────────────┘  │
                                                     │
                                                     │
┌─────────────────────────────────────────────────────┘
│
│ PROCUREMENT & AUCTION ENTITIES
│
┌──────────────┐         ┌──────────────┐
│     RFQs     │         │   TENDERS    │
│              │         │              │
│ buyer_id ────┼─────────┼──► buyer_id  │
│ title        │         │ title        │
│ status       │         │ status       │
│ product_type │         │ budget       │
│ quantity     │         │ deadline     │
│ deadline     │         └──────────────┘
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ RFQ_RESPONSES│
│              │
│ rfq_id       │
│ supplier_id  │
│ user_id      │
│ quote_price  │
│ status       │
│ score        │
└──────────────┘

┌──────────────┐
│   AUCTIONS   │
│              │
│ seller_id    │
│ product_id   │
│ starting_    │
│   price      │
│ status       │
│ end_time     │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│    BIDS      │
│              │
│ auction_id   │
│ bidder_id    │
│ amount       │
│ timestamp    │
└──────────────┘

┌─────────────────────────────────────────────────────┐
│ TELEBUY & INTELLIGENCE ENTITIES                      │
│                                                       │
│ ┌──────────────┐                                     │
│ │ TELEBUY_     │                                     │
│ │ SESSIONS     │                                     │
│ │              │                                     │
│ │ supplier_id  │                                     │
│ │ user_id      │                                     │
│ │ meeting_url  │                                     │
│ │ meeting_id   │                                     │
│ │ status       │                                     │
│ │ scheduled_at │                                     │
│ │ transcript   │                                     │
│ └──────┬───────┘                                     │
│        │                                             │
│        ▼                                             │
│ ┌──────────────┐                                     │
│ │ TELEBUY_     │                                     │
│ │ DOCUMENTS    │                                     │
│ │              │                                     │
│ │ session_id   │                                     │
│ │ document_    │                                     │
│ │   type       │                                     │
│ │ content      │                                     │
│ │ docusign_    │                                     │
│ │   envelope_  │                                     │
│ │   id         │                                     │
│ └──────────────┘                                     │
│                                                       │
│ ┌──────────────┐  ┌──────────────┐                  │
│ │ PRICE_DATA   │  │ MARKET_NEWS  │                  │
│ │              │  │              │                  │
│ │ product_type │  │ title        │                  │
│ │ purity_level │  │ content      │                  │
│ │ price        │  │ url          │                  │
│ │ currency     │  │ sentiment_   │                  │
│ │ source       │  │   score      │                  │
│ │ timestamp    │  │ published_at │                  │
│ └──────────────┘  └──────────────┘                  │
│                                                       │
│ ┌──────────────┐                                     │
│ │ ARBITRAGE_   │                                     │
│ │ OPPORTUNITIES│                                     │
│ │              │                                     │
│ │ product_type │                                     │
│ │ buy_price    │                                     │
│ │ sell_price   │                                     │
│ │ profit_margin│                                     │
│ │ detected_at  │                                     │
│ └──────────────┘                                     │
└─────────────────────────────────────────────────────┘
```

## Relationship Summary

### Core Relationships
- **Users** → **User Profiles** (1:1)
- **Users** → **Quotes** (1:many)
- **Users** → **Orders** (1:many)
- **Users** → **Reviews** (1:many)
- **Suppliers** → **Products** (1:many)
- **Suppliers** → **Locations** (1:many)
- **Suppliers** → **Certifications** (1:many)
- **Suppliers** → **Reviews** (1:many)
- **Suppliers** → **Supplier Profiles** (1:1)
- **Products** → **Quotes** (1:many)

### Procurement Relationships
- **Users (buyers)** → **RFQs** (1:many)
- **RFQs** → **RFQ Responses** (1:many)
- **RFQ Responses** → **Suppliers** (many:1)
- **Users (buyers)** → **Tenders** (1:many)

### Auction Relationships
- **Users (sellers)** → **Auctions** (1:many)
- **Auctions** → **Bids** (1:many)
- **Bids** → **Users (bidders)** (many:1)
- **Auctions** → **Products** (many:1)

### Telebuy Relationships
- **Users** → **Telebuy Sessions** (1:many)
- **Suppliers** → **Telebuy Sessions** (1:many)
- **Telebuy Sessions** → **Telebuy Documents** (1:many)

### Intelligence Relationships
- **Price Data** → Standalone (aggregated from external sources)
- **Market News** → Standalone (aggregated from external sources)
- **Arbitrage Opportunities** → Derived from Price Data

## Key Constraints

### Foreign Keys
- All `user_id` references `auth.users(id)`
- All `supplier_id` references `suppliers(id)`
- All `product_id` references `products(id)`
- All `rfq_id` references `rfqs(id)`
- All `auction_id` references `auctions(id)`
- All `session_id` references `telebuy_sessions(id)`

### Unique Constraints
- `user_profiles.user_id` (1:1 with auth.users)
- `supplier_profiles.supplier_id` (1:1 with suppliers)
- `rfq_responses(rfq_id, supplier_id)` (one response per supplier per RFQ)

### Check Constraints
- `verification_tier IN ('gold', 'silver', 'bronze')`
- `product_type IN ('raw', 'compound', 'processed')`
- `purity_level IN ('99', '99.5', '99.9')`
- `status` fields have specific enum values per table

## Indexes (Performance)

### Primary Indexes
- All `id` fields (UUID primary keys)
- All foreign key columns

### Search Indexes
- `suppliers.name` (text search)
- `products.name` (text search)
- `suppliers.verification_tier` (filtering)
- `products.product_type` (filtering)
- `products.purity_level` (filtering)
- `locations.country` (filtering)
- `rfqs.status` (filtering)
- `auctions.status` (filtering)

### Composite Indexes
- `(supplier_id, product_type, purity_level)` on products
- `(buyer_id, status)` on rfqs
- `(auction_id, amount DESC)` on bids
- `(user_id, created_at DESC)` on orders
