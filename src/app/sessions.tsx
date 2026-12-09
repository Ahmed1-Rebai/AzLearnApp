import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Redirect, useRouter } from "expo-router";
import { Globe, Smartphone } from "@/components/icons";
import { useState } from "react";
import { RefreshControl, StyleSheet, View } from "react-native";
import { accountQueryKey, useAccounts } from "@/accounts/provider";
import type { Account } from "@/accounts/model";
import { call, type ApiClient, type Schemas } from "@/api/client";
import { Button } from "@/components/button";
import { ConfirmDialog } from "@/components/confirm";
import { Divider, Group, ListRow } from "@/components/list-row";
import { useProblemText } from "@/components/problem";
import { Screen } from "@/components/screen";
import { ErrorState, LoadingState } from "@/components/states";
import { Text } from "@/components/text";
import { TopBar } from "@/components/top-bar";
import { intlLocale, pickText } from "@/i18n/locale";
import { useI18n } from "@/i18n/provider";
import { useTheme } from "@/theme/provider";
import { space } from "@/theme/tokens";

export default function SessionsRoute() {
  const { active, clientFor } = useAccounts();
  if (!active || active.needsSignIn) return <Redirect href="/" />;
  return <Sessions account={active} client={clientFor(active)} />;
}

const PLATFORMS: Record<string, string> = { android: "Android", ios: "iOS" };

function Sessions({ account, client }: { account: Account; client: ApiClient }) {
  const { t, locale } = useI18n();
  const { colors } = useTheme();
  const { signOut } = useAccounts();
  const router = useRouter();
  const queryClient = useQueryClient();
  const problemText = useProblemText();
  const [confirming, setConfirming] = useState(false);
  const key = [...accountQueryKey(account.id), "sessions"];
  const sessions = useQuery({
    queryKey: key,
    queryFn: ({ signal }) => call(client.GET("/api/v1/auth/sessions", { signal })),
  });
  const when = new Intl.DateTimeFormat(intlLocale(locale), {
    dateStyle: "medium",
    timeStyle: "short",
  });

  const revoke = useMutation({
    mutationFn: (id: string) =>
      call(client.DELETE("/api/v1/auth/sessions/{id}", { params: { path: { id } } })),
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  // Every other session first, then this phone's own, so nothing is left behind if the phone goes offline halfway.
  const everywhere = useMutation({
    mutationFn: async () => {
      const others = (sessions.data ?? []).filter((s) => !s.current);
      for (const s of others)
        await call(
          client.DELETE("/api/v1/auth/sessions/{id}", { params: { path: { id: s.id } } }),
        ).catch(() => undefined);
    },
    onSuccess: () => {
      setConfirming(false);
      router.replace({
        pathname: "/sign-in",
        params: { key: account.center.slug, account: account.id },
      });
      void signOut(account.id);
    },
  });

  const label = (s: Schemas["AuthSessionView"]) =>
    s.deviceName
      ? [s.deviceName, PLATFORMS[s.devicePlatform ?? ""]].filter(Boolean).join(" · ")
      : t("app.sessions.browser");

  const center = pickText(account.center.name, locale, account.center.slug);
  return (
    <Screen
      surface="surface"
      refreshControl={
        <RefreshControl
          refreshing={sessions.isRefetching}
          onRefresh={() => void sessions.refetch()}
          tintColor={colors.primary}
        />
      }
    >
      <TopBar title={t("app.sessions.title")} />
      <Text tone="text2">{t("account.sessionsNote")}</Text>
      {sessions.isPending ? (
        <LoadingState />
      ) : sessions.isError ? (
        <ErrorState error={sessions.error} onRetry={() => void sessions.refetch()} />
      ) : (
        <Group>
          {sessions.data.map((s, i) => {
            const Icon = s.deviceName ? Smartphone : Globe;
            const seen = t("account.lastSeen", { when: when.format(new Date(s.lastSeenAt)) });
            return (
              <View key={s.id}>
                {i > 0 ? <Divider /> : null}
                <ListRow
                  title={label(s)}
                  subtitle={
                    s.current
                      ? t("account.thisDevice")
                      : [seen, s.deviceName ? null : s.userAgent].filter(Boolean).join("\n")
                  }
                  leading={<Icon size={22} color={colors.text2} aria-hidden />}
                  trailing={
                    s.current ? undefined : (
                      <Button
                        variant="ghost"
                        label={t("account.signOutDevice")}
                        accessibilityLabel={t("account.signOutDeviceNamed", { when: seen })}
                        loading={revoke.isPending && revoke.variables === s.id}
                        onPress={() => revoke.mutate(s.id)}
                      />
                    )
                  }
                />
              </View>
            );
          })}
        </Group>
      )}
      {sessions.data && sessions.data.every((s) => s.current) ? (
        <Text tone="text2">{t("app.sessions.empty")}</Text>
      ) : null}
      {revoke.isError ? (
        <Text tone="danger" accessibilityRole="alert">
          {problemText(revoke.error)}
        </Text>
      ) : null}
      <View style={styles.actions}>
        <Button
          variant="destructive"
          label={t("app.account.signOutEverywhere")}
          onPress={() => setConfirming(true)}
        />
      </View>
      <ConfirmDialog
        visible={confirming}
        title={t("app.account.signOutEverywhere")}
        body={t("app.account.signOutEverywhereBody", { center })}
        confirmLabel={t("app.account.signOutEverywhereConfirm")}
        busy={everywhere.isPending}
        onConfirm={() => everywhere.mutate()}
        onCancel={() => setConfirming(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  actions: { gap: space[2] },
});
