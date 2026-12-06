import sharp from "sharp";
import { loadStoredFile, saveStoredFile } from "@/lib/storage";

const MAX_EDGE = 2560;
const WEBP_QUALITY = 82;

/** Generate a WebP preview alongside the original without blocking the upload response. */
async function writePreview(bucket: string, storagePath: string, buffer: Buffer) {
  const base = storagePath.replace(/\.[^.]+$/, "");
  const previewPath = `${base}-preview.webp`;
  const out = await sharp(buffer)
    .rotate()
    .resize(MAX_EDGE, MAX_EDGE, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: WEBP_QUALITY })
    .toBuffer();
  await saveStoredFile(bucket, previewPath, out, "image/webp");
}

/** After a direct upload buffer is saved. */
export function scheduleImagePreview(bucket: string, storagePath: string, buffer: Buffer) {
  if (bucket !== "media-public") return;
  if (!/\.(jpe?g|png|webp)$/i.test(storagePath)) return;
  setImmediate(() => {
    void writePreview(bucket, storagePath, buffer).catch((error) => {
      console.error("Could not generate image preview variant", storagePath, error);
    });
  });
}

/** After a chunked upload finishes (read back from disk). */
export function scheduleImagePreviewFromPath(bucket: string, storagePath: string) {
  if (bucket !== "media-public") return;
  if (!/\.(jpe?g|png|webp)$/i.test(storagePath)) return;
  setImmediate(() => {
    void (async () => {
      const stored = await loadStoredFile(bucket, storagePath);
      if (!stored?.bytes?.length) return;
      await writePreview(bucket, storagePath, stored.bytes);
    })().catch((error) => {
      console.error("Could not generate image preview variant from path", storagePath, error);
    });
  });
}