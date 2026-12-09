import { ArrowLeftRight } from "@/components/icons";
import { Pressable, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import type { Account } from "@/accounts/model";
import { pickText } from "@/i18n/locale";
import { useI18n } from "@/i18n/provider";
import { useTheme } from "@/theme/provider";
import { radius, space, touch } from "@/theme/tokens";
import { CenterMark } from "./center-mark";
import { Text } from "./text";

// The center owns the top of every tab: its logo and name on its own colour, with the way to another center.
export function CenterHeader({ account, title }: { account: Account; title: string }) {
  const { t, locale } = useI18n();
  const { colors } = useTheme();
  const router = useRouter();
  const name = pickText(account.center.name, locale, account.center.slug);
  return (
    <View style={styles.wrap}>
      <View style={[styles.band, { backgroundColor: colors.brandSurface }]}>
        <CenterMark center={account.center} size={40} framed />
        <Text variant="h3" style={[styles.name, { color: colors.onBrand }]} numberOfLines={2}>
          {name}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("app.account.switchCenter")}
          onPress={() => router.push("/switch-center")}
          hitSlop={8}
          style={({ pressed }) => [
            styles.switch,
            { borderColor: colors.onBrand, opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <ArrowLeftRight size={20} color={colors.onBrand} aria-hidden />
        </Pressable>
      </View>
      <Text variant="h1">{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space[5] },
  band: {
    flexDirection: "row",
    alignItems: "center",
    gap: space[3],
    padding: space[3],
    borderRadius: radius.lg,
  },
  name: { flex: 1 },
  switch: {
    width: touch.min,
    height: touch.min,
    borderRadius: radius.full,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
