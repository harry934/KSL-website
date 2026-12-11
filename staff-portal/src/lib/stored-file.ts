import { signedStoredFileUrl } from "@/lib/storage";
import { storageObjectFrom } from "@/lib/storage-path";
import { safeLink } from "@/lib/safe-link";
import { normalizeLegacyMediaUrl } from "@/lib/site-url";

const PREFIX = "private:";

export function privateRef(storagePath: string) {
  return PREFIX + storagePath;
}

export function isPrivateRef(value: string) {
  return value.startsWith(PREFIX);
}

/** Public website files such as docs/brochure.pdf. These are not storage objects. */
export function publicDocumentPath(href: string): string {
  const raw = href.trim();
  if (!raw || raw.length > 500 || raw.includes("..") || raw.includes(":") || /[\s<>"'`]/.test(raw)) return "";
  if (/^docs\/[A-Za-z0-9][\w.-]*\.(pdf|docx?)$/i.test(raw)) return raw;
  return "";
}

function siteOrigin() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "").trim().replace(/\/$/, "");
}

/** Public pages load photos from the site, not from the staff application path. */
export function publicMediaUrl(file: string) {
  const encoded = file.split("/").map((part) => encodeURIComponent(part)).join("/");
  const path = `/storage/media-public/${encoded}`;
  const site = siteOrigin();
  return site ? `${site}${path}` : path;
}

/** Signed downloads stay on /api/stored-file so the web server can forward them. */
function publicSignedDownloadUrl(bucket: string, file: string, seconds: number) {
  const signed = new URL(signedStoredFileUrl(bucket, file, seconds));
  const site = siteOrigin();
  if (!site) return signed.toString();
  const pub = new URL(`${site}/api/stored-file`);
  signed.searchParams.forEach((value, key) => {
    pub.searchParams.set(key, value);
  });
  return pub.toString();
}

export async function openStoredUrl(href: string, seconds = 3600) {
  const object = storageObjectFrom(href);
  if (!object) return safeLink(href) ?? publicDocumentPath(href);
  if (object.bucket !== "downloads") return "";
  return publicSignedDownloadUrl(object.bucket, object.path, seconds);
}

function localizeStoredUrl(value: string) {
  const object = storageObjectFrom(value);
  if (!object) return value;
  return object.bucket === "media-public" ? publicMediaUrl(object.path) : "";
}

export async function signPayload<T>(value: T): Promise<T> {
  if (typeof value === "string") {
    if (isPrivateRef(value)) return "" as T;
    // Re-localize every known storage object so legacy URLs that dropped /kwela
    // (or still point at :3000) are rewritten to the current portal address.
    const object = storageObjectFrom(value);
    if (object) return localizeStoredUrl(value) as T;
    if (value.includes("/storage/v1/object/")) {
      return value.replace(/https?:\/\/[^"' <>)\]]+/g, localizeStoredUrl) as T;
    }
    const legacy = normalizeLegacyMediaUrl(value);
    if (legacy !== value) return legacy as T;
    return value as T;
  }
  if (Array.isArray(value)) {
    return Promise.all(value.map((item) => signPayload(item))) as Promise<T>;
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value)) {
      out[key] = await signPayload(item);
    }
    return out as T;
  }
  return value;
}
