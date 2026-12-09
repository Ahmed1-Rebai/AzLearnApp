import { useQueryClient } from "@tanstack/react-query";
import { CameraView, useCameraPermissions, type BarcodeScanningResult } from "expo-camera";
import { useRouter } from "expo-router";
import { Camera } from "@/components/icons";
import { useRef, useState } from "react";
import { Linking, StyleSheet, View } from "react-native";
import { call, platformClient } from "@/api/client";
import { ApiError } from "@/api/problems";
import { Button } from "@/components/button";
import { useProblemText } from "@/components/problem";
import { Screen } from "@/components/screen";
import { EmptyState, LoadingState } from "@/components/states";
import { Text } from "@/components/text";
import { TopBar } from "@/components/top-bar";
import { lookupKey } from "@/center/queries";
import { useI18n } from "@/i18n/provider";
import { useTheme } from "@/theme/provider";
import { radius, space } from "@/theme/tokens";

export default function Scan() {
  const { t, locale } = useI18n();
  const { colors } = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const problemText = useProblemText();
  const [permission, requestPermission] = useCameraPermissions();
  const [message, setMessage] = useState<string | null>(null);
  const busy = useRef(false);

  // One code at a time: the camera keeps reporting the same code while it stays in view.
  const onScanned = async ({ data }: BarcodeScanningResult) => {
    if (busy.current) return;
    const key = lookupKey(data);
    if (!key) {
      setMessage(t("app.scan.notCenter"));
      return;
    }
    busy.current = true;
    try {
      const client = platformClient(() => locale);
      const listing = await call(
        client.GET("/api/v1/platform/public/centers/{key}", { params: { path: { key } } }),
      );
      queryClient.setQueryData(["center", listing.slug], listing);
      router.replace({ pathname: "/sign-in", params: { key: listing.slug } });
    } catch (error) {
      setMessage(
        error instanceof ApiError && error.status === 404
          ? t("app.find.linkNotFound")
          : problemText(error),
      );
      setTimeout(() => (busy.current = false), 1500);
    }
  };

  const typeInstead = () => router.replace({ pathname: "/find-center", params: { mode: "link" } });

  return (
    <Screen width="form">
      <TopBar title={t("app.scan.title")} />
      {!permission ? (
        <LoadingState />
      ) : !permission.granted ? (
        <EmptyState
          icon={<Camera size={26} color={colors.primaryText} aria-hidden />}
          title={t("app.scan.permissionTitle")}
          body={
            permission.canAskAgain ? t("app.scan.permissionBody") : t("app.scan.permissionDenied")
          }
          action={
            permission.canAskAgain
              ? { label: t("app.scan.permissionAllow"), onPress: () => void requestPermission() }
              : { label: t("app.scan.openSettings"), onPress: () => void Linking.openSettings() }
          }
        />
      ) : (
        <View style={styles.section}>
          <Text tone="text2">{t("app.scan.hint")}</Text>
          <View style={[styles.camera, { borderColor: colors.border }]}>
            <CameraView
              style={StyleSheet.absoluteFill}
              facing="back"
              barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
              onBarcodeScanned={(result) => void onScanned(result)}
              accessibilityLabel={t("app.scan.hint")}
            />
          </View>
          {message ? (
            <Text tone="danger" accessibilityLiveRegion="assertive">
              {message}
            </Text>
          ) : null}
        </View>
      )}
      <Button variant="secondary" label={t("app.scan.typeInstead")} onPress={typeInstead} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: space[3] },
  camera: {
    aspectRatio: 1,
    width: "100%",
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: "hidden",
  },
});
