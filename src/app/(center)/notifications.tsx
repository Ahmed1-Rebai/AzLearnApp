import { useQuery } from "@tanstack/react-query";
import * as WebBrowser from "expo-web-browser";
import { Bell } from "@/components/icons";
import { RefreshControl, StyleSheet, View } from "react-native";
import { useActiveAccount } from "@/accounts/active";
import { accountQueryKey } from "@/accounts/provider";
import { call } from "@/api/client";
import { CenterHeader } from "@/components/center-header";
import { Divider, Group, ListRow } from "@/components/list-row";
import { Screen } from "@/components/screen";
import { EmptyState, ErrorState, LoadingState } from "@/components/states";
import { Text } from "@/components/text";
import { centerWebUrl } from "@/center/link";
import { intlLocale } from "@/i18n/locale";
import { useI18n } from "@/i18n/provider";
import { useTheme } from "@/theme/provider";
import { radius, space } from "@/theme/tokens";

export default function Notifications() {
  const { account, client } = useActiveAccount();
  const { t, locale } = useI18n();
  const { colors } = useTheme();
  const page = useQuery({
    queryKey: [...accountQueryKey(account.id), "notifications"],
    queryFn: ({ signal }) =>
      call(client.GET("/api/v1/notifications", { params: { query: { limit: 30 } }, signal })),
  });
  const settings = () =>
    void WebBrowser.openBrowserAsync(
      centerWebUrl(account.center.host, locale, "/learn/notifications"),
    );
  const when = new Intl.DateTimeFormat(intlLocale(locale), {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <Screen
      edges={["top"]}
      surface="surface"
      refreshControl={
        <RefreshControl
          refreshing={page.isRefetching}
          onRefresh={() => void page.refetch()}
          tintColor={colors.primary}
        />
      }
    >
      <CenterHeader account={account} title={t("notifications.title")} />
      {page.isPending ? (
        <LoadingState label={t("notifications.loading")} />
      ) : page.isError && !page.data ? (
        <ErrorState error={page.error} onRetry={() => void page.refetch()} />
      ) : page.data.items.length === 0 ? (
        <EmptyState
          icon={<Bell size={26} color={colors.primaryText} aria-hidden />}
          title={t("notifications.emptyTitle")}
          body={t("notifications.emptyBody")}
          action={{ label: t("app.notifications.emptyAction"), onPress: settings }}
        />
      ) : (
        <View style={styles.list}>
          {Number(page.data.unread) > 0 ? (
            <Text variant="label" tone="text2">
              {t("app.notifications.unreadCount", { count: Number(page.data.unread) })}
            </Text>
          ) : null}
          <Group>
            {page.data.items.map((n, i) => (
              <View key={n.id}>
                {i > 0 ? <Divider /> : null}
                <ListRow
                  title={n.title}
                  subtitle={`${n.body}\n${when.format(new Date(n.createdAt))}`}
                  accessibilityLabel={[n.readAt ? null : t("notifications.unread"), n.title, n.body]
                    .filter(Boolean)
                    .join(", ")}
                  leading={
                    <View
                      style={[
                        styles.dot,
                        { backgroundColor: n.readAt ? "transparent" : colors.primary },
                      ]}
                      aria-hidden
                    />
                  }
                />
              </View>
            ))}
          </Group>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: space[2] },
  dot: { width: 10, height: 10, borderRadius: radius.full },
});
