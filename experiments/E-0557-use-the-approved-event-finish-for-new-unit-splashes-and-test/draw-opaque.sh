#!/usr/bin/env bash
# Draw the prepared opaque splash, then feed the regular worker its admitted RGBA.
set -euo pipefail
here=$(dirname "$(realpath "$0")")
work=$(realpath "${1:?draw-opaque.sh requires a prepared look directory}")
role=${2:-pair}
legacy_workers=("$here"/../E-0450-*/draw-pair.sh)
legacy=${AIRAIDER_DRAW_PAIR:-${legacy_workers[0]}}
legacy=$(realpath "$legacy")
[[ "$legacy" != "$here/draw-opaque.sh" && -f "$legacy" && -r "$legacy" ]]
case "$role" in
    pair|splash|sheet) ;;
    *) printf '%s\n' 'Expected pair, splash or sheet.' >&2; exit 64 ;;
esac
[[ -s "$work/spec.json" && -s "$work/splash-prompt.txt" && -s "$work/sheet-prompt.txt" && -s "$work/template.png" ]]
if [[ "$(tail -n 1 "$work/splash-prompt.txt")" != Background:*'#FF00FF'* ]]; then
    for evidence in "$work"/splash.opaque-v1.*; do
        if [[ -e "$evidence" || -L "$evidence" ]]; then
            printf '%s\n' 'Opaque splash evidence conflicts with the prepared Background line.' >&2
            exit 65
        fi
    done
    exec bash "$legacy" "$work" "$role"
fi

cd "$work"
exec 9>>"$work/draw.lock"
flock -n 9 || exit 75
python3 - "${AIRAIDER_UNITART:-$here/../../v5/server/unitart}" <<'PY'
import sys
sys.path.insert(0, sys.argv[1])
from splash_panel import OPAQUE_PANEL, run_mode
if run_mode('.') != OPAQUE_PANEL:
    raise SystemExit('Opaque transport requires a prepared opaque-panel-v1 job.')
PY

source="$work/splash.opaque-v1.png"
inputs=splash.opaque-v1.inputs.sha256
if [[ -e splash.limit ]]; then
    if [[ -e "$source" || -e splash.candidate.png || -e splash.png || -e splash.opaque-v1.proof.json || -e splash.opaque-v1.source.sha256 ]]; then
        printf '%s\n' 'Opaque splash output conflicts with a provider quota hold.' >&2
        exit 65
    fi
    exit 75
fi
if [[ -e splash.hold ]]; then cat splash.hold >&2; exit 65; fi
if [[ "$role" == sheet && ! -e splash.png ]]; then
    printf '%s\n' 'The sheet requires an admitted splash.png.' >&2
    exit 65
fi
if [[ ! -e "$source" ]]; then
    if [[ -e splash.png || -e splash.candidate.png || -e splash.opaque-v1.proof.json || -e splash.opaque-v1.source.sha256 ]]; then
        printf '%s\n' 'Opaque splash evidence is missing the original provider PNG.' >&2
        exit 65
    fi
    if [[ -e splash.attempt ]]; then
        printf '%s\n' 'The splash needs its exact provider PNG before it can continue.' >&2
        exit 76
    fi
    if [[ -e "$inputs" ]]; then
        cmp -s "$inputs" <(sha256sum spec.json splash-prompt.txt) || exit 65
    else
        sha256sum spec.json splash-prompt.txt >"$inputs"
    fi
    unset OPENAI_API_KEY CODEX_API_KEY OPENAI_BASE_URL CODEX_THREAD_ID
    brief=$(cat <<EOF
Use the built-in Codex image tool once on the ChatGPT subscription. Read "$work/splash-prompt.txt" verbatim, including its final Background line. Set transparent_background false. Generate without image references. Locate the generated PNG from output_hint. Hardlink its unmodified bytes to "$source" or copy if hardlinking fails. If the result is only image data, save those exact bytes there. Report the saved path or the exact provider error.
EOF
)
    date -Is >splash.attempt
    "${CODEX_BIN:-codex}" exec --ignore-user-config --ignore-rules --skip-git-repo-check --ephemeral \
        --enable code_mode --enable image_generation -m gpt-6.2-sol \
        -c 'model_reasoning_effort="low"' -c 'forced_login_method="chatgpt"' -c 'model_provider="openai"' \
        -s danger-full-access -- "$brief" < /dev/null >splash-worker.txt 2>splash-worker.log || true
    if [[ ! -e "$source" ]]; then
        if grep -Eq ' ERROR codex_core::tools::router: error=image generation failed: http 429([[:space:]]|$)' splash-worker.log; then
            mv -T -- splash.attempt splash.limit
            exit 75
        fi
        if grep -Eq ' ERROR codex_core::tools::router: error=image generation failed: http 400.*moderation_blocked' splash-worker.log; then
            cp -- splash-worker.txt splash.hold
            [[ -s splash.hold ]] || printf '%s\n' 'Provider moderation hold; see worker log.' >splash.hold
            exit 65
        fi
        exit 76
    fi
fi

python3 "$here/key-portraits.py" "$work"
if [[ -e splash.candidate.png ]]; then
    mv -T -- splash.candidate.png splash.png
fi
if [[ "$role" != splash ]]; then
    exec 9>&-
    exec bash "$legacy" "$work" sheet
fi
