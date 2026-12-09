import { Redirect } from "expo-router";
import { Tabs } from "expo-router/tabs";
import { Bell, BookOpen, UserRound } from "@/components/icons";
import { useAccounts } from "@/accounts/provider";
import { useReducedMotion } from "@/components/motion";
import { useI18n } from "@/i18n/provider";
import { useTheme } from "@/theme/provider";
import { textStyle } from "@/theme/tokens";

export default function CenterLayout() {
  const { active } = useAccounts();
  const { t, rtl } = useI18n();
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  if (!active) return <Redirect href="/welcome" />;
  // Only this account signs in again; the others on the phone keep their sessions.
  if (active.needsSignIn)
    return (
      <Redirect
        href={{
          pathname: "/sign-in",
          params: { key: active.center.slug, account: active.id, expired: "1" },
        }}
      />
    );
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: reduced ? "none" : "fade",
        tabBarActiveTintColor: colors.primaryText,
        tabBarInactiveTintColor: colors.text2,
        tabBarStyle: { backgroundColor: colors.bg, borderTopColor: colors.border, minHeight: 56 },
        tabBarLabelStyle: textStyle("meta", rtl),
        tabBarAllowFontScaling: true,
        sceneStyle: { backgroundColor: colors.surface },
      }}
    >
      <Tabs.Screen
        name="courses"
        options={{
          title: t("app.tabs.courses"),
          tabBarIcon: ({ color, size }) => <BookOpen color={color} size={size} aria-hidden />,
        }}
      />
      <Tabs.Screen
        name="notifications"
        options={{
          title: t("app.tabs.notifications"),
          tabBarIcon: ({ color, size }) => <Bell color={color} size={size} aria-hidden />,
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: t("app.tabs.account"),
          tabBarIcon: ({ color, size }) => <UserRound color={color} size={size} aria-hidden />,
        }}
      />
    </Tabs>
  );
}
