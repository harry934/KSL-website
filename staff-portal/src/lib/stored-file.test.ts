import assert from "node:assert/strict";
import test from "node:test";
import { openStoredUrl, publicDocumentPath, signPayload } from "./stored-file.ts";

test("public payload signing never exposes private stored-file paths", async () => {
  const previousPortal = process.env.NEXT_PUBLIC_PORTAL_URL;
  const previousBase = process.env.NEXT_PUBLIC_BASE_PATH;
  process.env.NEXT_PUBLIC_PORTAL_URL = "https://portal.example.test/kwela";
  process.env.NEXT_PUBLIC_BASE_PATH = "/kwela";
  process.env.NEXT_PUBLIC_SITE_URL = "https://www.example.test";
  try {
    const payload = await signPayload({
      image: "gallery/1710000000000-abcd1234.jpg",
      staticImg: "http://178.162.219.218/img/ksl/gallery/photo.jpg",
      broken: "http://178.162.219.218/api/stored-file?bucket=media-public&path=organization/photo.jpg",
      privateFile: "private:downloads/reports/annual.pdf",
      legacy: '<a href="https://project.supabase.co/storage/v1/object/authenticated/downloads/reports/annual.pdf">file</a>',
    });

    assert.equal(payload.privateFile, "");
    assert.equal(payload.legacy, '<a href="">file</a>');
    const image = new URL(payload.image);
    assert.equal(image.origin, "https://www.example.test");
    assert.equal(image.pathname, "/storage/media-public/gallery/1710000000000-abcd1234.jpg");
    assert.equal(image.search, "");
    const fixed = new URL(payload.broken);
    assert.equal(fixed.origin, "https://www.example.test");
    assert.equal(fixed.pathname, "/storage/media-public/organization/photo.jpg");
    assert.equal(JSON.stringify(payload).includes("/kwela"), false);
    assert.equal(payload.staticImg, "https://www.example.test/img/ksl/gallery/photo.jpg");
  } finally {
    if (previousPortal === undefined) delete process.env.NEXT_PUBLIC_PORTAL_URL;
    else process.env.NEXT_PUBLIC_PORTAL_URL = previousPortal;
    if (previousBase === undefined) delete process.env.NEXT_PUBLIC_BASE_PATH;
    else process.env.NEXT_PUBLIC_BASE_PATH = previousBase;
    delete process.env.NEXT_PUBLIC_SITE_URL;
  }
});

test("only explicit download references receive signed links", async () => {
  const previousPortal = process.env.NEXT_PUBLIC_PORTAL_URL;
  const previousSecret = process.env.STORED_FILE_SIGNING_SECRET;
  process.env.NEXT_PUBLIC_PORTAL_URL = "https://portal.example.test";
  process.env.STORED_FILE_SIGNING_SECRET = "test-stored-file-signing-secret-at-least-32-bytes";
  try {
    const url = new URL(await openStoredUrl("private:downloads/reports/annual.pdf"));
    assert.equal(url.searchParams.get("bucket"), "downloads");
    assert.equal(url.searchParams.get("path"), "downloads/reports/annual.pdf");
    assert.ok(url.searchParams.get("signature"));
    assert.equal(await openStoredUrl("private:avatars/profile.png"), "");
    assert.equal(await openStoredUrl("docs/KSL-Brochure-version-28-NOV-2024.pdf"), "docs/KSL-Brochure-version-28-NOV-2024.pdf");
    assert.equal(publicDocumentPath("docs/../secret.pdf"), "");
    assert.equal(publicDocumentPath("https://example.test/docs/file.pdf"), "");
  } finally {
    if (previousPortal === undefined) delete process.env.NEXT_PUBLIC_PORTAL_URL;
    else process.env.NEXT_PUBLIC_PORTAL_URL = previousPortal;
    if (previousSecret === undefined) delete process.env.STORED_FILE_SIGNING_SECRET;
    else process.env.STORED_FILE_SIGNING_SECRET = previousSecret;
  }
});
