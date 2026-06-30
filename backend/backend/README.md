# UniConnect Backend

A full-stack university services marketplace built with **Spring Boot 3.x**, **Java 21**, and **PostgreSQL**.

## Tech Stack

| Category          | Technology                                |
|-------------------|-------------------------------------------|
| Language          | Java 21 (LTS)                             |
| Framework         | Spring Boot 3.x                           |
| Build Tool        | Maven 3.9+                                |
| ORM               | Spring Data JPA + Hibernate               |
| Database (prod)   | PostgreSQL 15+                            |
| Database (test)   | H2 / Testcontainers                       |
| Migrations        | Flyway                                    |
| Security          | Spring Security 6 + JWT (jjwt 0.12.5)    |
| Testing           | JUnit 5 + Mockito + @WebMvcTest           |
| Code Coverage     | JaCoCo                                    |
| API Docs          | SpringDoc OpenAPI (Swagger UI)            |
| Containerisation  | Docker + Docker Compose                   |
| Code Quality      | Lombok                                    |

## Architecture

```
Controller → Service → Repository → Entity
```

- **4-layer separation**: Controllers never call repositories directly.
- **DTOs**: Entities are never returned from controllers — always mapped to response DTOs.
- **Secrets**: All credentials via environment variables — no hard-coded secrets.

## Entities

| Entity              | Relationships                                    |
|---------------------|--------------------------------------------------|
| User                | Has many ServiceListings, Bookings, Reviews      |
| ServiceListing      | Belongs to User (provider), Has many Bookings    |
| Booking             | Belongs to User (buyer + provider), ServiceListing |
| Review              | Belongs to Booking, User (reviewer + provider)   |
| NewsArticle         | Belongs to User (admin)                          |
| ProviderApplication | Belongs to User                                  |

## User Roles

| Role             | Permissions                                                |
|------------------|------------------------------------------------------------|
| ADMIN            | Manage news, approve/reject provider applications          |
| CUSTOMER         | Create bookings, write reviews, apply to become provider   |
| SERVICE_PROVIDER | Create listings, accept/reject bookings                    |

## Running Locally

### Prerequisites
- Java 21
- Maven 3.9+
- PostgreSQL 15+ (or Docker)

### With Docker Compose
```bash
docker-compose up --build
```

### Without Docker
```bash
# Set environment variables or use defaults
export DB_URL=jdbc:postgresql://localhost:5432/uniconnect_db
export DB_USERNAME=postgres
export DB_PASSWORD=your_password
export JWT_SECRET=your_secret_key_at_least_32_chars

# Run
./mvnw spring-boot:run
```

## API Endpoints

| Method | Endpoint                             | Auth            | Description                    |
|--------|--------------------------------------|-----------------|--------------------------------|
| POST   | `/api/auth/register`                 | Public          | Register new user              |
| POST   | `/api/auth/login`                    | Public          | Login and get JWT              |
| POST   | `/api/auth/logout`                   | Public          | Logout (blacklist token)       |
| POST   | `/api/listings`                      | SERVICE_PROVIDER| Create a service listing       |
| GET    | `/api/listings?category=&campus=`    | Public          | Search/filter listings (paginated) |
| POST   | `/api/bookings`                      | CUSTOMER        | Create a booking               |
| GET    | `/api/bookings/customer`             | CUSTOMER        | Get my bookings                |
| GET    | `/api/bookings/provider`             | SERVICE_PROVIDER| Get bookings for my listings   |
| PATCH  | `/api/bookings/{id}/accept`          | SERVICE_PROVIDER| Accept a booking               |
| PATCH  | `/api/bookings/{id}/reject`          | SERVICE_PROVIDER| Reject a booking               |
| POST   | `/api/reviews`                       | CUSTOMER        | Create a review                |
| POST   | `/api/news`                          | ADMIN           | Create a news article          |
| GET    | `/api/news`                          | Public          | Get all news (paginated)       |
| POST   | `/api/provider-applications`         | CUSTOMER        | Apply to become provider       |
| GET    | `/api/provider-applications`         | ADMIN           | List all applications          |
| PATCH  | `/api/provider-applications/{id}/approve` | ADMIN     | Approve application            |
| PATCH  | `/api/provider-applications/{id}/reject`  | ADMIN     | Reject application             |

## API Documentation

Swagger UI available at: `http://localhost:8080/swagger-ui.html`

## Testing

```bash
# Run all tests
./mvnw test

# Generate JaCoCo coverage report
./mvnw test jacoco:report
# Report at: target/site/jacoco/index.html
```

## Project Structure

```
src/main/java/uniconnect_backend/
├── auth/           (controller, dto, service)
├── booking/        (controller, dto, entity, repository, service)
├── common/         (exception handling, base entities)
├── config/         (CORS, Swagger, web config)
├── listing/        (controller, dto, entity, repository, service)
├── news/           (controller, dto, entity, repository, service)
├── provider/       (controller, dto, entity, repository, service)
├── review/         (controller, dto, entity, repository, service)
├── security/       (JWT, filters, user details)
└── user/           (controller, entity, repository)
```
