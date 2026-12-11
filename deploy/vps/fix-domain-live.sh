#!/usr/bin/env bash
# Restore https://kenyashipyards.co.ke after a wrong apply-update (IP URLs / Cloudflare 521).
# Run ON THE VPS as user moha (sudo only for nginx + deploy marker):
#
#   cd /opt/kenyashipyards/admin-api
#   bash deploy/vps/fix-domain-live.sh
#
# Then in Cloudflare: SSL/TLS → Overview → Flexible (until origin has HTTPS on :443).
set -euo pipefail

DOMAIN="${1:-kenyashipyards.co.ke}"

if [[ -d /opt/kenyashipyards/admin-api ]]; then
  ROOT=/opt/kenyashipyards/admin-api
elif [[ -d /opt/ksl-website ]]; then
  ROOT=/opt/ksl-website
else
  echo "Clone not found. Expected /opt/kenyashipyards/admin-api" >&2
  exit 1
fi

cd "$ROOT"
echo "=== Fix live domain: $DOMAIN ==="
bash deploy/vps/switch-to-domain.sh "$DOMAIN"

if [[ -f deploy/vps/nginx/kenyashipyards-ip.conf ]]; then
  echo "Reloading Nginx (:80, domain only — bare VPS IP returns 403)..."
  sudo cp deploy/vps/nginx/kenyashipyards-ip.conf /etc/nginx/sites-available/kenyashipyards
  sudo ln -sf /etc/nginx/sites-available/kenyashipyards /etc/nginx/sites-enabled/kenyashipyards
  sudo nginx -t
  sudo systemctl reload nginx
fi

echo
echo "=== VPS checks (should succeed) ==="
curl -sS --max-time 5 http://127.0.0.1/kwela/api/health || true
echo
curl -sS -o /dev/null -w "http://127.0.0.1/ → HTTP %{http_code}\n" http://127.0.0.1/
curl -sS -o /dev/null -w "Host: $DOMAIN on loopback → HTTP %{http_code}\n" -H "Host: $DOMAIN" http://127.0.0.1/

echo
echo "=============================================="
echo " REQUIRED — Cloudflare dashboard (anyone with login):"
echo "   1. DNS: A record for @ and www → 178.162.219.218 (Proxied / orange cloud)"
echo "   2. SSL/TLS → Overview → set mode to FLEXIBLE"
echo "      (Your VPS has no HTTPS on port 443 yet; Full mode causes Error 521.)"
echo "   3. Caching → Purge Everything (optional)"
echo " Then open: https://$DOMAIN/"
echo " Admin:     https://$DOMAIN/kwela/login"
echo "=============================================="