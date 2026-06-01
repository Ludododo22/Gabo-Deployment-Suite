# GabonSurveyHub

Plateforme SaaS professionnelle de collecte de données terrain pour gouvernements, ONG et entreprises au Gabon.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at `/api`)
- `pnpm --filter @workspace/gabon-survey-hub run dev` — run the frontend (Vite)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL`, `SESSION_SECRET`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 + Drizzle ORM + PostgreSQL
- Frontend: React + Vite + Wouter + TailwindCSS + shadcn/ui
- Animation: Framer Motion (landing page + survey builder drag-and-drop)
- Charts: Recharts (dashboard)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec → React Query hooks + Zod schemas)
- Build: esbuild (CJS bundle)
- Auth: JWT via `SESSION_SECRET` env var; stored in `localStorage` as `gabon_auth_token`
- PWA: service worker at `/public/sw.js`, manifest at `/public/manifest.json`
- Offline: IndexedDB via `src/lib/offlineDB.ts` for pending responses

## Where things live

- `lib/db/src/schema/` — DB schema (organizations, users, surveys, questions, responses, invites)
- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for API contracts)
- `lib/api-client-react/src/generated/api.ts` — generated React Query hooks
- `artifacts/api-server/src/routes/` — Express route handlers (auth, surveys, questions, responses, sync, dashboard, users, organizations)
- `artifacts/gabon-survey-hub/src/pages/` — 16 frontend pages
- `artifacts/gabon-survey-hub/src/contexts/AuthContext.tsx` — auth state management
- `artifacts/gabon-survey-hub/src/components/layout/AppLayout.tsx` — sidebar with role-based nav
- `artifacts/gabon-survey-hub/src/lib/offlineDB.ts` — IndexedDB helpers for offline mode

## Architecture decisions

- **Contract-first API**: OpenAPI spec defines the contract; Orval generates typed React Query hooks and Zod schemas. Never write fetch calls by hand.
- **JWT auth with token getter**: `setAuthTokenGetter(() => localStorage.getItem("gabon_auth_token"))` in `main.tsx` auto-attaches Bearer token to all generated API calls. AuthContext manual header override is for the `/me` bootstrap call only.
- **Question types match DB enum**: Frontend QUESTION_TYPES values must match the `question_type` DB enum exactly (`single_choice`, `multiple_choice`, `scale`, `nps`, `text`, `number`, `geolocation`, `datetime`, `ranking`, `matrix`, `photo`, `signature`).
- **Multi-level hierarchy**: OWNER → ADMIN_AGENCE → CHEF_EQUIPE → ENQUETEUR enforced via `role` + `permissions` bitfield (see `lib/db/src/schema/index.ts` PERMISSIONS constants).
- **Subscription tiers**: trial/pro/business/enterprise stored in `organizations.subscriptionTier`; limits enforced in the auth middleware via org `maxUsers`, `maxProjects`, `maxResponses`.

## Product

- Ultra-professional landing page with Framer Motion animations
- Owner dashboard: survey stats, response trends (Recharts), activity feed
- Survey builder: drag-and-drop reordering (Framer Motion Reorder), 9 question types
- Survey fill: step-by-step with GPS capture, NPS, scale, multiple choice
- Team management: invite users by email, role assignment
- Sync center: offline response queue with IndexedDB, background sync API
- Pricing page: Essai/Pro/Business/Enterprise (FCFA pricing)
- PWA: installable, service worker caches routes and API GET calls

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Always run `pnpm --filter @workspace/api-spec run codegen` after changing `openapi.yaml`
- Question types in the frontend must match the DB `question_type` enum exactly (no `radio`, `checkbox`, `textarea`, `gps`, `rating` — use `single_choice`, `multiple_choice`, `text`, `geolocation`, `scale`)
- The publish route is `POST /api/surveys/:id/publish` (not PATCH)
- `useListSurveys` / `useListUsers` / `useListResponses` (not `useGetSurveys` etc.)

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
