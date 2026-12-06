-- Read-only performance checks for VPS PostgreSQL (ksl).
-- Run as ksl_runtime or a read-only role: psql "$DATABASE_URL" -f guides/PERFORMANCE-DB-CHECKS.sql

\timing on

EXPLAIN ANALYZE
SELECT id, slug, title, excerpt, category, published_date, image_path, image_alt,
       author, location, status, published_at, go_live_on, updated_at
FROM news_items
WHERE status = 'published'
  AND deleted_at IS NULL
  AND (go_live_on IS NULL OR go_live_on <= CURRENT_DATE)
ORDER BY published_date DESC NULLS LAST, published_at DESC NULLS LAST, title ASC;

EXPLAIN ANALYZE
SELECT COUNT(*)::text, COALESCE(MAX(updated_at)::text, '')
FROM news_items
WHERE status = 'published' AND deleted_at IS NULL;

EXPLAIN ANALYZE
SELECT id, title, alt_text, category, tags, storage_path, public_url, sort_order, status, updated_at
FROM gallery_photos
WHERE status = 'published' AND deleted_at IS NULL
ORDER BY sort_order;

-- Staff portal search pattern (title ILIKE) — inspect for seq scan at scale.
EXPLAIN ANALYZE
SELECT id, title, category, excerpt
FROM news_items
WHERE deleted_at IS NULL
  AND (title ILIKE '%ship%' OR excerpt ILIKE '%ship%' OR category ILIKE '%ship%')
LIMIT 6;