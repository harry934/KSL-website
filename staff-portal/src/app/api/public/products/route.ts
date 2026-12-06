import { createDatabaseClient } from "@/lib/db-client";
import { toPublicProductsPayload, type ProductRow, type ProductsSettings } from "@/lib/products";
import { signPayload } from "@/lib/stored-file";
import { kept } from "@/lib/recycle";
import { NextRequest, NextResponse } from "next/server";
import { etagFromRevision } from "@/lib/public-revision";
import { publicJsonResponse } from "@/lib/public-json-response";

export async function GET(req: NextRequest) {
  const etag = await etagFromRevision(
    `SELECT
       (SELECT COUNT(*) FROM products WHERE status = 'published' AND deleted_at IS NULL)::text AS c,
       GREATEST(
         COALESCE((SELECT MAX(updated_at) FROM products WHERE status = 'published' AND deleted_at IS NULL), '-infinity'::timestamptz),
         COALESCE((SELECT MAX(updated_at) FROM products_settings WHERE id = 'default'), '-infinity'::timestamptz)
       )::text AS m`,
  );
  const admin = createDatabaseClient();
  const [settingsRes, itemsRes] = await Promise.all([
    admin.from("products_settings").select("*").eq("id", "default").maybeSingle(),
    admin.from("products").select("*").eq("status", "published").order("sort_order", { ascending: true }),
  ]);
  if (settingsRes.error || itemsRes.error) {
    return NextResponse.json({ error: "Unavailable" }, { status: 500 });
  }

  const payload = await signPayload(
    toPublicProductsPayload(settingsRes.data as ProductsSettings | null, kept((itemsRes.data ?? []) as Array<ProductRow & { deleted_at?: string | null }>))
  );
  return publicJsonResponse(req, payload, etag);
}
