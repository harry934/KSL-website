import { createHash } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { PUBLIC_CMS_CACHE } from "@/lib/public-cache";

/** Weak ETag from version parts (counts, timestamps, revision). */
export function weakEtag(parts: (string | number | null | undefined)[]): string {
  const seed = parts.map((p) => String(p ?? "")).join("|");
  return `W/"${createHash("sha256").update(seed).digest("hex").slice(0, 16)}"`;
}

/** JSON response with sync-safe cache headers and conditional 304. */
export function publicJsonResponse(req: NextRequest, body: unknown, etag: string) {
  const match = req.headers.get("if-none-match");
  const headers = { ETag: etag, "Cache-Control": PUBLIC_CMS_CACHE };
  if (match && match === etag) {
    return new NextResponse(null, { status: 304, headers });
  }
  return NextResponse.json(body, { headers });
}