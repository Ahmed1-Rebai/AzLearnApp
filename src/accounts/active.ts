import { useAccounts } from "./provider";

// Screens inside a center: the (center) layout renders them only with a signed-in active account.
export function useActiveAccount() {
  const { active, clientFor } = useAccounts();
  if (!active) throw new Error("No active account.");
  return { account: active, client: clientFor(active) };
}
