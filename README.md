# Meridian HR — Leave Management System

A full-stack leave booking system built with **React 19 + TypeScript** on the frontend and **Express + TypeORM + MySQL** on the backend. Supports three user roles (Employee, Manager, Admin) with JWT-based authentication and role-enforced access control throughout.

---

## Table of contents

- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Setup and installation](#setup-and-installation)
- [Running the application](#running-the-application)
- [Seed accounts](#seed-accounts)
- [Running the tests](#running-the-tests)
- [Role features](#role-features)
- [Environment variables](#environment-variables)
- [Architecture notes](#architecture-notes)

---

## Tech stack

### Frontend
| Tool | Version | Purpose |
|---|---|---|
| React | 19.2 | UI framework |
| React Router | 7.11 | Client-side routing |
| TypeScript | 5.9 | Type safety |
| Vite | 7.2 | Dev server and bundler |
| TailwindCSS | 4.1 | Utility CSS |
| Cypress | 15.8 | End-to-end testing |
| cypress-axe / axe-core | 1.7 / 4.11 | Accessibility testing |

### Backend
| Tool | Purpose |
|---|---|
| Node.js + Express | HTTP server |
| TypeORM | ORM / database abstraction |
| MariaDB (via XAMPP) | Relational database |
| JWT (jsonwebtoken) | Authentication tokens |
| bcrypt | Password hashing |
| express-rate-limit | API rate limiting |
| dotenv | Environment config |

---

## Project structure

```
LeaveBookingSystem_Frontend-main/
├── backend/
│   ├── src/
│   │   ├── index.ts              # Entry point — starts server on port 3000
│   │   ├── app.ts                # Express setup, CORS, rate limiting, routes
│   │   ├── ormconfig.ts          # TypeORM DataSource — reads .env
│   │   ├── config/
│   │   │   └── seed.ts           # Seeds roles and test users into the database
│   │   ├── controllers/
│   │   │   ├── auth.ts
│   │   │   ├── leave-request.ts
│   │   │   └── admin.ts
│   │   ├── entities/
│   │   │   ├── user.ts
│   │   │   ├── role.ts
│   │   │   ├── leave-request.ts
│   │   │   └── user-management.ts
│   │   ├── middleware/
│   │   │   ├── auth.ts           # JWT verification
│   │   │   ├── role.ts           # Role-based access guard
│   │   │   └── rateLimiter.ts
│   │   ├── routes/
│   │   │   ├── auth.ts
│   │   │   ├── leave-request.ts
│   │   │   └── admin.ts
│   │   └── utils/
│   │       ├── hash.ts
│   │       └── logger.ts
│   ├── tests/
│   │   ├── integration/
│   │   └── unit/
│   ├── .env                      # Create this manually (see below)
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/
    └── frontend/                 # Note: nested one level
        ├── src/
        │   ├── main.tsx          # React entry point
        │   ├── App.tsx           # Route definitions
        │   ├── config.ts         # API base URL
        │   ├── context/
        │   │   └── AuthContext.tsx    # JWT + user state
        │   ├── components/
        │   │   ├── appshell.tsx       # Top nav wrapper for all dashboard pages
        │   │   ├── ProtectedRoute.tsx
        │   │   └── roleRoute.tsx
        │   ├── pages/
        │   │   ├── home.tsx
        │   │   ├── login.tsx
        │   │   ├── dashboardrouter.tsx
        │   │   ├── employeedashboard.tsx
        │   │   ├── managerdashboard.tsx
        │   │   └── admindashboard.tsx
        │   ├── types/
        │   │   ├── auth.ts
        │   │   └── leave.ts
        │   └── utils/
        │       ├── api.ts
        │       ├── token.ts
        │       ├── date.ts
        │       └── leaveapi.ts
        ├── cypress/
        │   └── e2e/
        │       ├── auth.cy.ts
        │       ├── authz-smoke.cy.ts
        │       ├── accessibility.cy.ts
        │       ├── responsive.cy.ts
        │       ├── employee-dashboard.cy.ts
        │       ├── manager-dashboard.cy.ts
        │       └── admin-dashboard.cy.ts
        ├── package.json
        ├── vite.config.ts        # Proxy: /api → localhost:3000
        └── cypress.config.ts
```

---

## Prerequisites

Install these once before doing anything else.

**Node.js v22 LTS**
Download from [nodejs.org](https://nodejs.org). Choose v22 LTS — do not use v24. After installing, close and reopen VS Code so it picks up the new tools.

**XAMPP**
Download from [apachefriends.org](https://www.apachefriends.org). Provides MySQL for the database.

---

## Setup and installation

### 1. Start the database

1. Open the XAMPP Control Panel
2. Click **Start** next to **MySQL**
3. Once green, click **Admin** to open phpMyAdmin
4. In the left sidebar click **New**, name the database `leave_db`, click **Create**

### 2. Create the backend environment file

Create a file called `.env` inside the `backend/` folder with the following content:

```
PORT=3000
JWT_SECRET=replaceWithALongRandomString
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=leave_db
```

> `DB_PASSWORD` is blank because XAMPP's root user has no password by default. If you set one in phpMyAdmin, add it here.

### 3. Install dependencies

Open a terminal and run these two commands separately:

```bash
# Backend
cd backend
npm install

# Frontend
cd frontend/frontend
npm install
```

### 4. Seed the database

From the `backend/` folder:

```bash
npx ts-node src/config/seed.ts
```

This creates the three roles (employee, manager, admin) and the default test accounts.

---

## Running the application

You need three things running simultaneously every time you use the system:

| What | Command | Directory |
|---|---|---|
| MySQL | XAMPP Control Panel → Start MySQL | — |
| Backend | `npx ts-node src/index.ts` | `backend/` |
| Frontend | `npm run dev` | `frontend/frontend/` |

Then open **http://localhost:5173** in your browser.

---

## Seed accounts

These accounts are created by the seed script:

| Email | Password | Role |
|---|---|---|
| admin@example.com | admin123 | Admin |
| unit-manager@example.com | secure123 | Manager |
| unit-employee@example.com | secure123 | Employee |

Additional accounts for full Cypress test coverage should be created via the Admin dashboard once the app is running.

---

## Running the tests

Cypress tests require the full application to be running (MySQL, backend, frontend) before you start them.

**Open the interactive GUI:**
```bash
cd frontend/frontend
npm run cypress:open
```
Select E2E Testing → choose Chrome → click on any test file to run it.

**Run all tests headlessly:**
```bash
cd frontend/frontend
npm run cypress:run
```

### Test files

| File | What it covers |
|---|---|
| `auth.cy.ts` | Login flow, error messages on bad credentials |
| `authz-smoke.cy.ts` | Role-based route protection, session persistence |
| `accessibility.cy.ts` | WCAG 2.1 Level A/AA checks using axe-core |
| `responsive.cy.ts` | Viewport sizes, mobile navigation behaviour |
| `employee-dashboard.cy.ts` | Balance display, request form, status pills, cancel |
| `manager-dashboard.cy.ts` | Team list, pending requests, approve/reject, reports |
| `admin-dashboard.cy.ts` | User management, add user, assign manager, tools, reports |

---

## Role features

### Employee
- View remaining annual leave balance
- Submit a leave request (start date, end date, leave type)
- View all personal leave requests with status
- Cancel pending or approved requests

### Manager
- View list of managed employees
- Look up leave balance for any managed employee
- View all pending requests from their team
- Approve or reject requests (with optional reason)
- Pull team reports: pending summary and upcoming approved leave (next 30 days)

### Admin
- View and search all user accounts
- Inline edit role and department for any user
- Create new user accounts with any role
- Assign a manager to an employee with an optional start date
- View all leave requests across the company with optional filters
- Approve or cancel any request by ID
- Adjust annual leave balance for any user
- Generate company-wide and department-level usage reports

---

## Environment variables

| Variable | Description | Example |
|---|---|---|
| `PORT` | Port the backend server listens on | `3000` |
| `JWT_SECRET` | Secret key for signing JWT tokens | any long random string |
| `DB_HOST` | Database host | `localhost` |
| `DB_PORT` | Database port | `3306` |
| `DB_USER` | Database username | `root` |
| `DB_PASSWORD` | Database password (blank for XAMPP default) | _(empty)_ |
| `DB_NAME` | Database name | `leave_db` |

---

## Architecture notes

**Authentication** — Login returns a JWT which is stored in `localStorage` via `AuthContext`. Every API request that requires auth attaches it as a `Bearer` token in the `Authorization` header. The backend verifies and decodes the token on every protected route.

**Role enforcement** — The backend applies a `roleMiddleware` guard to all role-specific routes. The frontend uses `ProtectedRoute` and `RoleRoute` components to redirect users who attempt to access pages their role doesn't permit.

**Database sync** — TypeORM is configured with `synchronize: true`, which automatically creates and updates database tables to match entity definitions on every server start. This is appropriate for development but should be disabled in production.

**CORS** — The backend is configured to accept requests from `http://localhost:5173` only. This is set in `app.ts`.

**Rate limiting** — `express-rate-limit` is applied globally to help prevent brute-force attacks against the login endpoint.

**Vite proxy** — All `/api` requests from the frontend are proxied to `http://localhost:3000` via `vite.config.ts`, avoiding CORS issues during development.
