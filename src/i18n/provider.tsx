import { reloadAppAsync } from "expo";
import { getLocales } from "expo-localization";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { I18nManager, Platform } from "react-native";
import { keys, storage } from "@/data/storage";
import type { MessageValues } from "./format";
import {
  isLocale,
  isRtl,
  needsRestart,
  resolveLocale,
  type Locale,
  type LocalePreference,
} from "./locale";
import { translate, type MessageKey } from "./messages";

type I18n = {
  locale: Locale;
  preference: LocalePreference;
  rtl: boolean;
  t: (key: MessageKey, values?: MessageValues) => string;
  setPreference: (preference: LocalePreference) => void;
};

const I18nContext = createContext<I18n | null>(null);

function readPreference(): LocalePreference {
  const saved = storage.getString(keys.locale);
  return isLocale(saved) ? saved : "system";
}

// React Native fixes the layout direction at start-up. When the language's direction differs, the app sets it and
// restarts once; the guard stops a loop on a runtime that ignores forceRTL.
function applyDirection(locale: Locale): void {
  if (Platform.OS === "web") {
    document.documentElement.lang = locale;
    document.documentElement.dir = isRtl(locale) ? "rtl" : "ltr";
    return;
  }
  if (!needsRestart(locale, I18nManager.isRTL)) return;
  I18nManager.allowRTL(true);
  I18nManager.forceRTL(isRtl(locale));
  const last = storage.getNumber("direction.reloadedAt") ?? 0;
  if (Date.now() - last > 15_000) {
    storage.set("direction.reloadedAt", Date.now());
    void reloadAppAsync("Changing the reading direction");
  }
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] = useState<LocalePreference>(readPreference);
  const locale = resolveLocale(
    preference,
    getLocales().map((l) => l.languageTag),
  );

  useEffect(() => applyDirection(locale), [locale]);

  const setPreference = useCallback((next: LocalePreference) => {
    if (next === "system") storage.remove(keys.locale);
    else storage.set(keys.locale, next);
    setPreferenceState(next);
  }, []);

  const value = useMemo<I18n>(
    () => ({
      locale,
      preference,
      rtl: isRtl(locale),
      t: (key, values) => translate(locale, key, values),
      setPreference,
    }),
    [locale, preference, setPreference],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  const context = useContext(I18nContext);
  if (!context) throw new Error("useI18n needs an I18nProvider.");
  return context;
}
