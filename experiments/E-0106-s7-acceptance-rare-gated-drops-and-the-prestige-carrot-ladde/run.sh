# E-0106: OUT=<absolute scratch dir> sh run.sh   (then: node summary.mjs $OUT). AI off (the CLI's default); never v5/saves.
: "${OUT:?set OUT to an absolute scratch directory}"
mkdir -p "$OUT"
cd "$(dirname "$0")/../../v5"
for seed in 1 2 3 4; do
  npm run -s cli -- new --seed $seed --save "$OUT/seed$seed.json" > /dev/null
  /usr/bin/time -f "seed $seed: %e s" npm run -s cli -- auto --weeks 120 --quiet false --save "$OUT/seed$seed.json" > "$OUT/seed$seed.log" 2>&1
done
echo DONE
