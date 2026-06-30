# Fix All Critical Gaps — Uniconnect Backend

## Infrastructure & Config
- [x] Fix pom.xml: add H2, Testcontainers, JaCoCo plugin
- [x] Fix application.yml: remove hard-coded secrets → use env vars
- [x] Create application-prod.yml
- [x] Create .env template

## Security Fixes
- [x] Add logout endpoint + token blacklist (V6 migration, entity, service, controller, filter check)
- [x] Add ResourceNotFoundException with 404 handler in GlobalExceptionHandler

## Code Quality Fixes
- [x] Fix POST endpoints to return 201 CREATED
- [x] Add @Transactional to all service classes

## Docker & Deployment
- [x] Create Dockerfile (multi-stage build)
- [x] Create docker-compose.yml (app + PostgreSQL)

## Documentation
- [x] Create README.md

## Testing (biggest chunk)
- [x] AuthServiceTest
- [x] BookingServiceTest
- [x] ServiceListingServiceTest
- [x] NewsServiceTest
- [x] ReviewServiceTest
- [x] ProviderApplicationServiceTest
- [x] AuthControllerTest
- [x] BookingControllerTest
- [x] ServiceListingControllerTest
- [x] NewsControllerTest
- [x] ReviewControllerTest
- [x] ProviderApplicationControllerTest
- [x] UserRepositoryTest (custom queries)
- [x] SecurityIntegrationTest
- [x] application-test.properties for H2 test config
