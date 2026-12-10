import { currentBasePath } from "@/lib/base-path";

/** Browser-safe stored-file URLs (no filesystem / PostgreSQL imports). */
function portalUrl() {
  const configured = process.env.NEXT_PUBLIC_PORTAL_URL?.trim().replace(/\/+$/, "");
  if (configured) return configured;
  if (process.env.NODE_ENV !== "production") return "http://localhost:3000";
  return "";
}

function portalApiRoot() {
  const portal = portalUrl();
  if (!portal) return "";
  const base = currentBasePath();
  try {
    const url = new URL(portal);
    const pathName = url.pathname.replace(/\/+$/, "");
    if (base && (pathName === base || pathName.endsWith(base))) return portal;
    if (base) {
      url.pathname = `${base}/`;
      return url.toString().replace(/\/+$/, "");
    }
    return portal;
  } catch {
    return portal;
  }
}

export function storedFilePublicUrl(bucket: string, file: string) {
  const root = portalApiRoot();
  const url = root
    ? new URL(`${root}/api/stored-file`)
    : new URL(`/api/stored-file`, "http://localhost");
  url.searchParams.set("bucket", bucket);
  url.searchParams.set("path", file);
  return root ? url.toString() : `${url.pathname}?${url.searchParams}`;
}