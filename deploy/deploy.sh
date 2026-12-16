#!/usr/bin/env bash
# Deploys TeamDesk to the team VPS and keeps it running under systemd.
# Usage: ./deploy/deploy.sh            (override HOST, SSH_PORT, KEY, APP_DIR, HTTP_PORT)
set -euo pipefail

HOST="${HOST:-root@46.105.38.83}"
SSH_PORT="${SSH_PORT:-22913}"
KEY="${KEY:-$HOME/.ssh/judgecraft_ed25519}"
APP_DIR="${APP_DIR:-/opt/teamdesk}"
HTTP_PORT="${HTTP_PORT:-80}"

SSH=(ssh -i "$KEY" -p "$SSH_PORT" -o StrictHostKeyChecking=accept-new "$HOST")

echo "== 1/5 Node 22 on the server"
"${SSH[@]}" 'set -e
  if ! command -v node >/dev/null 2>&1 || [ "$(node -v | sed "s/^v//" | cut -d. -f1)" -lt 22 ]; then
    curl -fsSL https://deb.nodesource.com/setup_22.x | bash - >/dev/null
    apt-get install -y nodejs >/dev/null
  fi
  node -v'

echo "== 2/5 copy the checkout to $APP_DIR"
tar czf - --exclude node_modules --exclude .next --exclude data --exclude .git . \
  | "${SSH[@]}" "mkdir -p $APP_DIR && tar xzf - -C $APP_DIR"

echo "== 3/5 install and build"
"${SSH[@]}" "cd $APP_DIR && npm install --no-fund --no-audit && npm run build"

echo "== 4/5 env file, database, systemd unit"
"${SSH[@]}" "cd $APP_DIR
  if [ ! -f .env ]; then
    printf 'SESSION_SECRET=%s\nTEAMDESK_DB=%s/data/teamdesk.db\nTEAMDESK_SECURE_COOKIE=0\n' \"\$(openssl rand -hex 32)\" '$APP_DIR' > .env
    chmod 600 .env
  fi
  [ -f data/teamdesk.db ] || npm run seed"
scp -q -i "$KEY" -P "$SSH_PORT" deploy/teamdesk.service "$HOST:/etc/systemd/system/teamdesk.service"
"${SSH[@]}" "systemctl daemon-reload && systemctl enable teamdesk >/dev/null 2>&1 || true
  systemctl restart teamdesk && sleep 2 && systemctl is-active teamdesk"

echo "== 5/5 live at http://${HOST#*@}:${HTTP_PORT}/"
