#!/usr/bin/env bash
# Point the public site + staff portal at your real HTTPS domain (after DNS / Cloudflare).
#
# Fixes: default content on the site, missing admin images, saves not showing publicly.
# Cause: portal-host.js and NEXT_PUBLIC_* still used http://VPS_IP while visitors use HTTPS.
#
# Run ON THE VPS (SSH), from anywhere:
#   bash /opt/kenyashipyards/admin-api/deploy/vps/switch-to-domain.sh
#   bash /opt/kenyashipyards/admin-api/deploy/vps/switch-to-domain.sh kenyashipyards.co.ke
#
# Does NOT change DNS, Cloudflare, or database passwords.
# Does NOT run git pull (do that separately if you need new code).
set -euo pipefail

DOMAIN="${1:-kenyashipyards.co.ke}"
DOMAIN="${DOMAIN#https://}"
DOMAIN="${DOMAIN#http://}"
DOMAIN="${DOMAIN%%/*}"
DOMAIN="${DOMAIN%/}"

if [[ -z "$DOMAIN" ]] || [[ "$DOMAIN" == *" "* ]]; then
  echo "Usage: bash deploy/vps/switch-to-domain.sh [kenyashipyards.co.ke]" >&2
  exit 1
fi

if [[ -d /opt/kenyashipyards/admin-api ]]; then
  ROOT=/opt/kenyashipyards/admin-api
elif [[ -d /opt/ksl-website ]]; then
  ROOT=/opt/ksl-website
else
  SCRIPT_ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
  if [[ -f "$SCRIPT_ROOT/staff-portal/package.json" ]]; then
    ROOT="$SCRIPT_ROOT"
  else
    echo "Could not find repo at /opt/kenyashipyards/admin-api or /opt/ksl-website" >&2
    exit 1
  fi
fi

PORTAL_BASE="https://${DOMAIN}/kwela"
SITE="https://${DOMAIN}"
ORIGINS="${SITE},https://www.${DOMAIN}"
BASE_PATH="/kwela"

ENV_FILE="$ROOT/staff-portal/.env.production"
HOST_JS="$ROOT/js/portal-host.js"
PUBLIC_DEST=/var/www/kenyashipyards
if [[ ! -d "$PUBLIC_DEST" ]]; then
  PUBLIC_DEST=/var/www/ksl
fi

echo "=============================================="
echo " KSL: switch public site to HTTPS domain"
echo "=============================================="
echo " Repo:        $ROOT"
echo " Domain:      $DOMAIN"
echo " Portal URL:  $PORTAL_BASE"
echo " Site URL:    $SITE"
echo " Public root: $PUBLIC_DEST"
echo "=============================================="
echo

if command -v sudo >/dev/null 2>&1; then
  echo "$DOMAIN" | sudo tee /etc/ksl-deploy-domain >/dev/null
else
  echo "$DOMAIN" > /etc/ksl-deploy-domain 2>/dev/null || true
fi
echo "Recorded live hostname in /etc/ksl-deploy-domain (apply-update.sh will not reset to IP)."
echo

step() { echo ""; echo "==> $1"; }

patch_env_file() {
  local path="$1"
  [[ -f "$path" ]] || return 0
  local tmp
  tmp="$(mktemp)"
  python3 - "$path" "$tmp" "$PORTAL_BASE" "$SITE" "$ORIGINS" "$BASE_PATH" <<'PY'
import sys
src, dest, portal, site, origins, base_path = sys.argv[1:7]
wanted = {
    "NEXT_PUBLIC_PORTAL_URL": portal,
    "NEXT_PUBLIC_SITE_URL": site,
    "PUBLIC_SITE_ORIGIN": origins,
    "NEXT_PUBLIC_BASE_PATH": base_path,
}
lines = open(src).read().splitlines()
seen = set()
out = []
for line in lines:
    key = line.split("=", 1)[0] if "=" in line and not line.lstrip().startswith("#") else ""
    if key in wanted:
        out.append(f"{key}={wanted[key]}")
        seen.add(key)
    else:
        out.append(line)
for key, value in wanted.items():
    if key not in seen:
        out.append(f"{key}={value}")
open(dest, "w").write("\n".join(out) + "\n")
PY
  if [[ -w "$path" ]]; then
    cat "$tmp" > "$path"
  else
    sudo cp "$tmp" "$path"
  fi
  rm -f "$tmp"
  echo "    Updated $path"
}

step "1/6 — Set portal URLs in env files"
if [[ ! -f "$ENV_FILE" ]]; then
  echo "Missing $ENV_FILE — copy from staff-portal/.env.example and set DATABASE_URL first." >&2
  exit 1
