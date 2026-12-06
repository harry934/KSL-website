import { createDatabaseClient } from "@/lib/db-client";
import { isEventLive, splitEventsByDate, type EventRow } from "@/lib/events";
import { nairobiToday } from "@/lib/dates";
import { openStoredUrl, signPayload } from "@/lib/stored-file";
import { NextRequest, NextResponse } from "next/server";
import { etagFromRevision } from "@/lib/public-revision";
import { publicJsonResponse } from "@/lib/public-json-response";

export async function GET(req: NextRequest) {
  const etag = await etagFromRevision(
    `SELECT COUNT(*)::text AS c, COALESCE(MAX(updated_at)::text, '') AS m
     FROM event_items WHERE status = 'published' AND deleted_at IS NULL`,
  );

  const admin = createDatabaseClient();
  const today = nairobiToday();
  let { data, error } = await admin
    .from("event_items")
    .select(
      "id, title, slug, excerpt, event_date, event_end, location, image, image_alt, body_html, status, sort_order, updated_at",
    )
    .eq("status", "published")
    .is("deleted_at", null);
  if (error) {
    const again = await admin.from("event_items").select("*").eq("status", "published");
    data = again.data;
    error = again.error;
  }

  if (error) return NextResponse.json({ error: "Unavailable" }, { status: 500 });

  const live = ((data ?? []) as EventRow[]).filter((row) => isEventLive(row, today));
  const split = splitEventsByDate(live, today);

  for (const list of [split.upcoming, split.past]) {
    for (const item of list) {
      if (item.image) {
        item.image = (await openStoredUrl(item.image)) || item.image;
      }
    }
  }

  return publicJsonResponse(req, await signPayload(split), etag);
}