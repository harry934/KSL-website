#!/usr/bin/env bash
# Clear the temporary "too many login attempts" lock.
# Safe to run: it only deletes failed sign-in rows from the last day.
# Run on the VPS:
#   bash deploy/vps/unlock-logins.sh
set -euo pipefail

ENV_FILE=""
if [[ -f /etc/ksl-portal.env ]]; then
  ENV_FILE=/etc/ksl-portal.env
elif [[ -f /opt/kenyashipyards/admin-api/staff-portal/.env.production ]]; then
  ENV_FILE=/opt/kenyashipyards/admin-api/staff-portal/.env.production
elif [[ -f /opt/ksl-website/staff-portal/.env.production ]]; then
  ENV_FILE=/opt/ksl-website/staff-portal/.env.production
fi

if [[ -z "$ENV_FILE" ]]; then
  echo "Could not find the portal env file." >&2
  exit 1
fi

set -a
# shellcheck disable=SC1090
. "$ENV_FILE"
set +a

if [[ -z "${DATABASE_URL:-}" ]]; then
  echo "DATABASE_URL is missing in $ENV_FILE" >&2
  exit 1
fi

psql "$DATABASE_URL" -c "DELETE FROM login_attempts WHERE succeeded = false AND created_at > now() - interval '1 day';"
echo "Login lock cleared. Try https://kenyashipyards.co.ke/kwela/login again."