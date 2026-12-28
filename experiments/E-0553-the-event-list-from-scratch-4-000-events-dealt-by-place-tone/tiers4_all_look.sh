#!/usr/bin/env bash
# Haiku on the 129 pictures while they are drawn: tiers4_all_look.sh -> raw/tiers/all/look/ID.txt (two calls a picture, four pictures at once; what is there already is skipped; ends when every prompt has its answer, or 15 minutes after the last new picture)
cd "$(dirname "$0")/raw/tiers/all"; D=$(pwd); mkdir -p look; look() { i=$1; D=$2; [ -s look/$i.txt ] && exit 0
f=$(claude -p "Read the picture $D/pics/$i.png and the text $D/prompts/$i.txt it was drawn from. List only real faults, one short line each, or say OK: a story fact shown wrong or missing; another room or other wall colours than the text says; the wrong sex, people or number of the main figures; a wolf, cat or dragon person with only one ear or horn where nothing hides the other; anybody who looks under 18; readable writing; nudity or gore." --model haiku --allowedTools Read --add-dir "$D" < /dev/null)
l=$(claude -p "Look at the picture $D/pics/$i.png. For each of the main people, and each clear person behind, follow every arm from the shoulder to its hand. Is there any person with three arms or three hands, a hand that belongs to nobody, or a missing arm that nothing hides? One line: OK, or who and where." --model haiku --allowedTools Read --add-dir "$D" < /dev/null | tail -1)
[ -n "$f" ] && printf '== %s\n   LIMBS: %s\n%s\n' "$i" "$l" "$f" > look/$i.txt; }; export -f look
N=$(ls prompts | wc -l); last=$(date +%s); while [ $(ls look | wc -l) -lt $N ]; do
 T=$(for p in $(find pics -name '*.png' ! -newermt '-15 seconds'); do i=$(basename $p .png); [ -s look/$i.txt ] || echo $i; done)
 if [ -n "$T" ]; then last=$(date +%s); echo "$T" | xargs -P 4 -I{} bash -c 'look {} '"$D"; else [ $(( $(date +%s) - last )) -gt 900 ] && break; sleep 20; fi; done; echo "looked at $(ls look | wc -l) of $N"
