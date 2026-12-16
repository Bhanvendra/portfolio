# Portfolio: Angular + Spring Boot

## Architecture
- Backend: controller → service → repository, with DTOs, global exception handling, CORS config and unit tests.
- Frontend: feature components, services, models and reusable directives.

## Backend (Java 21, Maven)
`cd backend`, then `mvn test` and `mvn spring-boot:run`.

## Frontend
1. Run `npx @angular/cli new web --defaults --style=css`
2. Copy `frontend/src` over `web/src` (replace files).
3. In `web`, run `npx ng serve` and open http://localhost:4200


