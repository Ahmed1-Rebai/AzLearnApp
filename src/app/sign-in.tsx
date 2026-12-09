import { useLocalSearchParams, useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { Eye, EyeOff, MailCheck } from "@/components/icons";
import { useRef, useState } from "react";
import { Pressable, StyleSheet, View, type TextInputInstance } from "react-native";
import { useAccounts } from "@/accounts/provider";
import { call, centerClient, type Schemas } from "@/api/client";
import { Button } from "@/components/button";
import { CenterMark } from "@/components/center-mark";
import { useProblemText } from "@/components/problem";
import { Screen } from "@/components/screen";
import { ErrorState, LoadingState } from "@/components/states";
import { Text } from "@/components/text";
import { TextField } from "@/components/text-field";
import { TopBar } from "@/components/top-bar";
import { deviceLabel } from "@/center/device";
import { toProfile } from "@/center/directory";
import { centerWebUrl } from "@/center/link";
import { useCenter } from "@/center/queries";
import { pickText } from "@/i18n/locale";
import { useI18n } from "@/i18n/provider";
import { ThemeProvider, useTheme } from "@/theme/provider";
import { radius, space, touch } from "@/theme/tokens";

type Challenge = Schemas["DeviceLoginChallenge"];

export default function SignInRoute() {
  const { key, account, expired } = useLocalSearchParams<{
    key?: string;
    account?: string;
    expired?: string;
  }>();
  const center = useCenter(key);
  const { t } = useI18n();
  if (center.isPending) {
    return (
      <Screen width="form">
        <TopBar />
        <LoadingState label={t("app.signIn.loadingCenter")} />
      </Screen>
    );
  }
  if (center.isError) {
    return (
      <Screen width="form">
        <TopBar />
        <ErrorState error={center.error} onRetry={() => void center.refetch()} />
      </Screen>
    );
  }
  return (
    <ThemeProvider brandColor={center.data.brandColor}>
      <SignIn listing={center.data} accountId={account} expired={expired === "1"} />
    </ThemeProvider>
  );
}

function SignIn({
  listing,
  accountId,
  expired,
}: {
  listing: Schemas["PublicCenterListing"];
  accountId?: string;
  expired: boolean;
}) {
  const { t, locale } = useI18n();
  const { colors } = useTheme();
  const router = useRouter();
  const { state, signedIn, refreshCenter } = useAccounts();
  const problemText = useProblemText();
  const returning = state.accounts.find((a) => a.id === accountId && a.center.id === listing.id);
  const [email, setEmail] = useState(returning?.email ?? "");
  const [password, setPassword] = useState("");
  const [shown, setShown] = useState(false);
  const [code, setCode] = useState("");
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(
    returning && expired
      ? t("app.session.expired", { center: pickText(listing.name, locale) })
      : null,
  );
  const [busy, setBusy] = useState(false);
  const passwordField = useRef<TextInputInstance>(null);
  const name = pickText(listing.name, locale, listing.slug);
  const client = centerClient(listing.host, () => locale);
  const profile = toProfile(listing);

  const finish = async (issued: Schemas["DeviceSessionIssued"]) => {
    if (returning) refreshCenter(profile);
    await signedIn(profile, issued);
    if (router.canDismiss()) router.dismissAll();
    router.replace("/courses");
  };

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await work();
    } catch (e) {
      setError(problemText(e));
    } finally {
      setBusy(false);
    }
  };

  const submitCredentials = () => {
    if (!email.trim()) return setError(t("auth.validation.emailRequired"));
    if (!password) return setError(t("auth.validation.passwordRequired"));
    void run(async () => {
      const result = await client.POST("/api/v1/auth/device/login", {
        body: { email: email.trim(), password, ...deviceLabel() },
      });
      const data = await call(Promise.resolve(result));
      if (result.response.status === 202) {
        setChallenge(data as Challenge);
        setNotice(null);
        return;
      }
      await finish(data as Schemas["DeviceSessionIssued"]);
    });
  };

  const submitCode = () => {
    if (!challenge) return;
    if (!/^\d{6}$/.test(code.trim())) return setError(t("auth.validation.codeRequired"));
    void run(async () => {
      const issued = await call(
        client.POST("/api/v1/auth/device/mfa", {
          body: { mfaToken: challenge.mfaToken, code: code.trim() },
        }),
      );
      await finish(issued);
    });
  };

  const resend = () => {
    if (!challenge) return;
    void run(async () => {
      await call(
        client.POST("/api/v1/auth/device/mfa/code", { body: { mfaToken: challenge.mfaToken } }),
      );
      setNotice(t("account.twoStep.resent"));
    });
  };

  const forgot = () =>
    void WebBrowser.openBrowserAsync(centerWebUrl(listing.host, locale, "/auth/forgot-password"));

  return (
    <Screen width="form">
      <TopBar onBack={challenge ? () => setChallenge(null) : undefined} />
      <View style={styles.head}>
        <CenterMark center={profile} size={64} />
        <Text variant="h1">
          {challenge
            ? t(challenge.mfaEnrollmentRequired ? "auth.mfaEnrollTitle" : "auth.mfaTitle")
            : t("app.signIn.title", { center: name })}
        </Text>
        <Text tone="text2">
          {challenge
            ? t(challenge.mfaEnrollmentRequired ? "auth.mfaEnrollSubtitle" : "auth.mfaSubtitle")
            : t("auth.centerSignInNamedSubtitle", { center: name })}
        </Text>
      </View>
      {notice ? (
        <View
          accessibilityLiveRegion="polite"
          style={[styles.notice, { backgroundColor: colors.infoSoft, borderColor: colors.border }]}
        >
          <MailCheck size={18} color={colors.info} aria-hidden />
          <Text variant="bodySm" style={styles.flex}>
            {notice}
          </Text>
        </View>
      ) : null}
      {error ? (
        <View
          accessibilityRole="alert"
          style={[
            styles.notice,
            { backgroundColor: colors.dangerSoft, borderColor: colors.border },
          ]}
        >
          <Text variant="bodySm" style={styles.flex}>
            {error}
          </Text>
        </View>
      ) : null}
      {challenge ? (
        <View style={styles.form}>
          <TextField
            ltr
            label={t("auth.mfaCodeLabel")}
            hint={t("auth.mfaCodeHint")}
            placeholder={t("auth.mfaCodePlaceholder")}
            value={code}
            onChangeText={(v) => setCode(v.replace(/\D/g, "").slice(0, 6))}
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            autoComplete="one-time-code"
            autoFocus
            maxLength={6}
            returnKeyType="go"
            onSubmitEditing={submitCode}
          />
          <Button
            label={t(
              challenge.mfaEnrollmentRequired ? "auth.mfaEnrollSubmit" : "auth.mfaVerifySubmit",
            )}
            loading={busy}
            onPress={submitCode}
          />
          <Button
            variant="ghost"
            label={t("account.twoStep.resend")}
            disabled={busy}
            onPress={resend}
          />
        </View>
      ) : (
        <View style={styles.form}>
          <TextField
            ltr
            label={t("auth.emailLabel")}
            placeholder={t("auth.emailPlaceholder")}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="username"
            keyboardType="email-address"
            returnKeyType="next"
            onSubmitEditing={() => passwordField.current?.focus()}
          />
          <View>
            <TextField
              ref={passwordField}
              ltr
              label={t("auth.passwordLabel")}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!shown}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="current-password"
              textContentType="password"
              returnKeyType="go"
              onSubmitEditing={submitCredentials}
              style={styles.passwordInput}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t(shown ? "auth.hidePassword" : "auth.showPassword")}
              onPress={() => setShown((s) => !s)}
              style={styles.reveal}
            >
              {shown ? (
                <EyeOff size={20} color={colors.text2} aria-hidden />
              ) : (
                <Eye size={20} color={colors.text2} aria-hidden />
              )}
            </Pressable>
          </View>
          <Button
            label={busy ? t("auth.signingIn") : t("auth.signInSubmit")}
            loading={busy}
            onPress={submitCredentials}
          />
          <Button
            variant="ghost"
            label={t("auth.forgotPasswordLink")}
            accessibilityHint={t("app.signIn.forgotHint")}
            onPress={forgot}
          />
          <Button
            variant="ghost"
            label={t("app.signIn.otherCenter")}
            onPress={() => router.replace("/find-center")}
          />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { gap: space[3] },
  form: { gap: space[4] },
  notice: {
    flexDirection: "row",
    alignItems: "center",
    gap: space[2],
    padding: space[3],
    borderRadius: radius.md,
    borderWidth: 1,
  },
  flex: { flex: 1 },
  passwordInput: { paddingEnd: touch.min + space[1] },
  reveal: {
    position: "absolute",
    end: space[1],
    bottom: 4,
    width: touch.min,
    height: touch.min,
    alignItems: "center",
    justifyContent: "center",
  },
});
