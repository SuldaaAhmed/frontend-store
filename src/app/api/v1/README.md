# `/api/v1` — backend API routes

This directory holds the HTTP API the frontend talks to.

- **Production / real backend:** replace the catch-all handler in `[...path]/route.ts`
  with your real route handlers (or set `BACKEND_ORIGIN` in `.env.local` so
  `next.config.ts` proxies `/api/v1/*` to a separate backend). Static route
  segments always take precedence over the catch-all, so existing handlers
  keep working.
- **Development:** the bundled catch-all routes to an in-memory mock
  (`_mock/router.ts` + `_mock/db.ts`) seeded with a realistic demo dataset so
  the UI is fully functional out of the box. The `_mock` folder is private
  (underscore prefix) and is never exposed as a route.

See `src/lib/api-endpoints.ts` for the full list of endpoints the UI consumes.
