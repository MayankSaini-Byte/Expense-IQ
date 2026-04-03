# Expense IQ

## Overview

A two-part financial intelligence platform for college students:
1. **Landing page** (`/`) — marketing site describing the product with a "Launch App" button
2. **Dashboard app** (`/app/`) — the full expense tracking and behavioral insights app

The philosophy: shift from just recording transactions to understanding the behavioral and social triggers behind spending (stress, FOMO, boredom). Treats tracking as a "mirror" rather than a damage report.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + Tailwind + Framer Motion + Recharts

## Artifacts

- `artifacts/expense-iq-landing` — Landing/marketing page at `/`
- `artifacts/expense-iq-app` — The full app dashboard at `/app/`
- `artifacts/api-server` — Shared Express API at `/api/`

## App Pages

- `/app/` → Dashboard with spending summary, weekly trend chart, recent activity, trigger breakdown
- `/app/transactions` → Full transaction list with add/delete, search/filter
- `/app/insights` → Category pie chart, trigger bar chart, weekly trends
- `/app/triggers` → Behavioral triggers explanation and personal pattern analysis

## Data Model

- **Categories**: Food & Dining, Transport, Shopping, Entertainment, Health, Education, Social, Utilities
- **Triggers**: Stress, FOMO, Boredom, Reward, Social, Planned
- **Transactions**: amount, description, category, trigger, date, note

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Color Palette

Soft sage green (primary), crisp white (background), deep text colors. Designed to feel student-friendly, warm, approachable.
