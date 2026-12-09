import { formatMessage, type MessageValues } from "./format";
import type { Locale } from "./locale";
import appAr from "./app.ar.json";
import appEn from "./app.en.json";
import webAr from "./web.ar.json";
import webEn from "./web.en.json";

// The web's namespaces (copied by scripts/sync-platform.mjs) plus the app's own, under "app".
export const catalogues = {
  en: { ...webEn, app: appEn },
  ar: { ...webAr, app: appAr },
} as const;

type Catalogue = typeof catalogues.en;

type Leaves<T, Prefix extends string = ""> = {
  [K in keyof T & string]: T[K] extends string ? `${Prefix}${K}` : Leaves<T[K], `${Prefix}${K}.`>;
}[keyof T & string];

export type MessageKey = Leaves<Catalogue>;

export function lookup(catalogue: unknown, key: string): string | undefined {
  let node: unknown = catalogue;
  for (const part of key.split(".")) {
    if (typeof node !== "object" || node === null) return undefined;
    node = (node as Record<string, unknown>)[part];
  }
  return typeof node === "string" ? node : undefined;
}

// A missing Arabic string falls back to English rather than showing a key.
export function translate(locale: Locale, key: MessageKey, values?: MessageValues): string {
  const message = lookup(catalogues[locale], key) ?? lookup(catalogues.en, key) ?? key;
  return formatMessage(message, values, locale);
}

// Every key of a catalogue, for the parity test.
export function keysOf(catalogue: unknown, prefix = ""): string[] {
  if (typeof catalogue !== "object" || catalogue === null) return [prefix.slice(0, -1)];
  return Object.entries(catalogue).flatMap(([key, value]) => keysOf(value, `${prefix}${key}.`));
}
