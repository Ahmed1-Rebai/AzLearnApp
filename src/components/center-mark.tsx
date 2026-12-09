import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";
import type { CenterProfile } from "@/accounts/model";
import { useI18n } from "@/i18n/provider";
import { pickText } from "@/i18n/locale";
import { useTheme } from "@/theme/provider";
import { themeColors } from "@/theme/center-theme";
import { media, radius } from "@/theme/tokens";
import { Text } from "./text";

// The center's logo, or its initial on its own colour when it has none.
export function CenterMark({
  center,
  size = 48,
  framed = false,
}: {
  center: CenterProfile;
  size?: number;
  framed?: boolean;
}) {
  const { locale } = useI18n();
  const { scheme, colors } = useTheme();
  const name = pickText(center.name, locale, center.slug);
  if (center.logoUrl) {
    return (
      <View
        style={[
          styles.box,
          {
            width: size,
            height: size,
            borderColor: colors.border,
            backgroundColor: media.logoGround,
          },
        ]}
      >
        <Image
          source={{ uri: center.logoUrl }}
          style={styles.image}
          contentFit="contain"
          accessibilityIgnoresInvertColors
          aria-hidden
        />
      </View>
    );
  }
  const own = themeColors(scheme, center.brandColor);
  return (
    <View
      style={[
        styles.box,
        {
          width: size,
          height: size,
          borderColor: framed ? colors.onBrand : own.primary,
          backgroundColor: own.primary,
        },
      ]}
      aria-hidden
    >
      <Text
        variant={size >= 48 ? "h2" : "label"}
        style={{ color: own.onPrimary }}
        maxFontSizeMultiplier={1}
      >
        {Array.from(name.trim())[0]?.toUpperCase() ?? "?"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  image: { width: "86%", height: "86%" },
});
