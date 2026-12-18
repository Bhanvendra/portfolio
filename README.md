# Bhanvendra Singh — Portfolio (Angular + Spring Boot)

Full-stack dark-first technical engineering portfolio built with **Angular 22** and **Spring Boot 4.0.0 (Java 21)**.

## Architecture
- **`backend/`** — Spring Boot 4 REST API (`controller → service → repository`), DTO records, global exception handling (`404` & `400`), CORS config, `@Cacheable` caching, multi-stage non-root `Dockerfile`, and JUnit tests (including Spring caching verification).
  - `GET /api/projects` — returns the 10 projects/systems with architecture metadata, stack tags, pipeline steps, and highlights.
  - `GET /api/claims/{id}?cached=false|true` — simulated slow query (1500 ms) vs Spring `@Cacheable("claims")` lookup.
- **`frontend/web/`** — Angular 22 standalone SPA with signals, zero-dependency obsidian emerald CSS design system, interactive tabbed code window, scrolling tech marquee, trace visualizer with live API comparison chip, cursor/scroll-driven SVG roadway, searchable/filterable projects explorer with Architecture Inspector modal, `Cmd+K` / `Ctrl+K` searchable command palette, printable `resume.html`, Open Graph preview (`og-image.png`), and `robots.txt`.

## Local Development

### Backend (Java 21, Maven)
```bash
cd backend
mvn test
mvn spring-boot:run
```
Runs on `http://localhost:8080`.

### Frontend (Node 22+, Angular 22)
```bash
cd frontend/web
npm ci
npm test -- --watch=false
npm start
```
Runs on `http://localhost:4200` (using `environment.development.ts` → `http://localhost:8080/api`).

## Deployment
- **Backend**: Render Web Service, runtime Docker, root directory `backend`. CORS allows `http://localhost:4200`, `https://bhanvendra.github.io`, and `https://bhanvendra.dev`.
- **Frontend**: Pushes to `main` automatically run backend tests, frontend tests, production build (`https://portfolio-cweo.onrender.com/api`), and deploy `frontend/web/dist/web/browser` via [.github/workflows/ci-deploy.yml](.github/workflows/ci-deploy.yml) once GitHub Pages is configured to use **GitHub Actions**.
- **Resume**: Replace `frontend/web/public/resume.html` (or add a PDF and update the two `resume.html` links in `hero.html` and `contact.html`) anytime.
