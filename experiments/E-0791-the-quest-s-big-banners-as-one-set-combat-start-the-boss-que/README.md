---
id: E-0791
title: The quest's big banners as one set: Combat Start, the boss, Quest Complete, Quest Failed, Blood Moon and Dread Fog, moving and with sound
date: 2027-01-01
status: running
type: lab
question: How do all the big banners of a quest look and move as one set, each at home in the game's own style?
verdict:
decisions: [D-1103]
commit:
---

## Question

The designer, 1 January 2027, to folder 4: "ok i think you want to mock how the quest banners look, like combat start, quet victory, etc." No ornament by code (D-1103 point 4337); no darkening and no pause in a fight (4337).

## Setup

One page, each banner played on its button over the same stage (`airaider-data/combat-start-page/` is the pattern: canvas, drawn pieces, the game's own sounds). Pieces: E-0789 (`assets/v6/quest-ui`: ribbon, clash, two swords, cloth, rod, red-moon, fog-faces, treasure) and two sheets drawn here (`prompts/`, `draw.sh`, `cut.py` to `cut/`): ribbon-lost (torn slate), ribbon-boss (black, claws), wreath, boss-skull, shield-split, rays. The first emblems sheet had a ribbon through each; drawn again without.

| Banner | What moves *(Claude's plan)* | Heard |
|---|---|---|
| Combat Start, 1.3 s | as E-0788 | sword-drawn, swords-clash |
| The boss, about 2 s | the skull drops in and lands with a jolt, the black ribbon unrolls with the boss's name, embers | great-bell-or-gong, ambience/huge-beast |
| Quest Complete, stays | the rays turn slowly, the wreath pops, the red ribbon unrolls, paper snips, the treasure rises | a victory cue, cheering-crowd, coins |
| Quest Failed, stays | the split shield falls and bounces once, the torn ribbon drops open, ash | heavy-thump-on-wood, a low bell |
| Blood Moon, about 2.5 s | the red moon rises behind everybody, the cloth, dyed dark red, rolls down from its rod: name and what it does | wolves |
| Dread Fog, about 2.5 s | the faces drift through the room, the cloth grey-green | ghostly-moan |

**The designer: "by mock i mean codex mock" (D-1103 point 4340).** So the six are painted as whole screens (`prompts/screens/`, `raw/pics/screens/`; the accepted pictures of each scene attached, `refs/`), looked at by Haiku (`look.py`). Page: https://claude.ai/artifact/8ZfshrEpMtpJJoWmj8UxFQ, source `airaider-data/quest-banners-page/`. The boss's ribbon sloped at first (`boss-sloping.png`) and is painted again.

**Two more styles.** The designer on the painted cloth: "this style really conflicts with our style of the gmae"; they asked for "our ui / newspaper esque aka woodcut" and "one more style which is the sprite style", "so i can compare which one better". `styles.py` writes both prompts of each moment; every picture is an edit of the cloth one, so only the banner differs. `wood/`: cream paper, dark ink, a colour woodcut round the words (attached: woodcuts.md's vivid sample and "Smithy built!"). `sprite/`: the sprites' own rendering words, chunky shapes, thick outlines. Haiku: all words right, no face covered, 7 to 9 of 10 each; the Blood Moon on paper and the fog ribbon may slope a little.

**Cut out (point 4342).** The designer: the woodcut "definitely matches the game better. but i think we dont want FULL paper behidn it? like the drawisng should be cutouts or something?" `cutouts.py`: A `cut-strip/`, the figures cut out with a rim of paper, the words on a narrow strip; B `cut-free/`, the letters cut out too. Combat Start painted both ways; Haiku: both free of the sheet, A level, B may slope, both a little busy. The other five wait for A or B.

**A (point 4342):** "A is best. i think you want to animate it, e.g., make the horsemen joust behind the text. ok lets do in that style". All painted in A (`raw/pics/cut-strip/`). **The boss's banner is dropped:** the designer: "the boss one is wrong isnt it"; the quest's boss is The Hollow Marshal, and his accepted full-screen intro (`midquest-3`) already names him.

**All five move** (`airaider-data/quest-banners-page/titles.html#combat|complete|failed|moon|fog`, every time and place in its table `SC`; pieces: `prompts/pieces-*.txt`, `pieces.py`, `cut_pieces.py` to `cut/`; the empty stages `prompts/stage-*.txt`). The designer on the first joust: "dont shake, and i think jsut stop when they joust in the middle, then fade out everything. sound should be trumpet or something instead"; on the stills: "quest failed is good", "blood moon and dread fog is good"; "quest complte: the laurel is really ugly, pls change"; "make sure all are animated". Figures move like paper on a stick, 10 to 15 pictures a second *(Claude's, as all below)*.

| Title | What moves | Time | Heard |
|---|---|---|---|
| Combat Start | both riders gallop in behind the strip, meet; at the hit only they and the burst jolt and shake, dying away in .45 s; the strip, its words and the screen stand still | meet at .82, fade 1.5 to 1.95 | paper, hooves to the hit, then wood breaks, swords clash, a heavy thump |
| Quest Complete | six mercenaries party behind the words (`prompts/pieces-party.txt`), the chest pops and throws coins, a trumpeter blows, a hat flies | stays | a medieval victory theme, cheering |
| Quest Failed | the cart rolls in and breaks down, the tired mercenaries trudge off, bare branches grow | stays | a low bell, wood falls |
| Blood Moon | the moon rises, bats fly out of it, the wolves howl | fade 2.85 to 3.4 | wolves |
| Dread Fog | the ghost floats up and sways, the traveller walks with his lantern, fog rolls at the ends | fade 2.85 to 3.4 | a ghostly moan |

**The designer on them moving (1 January, evening):** "the image animation is good"; "ok trumpet bad, the previous sound is better. use that the horse galloping then clash."; "the impact one should be more impactful, e.g., by shaking the IMAGE only"; "quest complete is good. sun is weird, i suggest making the partying people BEHIND the banner instead", "like partying mercs", "the sound is good"; "quest failed is good"; "blood moon and dread fog good".

**Five are still without one.** Seven conditions open a quest with a banner (v6-modules/Quests.md part 12); besides Blood Moon and Dread Fog: a land in danger, a land's good week, an enemy on the rise, a bounty on an enemy, a faction's region. Found when the designer asked "these are ALL the banners? no others right?"

**Six of 36 (1 January, later):** the designer: "for quest complete its best if you have 36 possible sprites and its randomly chosen, two for each (race, gender)"; "remove the trumpt et guy, he makes it look weird. instead mimic the treasure chest on the right that appears, find something that works"; "the rest good!" (Combat Start with its harder hit: accepted). `party.py` has the 36 with a sentence each and writes `prompts/party-2..6.txt`, drawn with the first sheet attached; the left side is a loot sack that pops open like the chest and throws out a crown, a goblet and gems (`prompts/pieces-sack.txt`).

**Quest Complete accepted:** "quest complete is great now. i think for the treasures on left/right, probably want several variations too, like 10 variations so its not boring"; "anyways thats good enough. do that then just send to /1/". `treasures.py`: the ten (chest, sack, strongbox, urn, wheelbarrow, casket, weapon barrel, helmet of gems, toad idol, clam) and eight more loose things, drawn on flat magenta, cut by `cut_key.py`; two different ones by chance. Handed to folders 1 and 3: [HANDOVER.md](HANDOVER.md).

## Next

1. Folder 2 draws the five other conditions ([FIVE.md](FIVE.md)): the first one goes to the designer, then all; pieces into `assets/v6/quest-ui/titles`, stills into concept-art.md, a word to folders 1 and 3. 2. Then this experiment is done: verdict and finding.

## The boss's name and life bar as a woodcut (point 4478, 2 January 2027)

Three ideas painted by Codex on a frame of film 5 (`boss_bar.py`; `prompts/boss-bar-a` to `-c`): A two horned skulls that bite the bar's ends, B a ragged war banner on a spear, C a piece made for the one boss with the head of that boss. Haiku: the name right and easy to read and the life clear at a glance in all three, about 60 per cent full; none covers a face (C and B come close to a horn). Haiku calls them bold outlined drawings rather than woodcuts: when the picked one is drawn as a cut piece, ask for more carved lines and flat inks. Claude proposes A: one piece serves every boss. Shown as `airaider-data/boss-bar/index.html`; waits for the pick.
