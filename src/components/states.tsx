import { AlertCircle } from "@/components/icons";
import type { ReactNode } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { useProblemText } from "@/components/problem";
import { useI18n } from "@/i18n/provider";
import { useTheme } from "@/theme/provider";
import { radius, space } from "@/theme/tokens";
import { Button } from "./button";
import { Text } from "./text";

type EmptyProps = {
  icon: ReactNode;
  title: string;
  body?: string;
  action?: { label: string; onPress: () => void };
};

export function EmptyState({ icon, title, body, action }: EmptyProps) {
  const { colors } = useTheme();
  return (
    <View style={[styles.box, { borderColor: colors.border, backgroundColor: colors.surface }]}>
      <View style={[styles.icon, { backgroundColor: colors.primarySoft }]}>{icon}</View>
      <Text variant="h3" style={styles.center}>
        {title}
      </Text>
      {body ? (
        <Text tone="text2" style={styles.center}>
          {body}
        </Text>
      ) : null}
      {action ? <Button variant="secondary" label={action.label} onPress={action.onPress} /> : null}
    </View>
  );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const message = useProblemText();
  return (
    <View
      accessibilityRole="alert"
      style={[styles.box, { borderColor: colors.border, backgroundColor: colors.dangerSoft }]}
    >
      <AlertCircle size={28} color={colors.danger} aria-hidden />
      <Text variant="h3" style={styles.center}>
        {t("app.states.errorTitle")}
      </Text>
      <Text tone="text2" style={styles.center}>
        {message(error)}
      </Text>
      {onRetry ? <Button variant="secondary" label={t("common.retry")} onPress={onRetry} /> : null}
    </View>
  );
}

export function LoadingState({ label }: { label?: string }) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const text = label ?? t("app.states.loading");
  return (
    <View
      style={styles.loading}
      accessible
      accessibilityLabel={text}
      accessibilityRole="progressbar"
    >
      <ActivityIndicator color={colors.primary} />
      <Text tone="text2">{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: "center",
    gap: space[3],
    padding: space[6],
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  icon: {
    width: 56,
    height: 56,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  center: { textAlign: "center" },
  loading: { alignItems: "center", gap: space[3], paddingVertical: space[10] },
});
