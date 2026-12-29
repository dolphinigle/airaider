---
id: E-0725
title: Faction envoys and leaders for v6: who they are, then their pictures
date: 2026-12-28
status: running
type: lab
question: Who are the nine factions' leaders and their eighteen envoys, and what do they look like?
verdict:
decisions: [D-1103]
commit:
---

## Question

Point 3484: "Envoy and fation leader we should do actually." Who are they, in one plain sentence each, and then their pictures.

## Setup

- **The order** is [tables.md](../../docs/design/tables.md)'s: concepts, the art concepts of all 27, one picture, then the rest. People follow [unit-art.md](../../docs/design/unit-art.md).
- **Settled before:** two envoys a faction, a man and a woman, each a splash and sprites (point 2602); each envoy's job, how they arrive and how they talk: `v5/src/engine/data/factions.ts`; the moment one speaks: `screens/midquest-13-envoy-speaks.jpg`.
- ***Claude's* proposal for the leaders:** one big picture each and no sprites, shown on the faction's page in the Embassy and with events and letters from them. So they need no new kind of unit (FT-042).
- *Claude's:* five leaders are men and four women. Only the Jarl, the King, the Empress and the Prince were settled as such; the other five were open. Hrolf and Aldric come from v5's sample letters; the rest have no name yet.
- The nine factions' enemies and bosses (E-0654) were searched for rulers and envoys, so that nobody here is one of them.

## Round 1: the concepts, waiting for the designer

| Faction | Leader | Who they are |
|---|---|---|
| Northern Jarldom | Jarl Hrolf, a man | A broad, silver-bearded warrior in a white bear fur, who still fights at the front and drinks with his crew. |
| Western Kingdom | King Aldric the Second, a man | A handsome, golden-haired king in blue and gold, charming and grand, who loves his court and his own speeches. |
| Eastern Empire | The Empress, a woman | A serene, beautiful empress in layers of crimson silk, who never raises her voice and misses nothing. |
| Southern Isles | The Prince of the Isles, a man | A sun-browned, bare-chested pirate prince hung with gold, who laughs loudly and feeds everybody who lands. |
| Wolfkin Tribes | The Chieftain, a woman | A tall, scarred wolfkin huntress in furs and bone, silent and patient, the best hunter of all the tribes. |
| Catfolk Bazaar | The Bazaar Master, a woman | A sly, voluptuous catwoman in violet silks and gold keys, who knows everybody's secret and what it costs. |
| Elven Woods | The Elder, a woman | An ageless elf with white hair to the floor and a crown of living leaves, calm, kind and a little frightening. |
| Dragon Throne | The Hoardlord, a man | A massive black dragonkin with embers glowing between his scales, draped in gold, who trusts his vault and nobody else. |
| Orc Horde | The Warchief, a man | A towering, battle-scarred orc with one red tusk, who wears a trophy from every rival who wanted his title. |

| Faction | Envoy | The man | The woman |
|---|---|---|---|
| Northern Jarldom | Shieldbearer | A grim, red-bearded giant who carries the Jarl's great round shield and wastes no words. | A tall, ice-blonde shieldmaiden with a scarred cheek, who eyes the gate as if she could kick it in. |
| Western Kingdom | Knight of the court | A gallant knight in shining plate and a blue cloak, very handsome and very proud of his manners. | A composed lady knight in silver plate, who reads a royal decree like a battle order. |
| Eastern Empire | Court scribe | A slender, elegant scribe in dark silk with ink on his fingertips, who apologises before every sentence. | A graceful scribe with brushes in her hair, who smiles politely and writes everything down. |
| Southern Isles | Trade captain | A big, loud captain with an open shirt and a gold tooth, a barrel of rum under one arm. | A curvy, laughing captain in a feathered hat, a basket of fruit on her hip and a cutlass beside it. |
| Wolfkin Tribes | Warrior | A huge grey wolfkin covered in old scars, who says his message once and leaves. | A wild-haired wolfkin warrior in war paint and a necklace of fangs, who trusts nobody she has not fought beside. |
| Catfolk Bazaar | Fence | A sleek black panther in a violet hood, all smiles, who always stands where the lamp does not reach. | A flirting catwoman with a thin veil and too many rings, who whispers every offer like a secret. |
| Elven Woods | Emissary | A quiet, pale-haired elf archer in a leaf-green cloak, whom nobody ever sees arriving. | A dreamy elf sage with flowers in her long hair, who speaks only in verse. |
| Dragon Throne | Appraiser | A dignified bronze dragonkin in a dark robe with a jeweller's lens, who puts a price on everything he sees. | A cool, immaculate dragonkin woman with a ledger and a small balance, who has never rounded a number. |
| Orc Horde | Slave trader | A burly, grinning orc with ringed tusks and a belt full of cage keys, who treats every buyer as an old friend. | A muscular orc woman with a coiled whip, loud, cheerful and without any shame. |

