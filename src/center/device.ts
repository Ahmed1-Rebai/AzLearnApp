import * as Device from "expo-device";
import { Platform } from "react-native";

// What the person sees in their center's session list: the phone's model, never its personal name.
export function deviceLabel(): { deviceName: string; platform: string } {
  const platform =
    Platform.OS === "android" || Platform.OS === "ios" || Platform.OS === "web"
      ? Platform.OS
      : "other";
  return { deviceName: Device.modelName ?? "AZ-Learn app", platform };
}
