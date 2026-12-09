import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { tokenKey } from "./model";

// Device tokens live in the Keychain or the Android Keystore, readable only by this app after the first unlock. The
// web preview has no secure store, so it keeps them for the tab's life only.
const webTokens = new Map<string, string>();
const options: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
};

export async function readToken(accountId: string): Promise<string | null> {
  if (Platform.OS === "web") return webTokens.get(accountId) ?? null;
  return SecureStore.getItemAsync(tokenKey(accountId), options);
}

export async function saveToken(accountId: string, token: string): Promise<void> {
  if (Platform.OS === "web") {
    webTokens.set(accountId, token);
    return;
  }
  await SecureStore.setItemAsync(tokenKey(accountId), token, options);
}

export async function deleteToken(accountId: string): Promise<void> {
  if (Platform.OS === "web") {
    webTokens.delete(accountId);
    return;
  }
  await SecureStore.deleteItemAsync(tokenKey(accountId), options);
}
