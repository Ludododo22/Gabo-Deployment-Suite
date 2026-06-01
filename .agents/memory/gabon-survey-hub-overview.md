---
name: GabonSurveyHub project overview
description: Key architecture decisions and gotchas for this survey platform project
---

## Key decisions

- **API token auto-attach**: `setAuthTokenGetter(() => localStorage.getItem("gabon_auth_token"))` in `main.tsx` handles all routes. AuthContext passes header manually only for the `/me` bootstrap call.
- **Publish endpoint**: `POST /api/surveys/:id/publish` (NOT PATCH) — the OpenAPI spec defines this as POST.
- **Generated hook naming**: `useListSurveys`, `useListUsers`, `useListResponses`, `useListPlans` (NOT `useGetSurveys` etc.) — Orval names list hooks with `useList` prefix.
- **Subscription tiers**: trial/pro/business/enterprise in `organizations.subscriptionTier`.
- **Demo account**: `admin@test.ga` / `password123`, org "Organisation Test Gabon", role OWNER.

## Why
These were discovered during debugging. The hook name mismatch caused runtime errors; the question type mismatch caused 400s; the publish PATCH vs POST caused 404s.
