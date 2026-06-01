---
name: Question type alignment
description: DB questionTypeEnum values that the frontend MUST use; wrong aliases cause 400 errors on question creation
---

The `question_type` DB enum (in `lib/db/src/schema/questions.ts`) accepts ONLY these values:
`single_choice`, `multiple_choice`, `scale`, `nps`, `matrix`, `photo`, `signature`, `datetime`, `text`, `number`, `geolocation`, `ranking`

**Why:** The frontend originally used `radio`, `checkbox`, `textarea`, `rating`, `gps` — these all caused 400 errors since Drizzle validates against the enum.

**How to apply:** When adding/changing question types in the frontend (SurveyBuilder, SurveyFill), always use the DB enum values above. Never add frontend aliases unless you also add them to the DB enum AND run `pnpm --filter @workspace/db run push`.
