---
id: E-0660
title: 'Relic subtypes for v6: the table of concrete things, and four a sheet'
date: 2026-12-25
status: running
type: lab
question: Which 300 concrete things are v6's relic subtypes, and does a square picture hold four of them well enough for the game?
verdict:
decisions: [D-1103]
commit:
---

## Question

The designer (D-1103 point 2353): the relic subtypes are designed next, before loot; can one call draw four relics on a square picture?

## Setup

- **The table:** `table.txt`, a draft, *Claude's*: 300 subtypes, 50 in each of v5's six Types, each a name and how it looks. The headings under a Type only keep the spread even. 89 are E-0657's samples (Iron Ingots left out, it is nearly a good). `count.py` counts it and finds doubles and names shared with a good: none.
- **Four a sheet:** `sheets4.py` writes the prompt of a 2x2 sheet, `draw.sh` draws it on the Codex subscription with real transparency, `cut4.py` cuts it on its own alpha. Two sheets, p1 and p2, chosen for hard shapes (long, tall, stringed, looped).
- **The page:** `effects.mts` first, then `page.py` builds `raw/page/` from `page.html`; `check.cjs` opens every tab at two widths.

## Result

- A square picture is 1254 px, so a relic gets about 590 px on its longer side. The relic page's big card shows it at 256 px (512 at 4K). Nine a sheet would leave about 410 px a cell.
- Both sheets came out right the first time: real alpha, each relic one piece, nothing at the edge. Haiku found all eight as asked, whole and in one style; at list size the orc mask's tusks are hard to see.
- The page: https://claude.ai/artifact/ANrUnFmrj5a6UTJdu9sHTN (slug `4bef5c0f-4db3-43f0-bc08-46337d4f0889`).

**Postponed by D-1103 point 2355, resumed by point 2558:** the buildings list is done; a subtype should correspond to its effect, so the effects are made final first.

**All of today's effects (point 2558):** `effects.mts` reads them from v5's engine, with v6's building names from E-0648's `tiers.txt`, into `raw/page/effects.json`; the page's first tab, All effects, shows them. 72: 21 skills, 42 buildings, 5 attributes, Morale, Thrifty, Damage, HP. What it shows:
- **The 42 buildings are the 21 skills again:** each building's Job uses one skill, and every skill has one to four buildings. A building effect a star (+6% on the holder's own work) is worth about what the skill effect a star is (+0.5 level; point 988: a level is 12 to 14.5 Effectiveness points), but only in that one building.
- A bonus is a building's 43 / 38 / 37% of the time at Value 2 / 3 / 4★.
- **The four that need Value 4★ hardly ever come:** on a 3★ relic Morale 2.3%, Thrifty 1.4%, Damage 0.3%, HP 0.3% of its bonuses.

**Next:** "START HERE" below.

## The effects for v6 (points 2558 to 2615): START HERE

