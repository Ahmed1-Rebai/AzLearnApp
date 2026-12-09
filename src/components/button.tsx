import { ActivityIndicator, Pressable, StyleSheet, View, type PressableProps } from "react-native";
import { useTheme } from "@/theme/provider";
import { radius, space, touch } from "@/theme/tokens";
import { Text } from "./text";

type Variant = "primary" | "secondary" | "ghost" | "destructive";

type Props = Omit<PressableProps, "children"> & {
  label: string;
  variant?: Variant;
  loading?: boolean;
  icon?: React.ReactNode;
};

export function Button({
  label,
  variant = "primary",
  loading = false,
  disabled,
  icon,
  style,
  ...rest
}: Props) {
  const { colors } = useTheme();
  const off = disabled || loading;
  const fill =
    variant === "primary"
      ? colors.primary
      : variant === "destructive"
        ? colors.danger
        : "transparent";
  const ink =
    variant === "primary"
      ? colors.onPrimary
      : variant === "destructive"
        ? colors.bg
        : variant === "ghost"
          ? colors.primaryText
          : colors.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!off, busy: loading }}
      disabled={off}
      hitSlop={4}
      style={(state) => [
        styles.base,
        {
          backgroundColor: state.pressed && variant === "primary" ? colors.primaryHover : fill,
          borderColor: variant === "secondary" ? colors.borderStrong : fill,
          opacity: off ? 0.6 : state.pressed && variant !== "primary" ? 0.75 : 1,
        },
        typeof style === "function" ? style(state) : style,
      ]}
      {...rest}
    >
      <View style={styles.row}>
        {loading ? <ActivityIndicator color={ink} /> : icon}
        <Text variant="label" style={{ color: ink }} numberOfLines={2}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: touch.min,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: space[4],
    paddingVertical: space[2],
    justifyContent: "center",
  },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: space[2] },
});
