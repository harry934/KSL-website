import { createDatabaseClient } from "@/lib/db-client";
import {
  DEFAULT_WHAT_WE_DO_CARDS,
  mergeSiteSettings,
  whatWeDoCardFromRow,
  type WhatWeDoItemRow,
} from "@/lib/site-settings";
import { NextRequest, NextResponse } from "next/server";
import { signPayload } from "@/lib/stored-file";
import { etagFromRevision } from "@/lib/public-revision";
import { publicJsonResponse } from "@/lib/public-json-response";

export async function GET(req: NextRequest) {
  const etag = await etagFromRevision(
    `SELECT COUNT(*)::text AS c, COALESCE(MAX(updated_at)::text, '') AS m
     FROM site_settings WHERE status = 'published'`,
  );
  const admin = createDatabaseClient();
  const { data, error } = await admin.from("site_settings").select("key, value").eq("status", "published");
  if (error) return NextResponse.json({ error: "Unavailable" }, { status: 500 });

  const settings = mergeSiteSettings(data ?? []);
  const { data: cards } = await admin
    .from("home_what_we_do_items")
    .select("*")
    .eq("status", "published")
    .is("deleted_at", null)
    .order("sort_order", { ascending: true });

  if (cards?.length) {
    settings.what_we_do = {
      label: settings.what_we_do.label,
      cards: (cards as WhatWeDoItemRow[]).map(whatWeDoCardFromRow),
    };
  } else if (!settings.what_we_do.cards.length) {
    settings.what_we_do.cards = structuredClone(DEFAULT_WHAT_WE_DO_CARDS);
  }

  return publicJsonResponse(req, await signPayload(settings), etag);
}
