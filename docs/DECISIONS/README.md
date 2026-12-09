# Decisions

| ADR                                            | Decision                                                                                                                                                                | Status                                |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| [0001](0001-expo-and-structure.md)             | Expo SDK 58 with Expo Router, strict TypeScript, pnpm, Vitest; code under `src/` by concern                                                                             | `NEEDS_REVIEW`                        |
| [0002](0002-centers-and-accounts.md)           | Find a center by name, link or QR code; one account per person per center on the device, tokens in the secure store; option B (credential discovery) can be added later | `NEEDS_REVIEW`; M-03 `NEEDS_APPROVAL` |
| [0003](0003-design-tokens-and-center-theme.md) | The web's design tokens ported; a center's brand colour becomes the action colour, moved until it reads at 4.5:1                                                        | `NEEDS_REVIEW`                        |
| [0004](0004-languages-and-direction.md)        | Arabic and English from the web's catalogues plus an `app` namespace; layout direction set at start-up with one restart                                                 | `NEEDS_REVIEW`                        |
| [0005](0005-data-offline-and-errors.md)        | A typed client from the platform's OpenAPI; TanStack Query persisted in MMKV; ProblemDetails codes mapped to the web's messages; a 401 signs out only that account      | `NEEDS_REVIEW`                        |

Platform decisions that the app depends on are in the AZ-Learn repository: `docs/MOBILE-APP-PLAN.md` and ADR-0048 (device sessions and the center lookup).
