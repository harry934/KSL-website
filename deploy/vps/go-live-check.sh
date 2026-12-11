#!/usr/bin/env bash
# Quick smoke test: public site talks to the portal on this VPS.
# Run on the VPS:
#   bash deploy/vps/go-live-check.sh
#   bash deploy/vps/go-live-check.sh kenyashipyards.co.ke
set -euo pipefail

DOMAIN="${1:-kenyashipyards.co.ke}"
DOMAIN="${DOMAIN#https://}"
DOMAIN="${DOMAIN%%/*}"
BASE="https://${DOMAIN}"
PORTAL="${BASE}/kwela"
PUBLIC_JS=""
if [[ -d /var/www/kenyashipyards ]]; then
  PUBLIC_JS="/var/www/kenyashipyards/js/portal-host.js"
elif [[ -d /var/www/ksl ]]; then
  PUBLIC_JS="/var/www/ksl/js/portal-host.js"
fi

pass() { echo "  OK  $1"; }
fail() { echo "  FAIL $1"; FAIL=1; }

FAIL=0
echo "Go-live check for ${DOMAIN}"
echo "----------------------------------------"

if curl -sf --max-time 15 "${PORTAL}/api/health" | grep -q '"database":"up"'; then
  pass "Portal health + database"
else
  fail "Portal health (${PORTAL}/api/health)"
fi

ORIGIN="$(curl -sI --max-time 15 -H "Origin: ${BASE}" "${PORTAL}/api/public/settings" | tr -d '\r' | awk -F': ' 'tolower($1)=="access-control-allow-origin"{print $2; exit}')"
if [[ "$ORIGIN" == "$BASE" ]] || [[ "$ORIGIN" == "https://www.${DOMAIN}" ]]; then
  pass "CORS for public API (${ORIGIN})"
else
  fail "CORS (got '${ORIGIN:-<none>}', expected ${BASE})"
fi

IMAGES_BODY="$(curl -sf --max-time 15 "${PORTAL}/api/public/site-images" || true)"
if echo "$IMAGES_BODY" | grep -q "/kwela"; then
  fail "Public image API still names the staff path"
elif echo "$IMAGES_BODY" | grep -q "https://${DOMAIN}/storage/media-public/"; then
  pass "Image URLs use the public media path"
else
  fail "Image URLs still wrong — run switch-to-domain.sh and rebuild portal"
fi

if curl -sf --max-time 15 "${BASE}/api/public/settings" | grep -q '{'; then
  pass "Same-origin /api/public/settings"
else
  fail "Same-origin /api/public/settings — reload Nginx from kenyashipyards-ip.conf"
fi

LEGACY_HTTP=0
for path in site-images settings gallery organization "news?limit=20"; do
  if curl -sf --max-time 20 "${PORTAL}/api/public/${path}" | grep -q 'http://178.162.219.218'; then
    LEGACY_HTTP=1
    break
  fi
done
if [[ "$LEGACY_HTTP" -eq 1 ]]; then
  fail "API still returns http://178.162.219.218 (pull latest code, rebuild portal)"
else
  pass "No legacy http://178.162.219.218 URLs in public APIs"
fi

MAINT="$(curl -sf --max-time 15 "${PORTAL}/api/public/maintenance")"
if echo "$MAINT" | grep -q '"enabled"'; then
  pass "Maintenance API responds"
else
  fail "Maintenance API"
fi

TOKEN="$(curl -sf --max-time 15 "${PORTAL}/api/public/contact-token")"
if echo "$TOKEN" | grep -q '"challenge"'; then
  pass "Contact form challenge token"
else
  fail "Contact token API"
fi

if [[ -n "$PUBLIC_JS" ]] && [[ -f "$PUBLIC_JS" ]]; then
  if grep -q '/kwela' "$PUBLIC_JS"; then
    fail "portal-host.js still names the staff path"
  elif grep -q 'var origin = "same"' "$PUBLIC_JS"; then
    pass "portal-host.js uses same-origin content API"
  else
    fail "portal-host.js — run switch-to-domain.sh and publish-public"
  fi
else
  echo "  skip portal-host.js (public root not found)"
fi

echo "----------------------------------------"
if [[ "$FAIL" -eq 0 ]]; then
  echo "All checks passed."
  echo "In admin: change a footer line → Save → hard-refresh ${BASE}/"
  echo "Maintenance: toggle in Settings → confirm on ${BASE}/ (not only on IP)"
  echo "Contact: open ${BASE}/contact.html and send a test message"
  exit 0
fi
echo "Some checks failed — fix above, then:"
echo "  bash deploy/vps/switch-to-domain.sh ${DOMAIN}"
exit 1