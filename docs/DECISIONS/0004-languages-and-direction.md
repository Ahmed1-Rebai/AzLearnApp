# ADR-0004: Arabic and English, and the Reading Direction

**Status:** `NEEDS_REVIEW`. **Date:** 2026-12-09. Follows the platform's decision M-06.

## Decision

- **The web's words.** `scripts/sync-platform.mjs` copies the web's `common`, `auth`, `account`, `notifications` and `problems` namespaces into `src/i18n/web.{en,ar}.json`. App-only copy is in `app.{en,ar}.json` under `app.*`. A test fails when the two languages' keys differ or a message does not parse.
- **ICU subset.** `i18n/format.ts` formats arguments, plurals (including Arabic's six forms) and selects, with Western digits and the Gregorian calendar, as the web does. No i18n library is shipped.
- **Language.** The phone's language until the person chooses Arabic or English in Account.
- **Direction.** React Native fixes the layout direction at start-up. When the chosen language reads the other way, the app calls `forceRTL` and restarts once (`reloadAppAsync`); a 15-second guard stops a loop. `supportsRTL` is set in the Expo config. Back arrows and chevrons point the way the reader reads; emails, links and codes are typed left to right on Arabic screens too.
