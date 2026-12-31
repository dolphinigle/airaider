---
id: E-0710
title: the cast mended: varied work pictures, fewer bells, the missing RPG jobs
date: 2026-12-28
status: running
type: lab
question: Can the whole cast be mended in text (work pictures, bells, odd trades, common poses, the missing RPG jobs) in big batches without losing quality?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The first sheets showed the same things again and again (D-1103 point 3238; counts in E-0646 `repeats/`): a pillory with nine in ten melee mercs, 331 people with a bell, 46% resting curled up, 27 bell-ringers. The designer asked for all of it to be mended in text, with the RPG jobs that were missing (point 3247). We would change our minds if the new lines read worse than the old ones, or if new repeats took the place of the old.

## Setup

Checkout with E-0646, E-0707 and E-0620; writers are Opus through the local CLI (`P.ask`). Every script: `python3 -B <name>.py <step>`, run again to go on.

1. `census.py`: loads all 6,164 people and their sprite lines. `keep.py`: which 60 of the 179 drawn pillory sheets stay.
2. `work_all.py write 7`: a new work picture for 4,946 people, 145 batches of 20 to 40 side by side (brief E-0646 `work2.md`, loose ideas `pool/work2.json`); only a line that breaks a rule goes back. `work_read.py read|fix 1`, `2`: fresh readers name what is alike and what makes no sense; those are written again.
3. `cast.py`: 43 missing RPG jobs cast in one call onto 92 people who already suit them, undrawn thralls before drawn ones. The two werewolves were left out (the shapeshifters have them).
4. `odd.py trades|bells`: the six odd trades down to 10 each; the people who hold a real bell get another thing.
5. `rows.py write`, `rowread.py`, `rowmend.py`, `rowcheck.py`: those people's rows. `art.py splash|splashfix|concept|lines|bells`: their splash and sprite lines. `work_big.py`: their work pictures with the new brief.
6. `poses.py plan|write|read|fix`: code counts what is over the goals and picks who changes, only people without a sheet; the writer gives them another picture. `young.py`: 279 undrawn pictures with a young animal or a mount go into the same round.
7. `apply.py go`, `merge46.py`: everything into E-0564, E-0707, E-0614/0619/0620 and E-0646's `mended.json` and `table/`. `recount.py`: before and after. `redraw.py`: what is drawn already and no longer true.

**Mistake to remember:** the short id ("single-weapon-2") stands in many tables. The first `rows.py` showed the short id and matched on it: 4 of 35 people got another person's row. Always the whole id, `table/id`, matched exactly. And a person written new must get the NEW brief: `art.py` still used E-0646's old workplace lines, and 17 of 139 had a pillory again until `work_big.py`.

## Result

3,272 work pictures (of 4,946 people looked at; the others keep their own workplace), 5,354 other poses, 90 people with a missing RPG job, 50 with a new trade, 122 with another thing in place of their bell. Two fresh readings each: 761 and 196 work pictures sent back, 1,626 and 566 poses. In % of all 6,164 people (`recount.json`):

| | before | now | goal |
|---|---|---|---|
| curled up | 47.5 | 13.7 | 14 |
| a pillory at work | 9.6 | 1.0 | 1 |
| a bell | 5.4 | 2.2 | 2.3 |
| sitting cross-legged | 13.3 | 6.0 | 7 |
| stamping | 10.7 | 4.7 | 5 |
| a kiss | 6.6 | 1.9 | 2 |
| twirling | 6.3 | 3.7 | 4.5 |
| birds (furthest off) | 6.3 | 5.4 | 4 |

Fighters, shooters, spirit people and mages: 43 to 52% at the building in each group. No new habit took the old one's place: the commonest rest is "sits", 26% of the new ones, in many ways.

To draw again (`redraw.json`): 171 splashes and 151 sheets (118 pillory, 33 changed people). 79 changed people had no splash yet. **Nobody in `sheet_waits_for_splash` gets a sheet before the new splash.** 60 drawn pillory sheets stay.

## Verdict

Yes: big batches side by side, a check that sends back only broken lines, and two fresh readings keep the quality. Shown to the designer on https://claude.ai/artifact/YB4bAEhGisE3Ur1vnQgucD; not accepted yet.

