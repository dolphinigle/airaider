#!/usr/bin/env bash
# the report's loose woodcut pieces on Codex, four at once; skips what is drawn
cd "$(dirname "$0")"
for k in div-v div-gold div-castle div-tools div-cart div-logs div-chain mural-land mural-forest; do bash draw.sh $k 1536x1024 ../../docs/img/concept-art/paper/style-vivid-sepia.jpg & while (( $(jobs -rp | wc -l) >= 4 )); do wait -n; done; done; wait
