import { Modal, Pressable, StyleSheet, View } from "react-native";
import { useI18n } from "@/i18n/provider";
import { useTheme } from "@/theme/provider";
import { layout, media, radius, space } from "@/theme/tokens";
import { Button } from "./button";
import { Text } from "./text";

type Props = {
  visible: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

// A destructive choice asks once, in the app's own type and direction (the system alert ignores both on Android).
export function ConfirmDialog({
  visible,
  title,
  body,
  confirmLabel,
  busy,
  onConfirm,
  onCancel,
}: Props) {
  const { t } = useI18n();
  const { colors } = useTheme();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
      statusBarTranslucent
    >
      <Pressable
        style={[styles.scrim, { backgroundColor: media.backdrop }]}
        onPress={onCancel}
        accessibilityLabel={t("common.cancel")}
      >
        <Pressable
          accessibilityViewIsModal
          accessibilityRole="alert"
          style={[styles.card, { backgroundColor: colors.bg, borderColor: colors.border }]}
          onPress={() => undefined}
        >
          <Text variant="h3">{title}</Text>
          <Text tone="text2">{body}</Text>
          <View style={styles.actions}>
            <Button variant="destructive" label={confirmLabel} loading={busy} onPress={onConfirm} />
            <Button
              variant="secondary"
              label={t("common.cancel")}
              onPress={onCancel}
              disabled={busy}
            />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, justifyContent: "center", padding: layout.gutter },
  card: {
    alignSelf: "center",
    width: "100%",
    maxWidth: layout.formWidth,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: space[5],
    gap: space[3],
  },
  actions: { gap: space[2], marginTop: space[2] },
});
