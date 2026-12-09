import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { call, platformClient, type Schemas } from "@/api/client";
import { useI18n } from "@/i18n/provider";
import { parseCenterKey } from "./link";
import { MIN_QUERY } from "./directory";

const centerKey = (key: string) => ["center", key] as const;

function usePlatform() {
  const { locale } = useI18n();
  return useMemo(() => platformClient(() => locale), [locale]);
}

export function useCenterSearch(text: string) {
  const client = usePlatform();
  const queryClient = useQueryClient();
  const q = text.trim();
  return useQuery({
    queryKey: ["centers", q.toLowerCase()],
    enabled: q.length >= MIN_QUERY,
    staleTime: 5 * 60_000,
    gcTime: 10 * 60_000,
    queryFn: async ({ signal }) => {
      const found = await call(
        client.GET("/api/v1/platform/public/centers", { params: { query: { q } }, signal }),
      );
      // A chosen result opens its sign-in at once, without asking again.
      for (const c of found) queryClient.setQueryData(centerKey(c.slug), c);
      return found;
    },
  });
}

export function useCenter(key: string | undefined) {
  const client = usePlatform();
  return useQuery({
    queryKey: centerKey(key ?? ""),
    enabled: !!key,
    staleTime: 5 * 60_000,
    queryFn: ({ signal }) =>
      call(
        client.GET("/api/v1/platform/public/centers/{key}", {
          params: { path: { key: key ?? "" } },
          signal,
        }),
      ),
  });
}

// The key typed, pasted or scanned, in the form the lookup takes (a slug or a host).
export function lookupKey(input: string): string | null {
  return parseCenterKey(input)?.value ?? null;
}

export type CenterListing = Schemas["PublicCenterListing"];
