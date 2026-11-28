# 🍽️ MealSync — Intelligent Food Management Platform

> **Intelligent food management, demand optimization, and surplus redistribution for shared-living communities.**  
> *Predict. Optimize. Redistribute. Eliminate Food Waste.*

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle-ORM-C5F74F?logo=drizzle&logoColor=black)](https://orm.drizzle.team/)
[![License](https://img.shields.io/badge/License-MIT-22C55E)](#19-license)

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Problem Statement](#2-problem-statement)
3. [Objectives](#3-objectives)
4. [Target Users](#4-target-users)
5. [Existing Features](#5-existing-features)
6. [Technology Stack](#6-technology-stack)
7. [System Architecture](#7-system-architecture)
8. [Repository Structure](#8-repository-structure)
9. [Database Overview](#9-database-overview)
10. [API Overview](#10-api-overview)
11. [Environment Setup](#11-environment-setup)
12. [Installation Instructions](#12-installation-instructions)
13. [Database Setup Instructions](#13-database-setup-instructions)
14. [Development Commands](#14-development-commands)
15. [Production Build Instructions](#15-production-build-instructions)
16. [Testing Instructions](#16-testing-instructions)
17. [Known Limitations](#17-known-limitations)
18. [Future Improvements](#18-future-improvements)
19. [License](#19-license)

---

## 1. Project Overview

**MealSync** is a full-stack, data-driven food management and redistribution platform tailored for shared-living communities—such as Paying Guest (PG) accommodations, student hostels, and co-living facilities.

The platform connects resident meal attendance signaling, kitchen demand planning, waste-to-cost analytics, and an automated surplus food redistribution pipeline in a single closed-loop web application.

---

## 2. Problem Statement

Shared residential kitchens routinely struggle with demand unpredictability. Kitchen staff cook batch meals hours in advance without reliable knowledge of how many residents will attend.
- **Excess Preparation:** 15% to 25% of prepared food is discarded daily due to unexpected resident absences, weekend trips, or academic schedules.
- **Hidden Financial Loss:** PG owners bear significant avoidable food expenditure without granular per-meal cost tracking.
- **Logistical Donation Barriers:** Donating edible surplus food to charities requires manual phone coordination within strict 2-3 hour safe consumption windows, leading to safe food being discarded instead of channeled to local hunger-relief organizations.

---

## 3. Objectives

- **Empower Residents:** Provide effortless one-click attendance confirmation and recurring weekly schedules to communicate real-time dining intent.
- **Support Kitchen Managers:** Provide data-informed meal predictions, ingredient raw material calculations, and actionable kitchen suggestions.
- **Automate Surplus Redistribution:** Automatically create structured pickup requests for verified NGO partners when excess food reaches safety thresholds ($\ge 10$ meals).
- **Quantify Impact:** Track financial food waste loss, sustainability scores, and total meals redistributed.

---

## 4. Target Users

| Role | Operational Context | Primary Goal |
| :--- | :--- | :--- |
| **PG Owners / Kitchen Managers** | Manage PG facilities and institutional kitchens | Plan daily menus, forecast required portions, record leftovers, reduce food costs. |
| **Residents / Students** | Live in shared accommodations with included mess facilities | Confirm attendance, configure default schedules, review daily menus, provide feedback. |
| **NGO Redistribution Partners** | Non-profit hunger relief and food rescue organizations | Receive verified surplus alerts, claim pickups, coordinate transport, log meals distributed. |

---

## 5. Existing Features

### 5.1 PG Owner Dashboard (`artifacts/mealsync/src/pages/dashboard/owner.tsx`)
- **Menu Planning:** Create, edit, and publish multi-meal menus (Breakfast, Lunch, Dinner) with specific serving times and kitchen notes.
- **Demand Forecasting:** Calculate meal demand using resident confirmation signals.
- **Leftover Recording:** Input leftover meal counts at the end of each meal service.
- **Auto-NGO Trigger:** When leftovers $\ge 10$ meals are logged, the platform automatically generates an NGO pickup request (`autoNgoTriggered: true`).
- **Waste-to-Cost Analytics:** Recharts visualizations displaying weekly waste percentages and monetary losses.
- **Raw Material Estimator:** Ingredient requirement calculator based on planned meal counts.
- **Contextual Suggestions:** Kitchen adjustment recommendations generated from historical attendance and waste trends.

### 5.2 Resident Dashboard (`artifacts/mealsync/src/pages/dashboard/resident.tsx`)
- **Daily Meal Confirmation:** One-click attendance toggle (`willEat: true/false`) for current published meals.
- **Weekly Schedule Manager:** Interactive 7-day Lunch and Dinner recurring preference planner.
- **Meal Quality Feedback:** 5-star rating widget with optional text comments.
- **Community Polls:** Vote on active kitchen polls regarding menu preferences and kitchen timing.
- **Personal Sustainability Impact:** Resident attendance streak and meal-saving statistics.

### 5.3 NGO Partner Dashboard (`artifacts/mealsync/src/pages/dashboard/ngo.tsx`)
- **Surplus Food Feed:** Real-time stream of incoming surplus food pickup requests.
- **Pickup Coordination:** Action controls to accept, decline, and mark pickups as completed.
- **Detailed Food Information:** Portion count, meal composition, preparation timestamp, and host PG location.
- **Impact Tracking:** Cumulative metrics on total meals collected and community members fed.

---

## 6. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend Framework** | React 19, TypeScript 5, Vite 7 |
| **UI & Styling** | Tailwind CSS 4, Radix UI primitives, Lucide React icons |
| **Data Visualization & 3D** | Recharts, Three.js, `@react-three/fiber`, `@react-three/drei` |
| **Backend Framework** | Node.js (v22/v24), Express 5 |
| **Database & ORM** | PostgreSQL 16, Drizzle ORM, Drizzle Kit |
| **Contract & Validation** | OpenAPI 3.1, Zod, Orval (`@workspace/api-zod`, `@workspace/api-client-react`) |
| **Authentication & Security** | `express-session` (HTTP-only cookies), bcrypt, PostgreSQL Row-Level Security |
| **Logging & Bundling** | Pino (`pino-http`), esbuild, pnpm workspaces |

---

## 7. System Architecture

MealSync follows a contract-first monorepo pattern. The single contract (`lib/api-spec/openapi.yaml`) generates both backend validation schemas and frontend React Query hooks:

```mermaid
flowchart TB
    Residents[Residents] --> Web[React 19 Frontend]
    Owners[PG Owners] --> Web
    NGOs[NGO Partners] --> Web

    Web -->|REST API with session cookies| API[Express 5 Server]

    subgraph BusinessLogic[Application Modules]
        Auth[Authentication & Session Guard]
        Meals[Meal & Demand Controller]
        Redistribution[NGO Redistribution Service]
        Intel[Intelligence & Cost Analytics]
        Community[Schedules, Polls & Feedback]
    end

    API --> BusinessLogic
    BusinessLogic --> Drizzle[Drizzle ORM]
    Drizzle --> DB[(PostgreSQL Database)]
```

---

## 8. Repository Structure

```text
02_CODEBASE/
├── package.json                   # Root monorepo configuration and scripts
├── pnpm-workspace.yaml            # Monorepo workspace package declarations
├── pnpm-lock.yaml                 # Pinned workspace dependency tree
├── tsconfig.json                  # Root TypeScript project reference config
├── tsconfig.base.json             # Base TypeScript compiler settings
├── .env.example                   # Environment variable template
├── .gitignore                     # Git ignore rules
├── .npmrc                         # Package manager configuration
├── LICENSE                        # MIT License
├── rls.sql                        # PostgreSQL Row-Level Security definitions
├── food-container.fbx             # 3D landing page hero asset
├── artifacts/
│   ├── mealsync/                  # React 19 + Vite frontend application
│   │   ├── src/
│   │   │   ├── components/        # UI components, layout, and maps
│   │   │   ├── pages/             # Landing, auth, and role dashboards
│   │   │   ├── hooks/             # Custom React hooks
│   │   │   └── lib/               # Utility functions and motion helpers
│   │   └── package.json
│   ├── api-server/                # Express 5 REST API server
│   │   ├── src/
│   │   │   ├── routes/            # Route controllers (meals, auth, ngo, etc.)
│   │   │   ├── lib/               # Pino logger and server utilities
│   │   │   └── app.ts             # Express app setup, sessions, and routes
│   │   └── package.json
│   └── mockup-sandbox/            # UI prototyping environment
├── lib/
│   ├── api-spec/                  # OpenAPI 3.1 specification & Orval config
│   ├── api-zod/                   # Generated Zod runtime schemas
│   ├── api-client-react/          # Generated TanStack React Query client
│   └── db/                        # Drizzle ORM schema, RLS scripts & connection
├── scripts/                       # Database seed scripts and workspace utilities
└── assets/                        # Brand banners and verified dashboard screenshots
```

---

## 9. Database Overview

The PostgreSQL database contains **8 relational tables** configured across 7 definition files in `lib/db/src/schema/`:

> **Note on Schema Files:** The 8 relational tables are defined in 7 TypeScript schema modules, as `polls.ts` exports both the `polls` table and its dependent `poll_votes` table.

1. **`users`**: User identities, hashed passwords (bcrypt), roles (`owner`, `ngo`, `resident`), and PG affiliation.
2. **`meals`**: Daily menu items (breakfast, lunch, dinner), times, expected headcount, predicted portions, leftovers, and publication status.
3. **`ngo_requests`**: Surplus food pickup requests created automatically when `leftover_meals >= 10`.
4. **`meal_confirmations`**: Daily resident attendance declarations (`will_eat: true/false`).
5. **`weekly_schedules`**: Resident 7-day recurring meal attendance preferences.
6. **`feedback`**: Resident meal ratings (1-5 stars) and qualitative dining reviews.
7. **`polls`**: Community polls created by PG owners.
8. **`poll_votes`**: Cast votes recorded per resident and option.

PostgreSQL Row-Level Security (`rls.sql`) restricts data access to ensure owners manage only their own meals while residents and NGOs view only published menus. Application-level authorization middleware guarantees multi-tenant isolation.

---

## 10. API Overview

The backend exposes 43 REST operations grouped into 9 route categories under `/api`:
- **`/api/healthz`**: System status check.
- **`/api/auth`**: Registration, login, logout, session verification (`/auth/me`), password reset, and OAuth endpoints.
- **`/api/meals`**: Today's meal, history, menu updates, publishing, prediction, and leftover logging.
- **`/api/residents`**: Today's meal query, attendance confirmation, and feedback submission.
- **`/api/ngo`**: Surplus request feeds, claim/accept, reject, and pickup completion.
- **`/api/dashboard`**: Role-aggregated operational and impact statistics.
- **`/api/schedules`**: 7-day recurring meal preference management.
- **`/api/polls`**: Community poll creation, querying, and voting.
- **`/api/intelligence`**: Raw materials calculator, weekly waste-cost estimation, and contextual suggestions.

---

## 11. Environment Setup

Copy `.env.example` to create your local `.env`:

```bash
cp .env.example .env
```

Key environment variables:

| Variable | Description | Default |
| :--- | :--- | :--- |
| `DATABASE_URL` | PostgreSQL connection string (Required) | `postgresql://postgres:postgres@localhost:5432/mealsync` |
| `SESSION_SECRET` | Secret key for HTTP session cookie signing | `dev-session-secret-change-in-production` |
| `PORT` | Backend Express server port | `3000` |
| `NODE_ENV` | Application environment (`development`/`production`) | `development` |
| `API_URL` | Backend URL target for Vite frontend proxy | `http://localhost:3000` |

---

## 12. Installation Instructions

Ensure Node.js (v22+ or v24+) is installed. Enable `pnpm` using Node Corepack:

```bash
corepack enable
corepack prepare pnpm@latest --activate
```

Install all workspace dependencies:

```bash
corepack pnpm install
```

---

## 13. Database Setup Instructions

1. Ensure a PostgreSQL instance is running locally. Create the database:
   ```bash
   createdb -h localhost mealsync
   ```

2. Push the Drizzle schema to PostgreSQL:
   ```bash
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/mealsync" corepack pnpm --filter @workspace/db run push
   ```

3. (Optional) Apply Row-Level Security policies:
   ```bash
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/mealsync" corepack pnpm --filter @workspace/db exec tsx src/apply-rls.ts
   ```

---

## 14. Development Commands

### Start the Backend API Server (Terminal 1):
```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/mealsync" \
SESSION_SECRET="dev-secret" \
PORT=3000 \
corepack pnpm --filter @workspace/api-server run dev
```
Backend will be live at `http://localhost:3000/api`. Verify via `http://localhost:3000/api/healthz`.

### Start the React Frontend Application (Terminal 2):
```bash
PORT=5173 \
API_URL="http://localhost:3000" \
corepack pnpm --filter @workspace/mealsync run dev
```
Frontend will be accessible at `http://localhost:5173`.

---

## 15. Production Build Instructions

Compile shared libraries, type-check all packages, and bundle production outputs:

```bash
corepack pnpm run build
```

This executes:
1. `typecheck:libs`: TypeScript build for `lib/db`, `lib/api-client-react`, and `lib/api-zod`.
2. `typecheck`: Monorepo type check across `artifacts/*` and `scripts`.
3. `build`: esbuild bundling of `artifacts/api-server` and Vite production bundling of `artifacts/mealsync`.

---

## 16. Testing Instructions
 
### Static Analysis & Type Checking:
```bash
corepack pnpm run typecheck
```
*Validates 100% of declared TypeScript types across all 9 workspace packages with 0 errors.*

### Automated Unit & Integration Testing:
```bash
corepack pnpm run test
```
*Executes the complete Vitest test suite (`artifacts/api-server/src/__tests__/api.test.ts`).*

- **Executed Tests:** 18 specifications covering:
  - Adaptive `bcrypt` password hashing (10 salt rounds) and timing-safe verification.
  - Demand prediction heuristics (`Math.round(expected * 0.9)`).
  - Auto-NGO surplus trigger threshold logic below, at, and above 10 meals.
  - NGO request state machine transitions (`pending` $\rightarrow$ `accepted` $\rightarrow$ `completed`).
  - Role-Based Access Control matrix for all user personas.
  - Multi-tenant meal ownership checks and data isolation.
  - Express authorization middleware and HTTP response status validation.
- **Duration:** All 18 tests execute in under 1 second with 100% pass rate.

---

## 17. Known Limitations

1. **In-Memory Session Store:** Development uses `MemoryStore`. Production requires configuring a persistent session store like `connect-pg-simple`.
2. **Heuristic Demand Prediction:** Current prediction models use attendance sums and simple buffer multipliers rather than trained machine-learning algorithms.
3. **Database Connection Boot Coupling:** The backend requires PostgreSQL to be accessible on initial boot; reconnect retry loops are planned.
4. **Email Dispatch:** Password reset emails require SendGrid or Mailgun API keys; in local mode, fallback console messages are produced.

---

## 18. Future Improvements

- [ ] Automated integration and E2E test suites with Vitest and Playwright.
- [ ] Persistent PostgreSQL session store (`connect-pg-simple`).
- [ ] Real-time Web Push notifications for immediate NGO surplus alerts.
- [ ] Machine-learning demand forecasting using historical weather and academic calendar signals.
- [ ] Mobile PWA packaging for resident and NGO field volunteers.
- [ ] QR code scanning for pickup receipt verification.

---

## 19. License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
