# ADR-0003: The Web's Design Tokens, and Each Center's Colour

**Status:** `NEEDS_REVIEW`. **Date:** 2026-12-09.

## Decision

- `theme/tokens.ts` ports AZ-Learn's `DESIGN-SYSTEM.md`: the light and dark palettes, the 4 px spacing scale, radii, the type scale (Arabic at 106.25 % with taller lines), 44 px touch targets and motion durations. Components use tokens only; ESLint refuses physical `marginLeft`/`paddingRight`/`left`/`right` styles.
- **IBM Plex Sans and IBM Plex Sans Arabic**, three weights each (400, 500, 600; 700 maps to 600), imported one file per weight so only six fonts ship.
- **Inside a center** the action colour is the center's brand colour. In light mode it is darkened, and in dark mode lightened, only as far as needed for 4.5:1 against its text and the page (`theme/center-theme.ts`, tested on twelve hard colours). Neutrals and state colours stay AZ-Learn's, so warnings and errors look the same in every center. Outside a center (welcome, search, another center's sign-in) the app is AZ-Learn's teal; a center's sign-in already wears that center's colour.
- A center with no logo shows its initial on its own colour; a logo sits on white in both modes, as on the web header.
- Appearance follows the phone unless the person chooses light or dark; the choice also sets native pickers and the status bar.
- Icons are Lucide (the web's set), imported one file per icon through `components/icons.ts`; importing the package index put every icon in the bundle (5.9 MB against 3.3 MB).
