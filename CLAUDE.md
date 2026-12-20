# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

A website for a swimming pool: users buy subscriptions, sign up for courses, send feedback/comments, fill in a satisfaction survey and view the pool schedule. An admin (pool manager) manages users, courses, comments and the other services. The home page shows the pool water temperature based on the current weather.

The repo has two independent npm projects, each with its own `node_modules`:
- `Nest/` is the backend (NestJS 9, Mongoose 7, JWT auth).
- `React.tsx/` is the frontend (React 18 + Vite 4 + TypeScript, MUI).

The top-level `SwimmingPool/` folder holds only a leftover README.

## Configuration

Secrets live in git-ignored env files and must never be hardcoded:
- **Backend:** `Nest/.env` holds `MONGO_URI`, `JWT_SECRET`, `EMAIL_USER` and `EMAIL_PASS` (a Gmail app password). Copy it from `Nest/.env.example`. Code reads these values only through `src/config.ts`. Its getters throw when a required value is missing, at the point the value is used, so unit tests can run without a `.env`.
- **Frontend:** `React.tsx/.env.local` holds `VITE_OPENWEATHER_API_KEY`. Copy it from `React.tsx/.env.example`. Vite puts this key into the browser bundle, so it is hidden from git, not from site visitors.

## Commands

Backend (run from `Nest/`):
- `npm run start:dev`: start the server in watch mode on port 3000. Needs MongoDB running at `mongodb://localhost/nest`.
- `npm run build`: compile to `dist/` (`npm run start:prod` runs it).
- `npm run lint`: ESLint **with `--fix`**, so it rewrites files. `npm run format`: Prettier.
- `npm test`: Jest unit tests (`*.spec.ts` under `src/`). To run one file: `npx jest src/courses/courses.service.spec.ts`, or filter by name with `npx jest -t "<name>"`.
- `npm run test:e2e`: uses `test/jest-e2e.json`. It starts the full `AppModule`, so MongoDB must be running.
- Both Jest configs (`package.json` and `test/jest-e2e.json`) have a `moduleNameMapper` so that the `src/...` import paths resolve. Unit tests build their testing module with `.useMocker(() => ({}))`, which replaces every dependency with an empty mock. A test that calls a real method must provide a concrete mock for each dependency that method uses.
- Swagger UI is served at `http://localhost:3000/api`.

Frontend (run from `React.tsx/`):
- `npm run dev`: Vite dev server.
- `npm run build`: runs `tsc` and then `vite build`, so type errors fail the build.
- `npm run lint`: ESLint with `--max-warnings 0`.
- The frontend has no tests.

## Backend architecture

- **Everything is wired in `src/app/app.module.ts`.** Each domain folder (`users`, `courses`, `schedule`, `subscription`, `enrollement`, `Comments`, `Satisfaction`, `payment-details`, `email`, `auth`) has its own `*.module.ts`, but AppModule registers every controller, every service and every `MongooseModule.forFeature` model directly. When you add a new service or schema, register it in AppModule, or Nest's dependency injection will not find it.
- **Schemas** live in `src/Schemas/` as Mongoose `@Schema` classes. The same classes are used as request bodies. Update DTOs are made with `PartialType(<Schema>)` from `@nestjs/swagger`, as in `courses/update-course.dto.ts`. The project has no `class-validator` and no `ValidationPipe`, so request bodies are not validated. `Schemas_diagram.png` shows how the schemas relate. `user.schema copy.ts` (`ddd`) is a stray copy that is still registered in AppModule.
- **Imports** use both `src/...` absolute paths (resolved through `baseUrl` in tsconfig) and relative paths.
- **Auth:** `AuthService.signIn` checks the password with bcrypt and signs a JWT (6h, secret in `auth/constants.ts`) whose payload includes `email` and `role`. The frontend stores the token in a cookie named `token` with the value `Bearer <jwt>` and sends it in the `authorization` header.
- **Protected routes** use `@UseGuards(AuthGuard, RolesGuard)` together with `@Roles(Role.Admin)`. `RolesGuard` decodes the token itself again, so it also needs `JwtService`. `@Roles` does nothing without `@UseGuards`, so always add both together.
- **Role import casing:** the enum file is `src/Roles/role.enum.ts`, but code imports `Role.enum`. This works on Windows (case-insensitive file system) and would break on Linux.
- **Email:** `EmailService` uses `@nestjs-modules/mailer` with Gmail SMTP, configured in AppModule. `ScheduleService.startScheduledJob()` starts a `node-cron` job (daily at 21:00) that emails users enrolled in the next day's courses. The job runs only after something calls `GET /schedule/start-job`; nothing starts it automatically.

## Frontend architecture

- **Large commented-out blocks:** `src/main.tsx` and `src/api/api.ts` both start with long commented-out older versions. The live code starts around line 103 of `main.tsx` and line 1503 of `api.ts`.
- **Routing:** `main.tsx` defines the routes with `createBrowserRouter`. `App` (which renders `Home`) is the root layout, and pages such as `sign-in`, `courses`, `schedule` and the `Management` admin pages are child routes.
- **API calls:** all backend calls go through the functions in `src/api/api.ts`, which use axios with `config.api` from `src/config.ts` (currently hardcoded to `development` → `http://localhost:3000`). The functions usually return `res.data` on success and the HTTP status code on failure. Components then `switch` on that return value, so keep this convention when you add API functions.
- **Checkout state:** `SharedContext.tsx` is a React context that shares checkout and payment state (total, card details, duration, capacity) across the multi-step checkout (`CheckOut`, `PaymentForm`, `Review`).
- **UI libraries:** the UI mostly uses MUI v5. Some files also use `@material-ui/core` v4 or react-bootstrap. Calendars use FullCalendar and charts use `@mui/x-charts` and recharts.
