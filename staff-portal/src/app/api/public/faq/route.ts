import { createDatabaseClient } from "@/lib/db-client";
import { kept } from "@/lib/recycle";
import { NextRequest, NextResponse } from "next/server";
import { signPayload } from "@/lib/stored-file";
import { etagFromRevision } from "@/lib/public-revision";
import { publicJsonResponse } from "@/lib/public-json-response";

/** Public read-only FAQ feed (same shape as data/faq.json groups). */
export async function GET(req: NextRequest) {
  const etag = await etagFromRevision(
    `SELECT
       (SELECT COUNT(*) FROM faq_groups WHERE status = 'published' AND deleted_at IS NULL)::text
       || '-' || (SELECT COUNT(*) FROM faq_items WHERE status = 'published' AND deleted_at IS NULL)::text AS c,
       GREATEST(
         COALESCE((SELECT MAX(updated_at) FROM faq_groups WHERE status = 'published' AND deleted_at IS NULL), '-infinity'::timestamptz),
         COALESCE((SELECT MAX(updated_at) FROM faq_items WHERE status = 'published' AND deleted_at IS NULL), '-infinity'::timestamptz)
       )::text AS m`,
  );
  const admin = createDatabaseClient();
  const { data: groups } = await admin
    .from("faq_groups")
    .select("id, title, sort_order, deleted_at")
    .eq("status", "published")
    .order("sort_order");

  const { data: items } = await admin
    .from("faq_items")
    .select("group_id, question, answer, sort_order, deleted_at")
    .eq("status", "published")
    .order("sort_order");

  const liveGroups = kept(groups ?? []);
  const liveItems = kept(items ?? []);
  const byGroup = new Map<string, { q: string; a: string }[]>();
  for (const item of liveItems) {
    const list = byGroup.get(item.group_id) ?? [];
    list.push({ q: item.question, a: item.answer });
    byGroup.set(item.group_id, list);
  }

  const payload = {
    groups: liveGroups.map((g) => ({
      id: g.id,
      title: g.title,
      items: byGroup.get(g.id) ?? [],
    })),
  };

  return publicJsonResponse(req, await signPayload(payload), etag);
}
