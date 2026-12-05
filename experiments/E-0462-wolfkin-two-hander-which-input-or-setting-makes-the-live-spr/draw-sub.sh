#!/usr/bin/env bash
# E-0462 follow-up (model): one wolfkin two-hander sheet on the ChatGPT subscription's built-in Codex image tool, as
#   E-0450 draw-pair.sh draws a sheet: today's live prompt (prompt-live.txt, the 'live, t-v76, transparent splash' cells' text),
#   template raw/inputs/t-v76.png then splash raw/inputs/s-tr.png, transparent_background true. No API key in the env.
#   ./draw-sub.sh <n>  -> raw/model/sub-<n>/sheet.png, worker.txt (final message), events.jsonl (codex --json), trace-images.log (the image call's request fields and response headers from RUST_LOG=trace; sample 1 ran with a narrower RUST_LOG that missed it)
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
n=${1:?usage: draw-sub.sh <n>}
mkdir -p "$here/raw/model/sub-$n"; work=$(realpath "$here/raw/model/sub-$n")
[[ -e "$work/sheet.png" ]] && { echo "exists $work/sheet.png"; exit 0; }
cp "$here/prompt-live.txt" "$work/sheet-prompt.txt"
cp "$here/raw/inputs/t-v76.png" "$work/template.png"; cp "$here/raw/inputs/s-tr.png" "$work/splash.png"
unset OPENAI_API_KEY CODEX_API_KEY OPENAI_BASE_URL CODEX_THREAD_ID
candidate="$work/sheet.candidate.png"
brief=$(cat <<EOF
Use the built-in Codex image tool once on the ChatGPT subscription. Read "$work/sheet-prompt.txt" verbatim, including its ink and final transparent Background lines. Set transparent_background true. For a sheet, pass the attached template and splash in that order as absolute referenced_image_paths. Locate the generated PNG from output_hint. Hardlink its unmodified bytes to "$candidate" or copy if hardlinking fails. If the result is only image data, save those exact bytes there. Report the saved path, the image's pixel size, and every field the image tool's result returned other than image data (for example revised prompt, model, size, quality, background, ids), or the exact provider error.
EOF
)
cd "$work"
t0=$(date +%s)
RUST_LOG="${RUST_LOG:-trace,codex_tui=off,codex_config=off,rmcp=off,rustls=off,codex_code_mode=off}" \
codex exec --ignore-user-config --ignore-rules --skip-git-repo-check --ephemeral --json \
    --enable code_mode --enable image_generation -m gpt-6.2-sol \
    -c 'model_reasoning_effort="low"' -c 'forced_login_method="chatgpt"' -c 'model_provider="openai"' \
    -s danger-full-access --image "$work/template.png" --image "$work/splash.png" -o "$work/worker.txt" -- "$brief" \
    < /dev/null > "$work/events.jsonl" 2> /tmp/e0462-sub-$n.trace || true
echo "seconds $(( $(date +%s) - t0 ))" > "$work/time.txt"
# keep only the image tool's own HTTP lines (request without image bytes, response headers), scrubbed of cookies and ids
grep -E 'images/(edits|generations)' /tmp/e0462-sub-$n.trace | grep -E 'POST to|Request completed' | sed -E 's/"set-cookie": "[^"]*"/"set-cookie": "<x>"/g; s/"(chatgpt-account-id|x-openai-account-id|openai-organization|x-oai-device-id|session_id|x-client-request-id|report-to|nel)": "([^"\\]|\\.)*"/"\1": "<x>"/Ig; s/data:image\/png;base64,[^"]*/data:image\/png;base64,<b64>/g' > "$work/trace-images.log"; rm -f /tmp/e0462-sub-$n.trace
if [[ -e "$candidate" ]]; then mv -T -- "$candidate" "$work/sheet.png"; echo "ok $work/sheet.png";
elif grep -Eiq 'usage limit|rate limit|usage_limit|rate_limit|quota exceeded|credits exhausted|too many requests' "$work/events.jsonl" "$work/trace.log" "$work/worker.txt" 2>/dev/null; then echo LIMIT; exit 75;
else echo "no image"; exit 76; fi
