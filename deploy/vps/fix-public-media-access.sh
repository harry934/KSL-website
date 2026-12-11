#!/usr/bin/env bash
# Nginx serves /storage/media-public/ from disk. www-data must traverse STORAGE_DIR
# and read files — otherwise the site shows default photos (API URLs return 403).
#
# Usage on VPS:
#   bash deploy/vps/fix-public-media-access.sh
set -euo pipefail

STORAGE_DIR="/var/lib/ksl-portal/files"
if [[ -f /etc/ksl-portal.env ]]; then
  # shellcheck disable=SC1091
  set -a; . /etc/ksl-portal.env; set +a
fi
STORAGE_DIR="${STORAGE_DIR:-/var/lib/ksl-portal/files}"
PUBLIC="${STORAGE_DIR}/media-public"

if [[ ! -d "$PUBLIC" ]]; then
  echo "No public media dir at $PUBLIC — nothing to fix."
  exit 0
fi

echo "Opening read access for Nginx (www-data) under $PUBLIC"

# Traverse /var/lib/ksl-portal/... without opening unrelated private buckets.
sudo chmod o+x /var/lib/ksl-portal 2>/dev/null || true
sudo chmod o+x "$(dirname "$STORAGE_DIR")" 2>/dev/null || true
sudo chmod o+x "$STORAGE_DIR" 2>/dev/null || true

sudo find "$PUBLIC" -type d -exec chmod 755 {} \;
sudo find "$PUBLIC" -type f -exec chmod 644 {} \;

SAMPLE="$(find "$PUBLIC" -type f \( -iname '*.jpg' -o -iname '*.webp' -o -iname '*.png' \) 2>/dev/null | head -1 || true)"
if [[ -n "$SAMPLE" ]]; then
  REL="${SAMPLE#${STORAGE_DIR}/media-public/}"
  REL="${REL//\\//}"
  echo "Test locally (expect HTTP 200):"
  echo "  curl -sS -o /dev/null -w '%{http_code}\\n' -H 'Host: kenyashipyards.co.ke' \\"
  echo "    'http://127.0.0.1/storage/media-public/${REL}'"
else
  echo "No sample image file found under $PUBLIC yet."
fi