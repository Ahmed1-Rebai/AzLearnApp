import Constants from "expo-constants";

// The platform host serves the center directory. Set per build in eas.json; the test server is the default for
// development so a fresh checkout talks to something real.
export const PLATFORM_HOST = process.env.EXPO_PUBLIC_PLATFORM_HOST ?? "learn.azbridge.pro";

export const APP_VERSION = Constants.expoConfig?.version ?? "0.0.0";
