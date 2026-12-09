import { IBMPlexSans_400Regular } from "@expo-google-fonts/ibm-plex-sans/400Regular";
import { IBMPlexSans_500Medium } from "@expo-google-fonts/ibm-plex-sans/500Medium";
import { IBMPlexSans_600SemiBold } from "@expo-google-fonts/ibm-plex-sans/600SemiBold";
import { IBMPlexSansArabic_400Regular } from "@expo-google-fonts/ibm-plex-sans-arabic/400Regular";
import { IBMPlexSansArabic_500Medium } from "@expo-google-fonts/ibm-plex-sans-arabic/500Medium";
import { IBMPlexSansArabic_600SemiBold } from "@expo-google-fonts/ibm-plex-sans-arabic/600SemiBold";
import { useFonts } from "expo-font";
import { SplashScreen, Stack, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AccountsProvider, useAccounts } from "@/accounts/provider";
import { useReducedMotion } from "@/components/motion";
import { QueryProvider, useIsRestoring } from "@/data/query";
import { I18nProvider } from "@/i18n/provider";
import { AppearanceProvider, ThemeProvider, useTheme } from "@/theme/provider";

void SplashScreen.preventAutoHideAsync();

const CENTER_ROUTES = new Set(["(center)", "sessions", "switch-center"]);

export default function RootLayout() {
  const [loaded, error] = useFonts({
    IBMPlexSans_400Regular,
    IBMPlexSans_500Medium,
    IBMPlexSans_600SemiBold,
    IBMPlexSansArabic_400Regular,
    IBMPlexSansArabic_500Medium,
    IBMPlexSansArabic_600SemiBold,
  });
  return (
    <SafeAreaProvider>
      <QueryProvider>
        <I18nProvider>
          <AppearanceProvider>
            <AccountsProvider>
              <CenterTheme>
                <Navigator fontsReady={loaded || !!error} />
              </CenterTheme>
            </AccountsProvider>
          </AppearanceProvider>
        </I18nProvider>
      </QueryProvider>
    </SafeAreaProvider>
  );
}

// Inside a center the app takes its colour; outside it (welcome, search, another center's sign-in) it is AZ-Learn's.
function CenterTheme({ children }: { children: React.ReactNode }) {
  const { active } = useAccounts();
  const segments = useSegments();
  const inside = CENTER_ROUTES.has(segments[0] ?? "");
  return (
    <ThemeProvider brandColor={inside ? (active?.center.brandColor ?? null) : null}>
      {children}
    </ThemeProvider>
  );
}

function Navigator({ fontsReady }: { fontsReady: boolean }) {
  const { ready } = useAccounts();
  const restoring = useIsRestoring();
  const { scheme, colors } = useTheme();
  const reduced = useReducedMotion();
  const shown = fontsReady && ready && !restoring;

  useEffect(() => {
    if (shown) void SplashScreen.hideAsync();
  }, [shown]);

  if (!shown) return null;
  return (
    <>
      <StatusBar style={scheme === "dark" ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: reduced ? "none" : "default",
          contentStyle: { backgroundColor: colors.bg },
        }}
      />
    </>
  );
}
