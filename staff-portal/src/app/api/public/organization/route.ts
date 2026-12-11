import { createDatabaseClient } from "@/lib/db-client";
import { toPublicOrganization, type BoardMemberRow, type LeadershipRow, type MilestoneRow } from "@/lib/organization";
import { kept } from "@/lib/recycle";
import { signPayload } from "@/lib/stored-file";
import { NextRequest, NextResponse } from "next/server";
import { etagFromRevision } from "@/lib/public-revision";
import { publicJsonResponse } from "@/lib/public-json-response";

export async function GET(req: NextRequest) {
  const etag = await etagFromRevision(
    `SELECT
       (SELECT COUNT(*) FROM organization_leadership WHERE status = 'published' AND deleted_at IS NULL)::text
       || '-' || (SELECT COUNT(*) FROM organization_board_members WHERE status = 'published' AND deleted_at IS NULL)::text
       || '-' || (SELECT COUNT(*) FROM organization_milestones WHERE status = 'published' AND deleted_at IS NULL)::text AS c,
       GREATEST(
         COALESCE((SELECT MAX(updated_at) FROM organization_leadership WHERE status = 'published' AND deleted_at IS NULL), '-infinity'::timestamptz),
         COALESCE((SELECT MAX(updated_at) FROM organization_board_members WHERE status = 'published' AND deleted_at IS NULL), '-infinity'::timestamptz),
         COALESCE((SELECT MAX(updated_at) FROM organization_milestones WHERE status = 'published' AND deleted_at IS NULL), '-infinity'::timestamptz),
         COALESCE((SELECT MAX(updated_at) FROM organization_settings WHERE id = 'default'), '-infinity'::timestamptz)
       )::text AS m`,
  );
  const admin = createDatabaseClient();
  const [settingsRes, leadershipRes, boardRes, milestoneRes] = await Promise.all([
    admin
      .from("organization_settings")
      .select(
        "chart_download_id, intro_kicker, intro_title, intro_body, chart, board_sections, board_groups, milestones_title, milestones_lead, about_page",
      )
      .eq("id", "default")
      .maybeSingle(),
    admin.from("organization_leadership").select("*").eq("status", "published").order("sort_order", { ascending: true }),
    admin.from("organization_board_members").select("*").eq("status", "published").order("sort_order", { ascending: true }),
    admin.from("organization_milestones").select("*").eq("status", "published").order("sort_order", { ascending: true }),
  ]);

  if (settingsRes.error) return NextResponse.json({ error: "Unavailable" }, { status: 500 });
  if (leadershipRes.error) return NextResponse.json({ error: "Unavailable" }, { status: 500 });
  if (boardRes.error) return NextResponse.json({ error: "Unavailable" }, { status: 500 });
  if (milestoneRes.error) return NextResponse.json({ error: "Unavailable" }, { status: 500 });

  const payload = toPublicOrganization(
    settingsRes.data,
    kept((leadershipRes.data ?? []) as Array<LeadershipRow & { deleted_at?: string | null }>),
    kept((boardRes.data ?? []) as Array<BoardMemberRow & { deleted_at?: string | null }>),
    kept((milestoneRes.data ?? []) as Array<MilestoneRow & { deleted_at?: string | null }>)
  );

  return publicJsonResponse(req, await signPayload(payload), etag);
}
