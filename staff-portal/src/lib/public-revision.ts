import { query } from "@/lib/db";
import { weakEtag } from "@/lib/public-json-response";

/** ETag from a cheap COUNT + MAX(updated_at) query. */
export async function etagFromRevision(sql: string, values: readonly unknown[] = []) {
  const result = await query<{ c: string; m: string }>(sql, values);
  const row = result.rows[0];
  return weakEtag([row?.c ?? "0", row?.m ?? ""]);
}