---
id: E-0564
title: The unit character table v5: the E-0208 method, every race and gender, mercs and thralls, character first (no poses or places)
date: 2026-12-18
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Can the whole unit character table (5,481 looks; 3,591 mercs, 1,890 thralls) be made the way the original table was (E-0208, E-0354, E-0359), character first, before any pose, place or picture?
verdict: Yes, final (pt 1951): 18 tables, 5,482 looks, the AI writer choosing every field to the guide; code only counts; repeat reads across each gender caught about 10% the per-table steps missed
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

E-0563 dealt the place, hour, weather and moment before the character and dealt every game archetype equally. The designer stopped it at 723 groups (D-1103 points 1740, 1741): "pls pls pls just mimic how that table was created". The original table (E-0208 concepts, E-0354 human races, E-0359 thralls; the designer's standard) made the CHARACTER first: archetype, body, outfit, colour scheme. Poses (E-0213) came after, and pictures after that. This experiment makes the character table only. The first deliverable is the table plus an artifact of its distributions: how many looks per body, archetype family, clothing family and subtype, bulge, fur and colour.

## Plan (approved before any code; each stage ends at the designer)

**How the original was made (learned 2026-12-18):**
1. **Counts per table** (`E-0208 quotas-v3.json`, `E-0354 quotas-v4.json`): body and clothing family counts, plus bulge counts for the human races, from E-0048's ideal scaled to 45 rows, with race leanings and military at 5%. The designer: "distribution looks ok".
2. **Archetypes are a pool, not a quota** (E-0048, E-0208 rules 4 and 7): E-0048 families with their twists. "Hot, not varied": popular families common, unpopular ones about once. At most 6 of one family in a 45-row table, and one key's family in at most 2 races (3 of 9 after E-0354). What the writers did, measured on the 1,260 kept rows:
   - **Men:** stoic warrior 7%, gentle giant 6.5%, genki 5%, bad boy 5%, daddy 4%, showman 4%, Bishop cynic 4%; 42 families in all.
   - **Women:** genki 8%, onee-san 6%, kuudere 5%, ojou-sama 5%, stoic warrior 4%, sweetheart 4%; 34 families in all.
3. **One writer brief** (`E-0208 brief.md`; `E-0354 brief.md` and `character-brief.md` for the human races; `E-0359 brief.md` for thralls). The row fields are key, name, body, archetype_family, twist, personality, expression, clothing_family, clothing_subtype (the E-0048 `ideal-clothing.csv` variants), clothing, three colours, fur, gear, work (the camp trade, from the persona), transform (beast form), height. The human races add heritage, skin, dress and face.
4. **Opus writers** check their own work with `table-check.mjs` until it prints ok. It checks counts ±1, fur, no mature kemono, youth words, the persona cap, unique twists and the spread.
5. **A fresh Opus auditor per gender** (`E-0208 audit-brief.md`) compares every pair inside each archetype family and every same-key and same-subtype outfit pair, and fixes them in place. This caught 254 rows the code had passed.
6. **The colour check** (`color-check.mjs`: whole three-colour schemes, at least 35 apart within a table and 30 across a gender; scarce colours used) and a recolour pass.
7. **Small passes:** lusty (one lusty woman per race, the lusty sadist, openly thirsty lechers), heights. A review page at every step.
8. **Thralls** (E-0359): code deals the fixed fields (body, bulge, heritage, fur, and the archetype family from the merc table's own mix, at most 3 per family per table, mapped to temperaments), then writers and a check.

**Stage 0: rules.** `unit-art.md` sections 2-7 and 9 (the writer's brief) are rewritten from those briefs, adapted only where a later ruling says so:
- Five or six looks per job instead of one (pt 1692, D-1250, D-1253, D-1265).
- Adults only: petite never; young adults, cute, pout and giggle fine (pt 1731).
- Everything reads as a fantasy RPG (pt 1736); bodysuits and leggings fine but few (pt 1740).
- The bulge wording (D-0838 and later).
- Every character-stage gap in `audit-original-rules.md` comes back, among them:
  - mature dragonkin men banned;
  - the `transform` field;
  - body leaning by style;
  - the style definitions (E-0208 rule 8);
  - the human-race looks (cold Northern and warm Western hair, eye colours, beards, dress lists);
  - the furry-hair rules (E-0213 `furry-hair.md`);
  - lusty and lechers;
  - Blood magic without self-harm;
  - work as the trade's real job.
- Moments, places, settings and poses leave the character stage: they come later, chosen to fit the character (pt 1741).
- The E-0048 focus areas were never in the original table, so they stay out.
- The designer gets the list of what changed against the E-0208 brief.

**Stage 1: counts and deal, no writing.**
- `quotas-v5.json`: the original quotas (v3 for the non-human races, v4 for the human races) scaled from 45 to each table's looks by largest remainder, as E-0359 scaled 45 to 21.
- Code deals the counted fields to the looks: body, clothing family, bulge, fur, heritage and skin, own or other dress, and the archetype family, weighted by the original writers' mix above, with the cap scaled (6 per 45, so about 13% of a table) and one job's family in at most 3 races. The writer still picks the twist, and may blend families (E-0208 audit).
- Nothing about place, hour, weather or moment is dealt.
- **Artifact tab 1:** every distribution against its target, per table and overall. Designer gate.

**Stage 2: ten sample characters** (the designer's ask): text only, written on the new brief. They go on the same artifact as tab 2. Designer gate.

**Stage 3: the whole table.**
- One Opus medium call per group (5-6 looks; unit-art section 2), with the group's dealt fields, its table siblings and the same job in other tables.
- Then the code check (the E-0208, E-0354 and E-0359 checks, scaled), the colour check, and the E-0208 pairwise auditor per gender, run in chunks by family and job, two agents at a time.
- Then the lusty pass, the recolour pass and heights.
- **Artifact:** final distributions plus the searchable table. Designer gate.

**After the character table (not now):** poses, with the E-0213 pose chart and E-0206 rules given to the writer; then places, chosen by the writer to fit the character (pt 1741); then pictures.

## Setup

`audit-original-rules.md`: the fresh agent's audit (2026-12-18) of every rule of E-0048, E-0208, E-0213, E-0354 and E-0206 against `unit-art.md` and E-0563 `build.py`: what was carried, partial, missing or contradicted. E-0563's 723 groups stay in its `rows/` (git) as history; nothing is reused.

**Stage 1 proposal (2026-12-18, D-1103 point 1743; adjusted by point 1744)** The designer: "remove the ban on mature dragonkin men, just make them very vewry fwe. also there are some new archetypes, do put them into the distribution. first propose the distribution table via an artifact." `distribution.py` writes `distribution-proposal.json`:
- **Archetypes:** E-0048 ideal family shares, scaled to make room for the others, with each family capped at 13% of a table.
  - The 16 game archetypes made after the table (points 1145, 1203, 1290, 1386; today they borrow `LOOK_AS` looks) get Claude's weights: 10.6% of men and 10.8% of women.
  - Lusty women get 2.2% (the E-0208 lusty pass, one in 45).
  - Against the original writers' mix, the ideal is sharper at the top. Genki women are 12.5% against 7.7%, kuudere women 8.6% against 5.2%, and bishop cynic men 5.5% against 3.5%.
- **Mature dragonkin men:** 3 of about 255 merc looks and 1 of 105 thralls. Catkin and wolfkin men keep the ban.
- **Bodies and clothing:** the quotas v4 shares. Revealing is 22.2% of men and 25.2% of women, against the ideal's 22.7% and 26.2%.
- **Thralls (the designer: "you also need to make a new table for thralls", "their disposition/clothings"):** made the E-0359 way, 1,890 looks, 105 a table.
  - The 20 temperaments come from the merc mix through `FAMILY_TEMP`/archetypes.json. Four families take a near one's temperament (Claude's): masked mystery as mysterious, dojikko as klutz, otaku/NEET as recluse, brat as smug tease.
  - Every temperament gets at least 2.1% (E-0359's 8 of 378).
  - The eight captivity dispositions that look different get 1.5% each (Claude's). Gagged defiant and gagged obedient take Defiant's and Docile's looks (pt 1383: no gag drawn).
  - Rags follow the merc clothing (E-0359 `CUT`): men covered 34%, fitted 27%, open 22%, bare 17%; women fitted 35%, open 25%, covered 24%, bare 16%.
  - Restraints follow the ruled table (unit-art section 5).
  - Page tab 2.
  - **Round 2 (pt 1745):** perfectly trained, content in slavery, blind loyalty and violent at Serene's share. The keepsake is optional.
  - **Round 3 (pt 1746):** clothes are half rags, half worn-out clothes; the worn-out half takes its family from the merc clothing table.
  - The loose, low collar rule is removed (pt 1747).
- **Page:** claude.ai/artifact/QVAuPTrKLmh7cAHJxUcqpo (tab 1 mercs, tab 2 thralls). **Approved by the designer (pt 1748: "looks fine").**

**Stage 0 done (2026-12-18).** `unit-art.md` sections 2 to 7 and 9 are rewritten from the original briefs by a fresh Opus agent and read by the coordinator; the approved mix in section 9 matches `distribution-proposal.json` on every number (checked by script). `stage0-changes.md` lists what changed against the E-0208 brief, Claude's own additions apart. Open, set in the pilot or after it: how strongly a human race's leaning families are weighted up, and the looser limits inside a group (clothing, body, family), both Claude's.

**Stage 2, the pilot, method corrected (pt 1749, 2026-12-18).** The first try had code roll each character's archetype, body, clothing, heritage and restraints (`superseded-code-dealt/`, dropped undrawn). The designer: "the ai writer should create the table with archetype body tyep etc distribution first right?", "code should NOT roll those". Now `pilot.py table` is one Opus medium call that gets ten slots (race, gender, merc or thrall, job; Claude's pick: all nine races, five men, five women, seven mercs, three thralls), the approved distribution as counts and the archetype pool, and makes the table itself; code only counts the result. `pilot.py stage` then chooses pose, place and faces for the finished characters, `render` writes the prompts (the E-0559 splash format), `pilot-draw.sh` draws on the Codex subscription. This also replaces "Code deals the counted fields" in Stage 1 above and "deal" in Stage 3: the whole table is drafted by the writer to the counts.

## Result

**The pilot's table (2026-12-18): the AI-made table beats the code-dealt one** (pt 1751; the designer: "see its much better right?"). One call, 129 s, ten units (`pilot/table.json`, plan in `pilot/plan.txt`). Bodies on count for both genders; clothing on count for women, one body-hugging short for men (the dragonkin took rags); ten different families; nearest colour schemes 42 apart (floor 35). The code-dealt ten (`superseded-code-dealt/`) had five of ten outfits led by teal or turquoise. Poses and places (`pilot/stage.json`) were chosen after, by one call for the ten. Pictures: ten of ten drawn at the first try on the Codex subscription (89 to 195 s each), no refusals, no re-rolls, `raw/pilot/`; size, separator and magenta pass in code; no vision read. Page tab 3 (`build_page.py`): claude.ai/artifact/QVAuPTrKLmh7cAHJxUcqpo#pilot. **The designer's read (pt 1756): "much, MUCH better. actually theyre good."** Waiting on the go for the first full race-and-gender table.

**The first full table, wolfkin men (2026-12-18, pt 1758): 305 looks, 66 groups, made by `unit_table.py`** (`tables/wolfkin-man/`). Steps as run:
- **Draft:** one Opus medium call for the 200 mercs (375 s) and one for the 105 thralls (285 s, seeing the merc draft so nobody repeats). Code reported 70 points on the mercs (64 near colour schemes, 6 crowded groups) and 1 on the thralls; one fix call each left 4 and 0.
- **Write-out:** 66 calls, one a group, 30 to 50 s each, in under 10 minutes on 5 + 4 lanes. Three groups were read by the session before the rest ran (pt 1742).
- **Audit** (`unit_table.py audit`): Opus low found 49 repeats (14 personas, 35 outfits; `audit.json`); Opus medium rewrote 47 looks. Then four near schemes recoloured; none under 35 left.
- **Counts:** no archetype family twice in any group. Bodies within 3 of the guide, clothing within 2, merc families within 1, dispositions within 2.
- **Kept:** the pilot's pit brawler (Natural weapons 1) and the fallen tollmaster (thrall Mining 1, pt 1718).
- **Pictures:** five rows, picked by the session for spread (two from one group, a worker, a slender mage, a heavy thrall); pose, place and faces by one **Opus low** call (51 s), to test the designer's "for poses / sprites can just use opus low correct?" against pt 1720's medium.
- Page tab 4: claude.ai/artifact/QVAuPTrKLmh7cAHJxUcqpo#wolfkin-men. **The designer's read (pt 1760): "looks good."**

**Four prompts for the same five pictures (2026-12-18).** The designer: "can you also show the prompts etc. for example the locations. because in my experiment with events, giving them plain loations is usually better than detailed", "also the four face squares are often not cut cleanly. if you add a cyan border between two adjacent faces can you try if it will make it cut better", "im worried you over spec some other things too". Prompts in `tables/wolfkin-man/pics/prompts*`, pictures in `raw/wolfkin-man*`, measured by `faces_check.py` (code only, five pictures a set, one draw each):

| Set | Words | Faces split into four | Faces fully clean (clear of the divider, edge and line) |
|---|---|---|---|
| 1 detailed location | about 740 | 5 of 5 | 8 of 20 |
| 2 plain location (pt 1762) | about 720 | 4 of 5 | 11 of 20 |
| 3 lean (short outfit, subject, pose, faces; also a shorter face-layout paragraph) | about 350 | 2 of 5 | 3 of 20 |
| 4 as 2, cyan lines between the faces | about 765 | 5 of 5, all three lines drawn every time | 3 of 20: the chest fills down to the line and ear tips reach the line above on 11 of 15 |

- The commonest fault in every set is broad shoulders running into the cyan divider, which lines between faces do not touch.
- The lean set lost the gaps because its face-layout paragraph was shortened too, so that paragraph stays; whether the rest should be lean is the designer's read of the pictures.
- Earlier, on another model setup, lines gave 0 of 8 clean and gaps 8 of 8 (pt 862).
- The stage prompt now asks for a plain place (pt 1762).
- **The designer (pt 1764): "the lean prompt one has the best splash art quality."**
- **Round 2, the lean prompt with a better face paragraph** (each portrait about three quarters of its quarter's width and height, empty magenta on all four sides, the sides named): **20 of 20 faces clean** (gaps 20 to 56 px, about 400 words, `prompts-lean2`). The same with cyan lines: 13 of 20 (`prompts-lean2lines`). So gaps stay, no lines; it agrees with pt 862.
- **Round 3 (pt 1766): leaner, faces filling the square.** The designer wanted the faces to fill their boxes, closer than chest-up, and a leaner prompt. About 280 words: layout, figure, faces and place in a few sentences, the style line unchanged (`prompts-fill`, `prompts-filllines`; `faces_fill.py` measures the fill). Faces fill 100% of the width in both sets (round 2: 91% wide, 88% high). With cyan lines 5 of 5 pictures split into four exactly; without, the squares touch and only 1 of 5 splits (that one drew lines by itself). Being real crops, hair and ears run out of the top of the square: 16 to 79% of the top edge is covered. Waiting on the designer.
- **Round 4 (pt 1767): lines picked, dynamic poses, the bara body back.** The designer: "cyan one better. can you try a few with more dynamic poses, like 3 images"; on the bara men: "right now it looks the same as the hunk one". Three drawn in mid-action with one sentence each (a leaping charge, a spinning axe sweep, a mid-air twirl; `prompts-dynamic`), then the two bara men again with only the body words changed back to the full musculature (`prompts-bara`). All five split into four at the lines, faces 100% wide. **The designer (pt 1768): "very very good. yes they are proper bara now."**
- The lean lines of these five were written by hand by the session. Before the next drawing run, the stage call (`pilot.py stage` and `render`) has to write them itself: a short outfit, kit, subject, pose and faces, from the full row.

**The wolfkin men table fixed (2026-12-18, pts 1769, 1771), the benchmark for the rest.** New commands: `redo TABLE IDS` (chosen looks become other people, beside the finished rows: draft, code report, one fix, write-out; `redo-notes.json` says why a look goes) and `mend TABLE` (`mend.json`: a new outfit for the same person). `report()` and `check` now flag a thrall whose family is a merc option of his skill.
- **Round 1:** 55 thralls and 3 mercs redone: 48 of the 50 family clashes, 7 thralls from the repeat read, and the mercs mining-3, mining-4 and ranged-unorthodox-2. The two other clashes were the liked tollmaster and strike leader; their mercs (mining-3, mining-4) were changed instead. One thrall draft call (301 s), 0 code findings, 19 write-out calls (83 s).
- **The session read all the thralls and new mercs side by side** and found what code cannot: 4 repeated people and one crowd of river boatmen (redone), 7 repeated garments (mended; one call).
- **Counts now:** 0 clashes, no family twice in a group, no merc schemes under 35 apart, no name or sentence twice; bodies within 4 of the guide, clothing within 2, families and dispositions within 1. Every signature restraint used, the shoulder loops most (4 of 19).
- **Five samples** (`sample5/`, the first real run of `lean`: one Opus low call, 13 s): frost-1, unarmed-4, spirit-nature-4, thrall-crafting-5, thrall-cooking-2, chosen by the session for spread; the last two are new people. Drawn 5 of 5 at the first try (110 to 207 s), 3 lines in every picture, faces 100% wide and 96% high (`faces_fill.py`); no vision read. Page tab 4, "Five new samples".

**Bold marks (2026-12-18, pts 1772, 1773).** On the fixed table the designer missed real scars ("someone with a closed half eye is classic right?"; "the quality is great otherwise"). New command `marks TABLE` (one Opus medium call, 184 s): the writer picks who carries a mark and swaps exact phrases (`marks.jsonl`, `marks.log`), so nothing else in a row can move; drawn and kept looks stay. Result: damaged eye 6, big face scar 5, big body scar 4, tattoos 4, gold fang 1; 6 thralls with old lash or rope marks; face scars 63 to 29; nicked and pierced ears 113 to 49. Rows have a new field `mark`, drafts a last column; new tables get the guide in the draft. Three samples (`sample-marks/`): weapon-and-shield-4 (eye), two-handed-graceful-2 (chest scar), smithing-3 (tattoos). Drawn 3 of 3 at the first try, 3 lines each, faces 100% wide.

## Verdict

## The elf women table (2026-12-18; pts 1774, 1775)

The first women's table: 304 looks (199 mercs, 105 thralls), `tables/elf-woman/`.

- **The script for women:** every prompt goes through `fem()` (she, her, women; no bulge), own columns for skin, hair and eyes, the lusty count, source ideas that read young or modern dropped (`YOUNG`), the finished wolfkin men shown job by job (`twins`), `DRY=FILE` to read a prompt with no call. The rules stand in unit-art.md section 3, "Women", and the steps in section 2, "One table, start to finish".
- **Draft:** merc 98 report lines (nearly all colour schemes), 6 after the fix; thrall 0. The side by side read of the draft then changed 39 lines (new command `tune`): four gang bosses, five maids, two goggled artificers, two cold physicians, three festival jackets, 19 times a laced bodice with leggings, ten thrall tunics with trousers. **Found at the draft, a repeat costs one line.**
- **Write-out:** 66 groups in 6 minutes (6 lanes). The read of the written outfits gave 18 more `mend`s, then `recolour` twice (6 pairs, then 2).
- **Final `check`:** no family twice in a job, no thrall of a merc's family in his skill, no scheme under 35, bodies and clothing within 2 of the guide, families and dispositions within about 1; marks one of each (eye, body scar, tattoo on mercs; face scar, half ear on thralls); lusty 4 mercs (one a sadist) and 2 thralls. Skin: fair 160, golden or tanned 100, brown or dusky 44.
- **Samples:** `sample5/` (one-eyed greatblade veteran, tattooed street boss, baker, fire dancer, anvil-striker thrall).
  Five of five at the first draw, three cyan lines each, faces 99% wide and 96% high. Haiku's read: all match their rows, nothing clearly broken, no nudity, no text; the eyepatch is in all five views (which eye: unsure), the tattoo shows peonies but no waves on the skin, and it was unsure whether the baker's face reads old enough (the others read as adults). On the artifact, tab 5, version 1797602246-85b3.

**Hair (pt 1776):** of 304, about 78 long and loose, 39 braided, 36 in a bun or updo, 35 short (11 of them with shaved sides, a mohawk or a close crop), 30 in a ponytail, 26 bobs, 25 twin tails or braids, 20 curls, the rest between. Cropped to the scalp: two, now one (the anvil-striker thrall got white curls and a new picture). `shares()` and `check` hold the rule for every women's table. **Relaxed (pt 1778): only the bald, mohawk and shaved rule stays; the caps and the `rehair` command are removed.** Before that (pt 1777): `hair` found 12 repeats inside jobs, `rehair` gave 11 women new hair; left: three of the seven Intimidation women with long loose hair. Widest cut 17% (long and loose), widest colour 17% (white or silver).

## Next

**The order (pt 1753):** the table first, made by the AI (code rolls nothing, no engine code); after the designer approves the whole table, derive the in-game art creation rules from it.

**ALL 18 TABLES DONE 2026-12-20 (5,481 looks; pt 1841), waiting for the designer's read.** Page: claude.ai/artifact/U6ECuBnqm4SAkxNgG9GkSu (made under the new account; the old page QVAuPTrKLmh7cAHJxUcqpo belongs to the previous one). The designer: "just finish table for now": no splash or pose work until the splash and pose generators are tried (the art style is settled in another session).

**Twenty drawn (2026-12-20, the designer: "pls pick 20 of them then demo them, with images on codex sub on artifact").** Tab 7 of the page. Picked by the session for spread: 10 men and 10 women, all nine races, 14 mercs and 6 thralls, none drawn before. `unit_table.py lean TABLE demo20 ID..` (Opus low, one call a table) writes the short lines; prompts in `tables/*/demo20/prompts/`. `lean()` brought up to the settled art: the Clean Cel B block read from `v5/src/unitart/illustration-style.json` (pts 1793, 1801) in place of the old hand-inked C line, faces turned 15 degrees and numbered as in E-0589 `01T` (pt 1806), human races named by their people, kin and orc women with their race look (ears and tail, horns, tusks), the dragon scale line for dragonkin men, a `mature` build, and a merc's collar kept in his clothes, never as restraints (the catkin monk's had been written as one). Drawn by `pilot-draw.sh` on the Codex subscription, 4 at a time: 20 of 20 on the first try, 83 to 206 s each, no refusals, no re-rolls. Haiku read every picture (`demo20-checks.json`): 18 clean; the wolfkin embroiderer's bulge reads as an outline (against the rule, a re-roll candidate); the catkin monk's bare chest is fine for a man. Waiting on the designer's read; the splash and pose generators are still to be tried properly.

**Wolf and tiger splashes (2026-12-20, the designer: "can you demo 5 male wolfkin and 5 tigerkin?", "just splash arts", "i wanna see if the concept is as hot / sexy as before").** Tab 8. A cross-section, not the hottest: wolfkin firearm-1, athletics-1, lore-5, crossbow-4, thrall-leadership-3; tiger catkin lightning-1, intimidation-7, athletics-1, intimidation-6, thrall-melee-2. `SPLASH=1 unit_table.py lean TABLE splash5 ID..` drops the face column and asks for "a tall 2:3 anime game splash"; the Codex image tool takes no size field (it refused one), and the 2:3 wording alone gave 1024 × 1536 on all ten. 10 of 10 on the first draw, 69 to 144 s. Haiku: all clean; every large bulge smooth and rounded, the white-tiger storm caller's tight trunks borderline (a seam, no outline).

**More armour (2026-12-22, pt 1928; the designer approved, the pilot waits for their word).** The census check (`scratchpad` counts, redo with the classifier below): the tables matched the old mix (men armoured 13%, women 7%, thralls 5% and 3%), but within armour breastplates were 39% of men's and 52% of women's, full plate 32 men / 8 women / 0 thralls, leather armour 4 / 2 / 1, padded 5 / 1 / 2, and Athletics (all 180) is Work Yard labour, 8 with a sporty back story only. The ruling: armour two counted families, **heavy** (plate, mail, scale, lamellar, brigandine, half-plate) and **light** (studded or boiled leather, ranger leathers, padded gambeson), about 2/3 heavy and 1/3 light; barbarian hide, fur and bone is not armour. Each table's armour raised by one factor so each race keeps its lean (men ×1.54 to about 20% overall, women ×1.41 to about 10%, thralls ×1.5 to 10% and 5%, only from the worn-out half); the other families shrink in proportion. Adds: men mercs +128 (about +35 heavy, full plate and mail; +93 light), women +50 (+3 heavy, +47 light), men thralls +34 (+8 heavy, battered plate of fallen knights; +26 light), women +19 (+5, +14); plus about 30 men's and 15 women's breastplates rewritten as full plate or mail (same family). About 280 outfits, outfit only, same people; the 30 drawn looks (tabs 7, 8) and the KEEP looks untouched.
- **Per table** (merc then thrall armoured, now → target): catkin, dragonkin, elf, Northern, orc, wolfkin men 27→42/7→11 (wolfkin 28→43); Eastern men 22→34/6→9; Southern men 13→20/4→6; Western men 35→54/9→14; most women 13→18/3→5; Northern women 21→30/6→9; Western women 18→25/5→8; Southern women 10→14/2→3.
- **The step to build:** like `mend` but changing family: one Opus medium call per table and kind sees every outfit, gets the counts (how many to add per armour kind, how many to take from each other family in proportion) and the list of breastplates; the writer picks who changes (people who would wear armour, any job) and writes the new outfits and colours. Code only counts. `clothingFamily` becomes "armored, heavy" or "armored, light"; existing armoured looks are labelled by the writer in the same call (code may pre-label by keyword only as a check). Then `check` counts, the page and its tabs rebuild.
- **PILOT: wolfkin men first** (+15 mercs, +4 thralls, a few breastplate rewrites), show the designer the new outfits and draw 3 or 4 (`lean`, Codex sub, Haiku reads), then the other 17 tables (about 33 calls, ~1.7M in / 0.35M out tokens on the subscription, about an hour in 3 lanes).

**The wolfkin armour pilot: DONE 2026-12-22, waiting for the designer's read** (page claude.ai/artifact/EJSAbCG9azD3oMp97vBnQM, "Unit armour pilot", `build_armour.py` + `armour-template.html`; the full-table page is on the other account). `armour.py TABLE merc|thrall`, one Opus medium call each: mercs 102 s and 12.9k tokens out, thralls 39 s and 4.6k. Every count was met on the first call: mercs 28 to 43 armoured (29 heavy, 14 light), thralls 7 to 11 (7 heavy, 4 light), each other family giving what was asked. 24 outfits written (19 people into armour, 5 breastplates made full plate or mail); full plate 5 to 10, breastplate or half-plate 12 to 8. The first thrall run gave no full plate (its heavy ones all existed already), so the thrall brief now asks for one breastplate made a fallen knight's battered plate, and the call was run again. By hand: one restraint line that named the old shirt. `recolour` changed dual-wield-4's wraps (33 from polearm-3's new scheme). Four drawn (`armour4`, SPLASH=1; 73 to 149 s, no refusals), Haiku: armour as written on all four, two small shields came out large (`armour4-checks.json`). `rows-pre-armour/` holds the table before. Before the rest run: `check` and `Q` still count one "armored" family.

**Two bara added (2026-12-22, the designer: "looks good, but can you also demo a bara or two?").** `armour-bara`: frost-3 (full plate) and dark-4 (open scale), 79 and 82 s, no refusals. Haiku: frost-3 massive, but his abs show through "neck to foot" plate; dark-4 as written but reads athletic, not massive. Likely cause of the bare abs (untested): the lean body line says "sculpted abs" for every bara, covered or not. To try when the splash generator is worked on.

**Closed armour, and a man like Brec (2026-12-22, pt 1934).** The designer on the sun-king: "the sun king looks like hes naked?? thats not armor at all?" Two causes: `armour.py` allowed armour "open at the chest", and the lean call loosened that to "open over his bare chest". Fixed in both prompts; `armour_fix.py` rewrote the four outfits that hung open (dark-4, single-weapon-3, thrall-melee-3, thrall-athletics-4) as closed armour. The lean body line drops "sculpted abs" for armoured men and says heavy armour closes over the build: frost-3 redrawn has full plate with no bare abs (one draw each, so a good sign, not proof). The designer also asked for "a two hander bara wolfkin concept similar to Brec Heathflank from my current playthrough": two-handed-heavy-5, a great-cleaver barbarian, in `tables/wolfkin-man/extra.json`, NOT in the table (the group stays at 4) until the designer says so. Four drawn in `armour-bara2`, 80 to 85 s, no refusals. Haiku: the barbarian massive; the armoured bara broad but less so.

**Wolfkin approved; the smith; the elf women (2026-12-22).** The designer: "brec one should be the same concept: a former smith who wields greatsword, likes to flex his arm, hates shirts. rest looks good. saven and record then demo the girl elves". So the wolfkin armour is approved. `extra.json` now holds "Wolfkin greatsword smith" (two-handed-heavy-5; the cleaver barbarian is replaced), still NOT in the table: the designer has not said whether the group goes to five.
Elf women: `armour.py` with a women's line (shaped to bust and waist, bare shoulders, a small cleavage opening, bare thighs, some wholly covered); mercs 59 s and 7.3k tokens out, thralls 24 s and 2.6k. Mercs 13 to 18 armoured (12 heavy, 6 light), thralls 3 to 5 (3 heavy, 2 light); 10 outfits written; no colour clash. Both kinds can now run at once (each saves its own rows). Five drawn (`armour5`) and the smith (`brec`), no refusals. Three drawn again: the thief and the sword-dancer had bare midriffs and the smith's chest read as skin. Naming the cover ("shut and covering her chest and belly down to the hips") fixed the two elves, one draw each; the smith's chest stayed smooth though the prompt said thick cream fur. Both lines are in `lean()`. First tries: `raw/*/ID-first.png`. The page now has tabs: elf women, wolfkin men, clothing mix.

**MORE ARMOUR: DONE IN ALL 18 TABLES (2026-12-22; the designer: "the girl ones are EXCELLENT. ok go ahead then, fix the table. in particular do remember to do variety checks etc too. and ensure you use the right model for the job").** `armour_all.sh`: a men's and a women's chain, 18 minutes, no failed call; all 36 calls (the two pilots counted once) wrote 278k tokens. Models: Opus medium writes, Opus low reads for repeats, code counts, Haiku reads pictures. New in `armour.py`: each writer sees the new armour of the races before it, and human armour follows the look's dress culture.
- **Shares:** men mercs 228 to 356 armoured (19.8%), women 124 to 174 (9.7%), men thralls 59 to 93 (9.8%), women 30 to 49 (5.2%); each table within 1 or 2 of its own target, about two thirds heavy. 323 outfits written, the same people.
- **Variety** (`armour_read.py GEN read|fix|count`): one Opus low call reads all armoured outfits of a gender. First read: 10 repeats and 22 looks, mostly older ones, whose chest or belly hung open; all 32 written again. Second read: 4 repeats, fixed, not read a third time. No open armour left in the second read. No scheme under 35 in a table or under 30 across a job.
- **`check`** now counts against the new guide (`guide()`), heavy and light apart. `rebalance` still uses the old quotas.
- Page: a tab with all 18 tables (`data/TABLE.json`). `rows-pre-armour/` in each table is the state before. The smith (`extra.json`) is still outside the table. The full-table page on the other account shows the old outfits.

**Random sample of 24, drawn (2026-12-22; the designer: "please demo around 20-30 mercs and thralls images so i can see if they are good/hot enough. randomly sample them").** `demo_pick.py` (seed 20261222): a merc from each of the 18 tables and 6 thralls; looks drawn before and large-bulge men left out of the draw. Prompts Opus low (`demo24` folders), 24 drawn at the first try, 70 to 173 s each, eight at once, no refusals. Haiku's read (`demo24-checks.json`): all adult, none explicit. Women: 4 hot, 5 moderately, 3 not. Men: 1 hot, 4 moderately, 7 not, because they are fully clothed, and four were drawn slimmer than written (three hunks and a bara). The men's draw leans clothed: leaving out the large-bulge men leaves out many of the skimpy looks (24% of the men mercs without one wear revealing or skimpy clothes, 81% of those with one, 36% of all). Waiting for the designer's eye. Page: first tab of artifact/EJSAbCG9azD3oMp97vBnQM.

**FINAL CHECKS OF THE TABLE (2026-12-22, pt 1949).** Code (`final_check.py`, every countable rule): 5,481 looks, no empty field, no double name, sentence, face or outfit, no archetype twice in a job, heights in range, no scheme under 35 in a table or 30 across a job. Its word hits left are harmless (kid gloves, wooden hand planes, stiletto daggers, cloth and bit gags, allowed by pts 1691, 1692).
- **A full read** (`final_read.py`, Opus low, every row): 116 notes. The main fault: `bodyText` left behind by later outfit changes ("bare midriff" under full plate). `final_fix.py` (Opus medium, only the wrong words) mended 119 rows; code also sent it every armoured or rewritten look whose body line said bare. **A second read:** 19 notes, 16 mended; the other three are liked wolfkin and war-chief outfits, left alone. Not read a third time.
- **Labels:** six looks filed as armour whose chest or belly is bare by design are now revealing or skimpy (four wolfkin men, an orc, an elf); their outfits are unchanged. "Neon" and "gunmetal" are gone.
- **Armour repeats:** a third read named 8 repeats and 3 that read as plain clothes; the 11 written again. Men mercs now 353 armoured (19.7%), women 173 (9.6%), men thralls 91 (9.6%), women 49 (5.2%).
- **Ruled (pt 1951):** the smith joins as a fifth look (`extra.json` is gone), no bikini armour pass, more looks will come from play. `work` waits for the building art (pt 1847). `unit_table.ask` passes `writes=False` to the shared writer, since this experiment writes no events.
- Page: tab "Final table", every look, searchable (`data/full-TABLE.json`).

- **The last six tables** (dragonkin, Eastern and Southern men; Western, dragonkin and Southern women) ran by `chain.sh`, were checked and read by the session; small slips fixed by hand (denim, a second cropped woman, labels, "slave", "girl" in women's back stories, "Beach" as a people's name in sentences: "Island").
- **Southern women drifted from the guide in the draft** (curvy 71 of 84, athletic 38 of 27, other cultures' dress on 18 mercs, not about 90): `rebalance` (the writer picks who changes, 61 mercs and 6 thralls written again as the same people). Lesson: the draft's fix pass checks per-job rules only; look at the whole-table counts after `finish`.
- **The repeat reads** (`gender_read.py`, Opus low): men 332 pairs, women 318, plus 6 jobs with one archetype in 4 races. `gender_fix.py` turned them into each table's `redo-notes.json` and `mend.json`, the wolfkin men (the approved benchmark) and drawn looks never the one to change; `fix_gender.sh` ran `redo` and `mend` three tables at a time: 235 men and 289 women made new people, 61 outfits mended.
- **A second read** (men 194 pairs, women 208, mostly pairs the first read had not named: the low reader samples differently each run) fixed only the 119 pairs touching a new look (36 men, 53 women redone). Then stop (pt 1841).
- **Colours:** `recolour` (35 inside a table) alternated with the new `xrecolour` (30 against the same job in other races; `gender_fix.py GEN --colours` writes `xnear.json`) until both were clean.
- **Final check, all 18:** no archetype twice in a job, no thrall of a merc's archetype in its skill, no job's archetype in more than 3 races, no schemes under 35 in a table or under 30 across a job, bodies, clothing and dress within about 2 of the guide, no name or sentence twice, no lower garment off its words.

**Next (pts 1949, 1951):** the table is final. The splash is designed with the designer; its open points are in unit-art.md section 6. Then the faces and sheet, and the in-game art rules derived from the table (pt 1753).

**How it was made, for a rerun:**
1. The session reads every table's notes, lines and `check`, and fixes what is left (`redo`, `mend`, or by hand). The first human drafts (Northern men, Eastern women) were read and are good.
2. Each finished table is committed by path. **No `git pull --autostash` while the events run (E-0553) writes here:** commit, `git fetch`, push.
3. After the ninth table of a gender: the repeat read once over the gender, by job and by archetype in chunks, then its fixes.
4. Pictures come after the tables: the splash notes in unit-art.md section 6 (Opus low writes them, pt 1761).
5. **Never:** code choosing a character's fields; anything from `v5/src/unitart/` (pts 1749 to 1753).

**Pictures of the large-bulge men** (79 of the wolfkin): the session does not draw with the shared prompt line that describes genitals (`P.BULGE`); those looks can be drawn in plain fitted clothes. All samples so far have bulge none.

**2026-12-23, the combat thralls' jobs (pt 2129).** `fighter_jobs.py`: Opus low gave each of the 360 combat thralls a job from the game's list of 28 (no fighting jobs, none of the merc-only ones), in `work`; spread 11 to 15 a job. Their `job` line no longer says gladiator drills. The table artifact still shows the old lines until it is built again.
