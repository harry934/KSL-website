import { createDatabaseClient } from "@/lib/db-client";
import { downloadSource, toPublicDownloadsPayload, type DownloadItemRow } from "@/lib/downloads";
import { openStoredUrl } from "@/lib/stored-file";
import { nairobiToday } from "@/lib/dates";
import { NextRequest, NextResponse } from "next/server";
import { etagFromRevision } from "@/lib/public-revision";
import { publicJsonResponse } from "@/lib/public-json-response";

export async function GET(req: NextRequest) {
  const etag = await etagFromRevision(
    `SELECT
       (SELECT COUNT(*) FROM download_items WHERE status = 'published' AND deleted_at IS NULL)::text AS c,
       GREATEST(
         COALESCE((SELECT MAX(updated_at) FROM download_items WHERE status = 'published' AND deleted_at IS NULL), '-infinity'::timestamptz),
         COALESCE((SELECT MAX(updated_at) FROM downloads_settings WHERE id = 'default'), '-infinity'::timestamptz)
       )::text AS m`,
  );
  const admin = createDatabaseClient();
  const settingsRes = await admin.from("downloads_settings").select("base_url").eq("id", "default").maybeSingle();
  let itemsRes = await admin.from("download_items").select("*").eq("status", "published").is("deleted_at", null).order("sort_order", { ascending: true });
  if (itemsRes.error) {
    itemsRes = await admin.from("download_items").select("*").eq("status", "published").order("sort_order", { ascending: true });
  }

  if (settingsRes.error) return NextResponse.json({ error: "Unavailable" }, { status: 500 });
  if (itemsRes.error) return NextResponse.json({ error: "Unavailable" }, { status: 500 });

  const today = nairobiToday();
  const rows = ((itemsRes.data ?? []) as DownloadItemRow[]).filter((row) => {
    if (row.deleted_at) return false;
    const expires = String(row.expires_on ?? "").slice(0, 10);
    return !expires || expires >= today;
  });
  const payload = toPublicDownloadsPayload(settingsRes.data?.base_url ?? null, rows);
  await Promise.all(payload.items.map(async (item) => {
    const row = rows.find((candidate) => candidate.id === item.id);
    if (row && downloadSource(row) === "storage") {
      item.href = await openStoredUrl(row.external_href?.trim() ?? "") || undefined;
    }
  }));

  return publicJsonResponse(req, payload, etag);
}