**Settled by the designer:**
- **Value 1★:** the 21 skills, +0.5 level a star.
- **Value 2★:** 32 buildings, +6% a star on the holder's own work: those with toggles (output toggles; a Morale building's goods are none, point 1082), less the Training Pit. `effects.mts` reads them from the engine.
- **Value 3★:** the 5 attributes (+0.5 point), Damage and HP (+4%, mercs), both down from 4★.
- **Value 4★:** Morale, Thrifty, All skills (+0.3 level a star, 1.5 at 5★), All attributes (+0.3 point, 1.5 at 5★), Squad leader (the rest of the squad +2% damage a star, *Claude's size*), Prodigy fighter (an improvised skill deals +16% damage a star, 80% at 5★; *Claude's reading:* Value 4★, whoever has no combat skill, damage only).
- Every 3★ and 4★ effect is equally likely, with no lowest star of its own; the building effects together stay as common as now (`kindWeight` 16 / 32, *Claude's*). A bonus on a Value 4★ relic: a skill 42%, a building 32%, 3★ 14%, 4★ 12%, about 2% each.

**The designer's rule for picks (point 2569):** an idea they do not mention is dropped.

**Turned down:** a whole kind of building (OP), less manpower (bad), works while away on a quest (OP), less Defiance (too powerful), Morale for others in the building (OP), Good teacher (not mentioned). Before (points 987, 988, 1260): faster XP, faster healing, lighter injuries, better loot, every quest check, relationships, the eleven fight mods, Prestige.

**THE LIST IS FINAL (point 2573): 66 effects, for v6 only; v5's engine is not changed** ("no need to impl these are for v6 only"). The ten ideas of the search through v5 are all turned down ("all terrible"): Bodyguard (squad HP), Soldier (damage and HP both), Best skill, One need (one need's goods), Boss killer, Brawler, Late bloomer (the star's cap), Quest gold, Loner, Heirloom.

For v6's builder: the Reliquary multiplies every effect (up to x1.3), so Prodigy fighter at 5★ under a top Reliquary gives 0.5 x (1 + 1.04) = 1.02 of a real fighter's damage; 0.9 with a bare one.

**NEXT: the things for each effect,** below.

**The art style is colour woodcut (points 2578, 2583, 2584).** Picked over clean cel; both are on the page's first tab, Art styles, twelve relics each. Fine woodcut, watercolour and painted were out before. The prompt to use: `prompts/st-wood-1.txt`, changing only the four objects.
- **How it is made:** `style.py` writes the prompts (one frame, only the style paragraph changes) and `jobs-style.txt`; `python3 api.py jobs-style.txt [id…]` draws (1536 px, $0.077 a sheet, about 45 s); `python3 cutst.py [way…]` cuts by alpha; `mockst.py` sets each style's relics into the accepted relic page and writes `raw/page/style-<way>.json`. The page without its relics is `st-plate`, a redraw used only inside the relics' own boxes; every other pixel is the accepted picture.
- **Clean cel took three rounds** (the designer on the first: "doesnt look like clean cel at all"). Clean Cel B's own words and the sprites' `rendering` both give a soft painted render on lone objects, with an E-0585 picture attached too (Haiku 3 to 5 of 10). What helped: drop "richly detailed", ask for two tones, and say that fur, leaves, folds and wood grain are "a few big simple drawn shapes, each with one crisp shadow" (`st-celq`, 7 on the first sheet; `st-celp` is purer, 8, but plain like a sticker).
- **Seen (Haiku):** no paste faults or broken relics. All twelve cel relics together score 6: it finds the tapestry, the ruby and the folding screen still soft and without outlines.
- Cost of the style rounds: about $2.

**RUNNING SINCE 2026-12-26 09:52 (the designer: "codex sub just got reset \\o/. go and draw all").** Steps 1 to 4 below are done. Drawing: `./draw-all.sh` (ten at once on the subscription, log `raw/icons/sub.log`, stops itself at the limit; start it again to go on); checking: `./follow.sh` (cut and look, `raw/icons/cut.txt`, `look-rest.txt`). Then steps 7 to 10; the page already takes all 2,112 (one file an effect). The subscription's sheets are 1254 px, not 1536 (an icon about 500 px, not 600); the style is the same, scored blind (`stylecheck.py`: 4.8 and 4.8).

**RESUME: THE OTHER SEVEN OF EACH, WHEN THE DESIGNER'S TOKENS RESET (point 2615).** 1,847 icons on 462 sheets of four. Everything is ready: the table is final, the script is tested, nothing is to be designed or asked but step 1.
1. **Which route.** "Token reset" is read as the Codex subscription's (used up 2026-12-25, point 2358): there it costs nothing. If the designer says to draw before that, the paid API is about $36, up to $41 with redraws. Ask in one line if it is not clear.
2. **A checkout:** never the play folder's files; a worktree at origin/main or another folder. Link the raw output if it is missing: `ln -s /mnt/work/airaider/airaider-data/experiments/<this folder's name>/raw raw`. All commands run in this folder.
3. **Deal, once:** `python3 icons.py plan-rest` adds sheets ic-101 to ic-562 to `icons.json` and writes their prompts and `jobs-icons.txt`. Running it again changes nothing. Commit `icons.json` at once: it says which relic is on which sheet.
4. **One sheet first on the subscription** (not tried yet for these): `./draw.sh ic-101`, then `python3 icons.py cut 101`. The cut must say ok and the background must be clear; it also shows whether the reset has come (`NO IMAGE` = not yet).
5. **Draw in batches; stop and go on whenever you like** (a drawn sheet is skipped):
   - subscription: `python3 icons.py todo 40 | xargs -n1 -P4 ./draw.sh`
   - paid API: `python3 api.py jobs-icons.txt $(python3 icons.py todo 40)` (ten at once, about 50 s each, $0.077 a sheet; all 462 in about 40 minutes)
6. **After each batch:** `python3 icons.py cut 101 102 …`, then `python3 icons.py look 101 102 …` (Haiku, about 20 sheets in 100 s; one `look` at a time, they share `raw/icons/look.json`). Never look at pictures with Opus.
7. **What to redraw:** `JOINED` or `EMPTY` in the cut, and icons whose blind name is another thing. Not wrong counts, a loose spark, or a near name (spellbook for cookbook). About 1 in 20: write a look that says how the thing works, as `again.py` does (it changes the look in `raw/table/` and adds new sheets to `icons.json`; copy it with new numbers after ic-562), then `python3 table.py page && cp raw/page/table.json table.json` and `python3 icons.py write`.
8. **Collect:** `python3 icons.py final` (says N of 2112), then each PNG as WebP, quality 95, into `/mnt/work/airaider/assets/v6/relics/`, commit and push there.
9. **The page:** `icons.py page` writes one file a star, which is too big for all 2,112 (a file may be 32 MB, an update 64 MB). Write one file an effect at about 300 px instead, and let the table tab load the picked effect's file; the Icons tab keeps the first of each eight. Artifact slug `4bef5c0f-4db3-43f0-bc08-46337d4f0889`; check with `nice -n 19 node check.cjs`.
10. **Records:** this README, `docs/now/`, concept-art.md "The relic page" (v6 then uses all eight), the assets README.

**Also left for relics:** their share of the economy on paper (R72), and building them into v6 (concept-art.md, "The relic page: notes for the v6 implementor").

**THE 265 ICONS ARE DRAWN AND ACCEPTED (point 2615, "looks fine"; 2026-12-26):** the page's first tab. One for each effect at 2, 3, 4 and 5★ (the first of each eight), and the 2★ Painting (`arena-2-5`). For the game: `v6/relics/EFFECT-STAR-N.webp` in the assets repo; the PNG masters are in `raw/icons/final/`, the sheets in `raw/pics/ic-*.png`. 72 sheets with redraws, about $5.55; nine come from the demo.
- **How:** `icons.py plan` (deals four to a sheet, no two alike in effect, kind or word; `icons.json`), `api.py jobs-icons.txt`, `icons.py cut` (code checks: edge, reaching over, loose parts), `icons.py look` (Haiku names each blind, then compares it with its look), `icons.py page`.
- **The frame text matters:** naming "a flame, sparks, petals" as things to keep close scattered leaves and dashes round plain axes (5 sheets redrawn). "One single joined piece with a clean outer edge and empty space all around it" gave one clean piece almost everywhere.
- **Read wrong and redrawn once** (`again.py`, looks changed in the table too): twelve that Haiku named as another thing (grindstone as shield, stocks as chest, wands as staffs). A look that says how the thing works fixed ten; the bellows still read as a flask and the poker as a spear.
- **Haiku's "BAD" on counts** (11 flames for 12, six keys for seven) was let be.

**THE TABLE (points 2588, 2591, 2595, 2601, the designer's): 2,112 finished relics,** eight for each of the 66 effects at 2, 3, 4 and 5★: type, name, story, look, and a hidden tag. The game has no relic AI call. It is `table.json` (one relic a line: effect, star, 1 to 8, type, name, story, look, subtype tag) and the page's first tab.
- **Settled:** v6 draws one of each eight: 264 icons, 66 sheets of four, about $6. A half star takes the star below and a 1★ relic the 2★ ones; the thing follows the bonus with the highest star, then the rarest; a rerolled relic turns into a new thing. The same object may come often (swords) as long as no two relics are alike. Type and subtype (v5's 6 and 34, point 727) are tags that only events read, chosen after the relic was written.
- **How it is made:** `effect-sheet.txt` (each effect's things, and what keeps it apart from its neighbours); `table.py write` (one Opus call an effect, its 32 relics side by side, each with its own hand of trades and happenings from v5's pools; about 80 s a call, eight at once); `tag.py`; `table.py check` (code); `review.py sense|alike` (fresh Opus readers); `fix.py N` (rewrites what they faulted); `table.py page`.
- **What the brief needed after the pilot of three effects:** at most five of 32 stories may say how many years (22% did, then 2%); the first relic of a star's eight is a different thing at every star (all four were anvils); about half of the 4★ types say the magic instead of "Enchanted".
- **The checks (2026-12-26):** fresh Opus readers found 53 faults of sense (about half only "the picture needs writing", which is no fault) and 154 pairs alike; three rounds rewrote 207, 73 and 33 relics; pairs left went 154, 60, 28, and the last 28 were rewritten too, not read again. After that: 2,112 names, none twice; every one of the 34 tags at every star.
- **Which of the eight is drawn:** `pick.py` puts it first: the most typical, moved in some 55 places so the 264 hold every kind the 136 gift events ask for at every star. One is missing: a Painting at 2★ is only the Arena's poster (not first): draw it as one more, or let that one event give another star's painting.
- **Icons:** writing is drawn as plain wavy lines; no numbers in a look.
- **Demos:** twelve before the table (`demo.py`), approved ("yes looks good"); twelve from the table (`demo2.py`), on the page's Demo tab.
- Then the relic share (R72) again on paper. `table.txt` (300 draft things) is stock. Subtype plans before this: points 2575, 2587.

**The page:** https://claude.ai/artifact/ANrUnFmrj5a6UTJdu9sHTN, first tab Effects for v6 (`ideas.json`, `effects.mts`, `page.html`; to update: copy `page.html` to `raw/page/index.html`, run `effects.mts` from v5/, `check.cjs`, then `publish_files` with index.html, effects.json and ideas.json). Folder 1 is behind main: work in `tools/code-checkout.sh` with `sparse-checkout add` of E-0660 and E-0648's `tiers.txt`.
