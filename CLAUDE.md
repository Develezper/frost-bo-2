# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
yarn dev          # Start dev server (Vite)
yarn build        # Type-check + production build (tsc && vite build)
yarn lint         # ESLint with zero warnings tolerance
yarn preview      # Preview production build locally
```

No test suite is configured.

## Environment Variables

The app requires a `.env` file (not committed) with these variables from `.env.list`:

```
VITE_BASE_URL_AUTH=   # Auth service base URL
VITE_BASE_URL_CORE=   # Core/business service base URL
VITE_X_API_KEY=       # API key
```

## Architecture

This is a React 18 + TypeScript + Vite back-office SPA for **Aire Aplicado S.A.S**, an HVAC equipment maintenance company.

### Routing (`src/router.tsx`)

Two top-level routes:
- `/` — Login screen
- `/bo` — Main back-office shell (`Bo` component) with nested child routes grouped by domain:
  - **Clients**: clients, headquarters (sedes), locations
  - **Users/Technicians**: create/edit users, password management
  - **Operative**: create/edit maintenances, create/edit equipment, PDF viewer
  - **Reports**: read-only listing screens for all entities

### Domain Model (`src/types.d.ts`)

Hierarchy: `Client → Headquarter (sede) → Location → Equipment → Maintenance`

Key types: `Client`, `Headquarter`, `Location`, `Equipment`, `Maintenance`, `User`, `Session`.

### API Layer (`src/config.ts`)

All endpoints are centralized in the `ENDPOINT` object. Two backend services:
- `VITE_BASE_URL_AUTH` — authentication, users, roles, identifications
- `VITE_BASE_URL_CORE` — clients, headquarters, locations, equipment, maintenances, images

Auth token is stored in `localStorage` under key `"key"`. Current user JSON is stored under `"user"`.

### Data Fetching

- Custom hook `useFetcher` (`src/hooks/useFetcher.ts`) wraps `fetch` for simple GET/mutation cases.
- Most screens (e.g., `Maintenances`) use `axios` directly for more control (pagination, query params, debounce).
- No global state management — data is fetched per-screen with local `useState`.

### Shared Components (`src/components/`)

- `Table` — generic table that receives `headers[]` and `items[]`; row clicks set the selected item in `localStorage` under `"item"`.
- `Modal` / `ModalCSV` — detail view and CSV export modals, controlled by `useModal` / `useModalCSV` hooks.
- `PdfGenerator/PdfViewer` — renders maintenance reports as PDFs using `@react-pdf/renderer`; receives data via React Router `location.state`.
- `Actions`, `View`, `Loader`, `Pagination` — layout/utility wrappers.

### Styling

Inline styles with constants from `src/theme.ts` (`THEME`, `ITEM_THEME`). Component-scoped CSS modules (`.module.css`) for layout.

### Screens Pattern

Each domain screen (e.g., `Maintenances`, `Clients`) follows: fetch on mount → display in `Table` → row click opens `Modal` with detail from filtered local state (item id stored in `localStorage`).

Add/Edit screens (e.g., `AddMaintenance`, `CreateEditEquipment`) use an `isEditable` prop to share form logic between create and update flows.
