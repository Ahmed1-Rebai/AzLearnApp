import { forwardRef, useState } from "react";
import {
  StyleSheet,
  TextInput,
  View,
  type TextInputInstance,
  type TextInputProps,
} from "react-native";
import { useI18n } from "@/i18n/provider";
import { useTheme } from "@/theme/provider";
import { radius, space, textStyle, touch } from "@/theme/tokens";
import { Text } from "./text";

type Props = TextInputProps & {
  label: string;
  hint?: string;
  error?: string | null;
  // Emails, links and codes read left to right on Arabic screens too, aligned to the start.
  ltr?: boolean;
};

export const TextField = forwardRef<TextInputInstance, Props>(function TextField(
  { label, hint, error, ltr = false, style, ...rest },
  ref,
) {
  const { colors } = useTheme();
  const { rtl } = useI18n();
  const [focused, setFocused] = useState(false);
  const describedBy = error ?? hint;
  return (
    <View style={styles.field}>
      <Text variant="label">{label}</Text>
      <TextInput
        ref={ref}
        accessibilityLabel={label}
        accessibilityHint={describedBy ?? undefined}
        placeholderTextColor={colors.text3}
        maxFontSizeMultiplier={2}
        onFocus={(e) => {
          setFocused(true);
          rest.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          rest.onBlur?.(e);
        }}
        {...rest}
        style={[
          textStyle("body", rtl && !ltr),
          styles.input,
          {
            color: colors.text,
            backgroundColor: colors.bg,
            borderColor: error ? colors.danger : focused ? colors.focus : colors.borderStrong,
            borderWidth: focused || error ? 2 : 1,
            writingDirection: ltr ? "ltr" : rtl ? "rtl" : "ltr",
            textAlign: rtl ? "right" : "left",
          },
          style,
        ]}
      />
      {error ? (
        <Text variant="meta" tone="danger" accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : hint ? (
        <Text variant="meta" tone="text2">
          {hint}
        </Text>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  field: { gap: space[1] },
  input: {
    minHeight: touch.min + 4,
    borderRadius: radius.md,
    paddingHorizontal: space[3],
    paddingVertical: space[2],
  },
});
