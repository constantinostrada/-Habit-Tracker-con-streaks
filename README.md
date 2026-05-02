# 🔥 Habit Tracker con Streaks

A production-ready **Habit Tracker** with streak calculation, built with **Next.js 14** (App Router) and **TypeScript**, following strict **Clean Architecture** principles.

---

## Features

- ✅ Create, update, and delete habits
- 🔥 Automatic streak calculation (current & longest streak)
- 📅 Mark habits as completed per day (duplicate-safe)
- 🛡 Domain invariants enforced in the entity layer
- 🧪 Fully unit-tested domain, application, and infrastructure layers
- 🔌 Swappable storage backend (in-memory by default → swap to any DB)
- 🎨 Dark-mode UI with no external UI libraries

---

## Tech Stack

| Concern            | Technology                          |
|--------------------|-------------------------------------|
| Framework          | Next.js 14 (App Router)             |
| Language           | TypeScript 5 (strict mode)          |
| Architecture       | Clean Architecture (4 layers)       |
| Styling            | CSS custom properties (no Tailwind) |
| Testing            | Jest + ts-jest                      |
| Linting            | ESLint + `@typescript-eslint`       |
| Formatting         | Prettier                            |

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Copy environment variables
cp .env.local.example .env.local

# 3. Start the dev server
npm run dev

# Open http://localhost:3000
```

---

## Available Scripts

| Script              | Description                              |
|---------------------|------------------------------------------|
| `npm run dev`       | Start Next.js in development mode        |
| `npm run build`     | Production build                         |
| `npm run start`     | Run the production server                |
| `npm run lint`      | Run ESLint                               |
| `npm run lint:fix`  | Auto-fix ESLint issues                   |
| `npm run format`    | Format all source files with Prettier    |
| `npm run type-check`| Run TypeScript compiler (no emit)        |
| `npm test`          | Run Jest test suite                      |
| `npm run test:coverage` | Run tests with coverage report      |

---

## REST API

All endpoints return `{ success: boolean, data?: T, error?: string }`.

| Method | Path                          | Description                     |
|--------|-------------------------------|---------------------------------|
| GET    | `/api/habits`                 | List all habits                 |
| POST   | `/api/habits`                 | Create a habit                  |
| GET    | `/api/habits/:id`             | Get habit by id                 |
| PATCH  | `/api/habits/:id`             | Update name / description       |
| DELETE | `/api/habits/:id`             | Delete habit (204 No Content)   |
| POST   | `/api/habits/:id/complete`    | Mark as done today (or a date)  |

### Create a habit

```bash
curl -X POST http://localhost:3000/api/habits \
  -H "Content-Type: application/json" \
  -d '{ "name": "Morning run", "description": "5 km before breakfast", "frequency": "daily" }'
```

### Complete a habit

```bash
curl -X POST http://localhost:3000/api/habits/<id>/complete
# or specify a date:
curl -X POST http://localhost:3000/api/habits/<id>/complete \
  -H "Content-Type: application/json" \
  -d '{ "date": "2024-07-10" }'