## What is needed now (point 3493)

For each faction: **its home** as a picture for the Embassy's screen, and **two envoys**, each a splash on transparency and sprites for quests. The leaders are off (*Claude's reading*: not on the designer's list).

- **Today's screen** (`building-13-embassy-faction.jpg`, E-0673 `prompts/h-*.txt`): one painting a faction, the home with an envoy painted into its right third. It has to come apart: the home alone, the envoy laid over it. The slot is 1156 x 804 px on a 1920 x 1080 screen, the pennants over its left edge.
- **A merc's splash cannot serve:** it is painted with its scenery to every edge (`airaider-splash-v6/pics`; in `keyed/` only the four faces are cut out: 0% of the left part is see-through). Merc sprites are cut out, but a sprite has to show the same person as the splash, and those people can be hired.

### Do the envoys' texts say who speaks?

The texts are E-0683's `quest-texts.jsonl`, 700 a faction. 72 read at random, 8 a faction: none gives the envoy's gender. Then all 6,300 searched by code for words of gender beside "I" and "my", and the hits read:

- **Eight factions, 5,600 texts: 6 give it away.** Isles `the-rooftops` and `the-temple-under-the-town` ("my wife"), Tribes `the-great-hive` ("my bride"), Bazaar `the-fountain-of-youth` and `the-swan-lake` ("my wife"), Horde `the-cloud-monastery` ("I'm a wicked man"). Reworded (point 3495).
- **The Kingdom's 700 are letters** from the King and many nobles, some plainly a man or a woman ("asks her aunt, a Dowager Duchess"). The knight only reads them aloud, so they fit both envoys.
- **Event stories** (E-0553) call an envoy "he" in some and "she" in others. The designer has them made neutral (point 3495), by the event writer.

## Round 2: the pilot, the Western Kingdom, waiting for the designer

Page: https://claude.ai/artifact/KkZK1m6Vbti9WNJEDLwcti (slug `97d963dc-b673-49fc-9771-cb571173ba83`, version `1798466793-548d`; `page.py` -> `raw/page/`).

- `prompts/home-kingdom.txt` (1536 x 1024) and `prompts/envoy-kingdom-woman.txt` (1024 x 1536, real transparency), drawn by `draw.sh <id> <WxH>` on Codex, $0, 71 and 89 s, one try each, no picture attached.
- `mock/shot.cjs kingdom woman -60 640 760` lays both on the working Embassy (E-0673 `raw/page/embassy.html`), the envoy 760 px high.
- Measured: the cut-out's body is solid (alpha 252 to 254), 33% of the picture see-through. Haiku: no halo, no holes, the head in open sky, the castle in sight, one style.
- For the next prompts: the hair touches the picture's top edge and the cloak its right edge (a flat cut, hidden here by the slot's own edge); ask for more room above and beside. The home's right third has a mill, a statue and a pole; ask for less there.

## Round 3: the backgrounds (point 3499), waiting for the designer

Two versions each for the Kingdom and the Elven Woods, Codex, $0, one try each, words only; on the page beside the screen's picture of today, the first try, an event picture and v5's Embassy tile (v5 has no picture of a home).

- **B, fuller** (`home-*-2.txt`): the events' shared style block word for word. Its line "small props that tell whose place this is" put a sword, a shield, a chest and a barrel in the Kingdom's foreground, and a second great tree into the Woods' right third.
- **A, quiet** (`home-*-3.txt`): the same block without that line; one great thing to look at, one tiny rider or boat for the scale, a bare dark foreground, the right third only mist and faint land. Haiku: the foreground simple, the Woods' right third free; the Kingdom's still has the bridge low down.
- "Dark souls pretty" is said as scale, light, mist and two or three colours; no game's name is in a prompt.
- The other seven homes have one sentence each on the page (`page.py` `L`), *Claude's*.

## Round 4: B chosen, the other seven to read (point 3500)

- **B for both homes** (`home-kingdom-2.png`, `home-woods-2.png`): the events' shared style block word for word. A is dropped.
- **The other seven homes' art concepts** are on the page (`page.py` `L`), *Claude's*, waiting for the designer; not drawn.
- **Envoys: four men and four women a faction, 72 in all**, different body types, faces and hair, one job and one personality a faction (`page.py` `P`, out of the faction document). The 18 concepts of round 1 are now at most two of each eight.
- **Colours (point 3501):** every home and envoy has accents of its faction's scheme; the words for each are `page.py` `C`. Haiku on the two painted homes: the Kingdom's banners navy with gold lions, slate blue roofs; the Woods' banners green with cream emblems, white canopies and towers. So neither needs a redraw for this.

## Round 5: the other seven homes (point 3503 and the one before it)

