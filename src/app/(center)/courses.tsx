import { useQuery } from "@tanstack/react-query";
import * as WebBrowser from "expo-web-browser";
import { BookOpen } from "@/components/icons";
import { RefreshControl, StyleSheet, View } from "react-native";
import { useActiveAccount } from "@/accounts/active";
import { accountQueryKey } from "@/accounts/provider";
import { call, type Schemas } from "@/api/client";
import { CenterHeader } from "@/components/center-header";
import { Divider, Group, ListRow } from "@/components/list-row";
import { Screen } from "@/components/screen";
import { EmptyState, ErrorState, LoadingState } from "@/components/states";
import { Text } from "@/components/text";
import { centerWebUrl } from "@/center/link";
import { pickText } from "@/i18n/locale";
import { useI18n } from "@/i18n/provider";
import { useTheme } from "@/theme/provider";
import { radius, space } from "@/theme/tokens";

export default function Courses() {
  const { account, client } = useActiveAccount();
  const { t, locale } = useI18n();
  const { colors } = useTheme();
  const courses = useQuery({
    queryKey: [...accountQueryKey(account.id), "courses"],
    queryFn: ({ signal }) => call(client.GET("/api/v1/learn/courses", { signal })),
  });
  const center = pickText(account.center.name, locale, account.center.slug);
  const openWeb = (path: string) =>
    void WebBrowser.openBrowserAsync(centerWebUrl(account.center.host, locale, path));

  return (
    <Screen
      edges={["top"]}
      surface="surface"
      refreshControl={
        <RefreshControl
          refreshing={courses.isRefetching}
          onRefresh={() => void courses.refetch()}
          tintColor={colors.primary}
        />
      }
    >
      <CenterHeader account={account} title={t("app.courses.title")} />
      {courses.isPending ? (
        <LoadingState />
      ) : courses.isError && !courses.data ? (
        <ErrorState error={courses.error} onRetry={() => void courses.refetch()} />
      ) : courses.data.length === 0 ? (
        <EmptyState
          icon={<BookOpen size={26} color={colors.primaryText} aria-hidden />}
          title={t("app.courses.emptyTitle")}
          body={t("app.courses.emptyBody", { center })}
          action={{ label: t("app.courses.emptyAction"), onPress: () => openWeb("") }}
        />
      ) : (
        <Group>
          {courses.data.map((course, i) => (
            <View key={course.id}>
              {i > 0 ? <Divider /> : null}
              <CourseRow course={course} onPress={() => openWeb(`/learn/courses/${course.id}`)} />
            </View>
          ))}
        </Group>
      )}
    </Screen>
  );
}

function CourseRow({ course, onPress }: { course: Schemas["LearnerCourse"]; onPress: () => void }) {
  const { t, locale } = useI18n();
  const { colors } = useTheme();
  const title = pickText(course.title, locale);
  const percent = course.progress ? Number(course.progress.lessonPercent) : 0;
  const status = percent > 0 ? t("app.courses.progress", { percent }) : t("app.courses.notStarted");
  return (
    <ListRow
      title={title}
      subtitle={`${t("app.courses.lessons", { count: Number(course.lessonCount) })} · ${status}`}
      accessibilityLabel={t("app.courses.openOnWeb", { course: title })}
      onPress={onPress}
      leading={
        <View
          style={[styles.meter, { backgroundColor: colors.surface2 }]}
          accessibilityRole="progressbar"
          accessibilityValue={{ min: 0, max: 100, now: percent }}
        >
          <Text variant="label" tone="primaryText" maxFontSizeMultiplier={1.3}>
            {percent}%
          </Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  meter: {
    width: 52,
    height: 52,
    borderRadius: radius.lg,
    alignItems: "center",
    justifyContent: "center",
    gap: space[1],
  },
});
