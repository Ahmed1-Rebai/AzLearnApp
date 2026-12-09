# ADR-0005: Data, Offline and Errors

**Status:** `NEEDS_REVIEW`. **Date:** 2026-12-09. Follows the platform's decision M-05.

## Decision

- **Typed client.** `openapi-fetch` over the platform's generated `schema.d.ts`; one client for the platform host and one per account (bearer token, `Accept-Language`, 20-second timeout). `call()` turns problem responses into `ApiError` and failed requests into `NetworkError`.
- **Cache.** TanStack Query, persisted to MMKV for 7 days (busted by app version). Queries of an account are keyed `["account", id, …]` so signing out or removing the account drops exactly its data. Retries only for network errors, 5xx and 429, twice.
- **Offline.** The banner follows the phone's connection (NetInfo). NetInfo's reachability probe is off: it would call a third-party address every minute, and a failed request already shows its own error with a retry. Saved lists stay readable offline.
- **Errors.** The platform's stable ProblemDetails `code` maps to the web's own message (`problems.*`), with the web's fallbacks (401, 403, 404, 429, network, unexpected) and the password rule names. Codes come from the web's `API_PROBLEM_CODES` through `pnpm sync:platform`, and a test checks each has a message in both languages.
- **States.** Every data screen has loading, error with retry, an empty state that says what to do next, and pull to refresh.
