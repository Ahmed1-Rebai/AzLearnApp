import type { ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type RefreshControlProps,
} from "react-native";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";
import { useTheme } from "@/theme/provider";
import { layout, space } from "@/theme/tokens";
import { OfflineBanner } from "./offline-banner";

type Props = {
  children: ReactNode;
  // Screens under the tab bar leave the bottom inset to it.
  edges?: Edge[];
  surface?: "bg" | "surface";
  refreshControl?: React.ReactElement<RefreshControlProps>;
  footer?: ReactNode;
  width?: "form" | "content";
};

export function Screen({
  children,
  edges = ["top", "bottom"],
  surface = "bg",
  refreshControl,
  footer,
  width = "content",
}: Props) {
  const { colors } = useTheme();
  return (
    <SafeAreaView edges={edges} style={[styles.fill, { backgroundColor: colors[surface] }]}>
      <OfflineBanner />
      <KeyboardAvoidingView
        style={styles.fill}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          refreshControl={refreshControl}
          contentInsetAdjustmentBehavior="automatic"
        >
          <View
            style={[
              styles.column,
              { maxWidth: width === "form" ? layout.formWidth : layout.contentWidth },
            ]}
          >
            {children}
          </View>
        </ScrollView>
        {footer ? (
          <View
            style={[
              styles.footer,
              { borderTopColor: colors.border, backgroundColor: colors[surface] },
            ]}
          >
            {footer}
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: layout.gutter, paddingVertical: space[6] },
  column: { width: "100%", alignSelf: "center", gap: space[6], flexGrow: 1 },
  footer: {
    paddingHorizontal: layout.gutter,
    paddingVertical: space[3],
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
