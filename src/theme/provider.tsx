import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { Appearance, useColorScheme } from "react-native";
import { keys, storage } from "@/data/storage";
import { themeColors } from "./center-theme";
import type { ColorScheme, Colors } from "./tokens";

export type AppearancePreference = ColorScheme | "system";

type Theme = { scheme: ColorScheme; colors: Colors; brandColor: string | null };

type AppearanceSettings = {
  preference: AppearancePreference;
  setPreference: (preference: AppearancePreference) => void;
};

const AppearanceContext = createContext<AppearanceSettings | null>(null);
const ThemeContext = createContext<Theme | null>(null);

function readAppearance(): AppearancePreference {
  const saved = storage.getString(keys.appearance);
  return saved === "light" || saved === "dark" ? saved : "system";
}

export function AppearanceProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] = useState<AppearancePreference>(readAppearance);
  const setPreference = useCallback((next: AppearancePreference) => {
    if (next === "system") storage.remove(keys.appearance);
    else storage.set(keys.appearance, next);
    // Native pickers, alerts and the status bar follow the same choice.
    Appearance.setColorScheme(next === "system" ? "unspecified" : next);
    setPreferenceState(next);
  }, []);
  const value = useMemo(() => ({ preference, setPreference }), [preference, setPreference]);
  return <AppearanceContext.Provider value={value}>{children}</AppearanceContext.Provider>;
}

export function useAppearance(): AppearanceSettings {
  const context = useContext(AppearanceContext);
  if (!context) throw new Error("useAppearance needs an AppearanceProvider.");
  return context;
}

// AZ-Learn's colours outside a center, the center's own action colour inside it.
export function ThemeProvider({
  brandColor = null,
  children,
}: {
  brandColor?: string | null;
  children: ReactNode;
}) {
  const { preference } = useAppearance();
  const system = useColorScheme();
  const scheme: ColorScheme =
    preference === "system" ? (system === "dark" ? "dark" : "light") : preference;
  const value = useMemo(
    () => ({ scheme, colors: themeColors(scheme, brandColor), brandColor }),
    [scheme, brandColor],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme needs a ThemeProvider.");
  return context;
}
