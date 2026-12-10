#!/usr/bin/env bash
# Pull latest code, point URLs at the domain, rebuild portal, publish site, run checks.
# Run ON THE VPS:
#   bash /opt/kenyashipyards/admin-api/deploy/vps/deploy-go-live.sh
set -euo pipefail

DOMAIN="${1:-kenyashipyards.co.ke}"

if [[ -d /opt/kenyashipyards/admin-api ]]; then
  ROOT=/opt/kenyashipyards/admin-api
elif [[ -d /opt/ksl-website ]]; then
  ROOT=/opt/ksl-website
else
  echo "Could not find repo on this VPS." >&2
  exit 1
fi

cd "$ROOT"
echo "==> git pull"
git fetch origin
git checkout vps-postgres
git pull origin vps-postgres

bash "$ROOT/deploy/vps/switch-to-domain.sh" "$DOMAIN"
bash "$ROOT/deploy/vps/unlock-logins.sh"
bash "$ROOT/deploy/vps/go-live-check.sh" "$DOMAIN"