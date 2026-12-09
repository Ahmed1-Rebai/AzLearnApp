import { ArrowLeft, ArrowRight } from "@/components/icons";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { useI18n } from "@/i18n/provider";
import { useTheme } from "@/theme/provider";
import { radius, space, touch } from "@/theme/tokens";
import { Text } from "./text";

// Back points to where the reader came from: left in English, right in Arabic.
export function TopBar({ title, onBack }: { title?: string; onBack?: () => void }) {
  const { t, rtl } = useI18n();
  const { colors } = useTheme();
  const router = useRouter();
  const Arrow = rtl ? ArrowRight : ArrowLeft;
  const back = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace("/")));
  return (
    <View style={styles.bar}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("app.find.back")}
        onPress={back}
        hitSlop={4}
        style={({ pressed }) => [
          styles.back,
          { backgroundColor: pressed ? colors.surface2 : "transparent" },
        ]}
      >
        <Arrow size={22} color={colors.text} aria-hidden />
      </Pressable>
      {title ? (
        <Text variant="h1" style={styles.title}>
          {title}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { gap: space[3], alignItems: "flex-start" },
  back: {
    width: touch.min,
    height: touch.min,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
    marginStart: -space[2],
  },
  title: { alignSelf: "stretch" },
});
