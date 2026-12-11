#!/bin/bash
# One-shot update for the VPS portal + public site.
# Run on the VPS after: git push origin vps-postgres (from your PC).
#
# Usage:
#   bash deploy/vps/apply-update.sh
#   bash deploy/vps/apply-update.sh 178.162.219.218
#   bash deploy/vps/apply-update.sh --domain kenyashipyards.co.ke
#
# If the site is live on a real hostname (Cloudflare / HTTPS), use --domain or let
# this script auto-detect from staff-portal/.env.production or /etc/ksl-deploy-domain.
# Do NOT run plain apply-update on a domain site without detection — it used to call
# fill-ip.sh and break https://kenyashipyards.co.ke (Cloudflare 521 / wrong URLs).
set -euo pipefail

IP="178.162.219.218"
DOMAIN=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --domain)
      DOMAIN="${2:-}"
      shift 2
      ;;
    --http)
      # Legacy: apply-update.sh --http IP (not used; fill-ip is only for IP-only staging).
      shift
      ;;
    -h|--help)
      echo "Usage: bash deploy/vps/apply-update.sh [--domain HOST] [VPS_IP]"
      exit 0
      ;;
    *)
      if [[ "$1" =~ ^[0-9]{1,3}(\.[0-9]{1,3}){3}$ ]]; then
        IP="$1"
      fi
      shift
      ;;
  esac
done

if [[ -d /opt/kenyashipyards/admin-api ]]; then
  ROOT=/opt/kenyashipyards/admin-api
elif [[ -d /opt/ksl-website ]]; then
  ROOT=/opt/ksl-website
else
  echo "Could not find /opt/kenyashipyards/admin-api or /opt/ksl-website"
  exit 1
fi

cd "$ROOT"
echo "Updating repo in $ROOT"
git fetch origin
git checkout vps-postgres
git pull origin vps-postgres

detect_domain() {
  local site_url=""
  if [[ -f /etc/ksl-deploy-domain ]]; then
    DOMAIN="$(tr -d '[:space:]' < /etc/ksl-deploy-domain)"
    [[ -n "$DOMAIN" ]] && return 0
  fi
  if [[ -f staff-portal/.env.production ]]; then
    site_url="$(grep -E '^NEXT_PUBLIC_SITE_URL=' staff-portal/.env.production | head -1 | cut -d= -f2- || true)"
    site_url="${site_url#https://}"
    site_url="${site_url#http://}"
    site_url="${site_url%%/*}"
    if [[ -n "$site_url" && ! "$site_url" =~ ^[0-9]{1,3}(\.[0-9]{1,3}){3}$ ]]; then
      DOMAIN="$site_url"
      return 0
    fi
  fi
  return 1
}

if [[ -z "$DOMAIN" ]]; then
  detect_domain || true
fi

if [[ -n "$DOMAIN" ]]; then
  echo "Live hostname mode: $DOMAIN (skipping fill-ip — will not reset URLs to http://$IP)"
else
  echo "IP-only staging mode: setting portal URL for $IP ..."
  bash deploy/vps/fill-ip.sh --http "$IP"
fi

echo "Migrating database (must use ksl_migrator)..."
cd staff-portal
npm install

MIGRATOR_FILE=""
if [[ -f /etc/ksl-portal-migrator.env ]]; then
  MIGRATOR_FILE=/etc/ksl-portal-migrator.env
elif [[ -f .env.migrator ]]; then
  MIGRATOR_FILE="$(pwd)/.env.migrator"
fi

if [[ -n "$MIGRATOR_FILE" ]]; then
  MIGRATOR_ENV_FILE="$MIGRATOR_FILE" npm run db:migrate
else
  echo "WARNING: No /etc/ksl-portal-migrator.env found."
  echo "Skipping migrate for now. Portal code can still rebuild."
  echo "To migrate later, create that file with:"
  echo "  DATABASE_URL=postgresql://ksl_migrator:PASSWORD@127.0.0.1:5432/ksl"
  echo "  DATABASE_SSL=disable"
fi

# Build with the runtime portal env (NEXT_PUBLIC_*).
set -a
if [[ -f /etc/ksl-portal.env ]]; then
  # shellcheck disable=SC1091
  . /etc/ksl-portal.env
elif [[ -f .env.production ]]; then
  # shellcheck disable=SC1091
  . ./.env.production
elif [[ -f .env.local ]]; then
  # shellcheck disable=SC1091
  . ./.env.local
fi
set +a
# Ensure public URL values from fill-ip are present even if /etc overrides older values.
if [[ -f .env.production ]]; then
  # shellcheck disable=SC1091
  set -a; . ./.env.production; set +a
fi
cd ..

if [[ -n "$DOMAIN" ]]; then
  echo "Rebuild + publish for https://${DOMAIN} ..."
  bash deploy/vps/switch-to-domain.sh "$DOMAIN"
else
  cd "$ROOT/staff-portal"
  set -a
  if [[ -f /etc/ksl-portal.env ]]; then
    # shellcheck disable=SC1091
    . /etc/ksl-portal.env
  elif [[ -f .env.production ]]; then
    # shellcheck disable=SC1091
    . ./.env.production
  fi
  set +a
  if [[ -f .env.production ]]; then
    # shellcheck disable=SC1091
    set -a; . ./.env.production; set +a
  fi
  npm run build
  PORTAL_OWNER="$(stat -c '%U:%G' .)"
  if [[ "$PORTAL_OWNER" != *:* ]]; then
    PORTAL_OWNER="$(id -un):$(id -gn)"
  fi
  if command -v sudo >/dev/null 2>&1; then
    sudo chown -R "$PORTAL_OWNER" .next
    sudo chmod -R a+rX .next
  else
    chmod -R a+rX .next
  fi
  cd "$ROOT"

  bash deploy/vps/restart-portal.sh

  PUBLIC_DEST=/var/www/kenyashipyards
  if [[ ! -d "$PUBLIC_DEST" ]]; then
    PUBLIC_DEST=/var/www/ksl
  fi
  echo "Publishing public site to $PUBLIC_DEST ..."
  DEST="$PUBLIC_DEST" bash deploy/vps/publish-public.sh

  if [[ -f deploy/vps/nginx/kenyashipyards-staging.conf ]]; then
    echo "Reloading Nginx (IP staging template on :80)..."
    sudo cp deploy/vps/nginx/kenyashipyards-staging.conf /etc/nginx/sites-available/kenyashipyards
    sudo nginx -t
    sudo systemctl reload nginx
  fi
fi

if [[ -n "$DOMAIN" ]] && [[ -f deploy/vps/nginx/kenyashipyards-ip.conf ]]; then
  echo "Reloading Nginx (domain-only; bare IP gets 403)..."
  sudo cp deploy/vps/nginx/kenyashipyards-ip.conf /etc/nginx/sites-available/kenyashipyards
  sudo nginx -t
  sudo systemctl reload nginx
fi

echo
echo "Done. Current commit:"
git log -1 --oneline
echo "Health:"
curl -sS "http://127.0.0.1:3000/kwela/api/health" 2>/dev/null || curl -sS "http://127.0.0.1:3000/api/health" 2>/dev/null || curl -sS "http://127.0.0.1/kwela/api/health" || true
echo
if [[ -n "$DOMAIN" ]]; then
  echo "Public site: https://${DOMAIN}/  |  Admin: https://${DOMAIN}/kwela/login"
  echo "If Cloudflare still shows 521: SSL/TLS → Flexible (origin has no :443) or restore origin TLS on the VPS."
else
  echo "Hard-refresh the browser (Ctrl+Shift+R) and re-test Staff + image delete."
fi
