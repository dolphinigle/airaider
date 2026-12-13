#!/bin/bash
# E-0514 round 5: one Haiku read per hot-variety picture (haiku.sh's questions plus the appeal read). Writes raw/check-<id>.json
cd "$(dirname "$0")"
while IFS='|' read -r id want; do
  [ -f raw/check-$id.json ] && continue
  ( ./haiku.sh "$id" "$want. It should also be attractive: hot, good-looking adults, safe for work (no genitals or nipples showing). Add to your JSON: \"hot_appeal\": 1-10, \"sfw\": true/false" < /dev/null > raw/check-$id.json 2>&1 ) &
  while [ $(jobs -r | wc -l) -ge 4 ]; do wait -n; done
done <<'L'
r5-hayloft|a handsome fair-haired farmhand dozing in hay, shirt open on a muscular chest, a hen on his knee. MEN ONLY: one man.
r5-brawl|two beautiful women (a green-skinned orc woman and a blonde woman) grapple across a mess hall table, porridge flying, other women cheering. WOMEN ONLY.
r5-purse|a bare-chested bearded strongman lifts a purse of gold at a dusk fair with a bonfire, a crowd of men cheering. MEN ONLY.
r5-swordmaster|in the rain, an orc swordswoman lunges at an elegant silver-haired older swordswoman who parries calmly; women watching. WOMEN ONLY.
r5-master|a dragon-horned woman knight guides the sword arm of a handsome bare-chested young man recruit on a sunny training ground. The teacher is a woman, the recruit a man.
r5-mud|mud-splattered mercenaries, men and women, push a wine wagon out of the mud: a shirtless orc man, a cat-eared woman, a tanned man.
r5-duet|a candlelit tavern hall: a cat-eared man sings with a lute, a wolf-eared woman in an off-shoulder dress sings beside him, listeners with mugs. The lute player a man, the singer a woman.
r5-feud|two handsome men nose to nose shouting in a work yard at evening, one in an open vest, one shirtless elf; shirtless men crowd behind each. MEN ONLY, no weapons drawn.
r5-vault|a beautiful elf priestess in a white gown with a candle stares at a small chest glowing purple in a vault; women sleeping badly behind. WOMEN ONLY.
L
wait
