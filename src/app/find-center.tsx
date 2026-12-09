import { useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { QrCode, SearchX } from "@/components/icons";
import { useEffect, useRef, useState } from "react";
import { Platform, StyleSheet, View, type TextInputInstance } from "react-native";
import { call, platformClient } from "@/api/client";
import { ApiError } from "@/api/problems";
import { Button } from "@/components/button";
import { CenterMark } from "@/components/center-mark";
import { Divider, Group, ListRow } from "@/components/list-row";
import { useProblemText } from "@/components/problem";
import { Screen } from "@/components/screen";
import { EmptyState, ErrorState, LoadingState } from "@/components/states";
import { Text } from "@/components/text";
import { TextField } from "@/components/text-field";
import { TopBar } from "@/components/top-bar";
import { MIN_QUERY, toProfile } from "@/center/directory";
import { lookupKey, useCenterSearch } from "@/center/queries";
import { pickText } from "@/i18n/locale";
import { useI18n } from "@/i18n/provider";
import { useTheme } from "@/theme/provider";
import { space } from "@/theme/tokens";

function useDebounced(value: string, ms: number): string {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(timer);
  }, [value, ms]);
  return debounced;
}

export default function FindCenter() {
  const { t, locale } = useI18n();
  const { colors } = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const problemText = useProblemText();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const [text, setText] = useState("");
  const query = useDebounced(text, 300);
  const search = useCenterSearch(query);
  const [link, setLink] = useState("");
  const [linkError, setLinkError] = useState<string | null>(null);
  const [opening, setOpening] = useState(false);
  const linkField = useRef<TextInputInstance>(null);

  useEffect(() => {
    if (mode === "link") linkField.current?.focus();
  }, [mode]);

  const open = (slug: string) => router.push({ pathname: "/sign-in", params: { key: slug } });

  const openLink = async () => {
    const key = lookupKey(link);
    if (!key) {
      setLinkError(t("app.find.linkInvalid"));
      return;
    }
    setLinkError(null);
    setOpening(true);
    try {
      const client = platformClient(() => locale);
      const listing = await queryClient.fetchQuery({
        queryKey: ["center", key],
        queryFn: () =>
          call(client.GET("/api/v1/platform/public/centers/{key}", { params: { path: { key } } })),
      });
      queryClient.setQueryData(["center", listing.slug], listing);
      open(listing.slug);
    } catch (error) {
      setLinkError(
        error instanceof ApiError && error.status === 404
          ? t("app.find.linkNotFound")
          : problemText(error),
      );
    } finally {
      setOpening(false);
    }
  };

  const typed = query.trim();
  const results = search.data ?? [];
  return (
    <Screen width="form">
      <TopBar title={t("app.find.title")} />
      <View style={styles.section}>
        <TextField
          label={t("app.find.searchLabel")}
          placeholder={t("app.find.searchPlaceholder")}
          hint={t("app.find.searchHint")}
          value={text}
          onChangeText={setText}
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
          autoFocus={mode !== "link"}
          accessibilityRole="search"
        />
        {typed.length < MIN_QUERY ? null : search.isPending ? (
          <LoadingState label={t("app.find.searching")} />
        ) : search.isError ? (
          <ErrorState error={search.error} onRetry={() => void search.refetch()} />
        ) : results.length === 0 ? (
          <EmptyState
            icon={<SearchX size={26} color={colors.primaryText} aria-hidden />}
            title={t("app.find.noResults", { query: typed })}
          />
        ) : (
          <View style={styles.section}>
            <Text variant="meta" tone="text2" accessibilityLiveRegion="polite">
              {t("app.find.results", { count: results.length })}
            </Text>
            <Group>
              {results.map((c, i) => {
                const name = pickText(c.name, locale, c.slug);
                return (
                  <View key={c.id}>
                    {i > 0 ? <Divider /> : null}
                    <ListRow
                      title={name}
                      subtitle={c.host}
                      leading={<CenterMark center={toProfile(c)} size={40} />}
                      accessibilityHint={t("app.find.resultHint", { center: name })}
                      onPress={() => open(c.slug)}
                    />
                  </View>
                );
              })}
            </Group>
          </View>
        )}
      </View>
      <View style={[styles.section, styles.link, { borderTopColor: colors.border }]}>
        <Text variant="h3">{t("app.find.linkTitle")}</Text>
        <TextField
          ref={linkField}
          ltr
          label={t("app.find.linkLabel")}
          placeholder={t("app.find.linkPlaceholder")}
          hint={t("app.find.linkHint")}
          error={linkError}
          value={link}
          onChangeText={(v) => {
            setLink(v);
            setLinkError(null);
          }}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          returnKeyType="go"
          onSubmitEditing={() => void openLink()}
        />
        <Button
          label={t("app.find.linkSubmit")}
          loading={opening}
          onPress={() => void openLink()}
        />
        {Platform.OS === "web" ? null : (
          <Button
            variant="secondary"
            label={t("app.find.scan")}
            icon={<QrCode size={20} color={colors.text} aria-hidden />}
            onPress={() => router.push("/scan")}
          />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: space[3] },
  link: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: space[6] },
});
