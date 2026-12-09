// AZ-Learn's design tokens (docs/DESIGN-SYSTEM.md in the platform repository), ported for React Native.

export type ColorScheme = "light" | "dark";

export const palette = {
  light: {
    bg: "#FFFFFF",
    surface: "#F5F7F7",
    surface2: "#EBEFF0",
    border: "#D3DADC",
    borderStrong: "#7F8C90",
    text: "#142024",
    text2: "#465458",
    text3: "#5F6D71",
    primary: "#0F5560",
    primaryHover: "#0B444D",
    primarySoft: "#E1EEF0",
    onPrimary: "#FFFFFF",
    primaryText: "#0F5560",
    brandSurface: "#0F5560",
    onBrand: "#FFFFFF",
    accent: "#B8741A",
    accentSoft: "#FBF0DF",
    accentText: "#7F4D0C",
    success: "#1B6E45",
    successSoft: "#E2F2E9",
    warning: "#8A5A00",
    warningSoft: "#FBF1D9",
    danger: "#B3261E",
    dangerSoft: "#FBE9E7",
    info: "#1F5FA8",
    infoSoft: "#E5EEF8",
    focus: "#0F5560",
  },
  dark: {
    bg: "#0E1517",
    surface: "#162023",
    surface2: "#1F2B2F",
    border: "#2E3C40",
    borderStrong: "#6C7B80",
    text: "#E9EEEF",
    text2: "#B4C0C3",
    text3: "#98A6AA",
    primary: "#58B4C2",
    primaryHover: "#7AC6D2",
    primarySoft: "#143239",
    onPrimary: "#07191C",
    primaryText: "#7AC6D2",
    brandSurface: "#123F47",
    onBrand: "#FFFFFF",
    accent: "#E5A84B",
    accentSoft: "#33260F",
    accentText: "#EDBE75",
    success: "#5CC592",
    successSoft: "#12301F",
    warning: "#E2B04E",
    warningSoft: "#33280E",
    danger: "#F1867E",
    dangerSoft: "#3A1714",
    info: "#7FB2EA",
    infoSoft: "#14283F",
    focus: "#7AC6D2",
  },
} as const;

export type Colors = { [K in keyof (typeof palette)["light"]]: string };

// A 4 px base; only these steps.
export const space = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
  20: 80,
} as const;

export const radius = { sm: 4, md: 6, lg: 10, full: 9999 } as const;

// Touch targets on phones (WCAG 2.2 and the design system's touch layouts).
export const touch = { min: 44 } as const;

// The page gutter under 768 px, the content width at which forms stop growing on tablets.
export const layout = { gutter: 16, gutterWide: 32, formWidth: 560, contentWidth: 720 } as const;

export type TypeToken = "display" | "h1" | "h2" | "h3" | "body" | "bodySm" | "label" | "meta";

type TypeSpec = {
  size: number;
  weight: "400" | "500" | "600" | "700";
  lineLatin: number;
  lineArabic: number;
};

export const typeScale: Record<TypeToken, TypeSpec> = {
  display: { size: 30, weight: "700", lineLatin: 1.25, lineArabic: 1.35 },
  h1: { size: 26, weight: "600", lineLatin: 1.25, lineArabic: 1.35 },
  h2: { size: 22, weight: "600", lineLatin: 1.25, lineArabic: 1.35 },
  h3: { size: 17, weight: "600", lineLatin: 1.25, lineArabic: 1.35 },
  body: { size: 16, weight: "400", lineLatin: 1.5, lineArabic: 1.7 },
  bodySm: { size: 15, weight: "400", lineLatin: 1.5, lineArabic: 1.7 },
  label: { size: 14, weight: "500", lineLatin: 1.4, lineArabic: 1.6 },
  meta: { size: 13, weight: "400", lineLatin: 1.4, lineArabic: 1.6 },
};

// Plex Sans Arabic looks smaller than Plex Sans at equal size, so Arabic is set at 106.25%.
export const ARABIC_SIZE_FACTOR = 1.0625;

export const motion = { fast: 100, base: 160, slow: 220 } as const;

export const fonts = {
  latin: {
    "400": "IBMPlexSans_400Regular",
    "500": "IBMPlexSans_500Medium",
    "600": "IBMPlexSans_600SemiBold",
    "700": "IBMPlexSans_600SemiBold",
  },
  arabic: {
    "400": "IBMPlexSansArabic_400Regular",
    "500": "IBMPlexSansArabic_500Medium",
    "600": "IBMPlexSansArabic_600SemiBold",
    "700": "IBMPlexSansArabic_600SemiBold",
  },
} as const;

export function textStyle(token: TypeToken, arabic: boolean) {
  const spec = typeScale[token];
  const size = arabic ? Math.round(spec.size * ARABIC_SIZE_FACTOR) : spec.size;
  return {
    fontSize: size,
    lineHeight: Math.round(size * (arabic ? spec.lineArabic : spec.lineLatin)),
    fontFamily: (arabic ? fonts.arabic : fonts.latin)[spec.weight],
  };
}

// The web's --media-backdrop behind dialogs (at 50%), and the white a logo with transparent parts sits on in both
// schemes, as on the web's header.
export const media = { backdrop: "rgba(11, 18, 20, 0.5)", logoGround: "#FFFFFF" } as const;
