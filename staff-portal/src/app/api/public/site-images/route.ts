import { createDatabaseClient } from "@/lib/db-client";
import { HOME_HERO_SLOT, isImagePath, parseHeroBundle, safeImageUrl, SITE_IMAGE_SLOTS } from "@/lib/site-images";
import { NextRequest, NextResponse } from "next/server";
import { signPayload } from "@/lib/stored-file";
import { etagFromRevision } from "@/lib/public-revision";
import { publicJsonResponse } from "@/lib/public-json-response";

export async function GET(req: NextRequest) {
  const etag = await etagFromRevision(
    `SELECT COUNT(*)::text AS c, COALESCE(MAX(updated_at)::text, '') AS m FROM site_image_overrides`,
  );
  const { data, error } = await createDatabaseClient()
    .from("site_image_overrides")
    .select("slot_id, public_url, media")
    .eq("source", "storage");
  if (error) return NextResponse.json({ error: "Unavailable" }, { status: 500 });

  const images: Record<string, string> = {};
  let hero: {
    kind: "image" | "video";
    url: string;
    crop: { x: number; y: number; w: number; h: number } | null;
    trim: { start: number; end: number } | null;
    title: string;
    subtitle: string;
    buttonLabel: string;
    buttonUrl: string;
  }[] = [];
  let heroMode: "video_only" | "video_and_images" | "images_only" = "video_and_images";
  for (const row of data ?? []) {
    if (row.slot_id === HOME_HERO_SLOT) {
      const bundle = parseHeroBundle(row.media);
      heroMode = bundle.mode;
      const items = bundle.items.filter((item) => item.kind === "image");
      if (items.length) {
        hero = items.map((item) => ({
          kind: "image" as const,
          url: item.public_url,
          crop: null,
          trim: null,
          title: item.title,
          subtitle: item.subtitle,
          buttonLabel: item.buttonLabel,
          buttonUrl: item.buttonUrl,
        }));
        images[HOME_HERO_SLOT] = hero[0].url;
        continue;
      }
      // video_only (or empty slides) still publishes the chosen mode.
      continue;
    }
    const url = safeImageUrl(row.public_url);
    if (row.slot_id && url && isImagePath(url)) images[row.slot_id] = url;
  }

  for (const slot of SITE_IMAGE_SLOTS) {
    if (images[slot.id] || !slot.src || slot.id === HOME_HERO_SLOT) continue;
    if (slot.kind === "css" && slot.id.startsWith("header.")) images[slot.id] = slot.src;
  }

  return publicJsonResponse(req, await signPayload({ images, hero, heroMode }), etag);
}
