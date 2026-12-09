import { useRouter } from "expo-router";
import { GraduationCap, Languages, QrCode, Search } from "@/components/icons";
import { StyleSheet, View } from "react-native";
import { useAccounts } from "@/accounts/provider";
import { Button } from "@/components/button";
import { Screen } from "@/components/screen";
import { Text } from "@/components/text";
import { useI18n } from "@/i18n/provider";
import { useTheme } from "@/theme/provider";
import { radius, space } from "@/theme/tokens";

export default function Welcome() {
  const { t, locale, setPreference } = useI18n();
  const { colors } = useTheme();
  const { state } = useAccounts();
  const router = useRouter();
  return (
    <Screen
      width="form"
      footer={
        <View style={styles.actions}>
          <Button
            label={t("app.welcome.find")}
            icon={<Search size={20} color={colors.onPrimary} aria-hidden />}
            onPress={() => router.push("/find-center")}
          />
          <Button
            variant="secondary"
            label={t("app.welcome.haveLink")}
            icon={<QrCode size={20} color={colors.text} aria-hidden />}
            onPress={() => router.push({ pathname: "/find-center", params: { mode: "link" } })}
          />
          {state.accounts.length > 0 ? (
            <Button
              variant="ghost"
              label={t("app.switch.title")}
              onPress={() => router.push("/switch-center")}
            />
          ) : null}
        </View>
      }
    >
      <View style={styles.top}>
        <View style={styles.brand}>
          <View style={[styles.logo, { backgroundColor: colors.primary }]}>
            <GraduationCap size={22} color={colors.onPrimary} aria-hidden />
          </View>
          <Text variant="h3" accessibilityRole="text">
            {t("common.brandName")}
          </Text>
        </View>
        <Button
          variant="ghost"
          label={t("app.welcome.language")}
          accessibilityLabel={t("app.welcome.languageLabel")}
          icon={<Languages size={18} color={colors.primaryText} aria-hidden />}
          onPress={() => setPreference(locale === "ar" ? "en" : "ar")}
        />
      </View>
      <View style={styles.hero}>
        <Text variant="display">{t("app.welcome.title")}</Text>
        <Text tone="text2">{t("app.welcome.body")}</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space[3],
  },
  brand: { flexDirection: "row", alignItems: "center", gap: space[2] },
  logo: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  hero: { flexGrow: 1, justifyContent: "center", gap: space[3], paddingVertical: space[10] },
  actions: { gap: space[2] },
});
