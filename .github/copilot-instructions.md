# Copilot Instructions for Bridging Hands

## Commands

- `npm run dev` — start Next.js dev server on port 3000.
- `npm run typecheck` — `tsc --noEmit`; run this after any change, it's the primary quality gate (no test suite exists).
- `npm run lint` — `next lint`.
- `npm run build` / `npm run start` — production build/serve.
- `npm run genkit:dev` / `npm run genkit:watch` — run Genkit AI flows defined in `src/ai/dev.ts` via the Genkit dev UI.
- There is no test runner configured (no `test` script, no test files). Don't invent one; rely on `typecheck` + `lint` for verification.

## Architecture

**This is a Next.js (App Router) frontend that is a thin proxy in front of a separate .NET backend — it is NOT a local-JSON-file app**, despite what `README.md` says. Every route under `src/app/api/*` (`requests`, `interests`, `ratings`, `users`, `chat/state`) follows the same pattern:

1. Validate input with a `zod` schema.
2. `fetch()` the real backend at `DOTNET_API_URL` (env var, defaults to `http://localhost:5000`) with a matching path (e.g. `/api/requests`, `/api/chat/state`).
3. Forward the upstream JSON body/status back to the client, or return a normalized `{ error }` JSON with the upstream status on failure.
4. All routes declare `export const runtime = 'nodejs'`.

When adding/editing an API route, follow this exact proxy shape (zod validation → forward to `DOTNET_API_URL` → normalize errors) rather than reading/writing any local file. If you need to change backend contracts, treat the request/response shape as shared with an external service you don't control here — check both success and failure paths.

**State flow**: `src/context/app-context.tsx` (`AppProvider`) holds client-side state for interests, conversations, and messages ('use client'), hydrating from the API routes above and persisting changes back through them. Domain hooks in `src/hooks/*` (`use-requests`, `use-users`, `use-ratings`, `use-current-user`) wrap fetches to the same API routes. UI pages under `src/app/*` (`dashboard`, `requests`, `profile`, `account`, `auth`) consume the context/hooks; shared components live in `src/components/*` (`auth`, `chat`, `layout`, `profile`, `requests`, `ui`).

**Auth**: there is no real auth — `src/lib/current-user.ts` defines a mock `CURRENT_USER_ID` (env `NEXT_PUBLIC_CURRENT_USER_ID`, default `'user1'`) with alias normalization (`normalizeUserId`/`isCurrentUserId`) used to compare user IDs loosely (strips underscores, case-insensitive).

**Types**: `src/lib/types.ts` is the single source of truth for domain shapes (`User`, `HelpRequest`, `Interest`, `Response`, `Rating`, `Message`, `Conversation`). Keep frontend and API-route zod schemas in sync with these types.

**AI (Genkit)**: `src/ai/genkit.ts` configures a shared `ai` Genkit instance (Google AI Gemini). Flows are registered by importing them for side effects in `src/ai/dev.ts` (currently empty — add new flow imports there).

## Conventions

- Path alias `@/*` maps to `src/*` (see `tsconfig.json`) — use it instead of relative `../../` imports.
- API routes always validate with `zod` and return `{ error, details? }` JSON with the upstream/appropriate HTTP status on failure; never let exceptions bubble unhandled (wrap in try/catch, `console.error`, then return a 500 JSON).
- Keep API request/response shapes backward compatible unless a change is explicitly scoped — other code (and the external .NET backend) depends on these contracts.
- This repo uses a role-based AI workflow: `.github/agents/manager.agent.md`, `developer.agent.md`, `tester.agent.md` define Manager/Developer/Tester responsibilities; see `docs/agents-setup.md` for the full process if asked to operate in one of those roles.
- Style/branding reference (colors, fonts) is documented in `docs/blueprint.md`.
