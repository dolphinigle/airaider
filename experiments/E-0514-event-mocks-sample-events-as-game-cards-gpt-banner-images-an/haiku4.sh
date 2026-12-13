#!/bin/bash
# E-0514 round 4: one Haiku read per picture (haiku.sh's questions), the brief naming its gender version. Writes raw/check-<id>.json
cd "$(dirname "$0")"
while IFS='|' read -r id want; do
  [ -f raw/check-$id.json ] && continue
  ( ./haiku.sh "$id" "$want" < /dev/null > raw/check-$id.json 2>&1 ) &
  while [ $(jobs -r | wc -l) -ge 4 ]; do wait -n; done
done <<'L'
r4-dog|a kind northern woman cook feeding a scruffy stray dog a bone at a mess hall's back door, two other women in the doorway. WOMEN ONLY: every person must be a woman.
r4-duet|a night campfire on the road: a man with cat ears plays a lute and sings, a quiet woman with wolf ears beside him sings along, others listening. The lute player is a man, the singer beside him a woman.
r4-hayloft|a lazy fair-haired man asleep on a pile of hay in a barn with hens sitting on him, comic. Only one man, no women.
r4-venison|two women carry a whole stag on a pole along a forest trail toward a fort, an elf woman archer in front. WOMEN ONLY.
r4-freed|a dark-skinned man in a good coat offers a cup of water to a scowling red-haired woman in worn work clothes and an iron collar, in a workshop. The free one is a man, the collared one a woman.
r4-brawl|two women (a green-skinned orc woman and a blonde woman) grapple across a mess hall table with porridge flying, other women ducking; comic slapstick. WOMEN ONLY.
r4-mud|mercenaries, men and women, push a wine merchant's wagon full of barrels out of deep mud on a spring road.
r4-master|a tall dragon-horned woman knight corrects the sword stance of a grown young man recruit at dawn on a training ground. The teacher is a woman, the recruit a man.
r4-flood|flooded farm fields beside a fort, mercenaries wading knee-deep carrying sacks to a cart, rain.
r4-purse|a huge bearded man holds up a purse of gold in a strongman ring at a summer fair, a crowd cheering. MEN ONLY: every person, the crowd included, must be a man.
r4-levy|soldiers in red tabards load sacks of food onto an ox cart from a fort's storehouse while the company's mercenaries watch sourly.
r4-vault|at night an elf priestess with a candle stares uneasily at a small chest glowing purple in a stone vault; women sleeping badly through a doorway behind. WOMEN ONLY.
r4-village|villagers arrive at a fort's gate with carts of harvest food; a grey-haired village woman hangs a wheat garland on three heroes: a big bearded man, an elf woman archer, a man in a dark rogue's coat.
r4-swordmaster|an orc woman warrior lunges with a sword at a lean grey-haired older swordswoman who parries one-handed, in a ring of watching women. WOMEN ONLY.
r4-feud|two men, an eastern man in a dark coat and a tall elf man in robes, shout nose to nose in a fort's yard at dusk, a crowd of men behind each. MEN ONLY. No weapons drawn.
r4-kitchen-m|a burly green-skinned orc man cook ladles stew from a big pot while men line up with bowls. MEN ONLY.
L
wait
