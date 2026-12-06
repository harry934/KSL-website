import { createDatabaseClient } from "@/lib/db-client";
import { toPublicProjects, type ProjectRow } from "@/lib/projects";
import { signPayload } from "@/lib/stored-file";
import { kept } from "@/lib/recycle";
import { NextRequest, NextResponse } from "next/server";
import { etagFromRevision } from "@/lib/public-revision";
import { publicJsonResponse } from "@/lib/public-json-response";

export async function GET(req: NextRequest) {
  const etag = await etagFromRevision(
    `SELECT
       (SELECT COUNT(*) FROM projects WHERE status = 'published' AND deleted_at IS NULL)::text AS c,
       GREATEST(
         COALESCE((SELECT MAX(updated_at) FROM projects WHERE status = 'published' AND deleted_at IS NULL), '-infinity'::timestamptz),
         COALESCE((SELECT MAX(updated_at) FROM projects_settings WHERE id = 'default'), '-infinity'::timestamptz)
       )::text AS m`,
  );

  const admin = createDatabaseClient();
  const [itemsRes, settingsRes] = await Promise.all([
    admin.from("projects").select("*").eq("status", "published").order("sort_order", { ascending: true }),
    admin.from("projects_settings").select("group_order, kicker, title, intro").eq("id", "default").maybeSingle(),
  ]);
  if (itemsRes.error) return NextResponse.json({ error: "Unavailable" }, { status: 500 });

  const settings = settingsRes.data as {
    group_order?: string[] | null;
    kicker?: string | null;
    title?: string | null;
    intro?: string | null;
  } | null;
  const payload = await signPayload({
    ...toPublicProjects(kept((itemsRes.data ?? []) as Array<ProjectRow & { deleted_at?: string | null }>), settings),
    groupOrder: Array.isArray(settings?.group_order) ? settings.group_order : [],
  });
  return publicJsonResponse(req, payload, etag);
}