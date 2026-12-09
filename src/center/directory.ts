import type { Schemas } from "@/api/client";
import type { CenterProfile } from "@/accounts/model";

export function toProfile(listing: Schemas["PublicCenterListing"]): CenterProfile {
  return {
    id: listing.id,
    slug: listing.slug,
    host: listing.host,
    name: listing.name,
    defaultLocale: listing.defaultLocale,
    logoUrl: listing.logoUrl ?? null,
    brandColor: listing.brandColor ?? null,
  };
}

export const MIN_QUERY = 2;
