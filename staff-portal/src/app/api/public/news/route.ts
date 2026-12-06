import { toPublicNewsItem, toPublicNewsListItem, type NewsRow } from "@/lib/news";
import { nairobiToday, normalizeCalendarDay } from "@/lib/dates";
import { query } from "@/lib/db";
import { signPayload } from "@/lib/stored-file";
import { NextRequest, NextResponse } from "next/server";
import { etagFromRevision } from "@/lib/public-revision";
import { publicJsonResponse, weakEtag } from "@/lib/public-json-response";

const LIVE_WHERE = `status = 'published'
  AND deleted_at IS NULL
  AND (go_live_on IS NULL OR go_live_on <= $1::date)`;

function filterLive(rows: NewsRow[], today: string) {
  return rows.filter((row) => {
    const goLive = normalizeCalendarDay(row.go_live_on);
    return !goLive || goLive <= today;
  });
}

export async function GET(req: NextRequest) {
  const today = nairobiToday();
  const slug = new URL(req.url).searchParams.get("slug")?.trim();

  if (slug) {
    const result = await query<NewsRow>(
      `SELECT *
       FROM news_items
       WHERE slug = $2
         AND ${LIVE_WHERE}
       LIMIT 1`,
      [today, slug],
    );
    const row = result.rows[0];
    if (!row) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    const etag = weakEtag([row.updated_at, row.slug, row.published_at]);
    const payload = await signPayload({ items: [toPublicNewsItem(row)] });
    return publicJsonResponse(req, payload, etag);
  }

  const limitParam = new URL(req.url).searchParams.get("limit");
  const limit = limitParam ? Math.min(100, Math.max(1, Number.parseInt(limitParam, 10) || 0)) : 0;

  const etag = await etagFromRevision(
    `SELECT COUNT(*)::text AS c, COALESCE(MAX(updated_at)::text, '') AS m
     FROM news_items WHERE ${LIVE_WHERE}`,
    [today],
  );

  let sql = `SELECT id, slug, title, excerpt, category, published_date, image_path, image_alt,
                    author, location, status, published_at, go_live_on, updated_at
             FROM news_items
             WHERE ${LIVE_WHERE}
             ORDER BY published_date DESC NULLS LAST, published_at DESC NULLS LAST, title ASC`;
  if (limit > 0) sql += ` LIMIT ${limit}`;

  const result = await query<NewsRow>(sql, [today]);
  const live = filterLive(result.rows, today).map(toPublicNewsListItem);
  const payload = await signPayload({ items: live });
  return publicJsonResponse(req, payload, etag);
}