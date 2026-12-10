import { storageObjectFrom } from "@/lib/storage-path";
import { storedFilePublicUrl } from "@/lib/stored-file-public-url";

const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
if (process.env.NODE_ENV === "production" && !configuredSiteUrl) {
  throw new Error("NEXT_PUBLIC_SITE_URL is required in production");
}

export const PUBLIC_SITE_URL = (configuredSiteUrl || "http://localhost:3000").replace(/\/$/, "");

const PORTAL_ORIGIN = (process.env.NEXT_PUBLIC_PORTAL_URL || "").trim().replace(/\/$/, "");

/** Old saves pointed at http://VPS_IP/img/... or http://VPS_IP/kwela/api/stored-file — rewrite for HTTPS domain. */
export function normalizeLegacyMediaUrl(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("data:") || trimmed.startsWith("blob:")) return trimmed;

  const object = storageObjectFrom(trimmed);
  if (object?.bucket === "media-public") {
    return storedFilePublicUrl(object.bucket, object.path);
  }

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const url = new URL(trimmed);
      if (url.pathname.startsWith("/img/") || url.pathname.startsWith("/docs/")) {
        const site = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || PUBLIC_SITE_URL).replace(/\/$/, "");
        return `${site}${url.pathname}${url.search}`;
      }
    } catch {
      return trimmed;
    }
    return trimmed;
  }

  return trimmed;
}

/** Site images are stored as paths like img/ksl/x.jpg; the portal needs a full address to preview them. */
export function siteAssetUrl(path: string | null | undefined) {
  const value = (path ?? "").trim();
  if (!value) return "";
  if (/^(https?:)?\/\//i.test(value) || value.startsWith("data:") || value.startsWith("blob:")) {
    return normalizeLegacyMediaUrl(value);
  }
  // Uploaded media is served from the portal stored-file route, not the public site root.
  if (/\/api\/stored-file(\?|$)/i.test(value) || value.startsWith("api/stored-file")) {
    const relative = value.replace(/^\//, "");
    if (PORTAL_ORIGIN) return `${PORTAL_ORIGIN}/${relative}`;
    if (typeof window !== "undefined") return `${window.location.origin}/${relative}`;
  }
  if (
    /^(news|gallery|events|services|products|projects|downloads|csr|press|careers|organization|site_settings)\//.test(
      value,
    )
  ) {
    const query = new URLSearchParams({ bucket: "media-public", path: value });
    if (PORTAL_ORIGIN) return `${PORTAL_ORIGIN}/api/stored-file?${query}`;
    if (typeof window !== "undefined") return `${window.location.origin}/api/stored-file?${query}`;
  }
  return `${PUBLIC_SITE_URL}/${value.replace(/^\/+/, "")}`;
}
