import { useRouter } from "expo-router";
import { Plus, X } from "@/components/icons";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useAccounts } from "@/accounts/provider";
import type { Account } from "@/accounts/model";
import { Button } from "@/components/button";
import { CenterMark } from "@/components/center-mark";
import { ConfirmDialog } from "@/components/confirm";
import { Divider, Group, ListRow } from "@/components/list-row";
import { Screen } from "@/components/screen";
import { Text } from "@/components/text";
import { TopBar } from "@/components/top-bar";
import { pickText } from "@/i18n/locale";
import { useI18n } from "@/i18n/provider";
import { useTheme } from "@/theme/provider";
import { radius, touch } from "@/theme/tokens";

export default function SwitchCenter() {
  const { t, locale } = useI18n();
  const { colors } = useTheme();
  const router = useRouter();
  const { state, activate, remove } = useAccounts();
  const [removing, setRemoving] = useState<Account | null>(null);
  const [busy, setBusy] = useState(false);
  const name = (a: Account) => pickText(a.center.name, locale, a.center.slug);

  const choose = (a: Account) => {
    activate(a.id);
    if (router.canDismiss()) router.dismissAll();
    router.replace(
      a.needsSignIn
        ? { pathname: "/sign-in", params: { key: a.center.slug, account: a.id } }
        : "/courses",
    );
  };

  const confirmRemove = async () => {
    if (!removing) return;
    setBusy(true);
    await remove(removing.id);
    setBusy(false);
    setRemoving(null);
    if (state.accounts.length <= 1) router.replace("/welcome");
  };

  return (
    <Screen width="form">
      <TopBar title={t("app.switch.title")} />
      <Text tone="text2">{t("app.switch.body")}</Text>
      {state.accounts.length > 0 ? (
        <Group>
          {state.accounts.map((a, i) => {
            const current = a.id === state.activeId;
            const status = a.needsSignIn
              ? t("app.switch.signInAgain")
              : current
                ? t("app.switch.current")
                : null;
            return (
              <View key={a.id}>
                {i > 0 ? <Divider /> : null}
                <ListRow
                  title={name(a)}
                  subtitle={[a.email, status].filter(Boolean).join("\n")}
                  selected={current}
                  leading={<CenterMark center={a.center} size={40} />}
                  onPress={() => choose(a)}
                  trailing={
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={t("app.switch.remove", { center: name(a) })}
                      onPress={() => setRemoving(a)}
                      hitSlop={4}
                      style={({ pressed }) => [
                        styles.remove,
                        { backgroundColor: pressed ? colors.surface2 : "transparent" },
                      ]}
                    >
                      <X size={20} color={colors.text2} aria-hidden />
                    </Pressable>
                  }
                />
              </View>
            );
          })}
        </Group>
      ) : null}
      <Button
        variant="secondary"
        label={t("app.switch.add")}
        icon={<Plus size={20} color={colors.text} aria-hidden />}
        onPress={() => router.push("/find-center")}
      />
      <ConfirmDialog
        visible={removing !== null}
        title={removing ? t("app.switch.removeTitle", { center: name(removing) }) : ""}
        body={removing ? t("app.switch.removeBody", { center: name(removing) }) : ""}
        confirmLabel={t("app.switch.removeConfirm")}
        busy={busy}
        onConfirm={() => void confirmRemove()}
        onCancel={() => setRemoving(null)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  remove: {
    width: touch.min,
    height: touch.min,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
});
