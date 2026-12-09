// What a person can give to find a center: its website address (typed, pasted or read from a QR code) or the short
// name of its platform address. Both are looked up on the platform, which returns only published centers.

export type CenterKey = { kind: "host"; value: string } | { kind: "slug"; value: string };

const SLUG = /^[a-z0-9](-?[a-z0-9])+$/;
const LABEL = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/;

export function parseCenterKey(input: string): CenterKey | null {
  const text = input.trim().toLowerCase();
  if (!text || text.length > 300) return null;
  if (SLUG.test(text) && text.length <= 63) return { kind: "slug", value: text };

  // Only web addresses: an app, mail or phone link in a QR code is not a center.
  const withScheme = text.includes("://");
  if ((withScheme && !/^https?:\/\//.test(text)) || (!withScheme && /^[^/]*:(?!\d)/.test(text)))
    return null;
  let host: string;
  try {
    host = new URL(withScheme ? text : `https://${text}`).hostname;
  } catch {
    return null;
  }
  host = host.replace(/\.$/, "");
  const labels = host.split(".");
  if (
    labels.length < 2 ||
    host.length > 253 ||
    !labels.every((l) => LABEL.test(l)) ||
    /^\d+$/.test(labels.at(-1) ?? "")
  ) {
    return null;
  }
  return { kind: "host", value: host };
}

export function centerWebUrl(host: string, locale: string, path = ""): string {
  return `https://${host}/${locale}${path}`;
}