fi
patch_env_file "$ENV_FILE"
if [[ -f /etc/ksl-portal.env ]]; then
  patch_env_file /etc/ksl-portal.env
fi

step "2/6 — Keep the public site on same-origin /api/public"
python3 - "$HOST_JS" <<'PY'
import re, sys
path = sys.argv[1]
text = open(path).read()
pattern = r'(^[ \t]*var origin = ")[^"]*(";)\s*$'
new, n = re.subn(pattern, r'\g<1>same\2', text, count=1, flags=re.M)
if n != 1:
    sys.exit("Could not find var origin = \"...\" in js/portal-host.js")
open(path, "w").write(new)
PY
echo "    $HOST_JS → same (Nginx forwards /api/public; the staff path stays off the public site)"

step "3/6 — Build staff portal (embeds NEXT_PUBLIC_* in the bundle)"
cd "$ROOT/staff-portal"
PORTAL_TREE_OWNER="$(stat -c '%U:%G' .)"
if command -v sudo >/dev/null 2>&1; then
  sudo chown -R "$PORTAL_TREE_OWNER" .
fi
npm install
set -a
# shellcheck disable=SC1091
. "$ENV_FILE"
if [[ -f /etc/ksl-portal.env ]]; then
  # shellcheck disable=SC1091
  . /etc/ksl-portal.env
fi
set +a
if [[ "${NEXT_PUBLIC_BASE_PATH:-}" != "/kwela" ]]; then
  echo "ERROR: NEXT_PUBLIC_BASE_PATH must be /kwela (got '${NEXT_PUBLIC_BASE_PATH:-<empty>}')" >&2
  exit 1
fi
if [[ "${NEXT_PUBLIC_PORTAL_URL:-}" != "$PORTAL_BASE" ]]; then
  echo "ERROR: NEXT_PUBLIC_PORTAL_URL is '${NEXT_PUBLIC_PORTAL_URL:-}' expected '$PORTAL_BASE'" >&2
  exit 1
fi
npm run build
PORTAL_OWNER="$(stat -c '%U:%G' .)"
if command -v sudo >/dev/null 2>&1; then
  sudo chown -R "$PORTAL_OWNER" .next
  sudo chmod -R a+rX .next
fi

step "4/6 — Restart portal service"
cd "$ROOT"
bash deploy/vps/restart-portal.sh

step "5/6 — Copy public HTML/JS/CSS to $PUBLIC_DEST"
DEST="$PUBLIC_DEST" bash deploy/vps/publish-public.sh

bash "$ROOT/deploy/vps/fix-public-media-access.sh"

if [[ -f "$ROOT/deploy/vps/nginx/kenyashipyards-ip.conf" ]]; then
  echo "==> Nginx — domain only (http://VPS_IP returns 403)"
  sudo cp "$ROOT/deploy/vps/nginx/kenyashipyards-ip.conf" /etc/nginx/sites-available/kenyashipyards
  sudo ln -sf /etc/nginx/sites-available/kenyashipyards /etc/nginx/sites-enabled/kenyashipyards
  sudo nginx -t
  sudo systemctl reload nginx
fi

step "6/6 — Quick checks"
HEALTH="$PORTAL_BASE/api/health"
SETTINGS="$PORTAL_BASE/api/public/settings"
IMAGES="$PORTAL_BASE/api/public/site-images"
echo "    Health:   curl -sS $HEALTH"
curl -sS --max-time 10 "$HEALTH" || { echo "FAIL: health" >&2; exit 1; }
echo
if curl -sS --max-time 10 "$IMAGES" | grep -q 'http://178.162.219.218'; then
  echo "WARNING: API still returns old http://178.162.219.218 image URLs."
  echo "         Re-run this script or confirm NEXT_PUBLIC_PORTAL_URL and rebuild." >&2
else
  echo "    OK: site-images API has no bare IP http URLs"
fi
if curl -sS --max-time 10 "$IMAGES" | grep -q "/kwela"; then
  echo "WARNING: public image API still contains the staff path. Rebuild the portal." >&2
elif curl -sS --max-time 10 "$IMAGES" | grep -q "/storage/media-public/"; then
  echo "    OK: image URLs use /storage/media-public/"
fi

echo
echo "=============================================="
echo " Done."
echo " 1. Open https://${DOMAIN}/ and hard-refresh (Ctrl+Shift+R)"
echo " 2. Admin: https://${DOMAIN}/kwela/login"
echo " 3. If content is still old, clear Cloudflare cache (Caching → Purge)"
echo "=============================================="