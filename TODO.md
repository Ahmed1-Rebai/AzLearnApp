# AZ-Learn app: handoff

**Last updated:** 2026-12-09

## Current state

Phase **A1, app foundation: `NEEDS_REVIEW`.** Built and checked in Docker; never run on a phone (no EAS project or device yet).

Done:

- Expo SDK 58 project, strict TypeScript, Expo Router, pnpm, ESLint, Prettier, Vitest, CI (`.github/workflows/ci.yml`), EAS profiles (`eas.json`).
- Welcome, find your center (name in both languages, link or code, QR code), center sign-in with the email code step, forgotten password on the center's website.
- Center shell with Courses, Notifications and Account tabs in the center's colour; Account with language, appearance, sessions (sign out one or everywhere) and switch center (add, switch, remove).
- Accounts per center and person, tokens in the secure store, list and cache in MMKV, a 401 signs out only that account.
- Arabic RTL and English LTR from the web's catalogues; tokens from the platform's design system; offline banner and cached lists.

Verified 2026-12-09 in `node:24-bookworm-slim` (Docker): `pnpm typecheck` (0 errors), `pnpm lint` (0 warnings), `pnpm format` (clean), `pnpm test` (6 files, 39 tests), `expo export --platform android --platform ios` (3.3 MB Hermes bundles each, see docs/PERFORMANCE.md), `expo export --platform web`. Screenshots in `docs/screenshots` taken by `scripts/screenshots.mjs` in the Playwright 1.64.1 image against stubbed platform answers: welcome, find your center, sign-in, home, account and offline, in English and Arabic at 390 x 844.

## Next steps

1. **Owner:** create the Expo account and EAS project (`eas init`, which writes the project id into `app.json`), and the Apple and Google developer accounts. Then `eas build --profile development` and run it on a phone.
2. On a real device: check sign-in against the test server (needs the platform's A0 change deployed), the switch to Arabic (one restart), the QR scanner, the keyboard over the sign-in form, VoiceOver and TalkBack labels, and font scaling at 200 %. Record cold start and memory in docs/PERFORMANCE.md.
3. Phase A2 (learner): course outline, lessons, quizzes, certificates, notification actions.

## Open decisions (owner)

- **M-03 option B** (credential discovery): `NEEDS_APPROVAL` on the platform. Not built; see docs/DECISIONS/0002.
- **Bundle id** `com.azlearn.app` (iOS and Android). It cannot change after the first store release.
- **Production platform host:** every EAS profile uses `learn.azbridge.pro` (the test server). Set the production profile's `EXPO_PUBLIC_PLATFORM_HOST` when the production domain is decided.
- **Session length on phones:** the platform uses the browser's 14 days idle and 30 days absolute (platform ADR-0048). Longer is possible.
- **Unlisted centers:** every active center is findable by name. A setting to leave the directory does not exist.

## Known limits

- Courses open on the center's website in an in-app browser, where the person must sign in again (A2 brings them into the app).
- The web export is for screenshots only: NetInfo's web build does not notice going offline in Chromium, and tokens there last for the tab only.
- ESLint stays on 9 until `eslint-plugin-react` supports ESLint 10.
