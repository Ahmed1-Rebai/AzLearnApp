import { ChevronLeft, ChevronRight } from "@/components/icons";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useI18n } from "@/i18n/provider";
import { useTheme } from "@/theme/provider";
import { radius, space, touch } from "@/theme/tokens";
import { Text } from "./text";

type Props = {
  title: string;
  subtitle?: string | null;
  leading?: ReactNode;
  trailing?: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  selected?: boolean;
};

// A row in a grouped list. Rows that open something point the way the reader reads.
export function ListRow({
  title,
  subtitle,
  leading,
  trailing,
  onPress,
  accessibilityLabel,
  accessibilityHint,
  selected,
}: Props) {
  const { rtl } = useI18n();
  const { colors } = useTheme();
  const Chevron = rtl ? ChevronLeft : ChevronRight;
  const body = (
    <View style={styles.row}>
      {leading}
      <View style={styles.text}>
        <Text variant="body" numberOfLines={2}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="meta" tone="text2" numberOfLines={3}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {trailing ?? (onPress ? <Chevron size={20} color={colors.text3} aria-hidden /> : null)}
    </View>
  );
  if (!onPress) return <View style={styles.pad}>{body}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? [title, subtitle].filter(Boolean).join(", ")}
      accessibilityHint={accessibilityHint}
      accessibilityState={selected === undefined ? undefined : { selected }}
      onPress={onPress}
      style={({ pressed }) => [styles.pad, pressed && { backgroundColor: colors.surface2 }]}
    >
      {body}
    </Pressable>
  );
}

export function Group({ title, children }: { title?: string; children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={styles.group}>
      {title ? (
        <Text variant="label" tone="text2" accessibilityRole="header">
          {title}
        </Text>
      ) : null}
      <View style={[styles.card, { backgroundColor: colors.bg, borderColor: colors.border }]}>
        {children}
      </View>
    </View>
  );
}

export function Divider() {
  const { colors } = useTheme();
  return (
    <View
      style={{
        height: StyleSheet.hairlineWidth,
        backgroundColor: colors.border,
        marginStart: space[4],
      }}
    />
  );
}

const styles = StyleSheet.create({
  pad: {
    minHeight: touch.min + 12,
    paddingHorizontal: space[4],
    paddingVertical: space[3],
    justifyContent: "center",
  },
  row: { flexDirection: "row", alignItems: "center", gap: space[3] },
  text: { flex: 1, gap: 2 },
  group: { gap: space[2] },
  card: { borderWidth: 1, borderRadius: radius.lg, overflow: "hidden" },
});
