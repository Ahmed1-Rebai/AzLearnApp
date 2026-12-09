# Performance

Budget from the platform's plan: cold start under 1.5 s on a mid-range Android, under 60 MB memory on the course list, APK/AAB under 30 MB, no dropped frames on lists of 500 items, every screen usable at 360 px.

## Measured (2026-12-09, `expo export`, Expo SDK 58, Hermes)

| Output                                                            | Size                 | Gzip        |
| ----------------------------------------------------------------- | -------------------- | ----------- |
| Android bundle (`.hbc`, 1,546 modules)                            | 3,339,396 B (3.3 MB) | 1,427,160 B |
| iOS bundle (`.hbc`, 1,551 modules)                                | 3,347,776 B (3.3 MB) | 1,427,158 B |
| Assets shipped with both (six Plex font files, navigation images) | 1,374,100 B          |             |
| Web export, largest chunk (screenshots only)                      | 1,135,036 B          | 297,650 B   |

CI writes the bundle sizes to each run's summary.

## What keeps it small

- Icons are imported one file per icon (`src/components/icons.ts`, enforced by ESLint). Importing Lucide's index made each bundle 5.9 MB and 3,700 modules.
- Fonts: three weights per script, one file each, not the families' full sets.
- No animation, gesture or i18n library; the ICU subset is about 100 lines.
- Hermes bytecode, the new architecture and the React Compiler (no hand-written memoisation).
- MMKV for synchronous reads at start-up (accounts, settings, the query cache), so the first screen does not wait on async storage. The splash screen stays until fonts, tokens and the cache are ready, so nothing flashes.
- Lists in A1 hold at most 20 to 30 rows (search results, sessions, notifications page) and render as plain views. A2's long lists (course outline, lessons) use FlashList, as the plan says.

## Not measured yet

Cold start, memory and the store package size need a release build on a device (EAS). Measure them on a mid-range Android (for example a Galaxy A15) and an older iPhone once the first preview build exists, and record them here.
