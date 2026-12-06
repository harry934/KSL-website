import { createDatabaseClient } from "@/lib/db-client";
import { toPublicCareersPayload, type CareerListingRow, type CareersSettings } from "@/lib/careers";
import { kept } from "@/lib/recycle";
import { NextRequest, NextResponse } from "next/server";
import { etagFromRevision } from "@/lib/public-revision";
import { publicJsonResponse } from "@/lib/public-json-response";

export async function GET(req: NextRequest) {
  const etag = await etagFromRevision(
    `SELECT
       (SELECT COUNT(*) FROM career_listings WHERE status = 'published' AND deleted_at IS NULL)::text AS c,
       GREATEST(
         COALESCE((SELECT MAX(updated_at) FROM career_listings WHERE status = 'published' AND deleted_at IS NULL), '-infinity'::timestamptz),
         COALESCE((SELECT MAX(updated_at) FROM careers_settings WHERE id = 'default'), '-infinity'::timestamptz)
       )::text AS m`,
  );
  const admin = createDatabaseClient();
  const [settingsRes, listingsRes] = await Promise.all([
    admin.from("careers_settings").select("apply_email, apply_note").eq("id", "default").maybeSingle(),
    admin.from("career_listings").select("*").eq("status", "published").order("sort_order", { ascending: true }),
  ]);

  if (settingsRes.error) return NextResponse.json({ error: "Unavailable" }, { status: 500 });
  if (listingsRes.error) return NextResponse.json({ error: "Unavailable" }, { status: 500 });

  const payload = toPublicCareersPayload(
    settingsRes.data as CareersSettings | null,
    kept((listingsRes.data ?? []) as Array<CareerListingRow & { deleted_at?: string | null }>)
  );

  return publicJsonResponse(req, payload, etag);
}
