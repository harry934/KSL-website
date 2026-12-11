import { createDatabaseClient } from "@/lib/db-client";
import { requireStaff, logActivity, dbError } from "@/lib/api-auth";
import { aboutPageIsLive, cleanAboutPage, SHIPPED_ABOUT_PAGE } from "@/lib/about-page";
import { clearReviewDraft, editorSavePlan, overlaySettings, saveBody } from "@/lib/draft-review";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  const { error } = await requireStaff("organization", "view");
  if (error) return error;

  const admin = createDatabaseClient();
  const { data, error: loadErr } = await admin.from("organization_settings").select("about_page").eq("id", "default").maybeSingle();
  if (loadErr) return NextResponse.json({ error: dbError(loadErr) }, { status: 500 });

  const settings = await overlaySettings(admin, "organization_settings", "default", data);
  const stored = settings?.about_page;
  const page = aboutPageIsLive(stored) ? cleanAboutPage(stored) : structuredClone(SHIPPED_ABOUT_PAGE);
  const pending = Boolean(settings && (settings as { pending_review?: boolean }).pending_review);
  return NextResponse.json({ page, pending, live: aboutPageIsLive(stored) });
}

export async function POST(req: NextRequest) {
  const { error, session } = await requireStaff("organization", "edit");
  if (error || !session) return error;

  const body = await req.json().catch(() => ({}));
  const page = cleanAboutPage(body.page ?? body);
  const admin = createDatabaseClient();

  const plan = await editorSavePlan(admin, session, "organization", "organization_settings", {
    settings: true,
    key: "default",
    title: "Who we are",
    payload: { about_page: page },
  });
  if (plan.held) return plan.held;

  const { data: existing } = await admin.from("organization_settings").select("id").eq("id", "default").maybeSingle();
  const { error: upErr } = existing
    ? await admin.from("organization_settings").update({ about_page: page }).eq("id", "default")
    : await admin.from("organization_settings").insert({ id: "default", about_page: page });
  if (upErr) return NextResponse.json({ error: dbError(upErr) }, { status: 500 });

  await logActivity(session.userId, "organization", "update", "about_page", "default");
  await clearReviewDraft(admin, "organization_settings", null, "default");
  return NextResponse.json(saveBody(session, "organization"));
}