#!/usr/bin/env bash
# Draw one prepared look on the ChatGPT subscription. Re-entry reuses verified sources.
set -euo pipefail
work=$(realpath "${1:?draw-pair.sh requires a prepared look directory}")
[[ -s "$work/spec.json" && -s "$work/splash-prompt.txt" && -s "$work/sheet-prompt.txt" && -s "$work/template.png" ]]
case "${2:-pair}" in
    pair) parts=(splash sheet) ;;
    splash) parts=(splash) ;;
    sheet) parts=(sheet) ;;
    *) printf 'Expected pair, splash or sheet.\n' >&2; exit 64 ;;
esac
# E-0557 keys only the portrait strip before the regular sheet path.
if [[ "${2:-pair}" != sheet && "$(tail -n 1 "$work/splash-prompt.txt")" == Background:*'#FF00FF'* ]]; then
    here=$(dirname "$(realpath "$0")")
    export AIRAIDER_DRAW_PAIR="$(realpath "$0")"
    exec "$here"/../E-0557-*/draw-opaque.sh "$work" "${2:-pair}"
fi
exec 9>>"$work/draw.lock"
flock -n 9 || exit 75
unset OPENAI_API_KEY CODEX_API_KEY OPENAI_BASE_URL CODEX_THREAD_ID
unitart_dir=$(realpath "$(dirname "$0")/../../v5/server/unitart")

valid_png() {
    python3 - "$1" "$2" "$3" "$work" "$unitart_dir" <<'PY'
from PIL import Image
import sys
try:
    if sys.argv[3] == 'splash':
        sys.path.insert(0, sys.argv[5])
        from splash_panel import OPAQUE_PANEL, run_mode, validate_native
        if run_mode(sys.argv[4]) == OPAQUE_PANEL:
            validate_native(sys.argv[1])
            sys.exit(0)
    with Image.open(sys.argv[1]) as image:
        image.load()
        if image.format != 'PNG':
            raise ValueError('expected a native PNG')
        if sys.argv[2] == 'false':
            import numpy as np
            rgba = np.asarray(image.convert('RGBA')).astype(np.int32)
            magenta = ((rgba[..., :3] - [255, 0, 255]) ** 2).sum(-1) <= 60 ** 2
            if rgba[..., 3].min() < 250 or magenta.mean() < .1:
                raise ValueError('expected an opaque magenta canvas')
            sys.exit(0)
        if 'A' not in image.getbands():
            raise ValueError('no native PNG alpha channel')
        counts = image.getchannel('A').histogram()
        if sum(counts[:21]) < image.width * image.height * .1 or not sum(counts[250:]):
            raise ValueError('expected a transparent canvas and opaque art')
except (OSError, ValueError) as error:
    raise SystemExit(f'{sys.argv[1]}: {error}')
PY
}

cd "$work"
if [[ "${parts[*]}" == sheet ]]; then
    valid_png "$work/splash.png" true splash || exit 65
fi
for part in "${parts[@]}"; do
    transparent=true
    if [[ "$part" = sheet ]] && [[ "$(tail -n 1 "$work/sheet-prompt.txt")" == *'#FF00FF'* ]]; then
        transparent=false
    fi
    if [[ -e "$work/$part.png" ]]; then
        valid_png "$work/$part.png" "$transparent" "$part" || exit 65
        continue
    fi
    candidate="$work/$part.candidate.png"
    if [[ -e "$candidate" ]]; then
        valid_png "$candidate" "$transparent" "$part" || exit 65
        mv -T -- "$candidate" "$work/$part.png"
        continue
    fi
    if [[ -s "$work/$part.hold" ]]; then cat "$work/$part.hold" >&2; exit 65; fi
    if [[ -e "$work/$part.attempt" ]]; then
        printf '%s\n' "$part has an unresolved prior draw. Recover its exact image or confirm the previous call never drew." >&2
        exit 76
    fi

    refs=()
    if [[ "$part" = sheet ]]; then refs=(--image "$work/template.png" --image "$work/splash.png"); fi
    brief=$(cat <<EOF
Use the built-in Codex image tool once on the ChatGPT subscription. Read "$work/$part-prompt.txt" verbatim, including its final Background line. Set transparent_background $transparent. For a sheet, pass the attached template and splash in that order as absolute referenced_image_paths. Locate the generated PNG from output_hint. Hardlink its unmodified bytes to "$candidate" or copy if hardlinking fails. If the result is only image data, save those exact bytes there. Report the saved path or the exact provider error.
EOF
)
    date -Is >"$work/$part.attempt"
    "${CODEX_BIN:-codex}" exec --ignore-user-config --ignore-rules --skip-git-repo-check --ephemeral \
        --enable code_mode --enable image_generation -m gpt-6.2-sol \
        -c 'model_reasoning_effort="low"' -c 'forced_login_method="chatgpt"' -c 'model_provider="openai"' \
        -s danger-full-access "${refs[@]}" -- "$brief" < /dev/null >"$work/$part-worker.txt" 2>"$work/$part-worker.log" || true
    if [[ -e "$candidate" ]]; then
        valid_png "$candidate" "$transparent" "$part" || exit 65
        mv -T -- "$candidate" "$work/$part.png"
    elif grep -Eq ' ERROR codex_core::tools::router: error=image generation failed: http 429([[:space:]]|$)'         "$work/$part-worker.log"; then
        # The provider explicitly refused the request without producing an image.
        mv -T -- "$work/$part.attempt" "$work/$part.limit"
        exit 75
    elif grep -Eq ' ERROR codex_core::tools::router: error=image generation failed: http 400.*moderation_blocked'         "$work/$part-worker.log"; then
        cp -- "$work/$part-worker.txt" "$work/$part.hold"
        [[ -s "$work/$part.hold" ]] || printf '%s\n' 'Provider moderation hold; see worker log.' >"$work/$part.hold"
        exit 65
    else
        exit 76
    fi
done
