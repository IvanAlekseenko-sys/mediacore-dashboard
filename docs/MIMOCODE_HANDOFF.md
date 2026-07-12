# MimoCode handoff: Dashboard reliability fixes

## Branch

`agent/dashboard-reliability-fixes`

## Delivered changes

- `src/lib/fetch.ts` now exposes `ApiError` and rejects non-2xx responses and API envelopes with `success: false`.
- `src/app/queue/page.tsx` uses the dedicated reject endpoint with a required reason, regenerates the selected content item, reports failed actions with toasts, and loads per-project queue items concurrently.
- `src/app/projects/[id]/schedules/page.tsx` wires create, edit, pause, and resume to the existing schedule endpoints. The current UI uses browser prompts as a small, dependency-free bridge; replace them with accessible dialogs in a UX pass.
- `src/app/projects/[id]/publishing/page.tsx` scopes demo publications to the active project.
- `src/app/projects/page.tsx` keeps the action menu visible on touch devices.
- README documents the changes.

## API contract used

- `POST /api/content/:id/reject` with `{ reason: string }`
- `POST /api/content/:id/regenerate`
- `POST /api/schedules/brand/:brandId`
- `PUT /api/schedules/:id`

These endpoints already exist in MediaCore; no API repository changes were required for this patch.

## Verification performed

- Re-read all changed files from the GitHub branch.
- Checked that route paths and request bodies match the current MediaCore route definitions.
- Local clone/build could not run in this environment because the host Git credential store is unavailable. Run `npm install && npm run build` in the dashboard repo before merging.

## Recommended follow-up

1. Replace `window.prompt` in schedules with an accessible modal and cron validation.
2. Add a server-side paginated review-queue endpoint to remove the remaining client-side fan-out.
3. Pass selected prompt ID and variables into a dedicated generation endpoint; the current generator UI still does not apply the chosen prompt.
4. Add auth-aware API headers once MediaCore authentication is introduced.
5. Turn on TypeScript strict mode gradually and replace the remaining `any` API models with shared DTOs.
