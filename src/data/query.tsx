import NetInfo from "@react-native-community/netinfo";
import { createSyncStoragePersister } from "@tanstack/query-sync-storage-persister";
import { onlineManager, QueryClient, useIsRestoring } from "@tanstack/react-query";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { useEffect, useState, type ReactNode } from "react";
import { ApiError } from "@/api/problems";
import { APP_VERSION } from "@/config";
import { keys, storage } from "./storage";

const DAY = 24 * 60 * 60 * 1000;

// Retry what may pass on its own (network, 5xx, 429), never a refusal.
function shouldRetry(failures: number, error: unknown): boolean {
  if (error instanceof ApiError && error.status < 500 && error.status !== 429) return false;
  return failures < 2;
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 7 * DAY,
      retry: shouldRetry,
      networkMode: "offlineFirst",
    },
    mutations: { retry: false },
  },
});

const persister = createSyncStoragePersister({
  key: keys.queryCache,
  throttleTime: 1000,
  storage: {
    getItem: (key) => storage.getString(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
    removeItem: (key) => {
      storage.remove(key);
    },
  },
});

// The phone's own connection state, without NetInfo's reachability probe: that would ping a third-party host every
// minute (and, switched off, it reports every connection as unreachable). A failed request shows its own error.
NetInfo.configure({ reachabilityShouldRun: () => false });

onlineManager.setEventListener((setOnline) =>
  NetInfo.addEventListener((state) => setOnline(state.isConnected !== false)),
);

// What the person last saw stays readable offline for a week; a new app version starts clean.
export function QueryProvider({ children }: { children: ReactNode }) {
  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{ persister, maxAge: 7 * DAY, buster: APP_VERSION }}
    >
      {children}
    </PersistQueryClientProvider>
  );
}

export function useOnline(): boolean {
  const [online, setOnline] = useState(onlineManager.isOnline());
  useEffect(() => onlineManager.subscribe(setOnline), []);
  return online;
}

export { useIsRestoring };
