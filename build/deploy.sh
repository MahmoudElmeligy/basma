#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."
export CLOUDFLARE_API_TOKEN="$(cat /home/sandbox/.vault/cloudflare-api-token-awel-deploy-d4faf8/password)"
export CLOUDFLARE_ACCOUNT_ID=4603049ad6bf1bb3930d097b4605af71

echo "=== deploy"
npx wrangler deploy 2>&1 | tail -12

echo "=== secret"
cat /home/sandbox/.vault/mahmoud-sites-admin-password-d88c78/password | npx wrangler secret put ADMIN_PASSWORD 2>&1 | tail -3

echo "=== migrate"
BASE=https://basma.awel-shoghlana.workers.dev
PW="$(cat /home/sandbox/.vault/mahmoud-sites-admin-password-d88c78/password)"
curl -s -c /tmp/bsid.txt -H 'content-type: application/json' --data "$(printf '{"password":"%s"}' "$PW")" "$BASE/api/admin/login" | head -c 200; echo
curl -s -b /tmp/bsid.txt -X POST "$BASE/api/admin/migrate" | head -c 300; echo
echo "=== check"
curl -s -o /dev/null -w 'home %{http_code}\n' "$BASE/"
curl -s -o /dev/null -w 'example %{http_code}\n' "$BASE/b/ahwa-albalad"
curl -s "$BASE/api/examples" | head -c 160; echo