- The personalities are in the faction document. A first run of seven prompts was stopped before a picture came: they were far views, and the designer asked for a part of the city.
- **The prompts drawn, `home-*-3.txt`:** in front a street or quarter of the home seen close, above it the landmark, both out of the core map ([world-map.md](../../docs/design/world-map.md): the lands with `city`, their places' texts, and the map's picture read by Haiku). The Tribes and the Horde have no city on the map: the longhouse village, the tribes' gathering and the tusk fort; the wagon camp and the mountain of skulls.
- The mood is pretty for five; the Dragon Throne grim and cool, the Orc Horde ferocious.
- **The model (point 3505):** `home-kingdom-2.png` and `home-woods-2.png`, the city and the landmark together. The designer looks at the nine themself; no checks by a reader.
- **All seven drawn** (Codex, $0, one try each, unchecked), on the page with the two models. **After the designer is happy** (their words: "after we're done, pls update the factions core document to include their building styles"): each faction's building style into `docs/design/factions.artifact.html`, from the final pictures.

## Round 6: a different view for each, the right people (point 3510)

- **Why round 5 failed:** one composition line for all seven ("a little above the street"); "townspeople" drew humans everywhere; the Horde got the map's mountain of skulls as its landmark instead of its camp.
- **`home-*-4.txt`:** a viewpoint a home: Empire from the sky, Jarldom from the water, Isles from a palace terrace down, Tribes out of the dark forest, Bazaar at eye level in the street, Throne up from the foot of the stairs, Horde from the gate's watchtower. **The people are named by race, as [unit-art.md](../../docs/design/unit-art.md) draws them** (furry men; women with human faces, ears and tail), never "townspeople".
- **The designer's look (point 3513):** good: Kingdom and Woods (`-2`), Empire, Jarldom, Isles (`-4`). Again, as `home-*-5.txt`: **Tribes** a settlement, not a camp seen through trees (a great ring of longhouses, the chieftain's lodge); **Bazaar** the whole city from a rooftop, since a street at eye level hides the scale; **Throne** the same view, larger measures (stone dragons taller than towers, a palace as large as the mountain, a living dragon); **Horde** a camp that is lived in (tents as homes, cooking fires, tables, a smithy, a river).

## Round 7: grand size, the real banners (point 3514)

- **Why the banners were wrong:** the prompts named only colours, so the model made up emblems (Haiku: the Jarldom red with a dragon knot, the Isles a lotus, the Empire white with a flower, the Woods a teal tree, the Throne a dragon).
- **`home-*-8.txt`, all nine painted from scratch**, never edited: each one's best prompt so far, "At first glance one sees how huge the city is", its people by race, a Banners paragraph, and **the faction's own pennant (E-0469) attached** as the only reference (`raw/ref/banner-*.png`, 192 px enlarged to 768).
- Tribes: a whole valley of longhouses from a ledge. Horde: a camp to the horizon with the thrall market and its cages. Throne: a living dragon soaring beside the palace.

## Round 8: the flags (point 3520)

- **Why they looked like clipart:** a flat icon attached with "every banner is this same banner, the same cloth, edge and emblem". The model pasted it, everywhere and facing the viewer.
- **Seven new flags, two ideas each** (`flag-*-1.txt`; A left, B right), in the factions' own colours, as embroidered cloth. The Jarldom's axes and the Kingdom's lion stay.
- **Pilot on the Kingdom:** four or five small far flags, folded, in the scene's light; `home-kingdom-9` with the flag attached as a design only, `-10` words only.
- **Then, for the other homes:** few and subtle flags everywhere; the Jarldom with far fewer people and its axes painted on the sails; the Horde without the odd orc at the bottom left. Apart from the flags all but the Horde look good (the Tribes were not named).

## Round 9: simple flags (point 3521)

