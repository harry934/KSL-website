# KSL performance audit — 2026

**Branch:** `vps-postgres`  
**Baseline host:** `http://178.162.219.218`  
**Measured from:** developer workstation (network path to VPS)

## Baseline (before this audit)

| Endpoint | HTTP | Time (s) | Size (B) |
|----------|------|----------|----------|
| `/kwela/api/public/news` | 200 | 0.42 | 3193 |
| `/kwela/api/public/gallery` | 200 | 0.51 | 7185 |
| `/kwela/api/public/organization` | 200 | 0.69 | 14417 |
| `/kwela/api/public/projects` | 200 | 0.41 | 12123 |
| `/kwela/api/public/services` | 200 | 0.59 | 28085 |
| `/kwela/api/public/settings` | 200 | 0.38 | 3852 |

## Changes in this audit

### Delivery

- Nginx: gzip + long-cache for versioned static assets (`deploy/vps/nginx/kenyashipyards-ip.conf`); `no-cache` on HTML; media-public alias block documented.
- `DEPLOYMENT.md`: reload note after nginx template changes.
- Public APIs: `PUBLIC_CMS_CACHE` → `private, max-age=0, must-revalidate` + **ETag** / **304** via [`public-json-response.ts`](../staff-portal/src/lib/public-json-response.ts) on all `/api/public/*` CMS routes.
- News: list omits `body_html`; `?slug=` returns full article; `?limit=` for home prefetch.

### Public frontend

- Skeleton shimmer for `[data-ksl-await]` regions (`js/ksl-live.js`); home news/events mounts (`js/pages/home.js`).
- Script loader: jQuery first, then parallel early + bundle scripts (`js/scripts.js`, `ASSET_V=20261206-perf`).
- Removed unused Owl Carousel CSS from public HTML pages.
- Home: dropped unused `parallax` / `counter` bundles; hero video `preload=metadata` (src via `hero-fetch.js`).
- FAQ search debounce ~280ms (`js/pages/faq.js`).
- Article page fetches `?slug=` for body HTML (`js/pages/article.js`).
- Client fetches allow browser revalidation (removed forced `no-store` when portal is configured).

### Staff portal

- [`ListSkeleton`](../staff-portal/src/components/ui/list-skeleton.tsx) on major editor list views.
- Portal search: 300ms debounce + `AbortController` (`portal-search.tsx`).
- News delete: optimistic list removal with rollback on failure.

### Uploads

- Async WebP preview variants (`staff-portal/src/lib/image-variants.ts`) on direct and chunked image uploads.

### Database (ops)

- Read-only checks: [`guides/PERFORMANCE-DB-CHECKS.sql`](PERFORMANCE-DB-CHECKS.sql) — run on VPS before adding indexes.

## Deploy

```bash
git push origin vps-postgres
# on VPS:
cd /opt/ksl-website && bash deploy/vps/apply-update.sh 178.162.219.218
```

Re-run the baseline curls above after deploy and hard-refresh the browser.

## After deploy — re-measure

```bash
VPS_IP=178.162.219.218
BASE="http://${VPS_IP}/kwela"
for path in /api/public/news /api/public/gallery /api/public/organization /api/public/projects /api/public/services; do
  echo -n "$path "
  curl -sS -o /dev/null -w "HTTP %{http_code} time %{time_total}s size %{size_download}B\n" "${BASE}${path}"
done
```

Hard-refresh public pages (Ctrl+Shift+R) and verify admin publish → public sync within one revalidation.