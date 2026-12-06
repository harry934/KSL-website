import { createDatabaseClient } from "@/lib/db-client";
import { toPublicCsrPayload, type CsrProjectRow, type CsrSettings } from "@/lib/csr";
import { kept } from "@/lib/recycle";
import { signPayload } from "@/lib/stored-file";
import { NextRequest, NextResponse } from "next/server";
import { etagFromRevision } from "@/lib/public-revision";
import { publicJsonResponse } from "@/lib/public-json-response";

export async function GET(req: NextRequest) {
  const etag = await etagFromRevision(
    `SELECT
       (SELECT COUNT(*) FROM csr_projects WHERE status = 'published' AND deleted_at IS NULL)::text AS c,
       GREATEST(
         COALESCE((SELECT MAX(updated_at) FROM csr_projects WHERE status = 'published' AND deleted_at IS NULL), '-infinity'::timestamptz),
         COALESCE((SELECT MAX(updated_at) FROM csr_settings WHERE id = 'default'), '-infinity'::timestamptz)
       )::text AS m`,
  );
  const admin = createDatabaseClient();
  const [settingsRes, itemsRes] = await Promise.all([
    admin.from("csr_settings").select("*").eq("id", "default").maybeSingle(),
    admin.from("csr_projects").select("*").eq("status", "published").order("sort_order", { ascending: true }),
  ]);
  if (settingsRes.error || itemsRes.error) {
    return NextResponse.json({ error: "Unavailable" }, { status: 500 });
  }

  const payload = toPublicCsrPayload(settingsRes.data as CsrSettings | null, kept((itemsRes.data ?? []) as Array<CsrProjectRow & { deleted_at?: string | null }>));
  return publicJsonResponse(req, await signPayload(payload), etag);
}
