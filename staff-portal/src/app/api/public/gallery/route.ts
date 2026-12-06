import { createDatabaseClient } from "@/lib/db-client";
import { toPublicPhoto, toPublicVideo } from "@/lib/gallery";
import { signPayload } from "@/lib/stored-file";
import { NextRequest, NextResponse } from "next/server";
import { etagFromRevision } from "@/lib/public-revision";
import { publicJsonResponse } from "@/lib/public-json-response";

export const dynamic = "force-dynamic";

const PHOTO_COLS =
  "id, title, alt_text, category, tags, storage_path, public_url, sort_order, status, updated_at";
const VIDEO_COLS =
  "id, youtube_id, title, caption, featured, sort_order, status, storage_path, public_url, content_type, updated_at";

/** Published gallery photos and videos for the public site. */
export async function GET(req: NextRequest) {
  const etag = await etagFromRevision(
    `SELECT
       (SELECT COUNT(*) FROM gallery_photos WHERE status = 'published' AND deleted_at IS NULL)::text
       || '-' || (SELECT COUNT(*) FROM gallery_videos WHERE status = 'published' AND deleted_at IS NULL)::text AS c,
       GREATEST(
         COALESCE((SELECT MAX(updated_at) FROM gallery_photos WHERE status = 'published' AND deleted_at IS NULL), '-infinity'::timestamptz),
         COALESCE((SELECT MAX(updated_at) FROM gallery_videos WHERE status = 'published' AND deleted_at IS NULL), '-infinity'::timestamptz)
       )::text AS m`,
  );

  const admin = createDatabaseClient();
  const [photosRes, videosRes] = await Promise.all([
    admin
      .from("gallery_photos")
      .select(PHOTO_COLS)
      .eq("status", "published")
      .is("deleted_at", null)
      .order("sort_order", { ascending: true }),
    admin
      .from("gallery_videos")
      .select(VIDEO_COLS)
      .eq("status", "published")
      .is("deleted_at", null)
      .order("sort_order", { ascending: true }),
  ]);

  if (photosRes.error || videosRes.error) {
    return NextResponse.json({ error: "Unavailable" }, { status: 500 });
  }

  const photos = (photosRes.data ?? []).filter((row) => !row.deleted_at);
  const videos = (videosRes.data ?? []).filter((row) => !row.deleted_at);

  const payload = await signPayload({
    photos: photos.map(toPublicPhoto),
    videos: videos.map(toPublicVideo),
  });
  return publicJsonResponse(req, payload, etag);
}