- The embroidered flags (`flag-*-1`) are out: too complicated for a symbol the whole UI uses. **`flag-*-2.txt`: plain cloth, thin edge, one symbol in one flat colour,** the Kingdom's pennant attached as the measure of simplicity; the page shows each at 72 and 36 px too.
- **Pilot 1 is great** (`home-kingdom-9`: the flag attached as a design only, four or five small far flags in the scene's light). Again as `-11`, closer to the city with its citizens seen, from a little higher.
- **Chosen (point 3524):** deer, sakura, sun and wave (`flag-*-2.png`, the left one of each). **Again in `flag-*-3`:** the howling wolf bolder, two ways; four options each for the Bazaar, the Throne (unlike the wolf's head) and the Horde. The bar is now 24 px: one big solid shape, no thin lines.
- **The Kingdom, `home-kingdom-11.png`, is very good (point 3526).** The Woods, the Empire, the Isles and the Jarldom follow as `home-*-9`: their `-8` prompts with the Kingdom's flag wording and the chosen flag attached as a design only. The Jarldom: four or five small people, its axes painted on the sails, no flags on the ships.
- **The Jarldom's axes too (point 3529):** the concept stays, `flag-jarldom-3` has four better drawings of it. `home-jarldom-9` still shows the old axes and is painted again after the pick.

## Round 10: the icons alone (point 3530)

- All of `flag-*-3` are out. **`icon-*-1.txt`: only the symbol, solid black on white** (code colours it and sets it on any cloth), no picture attached, "thick enough to recognise from a distance and at 24 pixels". Jarldom, Tribes and Throne four each, Bazaar and Horde six ideas each.
- The deer, the sakura and the sun and wave still need their icon without the flag.
- **My mistake (point 3531): v5's colours and v5's pennants (E-0469) were used all along.** v6's are final in [ui-language.md](../../docs/design/ui-language.md) (point 2692), and nine full-colour marks were accepted on 2026-12-26 (point 2714, E-0670 `raw/cut/fac-mark-*-full.webp`). Before any faction art: read those two. The homes `-8`, `-9` carry the old Jarldom slate, Horde black and red, Woods white and Empire black.
- The page shows the nine accepted marks, the new icons on the v6 colours, and the three chosen symbols lifted off their flags (`lift.py`, `raw/icons`), the sakura white on red.

## Round 11: marks in the accepted style (point 3532)

- Kept: E-0670's axes, lion, sun and key. **`mark-*-1.txt`:** four options each for the Empire, Tribes, Woods, Throne and Horde, in E-0670's woodcut words, with the four kept marks on one sheet as the style reference (`raw/ref/marks-kept.png`), transparent. `icon-*-1`, `lift.py` and `raw/icons` are dropped.
- **Round 12 (point 3537):** settled: the Tribes' wolf before the moon (`mark-tribes-1.png`, the third). **`mark-*-2`** for the Empire (the earlier flag's blossom attached), the Woods (the earlier tree attached, on white), the Throne (four ideas, no fire) and the Horde (the skull in a few big shapes).
- **Round 13 (point 3539):** settled marks in `raw/marks/<faction>.png` and on their cloth (`raw/ref/cloth-*.png`), made by `flags.py`: Jarldom, Kingdom, Isles, Bazaar (E-0670's), Tribes `mark-tribes-1` 4, Woods `mark-woods-2` 1, Horde `mark-horde-2` 2. Again: the Empire (plain five petals) and the Throne (no golden beast, too like the lion), `mark-*-3`. **Homes `-12`** for the Woods, Jarldom, Tribes, Bazaar and Horde with the v6 colours and the cloth attached; every far figure named by race; nobody close in the Horde.
- **Round 14 (point 3542):** the Empire's mark is `mark-empire-3` 2; its home again as `home-empire-12`. The Throne: `mark-throne-4`, four dragons as in an ancient temple mural (winding, spiral, from above, head and neck).
- **The Empire's mark again (point 3545):** `mark-empire-5.png`, the blossom of `flag-empire-2` recoloured white and turned into a woodcut; five notched petals and the five stamens kept (Haiku). Its home is `home-empire-13`.
- **Round 15 (point 3546):** the Throne as a flat gold silhouette with a few cuts, `mark-throne-6` (crawling, ring, from above, in flight). `mark-throne-5` was the same as a skeleton: dropped, the designer wants a living dragon. The Empire's home `home-empire-13` is painted.
- **The Woods (point 3548):** `home-woods-14`, from scratch: three whole banners on poles, the complete tree in the middle, an uncut banner attached (`raw/ref/plain-woods.png`). Waiting for the designer's look.
- **Round 16 (point 3550): all nine marks chosen**, in `raw/marks/`; the Throne's is `mark-throne-7` 2, the flying dragon of `mark-throne-6` in red and yellow. `flags.py` now makes the banner given to a painter with a pole and an edge, as the Kingdom's was.
- **Flags that look natural:** `home-woods-14` ("whole", "hanging straight down from a wooden pole", a plain rectangle attached) looked like a clipboard. `-15` has the Kingdom's flag paragraph with only the names changed: almost right, the colours too much the flag's own. `-16` adds that the forest's light changes the cloth's colour and no flag is brighter than what is around it. The Throne's home: `home-throne-15`, the Kingdom's paragraph.
- **Round 17 (point 3553): the mark's shape is kept, its colour is free.** `home-jarldom-17`: the axes painted on a sail, carved into a mast or prow and the hall's gable. The Woods: `-16` (the forest's light on the cloth) is better than `-17`, but a flag was cut; `-18` is `-16` with three flags, each seen whole.
- **Round 18 (point 3554): the Jarldom (`home-jarldom-17`) looks good.** From here a painter gets only the logo on plain grey (`raw/ref/logo-*.png`) and chooses the thing it is on: hanging, tapestry, flag, screen, gate, carving. `home-empire-18` in three or four places; `-19` sparingly, only where it is appropriate. The Woods: `-18` waits for the designer's look.
- **Round 19 (point 3555): pretty first, the logo optional.** `home-*-19` for the Tribes, Bazaar, Horde, Isles, Throne and Woods: only the logo given, "never force it ... just as good with no logo at all". The Empire's flags looked really ugly (`-18`, `-19`): `home-empire-20` has none.
- **Accepted (point 3560):** `home-kingdom-11`, `home-jarldom-17`, `home-isles-19`, `home-bazaar-19`, `home-horde-19`, `home-woods-19`, `home-empire-20` (no flags). **Edits of one thing, on the designer's word:** `fix-bazaar-1` (the citizens' tails), `fix-throne-1` (the dragonkin on the stairs, and its tail), each beside its original. **`home-tribes-21`:** from the market street at eye level, the village running up into the forest.
- **Round 21 (point 3563): painting again beat every edit** (Bazaar, Throne, Tribes). The Bazaar is `home-bazaar-21`: "long tails on every one of them" had put a hook on each tiny person; now two cat ears mark the small ones and robes cover their tails, only the nearest show one. The Throne: `home-throne-21` with the warlord written into the scene, `-22` and `-23` from the same words. The Tribes: `home-tribes-22`, the men furry over the whole body.
- **All nine homes accepted (point 3567):** `home-kingdom-11`, `home-woods-19`, `home-jarldom-17`, `home-empire-20`, `home-isles-19`, `home-tribes-22`, `home-bazaar-21`, `home-throne-22`, `home-horde-19`. The building styles, v6 colours and marks are in `docs/design/factions.artifact.html`. **Next: the envoys**, one faction's eight in words first. The page's copy: `raw/facdoc/`.

## Next: the envoys, start here

1. **Words first:** the Western Kingdom's eight, four men and four women: body, face, hair, clothes, one line each. The designer checks them before the other 64 are written and before any drawing (points 3500, 3502).
2. **Fixed:** the same job and personality for a faction's eight (its card in `docs/design/factions.artifact.html`), different body types, faces and hair; accents of the faction's v6 colours (`docs/design/ui-language.md`; `page.py`'s `C` still has v5's colour words, do not use it); adults; the envoy is not the ruler. The knight is gallant and dutiful.
3. **Read before writing:** `docs/design/art.md`, `unit-art.md` (races, builds, what a race's men and women look like), `tables.md` ("Writing an art concept").
4. **Then:** the cut-out splashes, one first (`draw.sh envoy-*` asks for transparency), and the sprites from the splashes. What painting the homes taught: say it short, name the race, paint again instead of editing.
5. **Bodies first (points 3570, 3578):** the goal is as hot as possible. The mix, changed twice by the designer, is on the envoys' page, https://claude.ai/artifact/F9nczTqAw56uMuMvZ2n92F (slug `729a018c-83bd-45b9-9e50-f5df647c94c0`), made by `envoys.py` into `raw/envoys/`. The concepts are in `envoys.json` (`envoys.py` checks their bodies against the mix) and on the same page. The Kingdom's eight are written and wait for the designer; before them the designer checks one rough concept a faction (its job and personality from the factions document, a generic theme in `envoys.json`, never an item, so that the eight can differ); then the other 64.
6. **Pilot, one bara man a faction (point 3583):** the words are "pilot" in `envoys.json`, `envoy_prompts.py` makes the prompts, `draw.sh envoy-<faction>-bara 1024x1536` draws them (about a minute each, no cost, no reference picture). Shown on the envoys' page in front of each home; waits for the designer. Learned: the elf in thin draped cloth alone was blocked as sexual, a sleeveless robe and trousers passed; every cut-out has a very faint haze at its edge (alpha under 60, 2 to 3% of the picture), taken off by `envoys.py`.
7. **Second pilot, the Wolfkin and the knight (points 3588, 3593):** the merc splash's wording, thighs up, turned left, the home's light; `envoy_prompts2.py`, pictures `envoy-tribes-v3`, `envoy-kingdom-v4` (its prompt is by hand from v3's). Shown on the page on the Embassy's 1156 x 804 slot. Learned: "turned a little toward the left edge" is not obeyed, and a hand on the heart with the eyes on us keeps him frontal even with "three-quarter view"; what turns him is "three-quarter view: his chest and his face are both turned toward the left edge, looking to the left" and something to do toward the left (offering a hand to somebody there).
8. **Full body, shown cropped (point 3598):** the Wolfkin again, `envoy-tribes-f6` (point 3600: body a little to the left, face to the viewer, empty hands), no picture attached; `envoys.py` `crop` cuts the head to mid-thigh (60% of the figure) for the Embassy's slot. The three knights for the knight's prompt are drawn and not shown yet: `envoy-kingdom-f1` (transparent), `sheet-kingdom-f2` (a merc sheet word for word), `sheet-kingdom-f3` (the same without the scene).
9. **Settled (point 3604):** the position of every envoy on the Embassy's slot (`envoys.py`, `place`: `TALL`, `TOP`, `OUT`). The Wolfkin in a fur loincloth, a muscle-hugging harness and short messy hair: `envoy-tribes-f8` (`prompts/envoy-tribes-f8.txt` is the wording to follow for the others: a merc splash's opening and style lines, full body, body a little to the left, face to the viewer, the expression from the faction's card). **Next: the knight's prompt**, then the other seven.

## The envoys, START HERE (2026-12-29; it wins over the list above)

**Page:** https://claude.ai/artifact/F9nczTqAw56uMuMvZ2n92F (slug `729a018c-83bd-45b9-9e50-f5df647c94c0`), made by `envoys.py` into `raw/envoys/`, published from there.

**Settled by the designer:**
- **All 72 bodies are LOCKED** (point 3628): `envoys.py` `BODY`, four men and four women a faction, set against the locked `docs/design/body-shares.json`; what each looks like: `docs/design/body-types.md`.
- **Themes and clothes** a faction (points 3581, 3583, 3588, 3604): `envoys.json`, "themes" and "clothing". Generic, never a fixed item for all eight.
- **How the message arrives** and the personality: the cards in `docs/design/factions.artifact.html` (point 3600: the Wolfkin brings nothing, the Elves a poem in a letter or spoken).
- **As hot as possible** (point 3570). One voice a gender in each faction, so the eight are alike in personality.
- **The picture:** full body, transparent, 1024 x 1536; **the body a little to the left, the whole face seen, the eyes on the viewer unless he reads** (points 3600, 3613). Drawn from the words alone: no picture attached, never edited ("dont "copy"", "just redraw").
- **Where they stand:** `place` in `envoys.py`, the same for all (point 3604).
- **The Wolfkin bara man:** `envoy-tribes-f8` (point 3612). A longer greatsword with its tip by the leg was tried (`f9`): the one before was better.

- **The knight, the Kingdom's bara man:** `envoy-kingdom-g2` (point 3621). Personality: gallant, strictly by the book, proud bearing, a sharp gaze.
- **The action** (point 3613): each envoy is caught in the middle of bringing his message, his faction's own way. Who speaks looks at us; who reads has the page turned to his own eyes and looks at it.
- **Both concepts and the rules learned:** [concept-art.md](../../docs/design/concept-art.md) "The envoys"; the words in `envoys.json`, "pilot", "accepted".

**The wording that works:** `prompts/envoy-kingdom-g2.txt` (the newest: clothes, person and action, framing, each its own paragraph) and `prompts/envoy-tribes-f8.txt`. "An anime game splash", "An attractive ...", the body, "a grown adult with a mature adult face", the clothes from the theme, who he is and what he does out of the faction's card, then framing, the merc splash's style lines, layered light in the home's own light. The mark on him: `draw.sh <id> 1024x1536 raw/ref/kingdom-lion.png` (E-0670 `raw/cut/fac-mark-<faction>-full.webp` laid on the faction's colour; the Empire, Tribes, Woods, Throne and Horde have newer marks, `docs/img/concept-art/factions/marks.png`), with "only shows the emblem, a flat sign: interpret it freely". What spoiled tries: "a cut-out character picture", plain daylight, an age, a smile the card does not have, a needless prop (the fang), armour described by how tight it fits, eyes on us while he reads.

**Next, in order:**
1. Done: the knight, the Wolfkin, **the lady knight** (Curvy, `envoy-kingdom-w2`, point 3630: the knight's words with "The plate covers her fully, up to a high steel collar" and "both her eyes look down at the page in her hand, ... not at the viewer"; without them she had a cleavage cut-out and looked at us).
2. **The table of the nine bara men's concepts** (point 3631): `envoys.json`, "concepts", on the page; waits for the designer. Four rows changed and all seven piloted (point 3633): `prompts/envoy-<faction>-h1.txt`, each with its emblem `raw/ref/emblem-<faction>.png`; **accepted (point 3635): Empire, Isles, Catfolk, Elves `-h1`.** **The Jarldom `envoy-jarldom-i2`; the Dragon Throne's HUNK `envoy-throne-i2`** (point 3637). The bara dragonkin's concept `envoy-throne-j1` is "very good", but greaves for trousers and a huge weapon (point 3638); `envoy-throne-k2` (a giant sword) is "great", but plates over scales looked like no trousers (point 3639): "from the waist down he is fully armoured like a knight: a skirt of broad black steel plates ..., a long ... cloth hanging down the front, thick black leather breeches under closed thigh plates". **Accepted: `envoy-throne-n1`** (point 3640). The orc: `envoy-horde-k1`'s pose is right, but "dangerous not himbo" (point 3642); **accepted: `envoy-horde-p1m`** (point 3643). All nine bara men are done.
   Learned: a dragonkin needs the merc splash's own lines or he gets a man's face ("smooth head with no ears, a massive, square, blunt snout", "His head is a beast's head, a dragon's, never a man's: a full, heavy muzzle juts out well in front of his eyes", "his snout pointing to the left and toward us, both his eyes clearly visible"); an orc must be "attractive, handsome" with a square jaw and medium tusks, and "brute", "nasty" and "the most muscular man there is" made him ugly; a bowed head and bloodshot eyes are hardly obeyed, in three wordings. `pilot` holds the older words.
   **A bara man must show his muscles:** in a coat the dragonkin read as a hunk; bare arms and chest, one arm bent. **The orc:** yelling with a finger at the viewer came out ugly twice, a calm smirk did not fit his personality, and a rowdy laugh made him a himbo; now a killer: "barking his offer like a threat ... his eyes burning and murderous ... a savage, wolfish grin. A handsome, hard, battle-scarred face".
3. **All 72 are written and drawn, two concepts a faction (point 3652); ALL 72 ARE ACCEPTED (point 3668).** Final files: assets repo `v6/envoys/<faction>-<man or woman><1 to 4>.webp`, with `envoys.json` (who each is, and his place on the Embassy's slot), made by `save.py`. **Next: their sprites:** the full merc sheet, all 14 frames ([unit-art.md](../../docs/design/unit-art.md)), in case we need them later; for now the game uses only **work A and work B: the envoy giving us the job**, speaking to the squad (drawn facing right like every sheet, mirrored in the game), the way his faction brings its message, as in `screens/midquest-13-envoy-speaks.jpg` (point 3668). **All 72 are drawn and ACCEPTED (points 3682, 3690, 3695, 3700), read by Haiku (`sheetask.txt`), five of them drawn again; saved by `savesprites.py` to assets `v6/envoys/sprites` + `sprites.json`, the flags to `flags/`. After a redraw: `cutnew.sh`, then `savesprites.py`.** `align.py` lays work B on work A so that nobody jumps, `edges.py` lists pictures cut flat. The files: `sheets.json` (their fourteen lines, by the rules of E-0646 HOWTO.md), `sheets.py` (the prompts: the merc sheet's fixed text, only pictures 9 and 10 say "giving a mercenary company a job"), `drawsheets.sh`, `cutsheets.py` (frames into `raw/sprites`), `quest.py` (the quest scene and the sheets on the page). Every sheet faces right like the mercs'; the game mirrors the envoy to face the squad. The scene: `quest-plate2` (the accepted picture without envoy, banner, horse, bubble and title), a banner a faction (`prompts/banner-*.txt`), all in layers.** The table and the prompts: **`people.py`**: a row a person (body, type, who, look, clothes and weapon, act), `new` the round it was last drawn in, `bear`, `hold` and `build` its own bearing, gaze and body words, `mark` how its emblem is made, where they differ from the faction's; `TWO` says which concept each is, `F` holds the lines a faction shares, `G2` the openings and bearings of the second concepts. `python3 people.py` writes the prompts and `people.json`; `./drawall.sh [id ...]` draws the missing ones, eight at a time; `envoys.py` makes the page (a "New" tag, and a box to show only those). To redraw one: change its row, move its picture out of `raw/pics` (older tries: `raw/pics/first`, `r1` to `r6`), run all three.
   **Kept by name (point 3652):** Isles: pirate daddy, jolly cook, pirate queen, festival dancer. Wolfkin: stoic hunter, lone wolf, pack mother, wild huntress. Catfolk: teasing barman and smooth spy without their earrings (`envoy-bazaar-h2`, `-man1b`, by `ears.py`), cat burglar, smug tease. Elves: ethereal bishounen, dark ranger, dark archer, forest sweetheart. Throne: dragon king, ruthless tycoon, ice-cold officer, dangerous beauty, cold boss. Orcs: brutal killer, dark champion, brutal warlord, all four women. Empire: yamato nadeshiko, kuudere scholar.
   `people.py` regenerates the prompts of kept Beefy and Burly people in today's body words; their pictures were drawn from the words in git before (`envoy-horde-man3`, `-isles-man4`, `-jarldom-man4`): restore those files after a run.
   Learned: **every reader needs his own way of holding the letter** (one shared sentence gave eight equal poses). In a faction of bare chests at least one man wears something on top. "The hand that he speaks with is at the left, his weapon at the right" puts the hand right, no mirroring. "Closed to a high collar" still drew a cleavage window: say the bodice is one solid piece. Name the hand that holds a standing weapon. A tooth in `look` makes a snarl. A shirt that must be shut: "buttoned shut from the waist up to its high collar"; "tight" alone hung open. To look 50 the words had to say sixty. "Lots of straps" gives six belts on a boot: name each strap by what it holds ("one shoulder guard held by a single strap") and call the clothes practical, not the coolest. **A sign that must be rugged:** the attached emblem and the word "emblem" bring back a clean logo, whatever the words; a row's `mark` replaces that sentence, `drawall.sh` then attaches nothing, and it says how the people really made it, in a stuff that cannot be clean (hacked into leather with a knife; cut from shaggy fur and sewn on with sinew). War paint and a brand still looked like a logo, and the sewn fur looked weird (point 3664): when in doubt, no sign at all ("without any emblem or picture on it"). **Feet under a wide skirt come out beside the body:** let the gown fall to the floor and hide them. A gown narrows the waist whatever the words say of her body: say there is no corset and lay a loose sash round it. **Take the body words from body-types.md each time, never from an older prompt.**
4. **The envoys' opening lines at the quest's start (FT-174): personalities, lines and reply bubble ACCEPTED (points 3709, 3710, 3712). The merc replies are WRITTEN and ACCEPTED (points 3721, 3722). The envoys' own 6,300 lines are WRITTEN (point 3759), waiting for the designer.**
   - **Who the envoys are:** `personality` of each faction in `docs/design/factions.artifact.html`, the only source; `says` there is each one's model line. Never write from `voice`, `form` or `line`: those are for the paper (the first Throne line was "bad": it was a contract).
   - **The accepted lines:** `lines.json`, 36: four places (inn, cathedral spires, empty village, old museum) by nine factions; `_text` says which of the two quest texts a line goes with (at the inn the shorter one).
   - **What a line is:** one for EVERY faction quest text (6,300), "short and like a normal quest dialogue"; 5 to 22 words, about 16. The envoy stands before the squad and speaks; the company has already taken the offer. It belongs to its quest text and does not tell it again. Some lines give a hint, about one in four, and only a true one (the enemy's Weak and Resist, enemy-types.md; zombies are weak to Spirit, not fire). Several sides of the person, never a habit. No word that says whether the envoy is a man or a woman. The Woods: two rhymed lines. The Throne: very few words, never "perfect".
   - **The bulk's rule (point 3712): one writer writes MOST of it,** "to make them varied": a whole faction by one writer that sees its own lines, not a new writer for every few. Look first at how E-0683 `quests.py` and `checks.py` did it. A small pilot of the real script, a random sample to the designer, then all.
   - **WRITTEN, all 6,300 (point 3759), waiting for the designer's acceptance: `openings.jsonl`**, a line for each place, its lines in the order of its quest texts in E-0683 `quest-texts.jsonl`; " / " in the Woods' is a line break. `openings.py final` writes it from `raw/openings/<faction>.jsonl`.
   - **How:** `python3 openings.py run <faction>`, one process a faction: one Opus writer, 48 quest texts a call, that sees every line it has written; code deals a HINT with the true weak and resist to 30% of the quests whose enemy has one (15% for the Throne), tells the worn openings, phrases and words, and turns down what is too long, shows a man or a woman, or copies. Then a cold Opus reader on every line, with two lines of other quests planted in each 50; what fails is written again. To change lines: take them out of `raw/openings/<faction>.jsonl`, `run`, `final`, `envoys.py`.
   - **Learned in the pilot** (396 lines, `raw/openings-pilot1`): the lines were longer than the accepted ones, "those" was in a quarter of them, "friends" in 40% of the Isles', and the Throne said thank you. So the length comes from each faction's own accepted lines, and worn words are told and capped. "Scolds us / fuss" passed for a rhyme until the reader was told to say the last words aloud.
   - **Checks:** the reader failed 26 of 6,292 and saw 249 of the 254 planted; no line twice, no near-copy, no opening above 2% of a faction; 1,458 of 1,474 hints true by a blind second reading against enemy-types.md (`hints.py`), 14 not heard as advice, 2 misleading Jarldom lines written again; *Claude* read about 500 beside their quests. 41 minutes, 960,000 tokens written.
   - **The merc replies, DONE (points 3721, 3722):** all 8,505 in E-0684 `final/<archetype>.json` under `envoy/`; how: E-0684 README, "The envoys". On the page: choose an archetype and a gender, or "Somebody else"; under the scene the archetype's whole table (`quest.py` `replies()`; `replies.json` is only the old samples). **The design they were written from:** the scene shows them (`replies.json`, 27 samples, three archetypes a faction; the bubble stands over the merc who speaks, a moment after the envoy's). With the AI on, the AI writes both lines for that very quest. With it off, the designer's idea: several options for each (archetype, gender, faction). *Claude's:* three, as everywhere in E-0684: 315 merc sets x 9 x 3 = 8,505 lines; a reply answers the envoy's manner and names nothing of the quest, so that it fits every quest of that faction. The voices: archetypes.md.
   - **Open:** the 1,440 texts from ordinary people have no envoy (*Claude's:* no opening scene for them).
   - The page: `quest.py` (`text`, `more`, the bubbles), then `python3 envoys.py`; send only `index.html`.

**Asked, not answered:** rewording five quest texts of E-0683 that still name a leaf letter or a fang token (point 3600).
