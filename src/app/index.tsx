import { Redirect } from "expo-router";
import { useAccounts } from "@/accounts/provider";

export default function Index() {
  const { active } = useAccounts();
  if (!active) return <Redirect href="/welcome" />;
  if (active.needsSignIn)
    return (
      <Redirect
        href={{ pathname: "/sign-in", params: { key: active.center.slug, account: active.id } }}
      />
    );
  return <Redirect href="/courses" />;
}
