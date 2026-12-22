#!/bin/bash
# A light code checkout for fixing the game while the designer plays in folder 1 (the play folder): a git worktree holding only what
# code work needs, about a tenth of a full checkout (experiments/ is most of the repo: committed sample images and built pages).
#   tools/code-checkout.sh <dir> [ref]      ref defaults to origin/main (fetched first); the worktree is detached
#   cd <dir>/v5 && npx tsc --noEmit -p . && npx vitest run test/<file>.test.ts
#   git -C <dir> push origin HEAD:main      then `git pull --rebase` in ~/airaider/1
#   git worktree remove --force <dir>       when done (run in ~/airaider/1)
# Holds: the root files, v5, v6, tools, .claude, docs without docs/img, and from experiments/ only the READMEs (the records the
# pre-commit check reads) and the few data files v5's tests and server read (listed below). v5/node_modules is a link to folder 1's.
# A file left out is still in git: `git -C <dir> sparse-checkout add '<pattern>'` brings it in.
set -euo pipefail
dir=${1:?usage: tools/code-checkout.sh <dir> [ref]}
ref=${2:-origin/main}
ONE=/home/irvan/airaider/1
[ -e "$dir" ] && { echo "code-checkout: $dir already exists" >&2; exit 1; }
[ "$ref" = origin/main ] && git -C "$ONE" fetch -q origin main
git -C "$ONE" worktree add -q --no-checkout --detach "$dir" "$ref"
git -C "$dir" sparse-checkout set --no-cone --stdin <<'EOF'
/*
!/*/
/.claude/
/tools/
/v5/
/v6/
/docs/
!/docs/img/
/experiments/*.md
/experiments/*/README.md
/experiments/E-0354-*/specs/
/experiments/E-0405-*/*.json
/experiments/E-0408-*/layout-4.json
/experiments/E-0429-*/
!/experiments/E-0429-*/**/*.webp
!/experiments/E-0429-*/**/*.png
EOF
git -C "$dir" checkout -q --detach "$ref"
# What git does not carry: v5's npm packages and the key file, as links to folder 1's. The git hooks (post-checkout) made the media links.
ln -s "$ONE/v5/node_modules" "$dir/v5/node_modules"
[ -e "$ONE/.env" ] && ln -s "$ONE/.env" "$dir/.env"
echo "code-checkout: $dir at $(git -C "$dir" rev-parse --short HEAD), $(du -sh "$dir" | cut -f1)"
