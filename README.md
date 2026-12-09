# AZ-Learn app

One Android and iOS app for every AZ-Learn training center. A trainee finds their center by name, link or QR code, signs in to it, and sees it in its own logo and colours. Several centers, and several people, can be kept on one phone.

Status: phase A1 (foundation) of the platform's mobile plan, `NEEDS_REVIEW`. See [TODO.md](TODO.md).

## What is in A1

- Welcome, find your center (search in Arabic or English, link or code, QR code), center sign-in with the email code step, forgotten password on the center's website.
- A center shell with three tabs: Courses, Notifications and Account, in the center's colour, with real empty, loading, error and offline states.
- Account: profile, language (phone, Arabic, English), appearance (phone, light, dark), where you are signed in (sign out one session or everywhere), switch center (add, switch, remove).
- Arabic right to left and English left to right, from the web's own messages.

Screenshots at 390 x 844 in English and Arabic are in [docs/screenshots](docs/screenshots).

## Run it

Needs Node 24 and pnpm 12 (`corepack enable`).

```sh
pnpm install
pnpm start            # Expo dev server; open in a development build
pnpm typecheck && pnpm lint && pnpm format && pnpm test
pnpm export           # Hermes bundles for Android and iOS in dist/
```

The app talks to the platform host in `EXPO_PUBLIC_PLATFORM_HOST` (default `learn.azbridge.pro`, the test server) for the center lookup, then to each center's own host. Native builds run on EAS: `eas build --profile development|preview|production`. No secret is kept in this repository; EAS holds signing credentials.

Without Node on the machine, the same commands run in Docker:

```sh
docker run --rm -v "$PWD:/repo" -w /repo -e COREPACK_ENABLE_DOWNLOAD_PROMPT=0 node:24-bookworm-slim \
  sh -c "corepack enable && pnpm install --frozen-lockfile && pnpm typecheck && pnpm lint && pnpm test"
```

## Keeping in step with the platform

`AZLEARN_REPO=<path to the AZ-Learn checkout> pnpm sync:platform` (default `../AZ-Learn`) copies the API types (`src/api/schema.d.ts`), the ProblemDetails codes and the web's message namespaces. Run it whenever the platform's OpenAPI or messages change, then `pnpm test` (key parity and a message for every code).

## Screenshots

```sh
pnpm exec expo export --platform web --output-dir .cache/web
docker run --rm -v "$PWD:/repo" -w /repo mcr.microsoft.com/playwright:v1.64.1-noble \
  node scripts/screenshots.mjs .cache/web docs/screenshots
```

The script answers every platform request itself; nothing reaches a real server.

## Layout

| Folder           | Holds                                                                                                                                                            |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app`        | Routes (Expo Router): `welcome`, `find-center`, `scan`, `sign-in`, `(center)/courses`, `(center)/notifications`, `(center)/account`, `sessions`, `switch-center` |
| `src/accounts`   | Accounts on the device: model and reducer, secure token store, provider                                                                                          |
| `src/center`     | Center lookup, link and QR parsing, device label                                                                                                                 |
| `src/api`        | Typed client, problem codes and errors                                                                                                                           |
| `src/i18n`       | Catalogues, ICU formatting, language and direction                                                                                                               |
| `src/theme`      | Design tokens, colour maths, center theme                                                                                                                        |
| `src/data`       | MMKV storage, query cache and online state                                                                                                                       |
| `src/components` | Shared UI                                                                                                                                                        |

Decisions are in [docs/DECISIONS](docs/DECISIONS/README.md); bundle sizes in [docs/PERFORMANCE.md](docs/PERFORMANCE.md).
