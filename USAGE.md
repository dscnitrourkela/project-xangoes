# Project Xangoes — Usage Guide

Project Xangoes is a full-stack college fest and event management platform built with **Next.js 15** (`client/`) and **Hono + Drizzle ORM + PostgreSQL** (`server/`).

---

## 1. Prerequisites

- **Node.js** (v22+ recommended) and **npm**
- **PostgreSQL** database instance
- *(Optional)* **Firebase** project credentials for production authentication

---

## 2. Installation

Install dependencies for both the backend and frontend:

```bash
cd server
npm install

cd ../client
npm install
```

---

## 3. Environment Configuration

### Backend (`server/.env`)

Create `server/.env` with at minimum:

```env
PORT=5000
NODE_ENV=development
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/xangoes
CLIENT_ORIGIN=http://localhost:3000
```

Optional backend variables (see `server/src/config/env.ts`):
- `RATE_LIMIT` (default: `100`) and `RATE_LIMIT_WINDOW` (default: `60` seconds)
- `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` (required for Firebase ID token verification)
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`

### Frontend (`client/.env.local`)

Create `client/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Optional Firebase client variables (see `client/src/lib/firebase.ts`):
- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`

---

## 4. Database Setup

From `server/`, run Drizzle migrations against your PostgreSQL database:

```bash
cd server
npx drizzle-kit migrate
```

To seed a super-admin account (when `DATABASE_URL` is configured):

```bash
npm run admin:seed
```

---

## 5. Running the Project

Start the backend and frontend in separate terminals:

```bash
# Terminal 1 — Backend API (http://localhost:5000)
cd server
npm run dev
```

```bash
# Terminal 2 — Frontend Web App (http://localhost:3000)
cd client
npm run dev
```

---

## 6. Application Workflows

### Public & Participant Routes (`http://localhost:3000`)

- **Home (`/`)**: Overview with active fests, featured events, and role-aware navigation.
- **Fests (`/fests`, `/fests/[id]`)**: Browse fests, filter by status/search, view dates, registration fees, college eligibility, and participating societies.
- **Events (`/events`, `/events/[id]`)**: Search and filter events by category or status; view schedule, venue, rules, contacts, and register individually or with a team.
- **Sign In / Sign Up (`/login`, `/sign-up`)**: Authenticate as a participant or administrator.
- **Profile (`/profile`)**: Complete or update participant profile (name, mobile, institute/college, roll number, city, state, gender).
- **Participant Dashboard (`/dashboard`)**:
  - **Registrations**: View registration status (`CONFIRMED`, `PENDING_PAYMENT`, `CANCELLED`) and cancel registrations.
  - **Teams & Invites**: Create event teams, invite members by user ID, accept/reject team invitations, and leave teams.
  - **Payments & Receipts**: Submit registration, event, or merch payments with external transaction/UPI reference IDs and evidence screenshot URLs, and track verification status.
  - **Notifications**: View alerts for registrations, team invites, and payment reviews; mark individual or all notifications as read.

### Admin Console Routes (`http://localhost:3000/admin`)

- **Overview (`/admin`)**: Live operational counts for fests, events, clubs, registrations, teams, and verified revenue.
- **Fests (`/admin/fests`)**: Create fests, filter/search, change status (`DRAFT`, `ACTIVE`, `EXPIRED`), and delete fests.
- **Events (`/admin/events`)**: Create events with schedule, venue, rules, and poster URL; change status (`DRAFT`, `ACTIVE`, `EXPIRED`); and delete events.
- **Registrations (`/admin/registrations`)**: Search/filter participant registrations and export them as CSV.
- **Transactions (`/admin/transactions`)**: Filter payments by type/verification status, inspect evidence links, and approve or reject transactions.

---

## 7. Backend API Endpoints (`http://localhost:5000`)

| Route Group | Purpose |
| :--- | :--- |
| `GET /`, `GET /health` | API metadata and service health check |
| `/auth`, `/users`, `/admins` | Session provisioning, user profiles, and admin role management |
| `/fests`, `/clubs`, `/events`, `/institutes` | Public catalog discovery (`GET`) and admin-protected CRUD (`POST`, `PUT`, `PATCH`, `DELETE`) |
| `/registrations`, `/teams`, `/participant` | Event registrations, team lifecycle/invitations, and consolidated participant status |
| `/transactions`, `/admin/transactions` | Payment creation, evidence submission, webhooks, and admin verification |
| `/notifications` | Participant notification feed (`GET /notifications/me`, mark read) |
| `/admin/summary`, `/admin/registrations` | Admin operational KPIs and registration listing |

---

## 8. Verification Commands

### Backend (`server/`)
```bash
npm run typecheck   # TypeScript check (tsc --noEmit)
npm test            # Vitest unit & integration test suite
```

### Frontend (`client/`)
```bash
./node_modules/.bin/tsc --noEmit   # TypeScript check
npm run lint                       # ESLint (next lint)
npm run build                      # Production Next.js build
```
