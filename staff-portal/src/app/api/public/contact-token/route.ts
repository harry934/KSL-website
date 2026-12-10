import { issueContactToken } from "@/lib/contact-token";
import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    { challenge: issueContactToken() },
    { headers: { "Cache-Control": "no-store" } }
  );
}
