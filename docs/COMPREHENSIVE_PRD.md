# LithiumBuy Enterprise - Comprehensive Product Requirements Document (PRD)

**Version:** 1.0.0  
**Date:** December 13, 2025  
**Status:** Rebuild Planning Document  
**Purpose:** Complete documentation of system requirements, architecture, and lessons learned from previous implementation attempts

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Product Overview](#product-overview)
3. [System Requirements](#system-requirements)
4. [Entity Relationship Diagram (ERD)](#entity-relationship-diagram-erd)
5. [Technical Architecture](#technical-architecture)
6. [Feature Requirements](#feature-requirements)
7. [PR Status & Goals](#pr-status--goals)
8. [Validation Checklist](#validation-checklist)
9. [Mistakes & Lessons Learned](#mistakes--lessons-learned)

---

## Executive Summary

**LithiumBuy Enterprise** is a B2B marketplace platform connecting procurement professionals with verified lithium suppliers globally. The platform features supplier directories, comparison tools, video negotiation (Telebuy), procurement workflows (RFQ/Tenders), auction marketplace, market intelligence, and AI-powered content generation.

**Current State:** The application has a solid frontend foundation but incomplete backend implementation. Multiple PRs were created to address deployment, integration, and feature development, but encountered significant technical debt and TypeScript compilation issues.

**Rebuild Strategy:** This PRD documents all requirements, architecture decisions, and critical mistakes to ensure a clean rebuild from scratch.

---

## Product Overview

### Vision
Create the most trusted B2B marketplace for the global lithium supply chain, enabling seamless connections between buyers and verified suppliers with transparent pricing, quality assurance, and streamlined transaction workflows.

### Core Value Propositions
1. **Trust-First Marketplace:** Verification tiers (Gold/Silver/Bronze) with transparent ratings
2. **Smart Workflows:** Search → Compare → Telebuy → Transaction
3. **Enterprise Features:** RFQ management, auction marketplace, procurement automation
4. **AI-Powered Intelligence:** Market insights, price intelligence, content generation
5. **Premium UX:** Luxury design with glassmorphism, dark/light themes

### Target Users
- **Buyers:** Procurement professionals, battery manufacturers, materials traders
- **Suppliers:** Verified lithium suppliers (mining companies, processors, traders)
- **Admins:** Platform administrators managing verification, content, and operations

---

## System Requirements

### Functional Requirements

#### FR1: Supplier Directory
- **FR1.1:** Display supplier listings with verification badges, ratings, and key metrics
- **FR1.2:** Advanced filtering (product type, purity, location, price range, certifications)
- **FR1.3:** Search functionality with fuzzy matching
- **FR1.4:** Supplier detail pages with full profiles, products, reviews, certifications
- **FR1.5:** Comparison tool for side-by-side supplier analysis (up to 4 suppliers)

#### FR2: Authentication & Authorization
- **FR2.1:** User registration and login (Supabase Auth)
- **FR2.2:** Role-based access control (buyer, supplier, admin)
- **FR2.3:** Session management with secure tokens
- **FR2.4:** Password reset and email verification

#### FR3: Telebuy (Video Negotiation)
- **FR3.1:** Schedule video calls with suppliers (Daily.co integration)
- **FR3.2:** Meeting room creation and management
- **FR3.3:** Document sharing during calls
- **FR3.4:** Post-call automation (transcript, notes, contract generation)
- **FR3.5:** DocuSign integration for contract signing

#### FR4: Procurement Platform
- **FR4.1:** RFQ (Request for Quote) creation and management
- **FR4.2:** Supplier response handling and scoring
- **FR4.3:** Tender/negotiation workflows
- **FR4.4:** Award management and contract generation

#### FR5: Auction Marketplace
- **FR5.1:** Live auction creation and management
- **FR5.2:** Real-time bidding interface
- **FR5.3:** Auction monitoring and analytics
- **FR5.4:** Post-auction settlement

#### FR6: Market Intelligence
- **FR6.1:** Price intelligence and trend analysis (Perplexity AI integration)
- **FR6.2:** Market news aggregation with sentiment analysis
- **FR6.3:** Arbitrage opportunity detection
- **FR6.4:** Daily market briefings

#### FR7: Content Generation
- **FR7.1:** AI-powered image editing (Google Gemini 2.5 Flash)
- **FR7.2:** Supplier profile content generation
- **FR7.3:** Marketing material creation

#### FR8: Admin Dashboard
- **FR8.1:** Supplier verification management
- **FR8.2:** Analytics and reporting (KPIs, user growth, revenue)
- **FR8.3:** Content moderation
- **FR8.4:** System health monitoring

### Non-Functional Requirements

#### NFR1: Performance
- **NFR1.1:** Page load time < 2 seconds
- **NFR1.2:** API response time < 500ms (p95)
- **NFR1.3:** Support 1000+ concurrent users
- **NFR1.4:** Database query optimization with proper indexing

#### NFR2: Security
- **NFR2.1:** HTTPS enforcement
- **NFR2.2:** Row Level Security (RLS) on all database tables
- **NFR2.3:** Rate limiting on API endpoints
- **NFR2.4:** Input validation and sanitization
- **NFR2.5:** Secure session management
- **NFR2.6:** Environment variable secrets management

#### NFR3: Scalability
- **NFR3.1:** Horizontal scaling support (stateless servers)
- **NFR3.2:** Database connection pooling
- **NFR3.3:** Caching layer (Redis/Upstash)
- **NFR3.4:** CDN for static assets
- **NFR3.5:** Background job processing (BullMQ)

#### NFR4: Reliability
- **NFR4.1:** 99.9% uptime target
- **NFR4.2:** Circuit breaker pattern for external APIs
- **NFR4.3:** Error tracking (Sentry)
- **NFR4.4:** Health check endpoints
- **NFR4.5:** Graceful degradation

#### NFR5: Maintainability
- **NFR5.1:** TypeScript throughout (strict mode)
- **NFR5.2:** Comprehensive test coverage (>80%)
- **NFR5.3:** Code documentation and ADRs
- **NFR5.4:** CI/CD pipeline with automated testing

---

## Entity Relationship Diagram (ERD)

### Core Entities

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER (auth.users)                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │ id (UUID)    │  │ email        │  │ role         │         │
│  │ created_at   │  │ password     │  │ (buyer/      │         │
│  │ updated_at   │  │              │  │ supplier/    │         │
│  └──────────────┘  └──────────────┘  │ admin)       │         │
│                                       └──────────────┘         │
└───────────────────────────┬───────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
        ▼                   ▼                   ▼
┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│ USER_PROFILE │   │   QUOTES     │   │   ORDERS     │
│              │   │              │   │              │
│ company_name │   │ supplier_id  │   │ supplier_id  │
│ phone        │   │ user_id      │   │ user_id      │
│ preferences  │   │ product_id   │   │ quote_id     │
└──────────────┘   │ quantity     │   │ status       │
                   │ status       │   │ total_amount │
                   └──────────────┘   └──────────────┘
                            │
                            ▼
                   ┌──────────────┐
                   │   PRODUCTS   │
                   │              │
                   │ supplier_id  │
                   │ name         │
                   │ product_type │
                   │ purity_level │
                   │ price_per_   │
                   │   unit       │
                   └──────────────┘
                            │
                            ▼
                   ┌──────────────┐
                   │  SUPPLIERS   │
                   │              │
                   │ id (UUID)    │
                   │ name         │
                   │ logo_url     │
                   │ verification │
                   │   _tier      │
                   │ rating       │
                   │ review_count │
                   └──────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
        ▼                   ▼                   ▼
┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│  LOCATIONS   │   │ CERTIFICAT-  │   │   REVIEWS    │
│              │   │   IONS       │   │              │
│ supplier_id  │   │ supplier_id  │   │ supplier_id  │
│ country      │   │ cert_type    │   │ user_id      │
│ city         │   │ issued_by    │   │ rating       │
│ coordinates  │   │ expiry_date   │   │ content      │
└──────────────┘   └──────────────┘   └──────────────┘
```

### Procurement & Auction Entities

```
┌──────────────┐         ┌──────────────┐
│     RFQs     │         │   TENDERS    │
│              │         │              │
│ buyer_id     │         │ buyer_id     │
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
│ quote_price  │
│ status       │
│ score        │
└──────────────┘

┌──────────────┐
│   AUCTIONS   │
│              │
│ supplier_id  │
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
│ user_id      │
│ amount       │
│ timestamp    │
└──────────────┘
```

### Telebuy & Intelligence Entities

```
┌──────────────┐
│ TELEBUY_     │
│ SESSIONS     │
│              │
│ supplier_id  │
│ user_id      │
│ meeting_url  │
│ meeting_id   │
│ status       │
│ scheduled_at │
│ transcript   │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ TELEBUY_     │
│ DOCUMENTS    │
│              │
│ session_id   │
│ document_    │
│   type       │
│ content      │
│ docusign_    │
│   envelope_  │
│   id         │
└──────────────┘

┌──────────────┐
│ PRICE_DATA   │
│              │
│ product_type │
│ purity_level │
│ price        │
│ currency     │
│ source       │
│ timestamp    │
└──────────────┘

┌──────────────┐
│ MARKET_NEWS  │
│              │
│ title        │
│ content      │
│ url          │
│ sentiment_   │
│   score      │
│ source       │
│ published_at │
└──────────────┘
```

### Complete Database Schema

**Core Tables:**
1. `suppliers` - Supplier master data
2. `supplier_profiles` - Extended supplier information
3. `locations` - Supplier locations with geolocation
4. `products` - Product catalog with pricing
5. `certifications` - Supplier certifications
6. `reviews` - Customer reviews and ratings
7. `quotes` - Quote requests and responses
8. `orders` - Order management
9. `user_profiles` - Extended user information

**Procurement Tables:**
10. `rfqs` - Request for Quote management
11. `rfq_responses` - Supplier responses to RFQs
12. `tenders` - Tender/negotiation management

**Auction Tables:**
13. `auctions` - Auction marketplace
14. `bids` - Bidding records

**Telebuy Tables:**
15. `telebuy_sessions` - Video call sessions
16. `telebuy_documents` - Documents from sessions

**Intelligence Tables:**
17. `price_data` - Market price intelligence
18. `market_news` - Aggregated market news
19. `arbitrage_opportunities` - Detected arbitrage

**Content Tables:**
20. `generated_content` - AI-generated content
21. `content_versions` - Content versioning

---

## Technical Architecture

### Frontend Stack
- **Framework:** React 19.2 + TypeScript 5.6
- **Build Tool:** Vite 5.4
- **Routing:** Wouter 3.3.5
- **State Management:** TanStack Query v5
- **UI Components:** shadcn/ui (Radix UI)
- **Styling:** Tailwind CSS 3.4
- **Animations:** Framer Motion 11.13

### Backend Stack
- **Server:** Express.js 4.21 + TypeScript
- **Database:** Supabase (PostgreSQL 17.4.1)
- **ORM:** Supabase Client (migrating from Drizzle)
- **Auth:** Supabase Auth
- **Validation:** Zod 3.24
- **Queue:** BullMQ 5.4 (with Upstash Redis)
- **Logging:** Pino 8.17
- **Error Tracking:** Sentry 8.0

### External Services
- **Database:** Supabase PostgreSQL
- **Auth:** Supabase Auth
- **Storage:** Supabase Storage
- **Video:** Daily.co API
- **AI:** Google Gemini 2.5 Flash, Perplexity AI
- **Email:** Nodemailer (SMTP)
- **Contracts:** DocuSign API
- **Redis:** Upstash Redis (for queues and rate limiting)

### Deployment
- **Platform:** Netlify (serverless functions)
- **Build:** esbuild (server) + Vite (client)
- **CI/CD:** GitHub Actions
- **Environment:** Node.js 20+

---

## Feature Requirements

### Feature 1: Supplier Directory
**Priority:** P0 (Critical)

**User Stories:**
- As a buyer, I want to search for suppliers by product type and purity level
- As a buyer, I want to filter suppliers by location, price range, and certifications
- As a buyer, I want to compare multiple suppliers side-by-side
- As a buyer, I want to view detailed supplier profiles with reviews and certifications

**Acceptance Criteria:**
- [ ] Supplier listings display with verification badges
- [ ] Advanced filtering works correctly
- [ ] Search returns relevant results
- [ ] Comparison tool supports up to 4 suppliers
- [ ] Supplier detail pages show all relevant information

### Feature 2: Authentication & User Management
**Priority:** P0 (Critical)

**User Stories:**
- As a user, I want to register and login securely
- As a user, I want to reset my password
- As an admin, I want to manage user roles
- As a user, I want my session to persist across page refreshes

**Acceptance Criteria:**
- [ ] Registration and login work with Supabase Auth
- [ ] Password reset flow is functional
- [ ] Role-based access control is enforced
- [ ] Sessions are secure and persistent

### Feature 3: Telebuy (Video Negotiation)
**Priority:** P1 (High)

**User Stories:**
- As a buyer, I want to schedule video calls with suppliers
- As a user, I want to share documents during video calls
- As a user, I want post-call automation (transcript, notes)
- As a user, I want to sign contracts via DocuSign

**Acceptance Criteria:**
- [ ] Daily.co integration creates meeting rooms
- [ ] Video calls work reliably
- [ ] Documents can be shared and signed
- [ ] Post-call automation generates transcripts and notes

### Feature 4: Procurement Platform
**Priority:** P1 (High)

**User Stories:**
- As a buyer, I want to create RFQs
- As a supplier, I want to respond to RFQs
- As a buyer, I want to compare RFQ responses
- As a buyer, I want to award contracts

**Acceptance Criteria:**
- [ ] RFQ creation and management works
- [ ] Supplier responses are tracked
- [ ] Automated scoring is functional
- [ ] Award workflow is complete

### Feature 5: Auction Marketplace
**Priority:** P2 (Medium)

**User Stories:**
- As a supplier, I want to create auctions
- As a buyer, I want to bid on auctions
- As a user, I want real-time auction updates
- As an admin, I want to monitor auctions

**Acceptance Criteria:**
- [ ] Auction creation and management works
- [ ] Real-time bidding is functional
- [ ] Auction monitoring dashboard exists
- [ ] Post-auction settlement is automated

### Feature 6: Market Intelligence
**Priority:** P2 (Medium)

**User Stories:**
- As a user, I want to see price trends
- As a user, I want market news with sentiment analysis
- As a user, I want arbitrage opportunity alerts
- As a user, I want daily market briefings

**Acceptance Criteria:**
- [ ] Perplexity AI integration works
- [ ] Price data is updated regularly
- [ ] News aggregation is functional
- [ ] Arbitrage detection is accurate

### Feature 7: Admin Dashboard
**Priority:** P1 (High)

**User Stories:**
- As an admin, I want to verify suppliers
- As an admin, I want to view analytics
- As an admin, I want to moderate content
- As an admin, I want to monitor system health

**Acceptance Criteria:**
- [ ] Supplier verification workflow exists
- [ ] Analytics dashboard shows KPIs
- [ ] Content moderation tools work
- [ ] Health monitoring is functional

---

## PR Status & Goals

### PR #1: Netlify Deployment Setup
**Branch:** `claude/deploy-lithium-netlify-018L3gdr75BKHkqvkDa5ecrP`  
**Status:** ❌ FAILING (Test, Lint, Build)  
**Goal:** Set up Netlify deployment configuration  
**Issues:**
- Merge conflict in `videoService.ts` (resolved)
- TypeScript compilation errors
- Package-lock.json sync issues

### PR #2: Fix Syntax Errors for Netlify
**Branch:** `agent-netlify-deployment-e480`  
**Status:** ⚠️ PARTIAL (Lint: ✅, Build: ✅, Test: ❌)  
**Goal:** Fix TypeScript errors preventing deployment  
**Issues:**
- BullMQ Queue/Worker type errors (fixed)
- Missing type declarations
- Package-lock.json sync issues

### PR #3: Execution Agent Framework
**Branch:** `claude/build-execution-agent-01DWPQkYWEoLgaxKvAPt3LCY`  
**Status:** ❌ FAILING  
**Goal:** Add comprehensive orchestration framework  
**Issues:** Unknown (needs investigation)

### PR #4: Supabase Integration
**Branch:** `claude/wire-supabase-express-react-01HtziggCmSomNz6aKebGXzw`  
**Status:** ❌ FAILING  
**Goal:** Wire Supabase with Express and React  
**Issues:** Unknown (needs investigation)

### PR #5: Auctions Backend
**Branch:** `claude/build-auctions-backend-018T9d2ksu7TzTHigyBdxTXn`  
**Status:** ❌ FAILING  
**Goal:** Build auction marketplace backend  
**Issues:** Unknown (needs investigation)

### PR #6: Documentation
**Branch:** `claude/claude-md-mj08iu2btv0p8zjk-01JqxNGLjZi99nR783k9E1Z2`  
**Status:** ❌ FAILING  
**Goal:** Write comprehensive documentation  
**Issues:** Unknown (needs investigation)

### PR #7: Daily.co Video Service
**Branch:** `codex/fix-connection-population-bugs`  
**Status:** ❌ FAILING  
**Goal:** Improve Daily.co video service resiliency  
**Issues:** Unknown (needs investigation)

### PR #8: Main Branch Sync
**Branch:** `2025-12-11-sy6h`  
**Status:** ❌ FAILING  
**Goal:** Sync with main branch  
**Issues:** Unknown (needs investigation)

### PR #9: Supplier Tests
**Branch:** `codex/fix-connection-population-bugs-bz089y`  
**Status:** ❌ FAILING  
**Goal:** Stabilize supplier tests and UI fallbacks  
**Issues:** Unknown (needs investigation)

---

## Validation Checklist

### Architecture Validation
- [x] Frontend stack is modern and maintainable (React 19, TypeScript 5.6)
- [x] Backend stack is appropriate (Express, Supabase)
- [x] Database schema is normalized and indexed
- [x] External service integrations are documented
- [x] Deployment strategy is defined (Netlify)

### Code Quality Validation
- [ ] TypeScript strict mode enabled
- [ ] ESLint configuration is comprehensive
- [ ] Test coverage > 80%
- [ ] Code is properly documented
- [ ] No merge conflicts exist

### Security Validation
- [x] Row Level Security (RLS) policies defined
- [ ] Authentication is implemented
- [ ] Rate limiting is configured
- [ ] Input validation is comprehensive
- [ ] Environment variables are secure

### Performance Validation
- [ ] Database queries are optimized
- [ ] Caching strategy is implemented
- [ ] CDN is configured
- [ ] Background jobs are queued
- [ ] API response times meet targets

### Deployment Validation
- [ ] CI/CD pipeline is functional
- [ ] Build process is reliable
- [ ] Environment variables are configured
- [ ] Health checks are implemented
- [ ] Error tracking is set up

---

## Mistakes & Lessons Learned

### Critical Mistakes to Avoid

#### 1. Merge Conflict Resolution Errors
**Mistake:** Leaving merge conflict markers (`<<<<<<< HEAD`, `=======`, `>>>>>>> branch`) in code  
**Impact:** TypeScript compilation fails, CI builds fail  
**Root Cause:** Manual conflict resolution not properly completed  
**Prevention:**
- Always verify no conflict markers remain after merge
- Use `grep` to search for conflict markers before committing
- Test compilation locally before pushing
- **Action:** Add pre-commit hook to detect conflict markers

#### 2. Package-Lock.json Sync Issues
**Mistake:** Adding dependencies to `package.json` without updating `package-lock.json`  
**Impact:** `npm ci` fails in CI with "lock file out of sync" errors  
**Root Cause:** Running `npm install` locally but not committing updated lock file  
**Prevention:**
- Always run `npm install` after adding dependencies
- Always commit `package-lock.json` with dependency changes
- Use `npm ci` in CI to ensure exact versions
- **Action:** Add CI check to verify lock file is in sync

#### 3. TypeScript Type Errors from Optional Parameters
**Mistake:** Using `{}` instead of `undefined` for optional BullMQ connection options  
**Impact:** TypeScript error: `Argument of type '{}' is not assignable to parameter of type 'QueueOptions | undefined'`  
**Root Cause:** Misunderstanding of TypeScript optional parameter handling  
**Prevention:**
- Always use `undefined` for truly optional parameters
- Test TypeScript compilation locally before pushing
- Use proper type guards and conditional logic
- **Action:** Document TypeScript patterns for optional parameters

#### 4. Missing Type Declarations
**Mistake:** Using packages without TypeScript definitions (`@daily-co/daily-js`, `nodemailer`)  
**Impact:** TypeScript compilation fails with "Cannot find module" errors  
**Root Cause:** Not creating type declaration files or installing `@types/*` packages  
**Prevention:**
- Create `global.d.ts` files for packages without types
- Install `@types/*` packages when available
- Document all type declarations in one place
- **Action:** Create comprehensive type declaration file

#### 5. Inconsistent Type Usage Across Branches
**Mistake:** Different branches using different type patterns (e.g., `Supplier` vs `ApiSupplier`)  
**Impact:** Type mismatches when merging branches  
**Root Cause:** Lack of shared type definitions and naming conventions  
**Prevention:**
- Define shared types in `shared/` directory
- Use consistent naming conventions
- Document type conversion patterns
- **Action:** Create shared type definitions file

#### 6. Test Configuration Issues
**Mistake:** Excluding test files from main `tsconfig.json` but not configuring test-specific config  
**Impact:** Tests fail during TypeScript compilation in CI  
**Root Cause:** `tsconfig.json` excludes `**/*.test.ts` but `vitest.config.ts` doesn't reference test config  
**Prevention:**
- Create `tsconfig.test.json` for test files
- Configure `vitest.config.ts` to use test config
- Ensure test types (`vitest/globals`, `@testing-library/jest-dom`) are included
- **Action:** Document test configuration setup

#### 7. Circuit Breaker Implementation Errors
**Mistake:** Removing circuit breaker logic during merge conflict resolution  
**Impact:** Loss of fault tolerance for external API calls  
**Root Cause:** Incomplete merge conflict resolution  
**Prevention:**
- Preserve important patterns (circuit breakers, error handling) during merges
- Document architectural patterns in ADRs
- Review merge diffs carefully
- **Action:** Document circuit breaker pattern in ADR

#### 8. Admin Route Handler Mismatches
**Mistake:** Referencing non-existent functions in route handlers  
**Impact:** Runtime errors when routes are called  
**Root Cause:** Function names changed but route handlers not updated  
**Prevention:**
- Use consistent naming conventions
- Verify all route handlers reference existing functions
- Use TypeScript to catch missing function errors
- **Action:** Create route handler validation script

#### 9. Health Check Type Mismatches
**Mistake:** Health check responses missing optional `error` property  
**Impact:** TypeScript errors when response types don't match  
**Root Cause:** Inconsistent return types from health check functions  
**Prevention:**
- Define strict return types for health checks
- Always include optional properties explicitly
- Use type guards for conditional properties
- **Action:** Create health check type definitions

#### 10. Rate Limiter Store Implementation
**Mistake:** Using `private prefix` and namespace types (`rateLimit.Store`) instead of direct imports  
**Impact:** TypeScript errors about missing properties  
**Root Cause:** Incorrect understanding of TypeScript interface implementation  
**Prevention:**
- Import types directly from packages
- Make interface properties `public` when required
- Test type implementations locally
- **Action:** Document interface implementation patterns

### Process Mistakes

#### 11. Not Waiting for CI Results
**Mistake:** Pushing multiple commits without waiting for CI to complete  
**Impact:** Multiple failing CI runs, difficult to identify root cause  
**Root Cause:** Impatience and lack of CI result monitoring  
**Prevention:**
- Always wait for CI to complete before next commit
- Monitor CI status in GitHub Actions
- Fix one issue at a time
- **Action:** Set up CI status notifications

#### 12. Reverting Fixes Without Understanding
**Mistake:** User reverting agent fixes without understanding why they were made  
**Impact:** Same errors reoccur, wasted time  
**Root Cause:** Lack of communication about fix rationale  
**Prevention:**
- Document why each fix is necessary
- Include error messages in commit messages
- Review changes before reverting
- **Action:** Improve commit message quality

#### 13. Multiple Simultaneous PR Fixes
**Mistake:** Trying to fix multiple PRs at once  
**Impact:** Confusion, incomplete fixes, merge conflicts  
**Root Cause:** Lack of prioritization  
**Prevention:**
- Fix one PR at a time
- Complete PR before moving to next
- Test thoroughly before marking complete
- **Action:** Create PR prioritization system

### Technical Debt Accumulated

#### 14. Incomplete Backend Implementation
**Mistake:** Frontend complete but backend routes empty  
**Impact:** Application non-functional despite good UI  
**Root Cause:** Prioritizing UI over functionality  
**Prevention:**
- Implement backend in parallel with frontend
- Use feature flags for incomplete features
- Document incomplete areas clearly
- **Action:** Create backend implementation roadmap

#### 15. Missing Test Coverage
**Mistake:** Very few tests written  
**Impact:** Bugs not caught before deployment  
**Root Cause:** Not writing tests as features are developed  
**Prevention:**
- Write tests alongside features (TDD)
- Maintain >80% test coverage
- Include integration tests
- **Action:** Set up test coverage reporting

#### 16. Inconsistent Error Handling
**Mistake:** Different error handling patterns across codebase  
**Impact:** Difficult to debug, inconsistent user experience  
**Root Cause:** No error handling standards  
**Prevention:**
- Define error handling patterns in ADR
- Use consistent error types
- Implement global error handler
- **Action:** Create error handling guide

### Rebuild Recommendations

1. **Start Fresh:** Create new branch from clean main
2. **Implement Backend First:** Complete backend before frontend features
3. **Write Tests:** Test-driven development from the start
4. **Type Safety:** Strict TypeScript from day one
5. **CI/CD:** Set up CI pipeline before feature development
6. **Documentation:** Document as you build, not after
7. **One Feature at a Time:** Complete features fully before moving on
8. **Code Reviews:** Review all PRs before merging
9. **Monitor CI:** Always wait for CI to pass
10. **Learn from Mistakes:** Reference this PRD when making decisions

---

## Notes Section

### Development Environment
- Node.js 20+ required
- npm or yarn for package management
- PostgreSQL 17.4.1 (via Supabase)
- Git for version control

### Key Dependencies
- React 19.2, TypeScript 5.6, Vite 5.4
- Express 4.21, Supabase Client
- TanStack Query v5, BullMQ 5.4
- Daily.co API, Perplexity AI, Google Gemini

### Environment Variables Required
- `SUPABASE_URL`, `SUPABASE_ANON_KEY`
- `DAILY_CO_API_KEY`
- `PERPLEXITY_API_KEY`, `GEMINI_API_KEY`
- `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`
- `DOCUSIGN_CLIENT_ID`, `DOCUSIGN_CLIENT_SECRET`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`

### Critical Files
- `server/db/schema.ts` - Database schema
- `shared/supabase-schema.ts` - Generated types
- `server/services/videoService.ts` - Daily.co integration
- `server/jobs/queue.ts` - Background jobs
- `client/src/types/global.d.ts` - Type declarations
- `tsconfig.json`, `vitest.config.ts` - TypeScript configs

### Known Issues
- Backend routes mostly empty
- Test coverage very low
- Some external APIs not connected
- Performance optimizations needed
- Security hardening incomplete

---

**End of PRD**

*This document should be referenced when rebuilding the application to avoid repeating past mistakes.*
