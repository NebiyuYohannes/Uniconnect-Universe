# Uniconnect Backend — Gap Analysis vs Assignment Requirements

## Summary

Your project has a **solid foundation** — you have entities, JPA relationships, JWT auth, RBAC with `@PreAuthorize`, Flyway migrations, validation, and a global exception handler. However, several **critical deliverables are completely missing**, and a few existing items need fixes. Here's the full breakdown.

---

## ✅ What You HAVE Done (Completed)

| # | Requirement | Status | Notes |
|---|------------|--------|-------|
| F1 | 5+ domain entities with JPA relationships | ✅ | 6 entities: User, ServiceListing, Booking, Review, NewsArticle, ProviderApplication |
| F2 | Flyway migrations V1–V5 | ✅ | V1 through V5 exist in `db/migration/` |
| F3 | JWT auth: register + login | ⚠️ Partial | Register & login work, but **logout with token blacklist is missing** |
| F4 | 3+ user roles with `@PreAuthorize` | ✅ | ADMIN, CUSTOMER, SERVICE_PROVIDER — all used in controllers |
| F5 | 8+ REST endpoints | ✅ | ~20 endpoints across auth, bookings, listings, reviews, news, provider-apps |
| F6 | Pagination on 2+ list endpoints | ✅ | Listings (`GET /api/listings`) and News (`GET /api/news`) use `Pageable` |
| F7 | Bean Validation on request bodies | ✅ | `@Valid` used on all `@RequestBody` params |
| F8 | Global exception handler | ✅ | `@RestControllerAdvice` with RuntimeException, AccessDenied, Validation handlers |
| — | Mandatory tech stack (Spring Boot 3.x, Java 21, JPA, PostgreSQL, Flyway, Security, Lombok, SpringDoc) | ✅ | All present in `pom.xml` |
| — | Part A — Proposal Document | ✅ | `PART A - SE4801_Group_PartA_Proposal.docx` exists |
| — | Part B — Requirements Document | ✅ | `Part B - SE4801_GroupUniconnect_RequirementsDoc.pdf` exists |

---

## 🔴 What's MISSING (Critical Gaps)

### 1. Testing — **0% done** (Worth 10 marks)

> [!CAUTION]
> You have **ZERO tests** beyond the default `BackendApplicationTests.java`. The assignment requires **minimum 70% code coverage** with JaCoCo.

**Required test types:**

| Layer | Test Type | What's Needed |
|-------|-----------|---------------|
| Service layer | JUnit 5 + Mockito unit tests | Test **every public method** in all 5 services (AuthService, BookingService, ServiceListingService, NewsService, ReviewService, ProviderApplicationService) |
| Controller layer | `@WebMvcTest` slice tests | Test happy path + error paths (200/201/400/401/403/404) for **every endpoint** |
| Repository layer | `@DataJpaTest` | Test all custom/derived queries (e.g. `findByEmail`, `findByProviderId`, `findByBuyerId`) |
| Security rules | `@WithMockUser` | Verify every `@PreAuthorize` rule — ensure CUSTOMER can't access ADMIN endpoints, etc. |
| Overall | JaCoCo report | Must achieve ≥70% line coverage, include screenshot in PDF report |

**Missing test files needed:**
- `AuthServiceTest.java`
- `BookingServiceTest.java`
- `ServiceListingServiceTest.java`
- `NewsServiceTest.java`
- `ReviewServiceTest.java`
- `ProviderApplicationServiceTest.java`
- `BookingControllerTest.java`
- `ServiceListingControllerTest.java`
- `NewsControllerTest.java`
- `ReviewControllerTest.java`
- `ProviderApplicationControllerTest.java`
- `AuthControllerTest.java`
- `UserRepositoryTest.java` (or similar for custom queries)
- `SecurityIntegrationTest.java`

**Missing pom.xml dependencies for tests:**
- `org.testcontainers:postgresql` (test scope)
- `com.h2database:h2` (test scope)
- `org.jacoco:jacoco-maven-plugin` (build plugin)

---

### 2. Docker & Deployment — **0% done** (Worth 5 marks)

> [!CAUTION]
> No `Dockerfile`, no `docker-compose.yml` exist anywhere in your project.

**Required:**
- [ ] `Dockerfile` — multi-stage build for Spring Boot app
- [ ] `docker-compose.yml` — spins up app + PostgreSQL DB with a single command
- [ ] `.env` file (or environment variable usage) — **no secrets in code!**
- [ ] Deploy to cloud (Render / Railway / AWS) with a live URL
- [ ] Health endpoint that returns green

---

### 3. Logout with Token Blacklist — **Missing** (Part of F3)

> [!WARNING]
> The assignment explicitly requires: *"JWT authentication: register, login, **logout with token blacklist**"*

You have register + login but **no logout endpoint** and **no token blacklist mechanism**. You need:
- `POST /api/auth/logout` endpoint
- A `blacklisted_tokens` table or in-memory store (e.g. Redis or a simple Set)
- Check in `JwtAuthenticationFilter` to reject blacklisted tokens

---

### 4. Search/Filter Endpoint (F9) — **Partially done**

