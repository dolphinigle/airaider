# The five quest banners still missing: a brief (folder 4 to folder 2, 1 January 2027)

The designer: "Five banners: yes do it." Seven conditions open a quest with a big moving title; Blood Moon and Dread Fog are accepted, these five are missing. The words in the table went to the designer before the yes, so they are settled.

| Key, words on the strip | Second line (icon + text) | Cut-outs round the strip | Movement and sound *(Claude's idea, yours to better)* |
|---|---|---|---|
| `danger` "A Land in Danger" | foe: Enemies +25%; coin: Rewards +25% | a burning farmhouse, villagers running with bundles | flames lick, villagers run across behind the strip; fire, a far bell |
| `good` "A Good Week" | coin: Gold +40% | a harvest cart piled high, farmers dancing | the cart rolls in, farmers hop; a merry tune or cheering |
| `rise` "Trolls on the Rise" (the game puts in the enemy's name) | foe: Enemies +25%; coin: Rewards +25% | a war drum, raised spears and torn flags marching past | spears and flags bob behind the strip; war drums |
| `bounty` "Bounty on Trolls" (likewise) | coin: Gold +40% | a wanted poster being nailed up, a fat purse dropping | the hammer nails it, the purse lands with a small jolt of its own, coins jump; hammer, coins |
| `faction` "The Kingdom's Land" (likewise) | the faction's emblem: Extra favour | two heralds with trumpets holding up the faction's own banner | the heralds raise their trumpets, the banner sways; a short horn. The banner is a layer of its own: nine factions, drawn already (`assets/v6/banners`) |

Numbers: v6-modules/Quests.md part 7's table. The poster shows no face of a real kind of enemy that would be wrong for the next: a dark shape, or the kind's own picture as a layer. The heralds wear plain livery, for all nine factions.

## The look, accepted

Flat colour woodcuts, each figure cut out of paper with a thin cream rim, the scene showing between them, round a narrow level paper strip with live text. **No full sheet of paper, no laurel, no smiling sun, no cloth, nothing drawn by code.** Look at `docs/img/concept-art/screens/midquest-18` to `20` and the page https://claude.ai/artifact/8ZfshrEpMtpJJoWmj8UxFQ.

## How (README.md has the whole story; the pictures lie only in folder 4: `/mnt/work/airaider/4/experiments/E-0791*/`)

1. Draw each banner's pieces as one sheet on the Codex subscription: `draw.sh` with `SHAPE="Landscape 3:2, 1536x1024." TR="Set transparent_background true."`, prompt as `prompts/pieces-fog.txt` or `pieces-sack.txt`, attached for the style `raw/pics/cut-strip/failed.png` (or `moon.png`). Say "between the pieces is nothing at all: no glow, no shadow". No need to paint the whole screen first.
2. `cut_pieces.py` cuts them; comes a glow between them, see `cut_party.py`. Haiku looks (`look.py`), never you: whole, adult, no extra limbs, nothing touching.
3. The player: copy `titles.html`, keep `strip`, `put` and the rest as they are, and write five entries of the table `SC` (1600 x 900; `y` is a piece's middle, whatever `py` is). Strip at y 285 to 298, `w-strip.webp`. Nothing higher than y 100, no head on the stage covered (the strip ends by y 345), no darkening, no shaking of screen or strip, only figures move, in steps (`on(t)`, 10 to 15 a second); end 3.4 s, fade from 2.85 as one. Stage: `stage-moon.webp` or another of the four.
4. Sounds from `/mnt/work/airaider/assets/v6/sound`, as the others.
5. Put it all in `/mnt/work/airaider/airaider-data/quest-banners-page/five/`: `five.html#danger|good|rise|bounty|faction`, pieces, sounds, all paths relative and beside it. Stills of each at .5, 1, 1.6 and 2.4 s go to Haiku. Then tell folder 4, who puts it on the designer's page and shows it. Write nothing else in that folder and nothing in folder 4; don't change `titles.html`.