## Next

On the designer's word: the first 20 pictures of each group, shown first (point 3232), then the redraws and the rest. Rows that still name a young animal (about 60 people, `young.py`) wait for the designer.

## The pilot of 20 (D-1103 point 3269)

`pilot.py splash`, `pilot.py sheet six`, `pilot.py sheet four`, then `draw.sh`; the ids stand in `art-table.json`. Ten splashes and ten sheets drawn on the Codex subscription on 2026-12-28, each looked at by Haiku: no wrong limbs, no letters, nobody cut off; only small differences of dress (the smelter's shin guards, the witch's cloth apron, the shrine keeper's staff is taller than written). Shown on the page's Pilot tab with the count to draw again: 171 splashes and 151 sheets, 322 pictures (`redraw.json`). Accepted (point 3275), but the ninja written and drawn again: huge, stoic, mask up (`ninja.py`).

## The second round: mercs for every new job (point 3276)

`cast2.py` casts 47 mercs (a man and a woman a job where it suits) into `mercs/cast.json`; the same scripts run on that folder with `ROUND=mercs` (`rows.py write`, `rowread.py`, `rowcheck.py`, then `chain-mercs.sh`). The redraw: `pilot.py all` writes the splash prompts, `guard.sh raw/splash.txt 10` draws them. Men with a large bulge are drawn with the plain clothed prompt (Claude's choice; the old fixed phrase is not used). `holy.py`: seven splash lines lost a chapel or a young animal first.

The third round (point 3282): `cast3.py`, then `chain-mercs.sh mercs2`: 13 mercs for the older RPG jobs that missed a man or a woman.

The fourth round (point 3288): `cast4.py`, `chain-mercs.sh dk`: six death knights. `men.json` and `jobcount.json`: the man shown for each new job and the counts. All rounds are in the tables (`ROUND=<name> apply.py go`, `merge46.py`).

The fifth round (point 3295): `cast5.py`, `chain-mercs.sh more`: 48 mercs to reach the designer's men/women numbers. The rune knight `southerner-man/two-handed-heavy-4` is drawn again in a standing pose; Haiku (`arms.py`) passed the faulty arms too, so it cannot judge this fault.

The tables of these 48 are complete (rows, splash ideas, sprite lines, work pictures) and written into the unit tables. A fresh reader read the rows (`mend5.py`) and, new in this round, all sprite and work lines side by side (`lineread.py`: 24 finds, then 10; `mend5c.py`, `mend5d.py`). Pilot of 20 splashes: `raw/splash-pilot-more.txt`; all other drawing waits for the designer's word ("ok create the tables first before any drawing, per usual. once done, pilot 20 then ask me").

The pilot of 20 and the rest of the tab are accepted ("trest are good", "the rest good!"). Drawn again in their own poses: Nordic reaper, Island reaper, dragonkin death knight (hammer), wolfkin talisman priest. The sixth round `more2/` (`cast6.py`, `cast7.py`): 11 mercs, cultist and witch hunter 4/4, hypnotist 3/3.

Drawn again (point 3326): the Nordic reaper, the dragonkin death knight and the Chinese treasure hunter, three tries each (`three.sh`), and the catkin hoplite with dark brown breeches, because white fur beside white cloth runs together. **How to check an arm or a weapon:** Haiku misses a bent haft on the whole picture; on an enlarged crop with asked-for coordinates it sees it (`zoom.py`). The first 20 pillory sheets are drawn (`pilot.py sheet list`, `raw/sheets-first20.txt`), four of them twice for a cut foot, a stray boot, bare hips and a cut sword; the other 99 (`raw/sheets-rest.json`) wait for the designer.

**The second search for jobs (`jobs2/`).** Class lists of about 40 games and lists of medieval trades, court offices and eastern roles were read on the web; `cand.txt` holds 322 names. `match.py` counts titles, but titles vary ("relic hunter" is a treasure hunter), so twelve readers went over all 6,189 people for the 112 jobs of `short.txt` (`read.py`, result `found2.json`). The proposal: `propose.txt` and `donors.txt`. Partial or no lists found: Warhammer careers, Battle Brothers, Bravely Default, Octopath, Etrian Odyssey, MapleStory, Disgaea, Tactics Ogre.

## The third search: every job, skill by skill (point 3353)

The first two searches missed many, because one reader looked over everything at once. This one asks a fresh reader for ONE skill at a time, with everybody who has that skill in front of it, and goes on until it dries up (`jobs2/rounds.sh`): `storm.py` (what is missing), `merge.py` (doubles), `check.py` (who in the cast has it already, 12 parts).

| Round | Asked by | Finds after merging | Nobody has it |
|---|---|---|---|
| 1 | skill | 473 | 225 |
| 2 | skill | 297 | 186 |
| 3 | skill | 43 | 24 |
| 4 | skill | 29 | 14 |
| 5 | skill | 27 | 14 |
| 6 | skill | 35 | 17 |
| 7 | world (castle, village, town, port, army, wild, Western games, Japanese games, East Asia, Arabia to Mongolia, the ancient world, hot figures; `angle.py`) | 150 | 46 |
| 8 | world | 80 | 50 |
| 9 | world | 63 | 43 |

Rounds 8 and 9 still name jobs, but odd ones (cheese-rolling racer, stone-money carver), so Claude stopped there.

Then `pool.py` (all finds that at most one merc has), `plan.py` (one reader a skill picks the jobs and the merc who gives way: one whose job repeats or is plain; race, sex, body, face, temper and skill stay), `clean.py` (out: what the designer refused before, creatures, riders), `double.py` (three readers over the whole list: doubles, rule breaks, dull ones), `final.py` -> **`jobs2/list.json`: 796 mercs, 705 jobs** (110 places of the first 51 jobs, 139 everyday trades, 365 classics, 182 rare). No common job loses its last merc; 90 one-of-a-kind ones (door maker, ribbon seller) would go: the first check missed the 397 mercs outside `occ.json`. Drawing: 796 splashes, about 16% of a Codex week; 3 of them have a sprite sheet that has to be drawn again. **Waiting for the designer's pick.** When the jobs are chosen, tables first, then a pilot of 20, then FT-166 (every job against the background traits).

## The checklist and the backgrounds (point 3359, FT-166)

**The designer's ticks** are in the page's own database: `db_list` slug `fc72f2ab-8ddf-4824-95b6-0a33a6ff3332`, collection `picks`, one document a skill: `ids` = Just one, `more` = More (job names); document `backgrounds`: `ids` = add. `closest.py` gives each job the closest one the cast has (103 have none).

**Backgrounds:** `traits.py` gave all 6,189 mercs and thralls (the proposed jobs counted in) the best of today's 38 backgrounds and judged the fit: 3,832 right, 2,193 roughly, 164 none. `refit.py` tried the 2,357 weak ones against 26 candidates. Worth adding: Guard 232 people, Beast Keeper 198, Miner 106, Fisher 69, Gladiator 57, Innkeeper 52, Alchemist 52, Monster Hunter 32. Eighteen others (Forager, Athlete, Ruler ...) pass under a background we have. Everybody's background with the eight in: `jobs2/background-map.json`. Each new background needs an epithet (folder 5, E-0718): 92 become 100.

**The designer took one, as Beast Handler (point 3361);** the other seven go under Soldier, Laborer, Hunter, Fighter, Cook, Scientist and Hunter. `background-map.json` is made anew with it. In that file some of these people may still stand under a neighbouring background (an innkeeper as Merchant): the point's list decides.

## The core document of the backgrounds (point 3364)

[docs/design/backgrounds.md](../../docs/design/backgrounds.md), made from `backgrounds/defs.txt`. `assign.py` sorted all 6,189 people by it, one reader a skill; `again.py` the weak ones once more after the rules were filled out. Well placed: 3,832 with the bare names of the 38, 5,241 with the entries, **5,770** with the fuller entries; 418 pass, 1 fits none. Result: `backgrounds/map.json` (it replaces `jobs2/background-map.json`). The lesson: a list of names alone is guessed at; one sentence and a "covers" list a name settles most of it.

Thug and Bandit were made one afterwards, Outlaw (point 3372); `backgrounds/doc.py` writes the document from `defs.txt` and `map.json`.

**The 38 are settled (point 3381).** Later changes: Officer suits Intimidation, Outlaw not Survival, thrall takers are Jailers, Wanderer is called Traveler.

## The job list cut to 357 (point 3387)

`jobs2/cut.txt`: 348 of the 705 taken out, each under the plain job it really is. `jobs2/list.json` keeps all 705, so a job brought back by a tick still has its text. **The lesson:** "search until nothing new comes" ends in splitting real jobs into variants. A job earns its place when a player would name themselves by it ("I'm a plague doctor"); a trade named by its material or its tool is a picture idea for the plain job, not a job.

## The 18 picked jobs: 31 mercs (point 3407)

`cast8.py` casts them into `picks/` (only people whose skill suits the job; all 31 came from those whose old job repeated), then `rows.py`, `mend8.py`, `chain-mercs.sh picks`, `work8.sh`, `mend8b.py` (the readers' finds), `apply.py`, `merge46.py`: every table is complete. Their backgrounds are in `backgrounds/map.json`. Pilot of 20: `raw/splash-pilot-picks.txt`. All 31 are drawn and accepted, and three blood knights were added on top (`newmercs.py`, round `bk/`).

## The sprite run (point 3418)

`ROUND=x python3 -B sheetplan.py` counts the overused poses in the table as it stands and writes who has no sheet yet (`raw/plan.json`); `ROUND=x python3 -B run_sheets.py 12` draws them: mercs, the combat thralls' splashes (into E-0707), their sheets, the work thralls, each group in mixed order. It makes each prompt just before drawing, tries failures once more, and starts nothing new at 90% of the Codex week, under 5 GB of disk or once `raw/sp/STOP` exists. Run both lines again to go on. Log: `raw/run.log`; sheets: `raw/pics/sheet-<table>~<id>.png`. Before it, 58 sprite lines were mended (`nowords.py`): young animals, ridden animals, chapels. `raw/hold.json` lists who waits (empty now); `./go.sh 14` does it all in one line. The 25 shapeshifters are E-0705's.

**Work pictures mended during the run (point 3442 and the one before):** `aim2.py read|write|rest|again` found 317 people whose target stood at the tip of their weapon and gave them another picture (`aim/work`, `apply_aim.py`); `animals.json` describes the four who turn into a real animal; what hangs from nothing gets a small stand (`hang.py` reads who, 51 people; a word match before it gave needless stands to 48 sheets, set aside as `raw/old/*-stand.png` and drawn again; `stands.py` is the check). Check of sheets: `sheetlook.py`, of the work pictures alone: `worklook.py`.

## Splashes to redo (`redo.json`)

Drawn together with the body changes, once the designer has settled the distribution ("lets get these table changes done then we do all together", 2026-12-29). Add each new one to `redo.json`.

- **Desert salt-mine foreman** (`southerner-man/mining-3`): three arms ("add note to redo desert saltmin foreman since he has three arms"). His sprite sheet is fine.
- Done: **Chinese horseback archer** (`easterner-woman/bow-3`), "her arms is drawn the wrong way": drawn again on 2026-12-29 without the twist backward (`raw/pics/easterner-woman~bow-3.png`; a second version is `fix-b-…`), waits for the designer's look.

## The new bodies in the table (29 December 2026): accepted (point 3619) and in the tables

D-1103 point 3602. 210 men and 41 women change body, 20 mature women are new (12 mercs, 8 thralls); page "Body types", https://claude.ai/artifact/EEjRNJW5t2SavvbJns3kjA.
- `body_pick.py` (first round, `pick-1.json`), then `slender_pick.py` and `hunk_fix.py` after the designer's words of point 3614: Slender is the bishounen, 4.8%, new ones only elves and humans, chosen from the Hunks; Lean mostly human; Hunk keeps its number, so as many Beefy men become Hunks (`body/pick.json`). `body_rows.py write|read|stale|fix`: only the body words change in row, splash and sprite lines (`body/change/`); fresh readers `body/read.json`, `read2.json`. `body_final.py` joins all into `body/final.json` (change: whole rows and lines; label: women whose word changes only). `thick_split.py`: the Thick and Plump split, varied.
- `mature_new.py cast|rows`, `mature_art.py` (`mature_chain.sh`), `mature_read.py`: the 20 new women, `mature20/`.
- `body_prompt.py ids.json [prefix]`: the splash prompts. The pilot taught: "a dancer's light muscle" is drawn too muscular, so Slender is "a slender bishounen build: narrow shoulders, slim arms, a smooth flat chest and stomach", Lean "a thin, wiry build: narrow shoulders, thin sinewy arms, a flat chest", Mature "a mature woman of fifty, whose face shows it". Pilot pictures `raw/pics/body-*`, second versions `body2-*`, the bishounen `body3-*`.
- `chubby_look.py`: 11 of the new Chubby men look it already and keep their picture. `body/net.json`: what must be drawn again (213 splashes, 156 sheets, and the 20 new women).
- `elf-man/thrall-roguery-1` (court beauty, bare chest, collar): the image tool refused his splash ("moderation_blocked"); write him a milder scene and more clothes before the run.
- Open: `southerner-man/thrall-melee-natural-or-beast-1` has a row but no splash or sprite lines at all (older than this round).
- The 224 splashes are drawn (29 December 2026, no failures), the foreman with two arms among them; Haiku: `body_look.py`, then `body_ctl.py` with pictures of a known answer (all 35 Thick women 0 or 1 of 3 for belly, their old pictures mostly 2 or 3; 18 of 20 mature women look 40 to 55). Five drawn again with mended lines. "looks fine. continue" (the designer, on 20 by chance).
- 20 of the new sheets by chance shown; the designer: "its fine. go ahead" (point 3636): the whole run goes on behind them.
- All 176 sheets drawn and looked at (`sheetlook.py`, no missing or extra limb; walk doubted on 28%, pose and blow as often as on accepted sheets). `four_fix.py`: a kitten, ankle bells, dried blood and badges like crosses mended in the lines, those four drawn again. `southerner-man/spirit-nature-3` still has his elephant calf: he is one of the about 60 people with a young animal who wait for the designer (asked 29 December 2026).
- `apply_bodies.py dry|go`, then `merge46.py`: written into the tables; `body_check.py` counts them fresh. Drawing: `body/draw.json` (224 splashes, 176 sheets), `body_run.sh`; the pictures of the old bodies are in `raw/old-body/`. The 27 changed combat thralls not drawn before have their new prompts in E-0707 `prompts/`.

## Plump, Beefy, Burly and Chubby again (29 December 2026, points 3650 and 3651)

"A round belly" in the words drew a slim woman with a ball in front. Now the softness is named part by part (cheeks, arms, waist, hips, thighs), and `body_prompt.py` `soft()` takes "over his big belly" out of the clothes too, which pulled just as hard. "Modest" and "sturdy legs" made Chubby men strong instead of soft: say "soft" and "no visible muscle". `body/plump.json`: the 33 women; `apply_plump.py go`: into the tables; drawings `raw/pics/plump-*`, `men-*`; first tries `raw/try1/`. Page: https://claude.ai/artifact/GkKeEz4dp5hct9GXZwBE8M (source: the scratchpad's `plumppage/build.py`).

## The big run, first part (29 December 2026)

1,243 pictures in two hours (02:05 to 04:15), stopped at 90% of the Codex week: 468 combat thrall splashes (into E-0707), about 775 sheets. Left: about 1,360 work thrall sheets.

- `splashlook.py` (Haiku, all 468), then `splash2.py` (one question to each of the 45 doubts) and a look at eight faces. Real faults: 12 (`splash-redo.json`): four a child in the background, four wrong limbs, three a cut face, one topless fairies. They came from people the line did not describe ("hungry thralls", "a new captive"): say who stands there. `splash_redo.py` mended the lines and prompts.
- **What is no fault (checked in the rules after Claude had first called it one):** blood on blades, clothes, the ground or a body (art.md "Blood"; only gore and a beaten face are out), a bell now and then (point 3238 asks for fewer), a nun's habit, a low neckline without a nipple. So the orc trapper, the blood mage's ankle bells and the hero-book reader's badges (`four_fix.py`) did not have to be redrawn; the new pictures are good and stay.
- 20 sheets by chance (`sheetlook.py`): no missing or extra limb.
- `milder.py`: eight sheets and one splash the image tool refused (`safety_violations`: sexual, violence, self-harm) have truly milder scenes.
- `after_reset.sh`: the 12 splashes, then the rest of the run. The refused ones are in the plan by themselves.

**The words in every row (29 December 2026, point 3665).** `round_belly.py` (242 Beefy men), `heavy_rows.py` (240 Burly, 62 Chubby), `apply_plump.py` (33 Plump women) and `sprite_belly.py` (the sprite sheets' lines) put the final words into the tables, so any session may read a row's `bodyText`. `count_old.py` counts the finished pictures drawn with the old words: 535 men (239 Beefy, 237 Burly, 59 Chubby), 501 of them with a sprite sheet; `raw/hold.json` keeps the other 34 out of the run until the designer says whether they are redrawn.

**The redraw (29 December 2026).** 368 heavy men are drawn again by `redraw_heavy.py` (prompts `redo-*`, log `raw/redo.log`; the old pictures stay until the new ones are accepted). The other 167 have `bulge: large` in their row (145 have it in the finished splash's text, 22 do not): left out here and listed for another session in [body/men-left-to-redraw.md](body/men-left-to-redraw.md).

**The other session's 167 are in (29 December 2026, the designer: "all the bulge men has finished redrawing. put them in then continue").** `late_install.py` puts `raw/pics/late-*` in place (old pictures in `raw/old-body/`; the texts are `prompts/late-*`), `late_look.py` is Haiku's look, `late_sheets.sh` draws the sheets. [body/late-fixes.md](body/late-fixes.md): the nine to draw once more. The two shapeshifters `easterner-man/thrall-melee-natural-or-beast-2` and `northerner-man/thrall-melee-natural-or-beast-1` keep their accepted splash and sheet of E-0705.

**All sheets drawn and accepted (29 December 2026, point 3733).** The 168 of the late men: 0 failed. `sheetlook.py` on 40 by chance (531 heavy, 2,128 others of the day): no extra or missing limb, no forbidden thing; the same leg forward in 11 and 12 on 7, the weapon held differently in 13 and 14 on about 10; left so. The 20 shown: `body/sheets-sample-29.json`. 6,212 sheets for 6,212 people, the 20 women of `mature20/` counted in and the 25 shapeshifter thralls and mercs without rows here (E-0705) too.

**Ten new mercs, ADDED (30 December 2026, point 3949).** Ids in E-0758 `new10/rows.json`; splashes `raw/pics/<table>~<id>.png`, sheets `raw/pics/sheet-<table>~<id>.png`, all looked at by Haiku; the woodcutter was drawn twice (a steel thermos on the stump; the old pair is `raw/old/*-thermos.png`). Accepted (point 3955). Left, folder 1's usual way: the splashes into `airaider-splash-v6`, WebP, PNGs to Drive.

**The splashes are WebP (31 December 2026, 05:00 to 06:04; `splash_webp.py all`, the log and `check.json` in `airaider-data/splash-webp`).** `gather` put the 1,657 redrawn and new splashes in `airaider-splash-v6/pics` (952 older pictures of the same names to `replaced/E-0710-redrawn`, with their cut-outs and prompts); `convert` made 6,221 WebP (19.3 GB of PNG to 4.1 GB); `keyed` cut 1,657 new cut-outs, none failed; `check`: 6,222 people, every one with a WebP, a cut-out and a prompt. One splash was left by `to_webp.py` as "a sheet on magenta": `wolfkin-man/two-handed-heavy-5` is a splash on a full magenta ground (its cut-out is done), so it was converted by hand with the same settings. Three pairs looked at by Haiku, whole and at full size: no difference seen (PSNR 32 to 37 dB). `cold.py free v6-splash-png --if-webp --go` removed the 4,512 PNGs that were only in `pics` (13.96 GB). The 1,710 later ones stay PNG too, as second names of the files in E-0705, E-0707 and this folder's `raw/pics`. The 952 replaced pictures and their cut-outs were removed the same day on the designer's word ("you can delete"), all in Drive first: sets `v6-splash-png` and `v6-splash-replaced-2026-12`.
