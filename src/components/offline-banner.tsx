import { WifiOff } from "@/components/icons";
import { StyleSheet, View } from "react-native";
import { useOnline } from "@/data/query";
import { useI18n } from "@/i18n/provider";
import { useTheme } from "@/theme/provider";
import { space } from "@/theme/tokens";
import { Text } from "./text";

export function OfflineBanner() {
  const online = useOnline();
  const { t } = useI18n();
  const { colors } = useTheme();
  if (online) return null;
  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[
        styles.banner,
        { backgroundColor: colors.warningSoft, borderBottomColor: colors.border },
      ]}
    >
      <WifiOff size={18} color={colors.warning} aria-hidden />
      <Text variant="meta" style={[styles.text, { color: colors.text }]}>
        {t("app.offline.banner")}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: space[2],
    paddingHorizontal: space[4],
    paddingVertical: space[2],
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  text: { flex: 1 },
});
