#!/usr/bin/env bash
# The AI server at home.
#   home.sh up      builds it and starts it with its database; the first time it makes its own keys
#   home.sh down    stops it; the database stays
#   home.sh log     what it says
# Its settings lie outside the repo: ~/.airaider/ai-server.env (made here) and OPENAI_API_KEY from airaider's .env.
set -euo pipefail
cd "$(dirname "$0")"
own=~/.airaider/ai-server.env keys=${AIRAIDER_ENV:-/mnt/work/airaider/.env}
random() { head -c 32 /dev/urandom | base64 | tr -d '/+=\n'; }
if [ ! -e "$own" ]; then
  mkdir -p "$(dirname "$own")"
  (umask 077; printf 'AI_DATABASE_PASSWORD=%s\nAI_SIGNING_KEYS=%s\nAI_TEST_PLAYERS=designer:%s\nAI_LISTEN=127.0.0.1\n' "$(random)" "$(random)" "$(random)" > "$own")
fi
compose() { docker compose --env-file "$own" --env-file <(grep '^OPENAI_API_KEY=' "$keys") "$@"; }
case ${1:-} in
  up) compose up --build --detach --wait ;;
  down) compose down ;;
  log) compose logs --follow --tail 100 ai ;;
  *) sed -n '2,6p' "$0"; exit 2 ;;
esac
