import { createMMKV } from "react-native-mmkv";

// Small, synchronous storage for settings, the account list and the query cache. Never for tokens: those go to the
// secure store. On the web preview MMKV keeps to localStorage.
export const storage = createMMKV({ id: "azlearn" });

export const keys = {
  accounts: "accounts.v1",
  locale: "settings.locale",
  appearance: "settings.appearance",
  queryCache: "query-cache.v1",
} as const;