```

---

## Clean Architecture Layers

This project is strictly organised into four concentric layers. The dependency rule is absolute: **dependencies only point inward**.

```
interfaces → application → domain
infrastructure → application → domain
```

### `src/domain/`  — The Heart

The innermost layer. Contains **all business rules** and is completely framework-agnostic.

| Artefact                    | Description                                              |
|-----------------------------|----------------------------------------------------------|
| `entities/Habit.ts`         | Aggregate root. Owns invariants and behaviour.           |
| `value-objects/HabitId.ts`  | Identity wrapper; equality by value.                     |
| `value-objects/Streak.ts`   | Immutable streak counter (current + longest).            |
| `services/StreakCalculatorService.ts` | Streak algorithm; stateless domain service.   |
| `repositories/IHabitRepository.ts`   | Persistence contract (interface only).        |
| `exceptions/DomainException.ts`      | Custom exception for invariant violations.    |

**Rules:** No third-party imports, no `process.env`, no HTTP types.

---

### `src/application/`  — Orchestration

Use cases that fulfil user stories. Each use case is **one class with one `execute(dto)` method**.

| Artefact                       | Description                              |
|--------------------------------|------------------------------------------|
| `use-cases/CreateHabitUseCase` | Create and persist a new habit           |
| `use-cases/GetAllHabitsUseCase`| Return all habits as DTOs                |
| `use-cases/GetHabitByIdUseCase`| Return one habit or throw NotFoundException |
| `use-cases/CompleteHabitUseCase` | Mark complete + recalculate streak     |
| `use-cases/UpdateHabitUseCase` | Rename / change description              |
| `use-cases/DeleteHabitUseCase` | Remove a habit from the store            |
| `dtos/HabitDTO.ts`             | Input/output plain data contracts        |
| `mappers/HabitMapper.ts`       | Habit entity → HabitDTO translation      |
| `exceptions/ApplicationException.ts` | NotFoundException etc.           |

**Rules:** Imports only from `domain/`. Never touches infrastructure directly.

---

### `src/infrastructure/`  — I/O Implementations

Concrete adapters. Contains all I/O — databases, HTTP clients, ID generators.

| Artefact                                     | Description                        |
|----------------------------------------------|------------------------------------|
| `repositories/InMemoryHabitRepository.ts`    | In-process Map-backed repository   |
| `id/UuidGenerator.ts`                        | UUID v4 implementation of IIdGenerator |
| `container.ts`                               | Composition root / DI wiring       |

**Swap the backend:** replace `InMemoryHabitRepository` with a PostgreSQL / SQLite / Redis implementation in `container.ts` — zero changes to domain or application code.

---

### `src/interfaces/`  — Entry Points

Translates external requests into use case calls and serialises the results.

| Artefact                               | Description                                |
|----------------------------------------|--------------------------------------------|
| `http/helpers/apiResponse.ts`          | Consistent JSON response builders          |
| `components/HabitDashboard.tsx`        | Top-level React dashboard (client)         |
| `components/HabitCard.tsx`             | Per-habit card with streak badge           |
| `components/CreateHabitForm.tsx`       | Controlled form for creating habits        |
| `src/app/api/habits/route.ts`          | Next.js route: GET + POST /api/habits      |
| `src/app/api/habits/[id]/route.ts`     | Next.js route: GET, PATCH, DELETE          |
| `src/app/api/habits/[id]/complete/route.ts` | Next.js route: POST complete        |

**Rules:** No business logic. No direct repository calls. Controllers are thin.

---

## Project Structure

```
.
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── api/habits/               # REST API route handlers
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   ├── domain/                       # Entities, Value Objects, Interfaces
│   │   ├── entities/
│   │   ├── value-objects/
│   │   ├── services/
│   │   ├── repositories/
│   │   └── exceptions/
│   ├── application/                  # Use Cases, DTOs, Mappers
│   │   ├── use-cases/
│   │   ├── dtos/
│   │   ├── mappers/
│   │   └── exceptions/
│   ├── infrastructure/               # Repository impls, DI container
│   │   ├── repositories/
│   │   ├── id/
│   │   └── container.ts
│   └── interfaces/                   # React components, HTTP helpers
│       ├── components/
│       └── http/
├── CLAUDE.md
├── architecture.json
├── jest.config.ts
├── next.config.ts
├── tsconfig.json
├── .eslintrc.json
├── .prettierrc
└── package.json
```

---

## Contributing

1. Fork the repo and create a feature branch.
2. Identify which **Clean Architecture layer** your code belongs to before writing it.
3. Use Cases go in `application/use-cases/` — one file per use case.
4. Never import `infrastructure` directly in `application` or `domain`.
5. Run `npm run type-check && npm run lint && npm test` before opening a PR.

---

## License

MIT
