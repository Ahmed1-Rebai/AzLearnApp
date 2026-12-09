// Locale and direction rules, free of React Native so they can be tested on their own.

export const LOCALES = ["ar", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export type LocalePreference = Locale | "system";

export function isLocale(value: unknown): value is Locale {
  return value === "ar" || value === "en";
}

// The device's first language the platform speaks; English otherwise.
export function resolveLocale(
  preference: LocalePreference,
  deviceLanguages: readonly string[],
): Locale {
  if (preference !== "system") return preference;
  for (const tag of deviceLanguages) {
    const language = tag.toLowerCase().split(/[-_]/)[0];
    if (isLocale(language)) return language;
  }
  return "en";
}

export function isRtl(locale: Locale): boolean {
  return locale === "ar";
}

// React Native reads the layout direction once at start-up, so a change of direction needs a restart.
export function needsRestart(locale: Locale, layoutIsRtl: boolean): boolean {
  return isRtl(locale) !== layoutIsRtl;
}

// A name in the reader's language, then the center's own language, then any.
export function pickText(
  text: Readonly<Record<string, string>> | null | undefined,
  locale: Locale,
  fallback?: string,
): string {
  if (!text) return "";
  return text[locale] ?? (fallback ? text[fallback] : undefined) ?? Object.values(text)[0] ?? "";
}

// Gregorian calendar and Western digits, set explicitly: ar-SA alone defaults to the Hijri calendar.
export function intlLocale(locale: Locale): string {
  return locale === "ar" ? "ar-u-ca-gregory-nu-latn" : "en-GB-u-ca-gregory";
}

// An icon that points along the reading direction (back, forward, chevrons) is mirrored in Arabic.
export function directionalScale(locale: Locale): 1 | -1 {
  return isRtl(locale) ? -1 : 1;
}
