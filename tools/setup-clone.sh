#!/bin/bash
# Make a working folder ~/airaider/<n> (D-1103 points 898, 902): one clone per coder, all on main, meeting on GitHub.
#   tools/setup-clone.sh <n>      run from any clone; makes ~/airaider/<n> if it is missing, then sets it up
# Re-running it on an existing folder only redoes the setup (links, settings, npm), never touches its commits.
# What git does not carry, and each folder needs:
#   - the gitignored art links under v5/public (to /home/irvan/airaider-assets), copied from folder 1;
#   - the key file .env, a link to folder 1's (one key on the machine);
#   - .claude/settings.local.json from folder 1, plus this folder's own test ports
#     (AIRAIDER_TEST_PORT 5099+100n, AIRAIDER_PROXY_PORT 5098+100n: 5199/5198 in folder 1, 5299/5298 in folder 2, ...);
#   - the experiments' raw links into ~/airaider-data and the game media links into the assets clone ~/airaider/assets (rec.mjs links;
#     the clone of github dolphinigle/airaider-assets is made once if missing);
#   - the git hooks (core.hooksPath tools/githooks: the pre-commit checks, and the media links after a pull);
#   - the shared Claude memory, linked under this folder's project name;
#   - v5's npm packages.
set -euo pipefail
n=${1:?usage: tools/setup-clone.sh <n>}
BASE=/mnt/work/airaider   # ~/airaider is a link to it
ONE=$BASE/1
DIR=$BASE/$n
GITHUB=https://github.com/dolphinigle/airaider.git

if [ ! -d "$DIR/.git" ]; then
  # A local clone hard-links folder 1's git objects (same disk), so it costs only the checkout.
  git clone --no-checkout "$ONE" "$DIR"
  git -C "$DIR" remote set-url origin "$GITHUB"
  git -C "$DIR" checkout -q main
  # The branches cloned from folder 1 show as origin/*; fetching from GitHub replaces them with GitHub's.
  git -C "$DIR" fetch -q --prune origin || echo "fetch from GitHub failed; run git fetch --prune origin later"
  git -C "$DIR" branch -q --set-upstream-to=origin/main main || true
fi

if [ "$DIR" != "$ONE" ]; then
  # Art links, as folder 1 has them.
  (cd "$ONE" && find v5/public -type l) | while read -r l; do
    [ -e "$DIR/$l" ] || [ -L "$DIR/$l" ] || { mkdir -p "$DIR/$(dirname "$l")"; ln -s "$(readlink "$ONE/$l")" "$DIR/$l"; }
  done
  [ -e "$DIR/.env" ] || ln -s "$ONE/.env" "$DIR/.env"
fi

# Local settings with this folder's test ports.
mkdir -p "$DIR/.claude"
SRC="$ONE/.claude/settings.local.json"; [ -f "$DIR/.claude/settings.local.json" ] && SRC="$DIR/.claude/settings.local.json"
node -e '
  const fs = require("fs"); const [src, dst, n] = process.argv.slice(1);
  const s = fs.existsSync(src) ? JSON.parse(fs.readFileSync(src, "utf8")) : {};
  s.env = { ...(s.env || {}), AIRAIDER_TEST_PORT: String(5099 + 100 * n), AIRAIDER_PROXY_PORT: String(5098 + 100 * n) };
  fs.writeFileSync(dst, JSON.stringify(s, null, 2) + "\n");
' "$SRC" "$DIR/.claude/settings.local.json" "$n"

# The shared memory under this folder's Claude project name.
P=/home/irvan/.claude/projects
mkdir -p "$P/-home-irvan-airaider-$n"
[ -e "$P/-mnt-work-airaider-$n" ] || ln -s -- "-home-irvan-airaider-$n" "$P/-mnt-work-airaider-$n"
[ -e "$P/-home-irvan-airaider-$n/memory" ] || ln -s "$P/-home-irvan-airaider/memory" "$P/-home-irvan-airaider-$n/memory"

git -C "$DIR" config core.hooksPath tools/githooks
[ -d "$BASE/assets/.git" ] || git clone https://github.com/dolphinigle/airaider-assets.git "$BASE/assets"
(cd "$DIR" && node tools/rec.mjs links)
[ -d "$DIR/v5/node_modules" ] || (cd "$DIR/v5" && npm ci --no-audit --no-fund --loglevel=error)
echo "folder $n ready: $DIR (test ports $((5099 + 100 * n))/$((5098 + 100 * n)))"
