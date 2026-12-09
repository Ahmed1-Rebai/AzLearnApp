import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { ArrowLeftRight, LogOut, MonitorSmartphone } from "@/components/icons";
import { useState } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { useActiveAccount } from "@/accounts/active";
import { accountQueryKey, useAccounts } from "@/accounts/provider";
import { call } from "@/api/client";
import { Button } from "@/components/button";
import { CenterHeader } from "@/components/center-header";
import { Choice } from "@/components/choice";
import { Divider, Group, ListRow } from "@/components/list-row";
import { Screen } from "@/components/screen";
import { Text } from "@/components/text";
import { APP_VERSION } from "@/config";
import type { LocalePreference } from "@/i18n/locale";
import type { MessageKey } from "@/i18n/messages";
import { useI18n } from "@/i18n/provider";
import { useAppearance, useTheme, type AppearancePreference } from "@/theme/provider";
import { space } from "@/theme/tokens";

const ROLES = new Set(["admin", "instructor", "trainee"]);

export default function AccountScreen() {
  const { account, client } = useActiveAccount();
  const { signOut } = useAccounts();
  const { t, locale, preference, setPreference } = useI18n();
  const appearance = useAppearance();
  const { colors } = useTheme();
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);
  const me = useQuery({
    queryKey: [...accountQueryKey(account.id), "me"],
    queryFn: ({ signal }) => call(client.GET("/api/v1/auth/me", { signal })),
  });
  const roles = (me.data?.heldRoles ?? me.data?.roles ?? [])
    .filter((r) => ROLES.has(r))
    .map((r) => t(`app.account.roles.${r}` as MessageKey));

  const changeLanguage = (next: LocalePreference) => setPreference(next);

  return (
    <Screen edges={["top"]} surface="surface">
      <CenterHeader account={account} title={t("app.account.title")} />
      <Group title={t("app.account.profile")}>
        <ListRow
          title={me.data?.fullName ?? account.displayName ?? account.email}
          subtitle={[
            t("app.account.signedInAs", { email: me.data?.email ?? account.email }),
            roles.length
              ? t("app.account.roleList", { roles: roles.join(locale === "ar" ? "، " : ", ") })
              : null,
          ]
            .filter(Boolean)
            .join("\n")}
        />
      </Group>
      <Choice<LocalePreference>
        title={t("app.account.language")}
        value={preference}
        onChange={changeLanguage}
        options={[
          { value: "system", label: t("app.account.languageSystem") },
          { value: "ar", label: t("app.account.languageArabic") },
          { value: "en", label: t("app.account.languageEnglish") },
        ]}
      />
      {Platform.OS === "web" ? null : (
        <Text variant="meta" tone="text2" style={styles.note}>
          {t("app.account.restartNote")}
        </Text>
      )}
      <Choice<AppearancePreference>
        title={t("app.account.appearance")}
        value={appearance.preference}
        onChange={appearance.setPreference}
        options={[
          { value: "system", label: t("app.account.appearanceSystem") },
          { value: "light", label: t("common.themeLight") },
          { value: "dark", label: t("common.themeDark") },
        ]}
      />
      <Group>
        <ListRow
          title={t("app.account.sessions")}
          leading={<MonitorSmartphone size={20} color={colors.text2} aria-hidden />}
          onPress={() => router.push("/sessions")}
        />
        <Divider />
        <ListRow
          title={t("app.account.switchCenter")}
          leading={<ArrowLeftRight size={20} color={colors.text2} aria-hidden />}
          onPress={() => router.push("/switch-center")}
        />
      </Group>
      <Button
        variant="secondary"
        label={t("app.account.signOutHere")}
        loading={leaving}
        icon={<LogOut size={20} color={colors.text} aria-hidden />}
        onPress={() => {
          setLeaving(true);
          // Leave the center first so its layout does not read the sign-out as an ended session.
          router.replace({
            pathname: "/sign-in",
            params: { key: account.center.slug, account: account.id },
          });
          void signOut(account.id);
        }}
      />
      <View style={styles.footer}>
        <Text variant="meta" tone="text3">
          {t("app.account.app", { version: APP_VERSION })}
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  note: { marginTop: -space[4] },
  footer: { alignItems: "center", paddingBottom: space[4] },
});
