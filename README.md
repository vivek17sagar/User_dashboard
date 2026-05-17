# User Dashboard (Angular)

User dashboard with a reactive user table, lazy-loaded Chart.js pie chart, and lazy-loaded add-user modal form.

## Features

- **User table** — Name, Email, Role columns; updates via RxJS `BehaviorSubject`
- **Role pie chart** — Chart.js loaded dynamically on chart init
- **Add User modal** — `UserFormModule` lazy-loaded when "Add User" is clicked
- **Form validation** — Required name (min 2 chars), email, and role
- **RxJS state** — `UserService` with `users$` and `roleDistribution$`
- **Bonus** — Search/filter by role, pagination (5 per page), loading indicators

## Design

- Primary: `#1c4980` | Text: `#383838`
- Buttons and inputs: **48px** height

## Run

```bash
cd user-dashboard-app
npm install
npm start
```

Open http://localhost:4200

## Build

```bash
npm run build
```

## Project structure

```
src/app/
├── models/user.model.ts
├── services/user.service.ts
├── user-dashboard/          # Lazy route module
│   ├── role-chart/          # Dynamic Chart.js import
│   └── user-dashboard.component.*
└── user-form/               # Lazy-loaded on demand
    ├── user-form.module.ts
    └── user-form.component.*
```
