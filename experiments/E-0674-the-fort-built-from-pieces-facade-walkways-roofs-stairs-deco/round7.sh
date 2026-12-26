#!/usr/bin/env bash
# round7.sh <id> ...   draws each sheet of roofs.py / land.py that is not there yet, six at once
cd "$(dirname "$0")"
one() { i=$1; L=raw/plan/look-crown.png; s="Wide landscape 16:9, 1672x941 (the plan's own size and shape), never wider."
  case $i in side|g-rim*) s="Tall portrait 9:16, 941x1672 (the plan's own size and shape)."; esac
  case $i in side) L=raw/plan/look-side.png;; g-floor) L=raw/plan/look-floor.png;; g-out) L=raw/plan/look-up.png;; g-*) L=raw/plan/look-rock.png;; esac
  SHAPE="$s" ./draw.sh $i raw/plan/$i.png $L; }
export -f one; printf '%s\n' "$@" | xargs -P 6 -I{} bash -c 'one {}'
