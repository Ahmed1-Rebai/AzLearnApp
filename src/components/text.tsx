import { Text as NativeText, type TextProps } from "react-native";
import { useI18n } from "@/i18n/provider";
import { useTheme } from "@/theme/provider";
import { textStyle, type Colors, type TypeToken } from "@/theme/tokens";

type Props = TextProps & {
  variant?: TypeToken;
  tone?: keyof Pick<
    Colors,
    | "text"
    | "text2"
    | "text3"
    | "primaryText"
    | "danger"
    | "success"
    | "onPrimary"
    | "onBrand"
    | "accentText"
  >;
};

// Type follows the reader's script: Plex Sans Arabic a little larger, with taller lines. System text size is honoured,
// up to twice the base size so layouts still hold.
export function Text({ variant = "body", tone = "text", style, ...rest }: Props) {
  const { rtl } = useI18n();
  const { colors } = useTheme();
  const heading = variant === "display" || variant === "h1" || variant === "h2" || variant === "h3";
  return (
    <NativeText
      maxFontSizeMultiplier={2}
      accessibilityRole={heading ? "header" : undefined}
      {...rest}
      style={[
        textStyle(variant, rtl),
        { color: colors[tone], textAlign: "auto", writingDirection: rtl ? "rtl" : "ltr" },
        style,
      ]}
    />
  );
}