> [!WARNING]
> *"At least one search/filter endpoint with **multiple parameters**"*

Your `GET /api/listings` accepts `category` and `campus` params, which **partially fulfills** F9. However, these are simple `@RequestParam` defaults — the assignment wants to see **JPA Specifications or JPQL** for the filtering. Verify your `ServiceListingService` actually does dynamic filtering (not just exact matching on empty strings).

---

### 5. Secrets Hard-Coded in Source — **Security Violation**

> [!CAUTION]
> Your `application.yml` contains hard-coded credentials. The assignment explicitly states: *"Secrets must NEVER be hard-coded — use environment variables."*

**Current violations in** [application.yml](file:///c:/Users/pc/Documents/ASSIGNMENT/backend/backend/src/main/resources/application.yml):
```yaml
password: 24681357          # ← DB password in code
password: admin123          # ← Spring Security default password in code  
jwt.secret: yourVeryLong... # ← JWT secret in code
```

**Fix:** Use `${DB_PASSWORD}`, `${JWT_SECRET}` env variable placeholders instead.

---

### 6. `application-prod.properties` — **Missing**

The expected project structure includes a production config profile. You should have:
- `application-prod.properties` or `application-prod.yml` with production overrides using env variables

---

### 7. README.md — **Missing**

No `README.md` in your project root. This is part of the expected deliverables.

---

### 8. PDF Final Report — **Not yet created**

The final submission requires a PDF report including:
- Architecture overview
- ER diagram
- API documentation / contract
- JaCoCo coverage report screenshot
- Security threat model
- Deployment instructions

---

## ⚠️ Issues to Fix in Existing Code

### A. Flyway Migrations — Naming Issues
Your V5 migration does **far too much** — it creates 3 tables, adds FK constraints, and modifies columns. Each migration should be focused. While it works, it's sloppy for a graded project.

### B. Missing Mapper Classes
The project template expects a `mapper/` package with entity↔DTO conversion classes (e.g. `ProductMapper.java`). Your mapping is inline in services. Consider extracting mappers for cleaner architecture points.

### C. `ResourceNotFoundException` Not Used
You have [ErrorResponse.java](file:///c:/Users/pc/Documents/ASSIGNMENT/backend/backend/src/main/java/uniconnect_backend/common/exception/ErrorResponse.java) but no `ResourceNotFoundException`. The template expects a dedicated `ResourceNotFoundException` class handled by the global exception handler with a 404 status. Currently, you're throwing generic `RuntimeException("not found")` which returns 400 instead of 404.

### D. No `@Transactional` on Services
The template expects `@Service @Transactional` on service classes. Your services lack `@Transactional` annotations.

### E. User Entity Missing `@GeneratedValue`
Your [User.java](file:///c:/Users/pc/Documents/ASSIGNMENT/backend/backend/src/main/java/uniconnect_backend/user/entity/User.java) has `@Id` but no `@GeneratedValue`. You're manually setting UUIDs in `AuthService`. This works but is inconsistent with your other entities.

### F. HTTP Status Codes Inconsistency
- `POST /api/auth/register` correctly returns `201 CREATED`
- But `POST /api/bookings`, `POST /api/reviews`, `POST /api/listings`, `POST /api/news` all return `200 OK` instead of `201 CREATED` for resource creation

---

## 📋 Priority Action List

Here's what to tackle, in order of importance (marks weight):

| Priority | Task | Marks Impact | Effort |
|----------|------|-------------|--------|
| 🔴 1 | **Write all tests** (service + controller + repo + security) + add JaCoCo plugin | 10 marks | High |
| 🔴 2 | **Create Dockerfile + docker-compose.yml** + deploy to cloud | 5 marks | Medium |
| 🔴 3 | **Remove hard-coded secrets** → use env variables | Part of 15 marks (Security) | Low |
| 🔴 4 | **Add logout endpoint + token blacklist** | Part of 15 marks (Security) | Medium |
| 🟡 5 | Add `ResourceNotFoundException` with 404 handler | Part of 15 marks (REST API) | Low |
| 🟡 6 | Fix POST endpoints to return `201 CREATED` | Part of 15 marks (REST API) | Low |
| 🟡 7 | Add `@Transactional` to service classes | Part of 20 marks (Architecture) | Low |
| 🟡 8 | Add `application-prod.yml` with env variable configs | Part of 5 marks (Deployment) | Low |
| 🟡 9 | Create `README.md` | General quality | Low |
| 🟡 10 | Add H2 + Testcontainers dependencies to pom.xml | Required for tests | Low |
| 🟢 11 | Extract mapper classes from services | Architecture bonus | Low |
| 🟢 12 | Write PDF final report | Required for submission | Medium |

---

## Quick Wins (Can fix in < 30 minutes)

1. Remove hard-coded secrets from `application.yml`
2. Add `@Transactional` to all service classes
3. Change POST response codes to `201 CREATED`
4. Create `ResourceNotFoundException` + add 404 handler
5. Add `README.md`
6. Add missing test dependencies to `pom.xml`

Would you like me to start implementing any of these? I'd recommend tackling them in the priority order above.
