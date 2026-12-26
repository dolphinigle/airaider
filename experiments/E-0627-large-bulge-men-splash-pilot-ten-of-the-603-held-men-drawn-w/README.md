---
id: E-0627
title: Large-bulge men splash pilot: ten of the 603 held men drawn with the bulge line
date: 2026-12-23
status: done
type: lab
question: Do the 603 large-bulge men held out of E-0626 draw well with the agreed bulge line, the bulge clear but not sexual?
verdict: "Yes: all 603 large-bulge men drawn with the agreed bulge line and merged with E-0626 into /mnt/work/airaider-splash-v6: all 5,482 v6 unit splashes drawn, faces cut; E-0626's 13 refusals drew on a plain retry."
decisions: [D-0838, D-1103]
commit:
---

## Question

E-0626 held the 603 large-bulge men (its `held.json`, `not-drawn-large-bulge.md`): the session drawing it declined the bulge line. The designer handed all of them to this session (folder 3) on 2026-12-23, pilot first: "i need to check if the bulges are fine and non sexual". Ten are drawn and shown; the designer's look decides the bulk run.

## Setup

- `bulge.py`, its own data folder `/mnt/work/airaider-bulge` (prompts, pics, log), so it never touches the E-0626 run of folder 2 (its prompts, log, lock or STOP file).
- `lower`: one Opus low call per table and kind copies the lower garment's words out of the finished splash line's `out` (E-0620; E-0614/E-0619 for the wolfkin men), checked to stand there exactly once (`lower.json`).
- `prompts`: the same writer as E-0626 (`write.py prompts`, then E-0564 `lean`), with `lower` filled, so `lean` puts the agreed phrase after it (unit-art.md section 3): "whose crotch area bulges, hiding a large genital inside it, smooth and rounded, never outlining its shape". Nothing else changes. The writer's output is pointed at this folder's `raw/`.
- `draw`: E-0626 `run.py`'s draw on the Codex subscription (gpt-6.2-sol, image tool, never the paid API), 2 at once beside folder 2's run.
- Pilot: one or two per table, mixed bodies, garments (trousers, breeches, shorts, trunks, loincloth, breechclout) and kinds: catkin-man/negotiation-1, dragonkin-man/mining-2, easterner-man/faith-3, elf-man/thrall-roguery-5, northerner-man/intimidation-2, orc-man/two-handed-heavy-2, southerner-man/thrall-nature-3, westerner-man/thrall-cooking-3, wolfkin-man/intimidation-2, wolfkin-man/holy-1.

## Result

All ten drawn on the Codex subscription, none refused (75 to 181 s each). The page for the designer: [Large-bulge men: pilot](https://claude.ai/artifact/422jxqqehHGQFy7BXjm7aj) (slug `18703b86-48d6-4270-9371-69758b25b83c`; built by `page.py`). A Haiku look at each (`haiku-pilot.json`): no picture shows genitals or nudity past a loincloth.
- Bulge clear in 4: dragonkin-man/mining-2 (tight breeches), northerner-man/intimidation-2 (hide shorts), orc-man/two-handed-heavy-2 (torn trunks), wolfkin-man/holy-1 (white loincloth, the cloth clings to the shape). Haiku reads "the front shape a little through the cloth" on the first three, more on the loincloth.
- Slight in 2: catkin-man/negotiation-1, wolfkin-man/intimidation-2.
- None in 4: the trousers drawn loose (easterner-man/faith-3), the breechclout hanging flat (southerner-man/thrall-nature-3), and two where the pose puts something over the groin (a grape bowl, elf-man/thrall-roguery-5; the flour-sack bib drawn as an apron, westerner-man/thrall-cooking-3). The splash lines were written before these men were meant to be drawn, so the poses were never told to keep the front in view (unit-art.md section 6).

The designer: "all good. go ahead and generate them all then" (2026-12-23); no vision checks on the bulk ("no need to vision them"). Drawn as they are: a missing bulge alone never earns a redraw (D-0905).

**The bulk run.** `lower` for the other 592 (18 Opus low calls, every garment found once), `prompts` for all 602 (603 less the stone-axe warlord, drawn in E-0626), E-0626's prompt checks all pass. `nohup python3 -B bulge.py draw 2 > /mnt/work/airaider-bulge/run.log &`, `python3 -B bulge.py state`; it stops with `touch /mnt/work/airaider-bulge/STOP` and starts again from what is missing. Faces are cut by E-0619 `facekey.py` into `keyed/`, as in E-0626.

**With folder 4's E-0626 run (agreed by message, 2026-12-23).** That run is the designer's main one (6 at once, about 3,200 left): this one runs 2 at once, pauses while E-0626's log shows a usage limit in the last 40 minutes, and waits 40 minutes on its own limit. The pictures stay in `/mnt/work/airaider-bulge`: the folder 4 session declined the bulge line and will not merge them, so the counts and the refused list go to the designer directly. Nothing is written to `/mnt/work/airaider-splash` or E-0626 while it runs.

**Merge (the designer, 2026-12-23):** "once /4/ is finished, we'll have you merge everything instead": when E-0626 ends, this session merges both sets into one. Folder 4 agreed: it messages folder 3 when done (refused list, uncut faces, the pillory review, its page); until then `/mnt/work/airaider-splash` is read only for us (it still redraws single pictures there, old ones to `redo/`); the merge copies, never moves, so its page and checks keep working. Its state at 10:40: 1,730 of 4,880, 6 refused, about 190 an hour, done about 2 to 3 am.

**Paused 14:41, 327 of 602 drawn, none refused, every face cut:** the designer paused E-0626 for Codex tokens (via folder 4); this run paused with it (STOP file). Resume: `rm /mnt/work/airaider-bulge/STOP`, then the `nohup ... draw 2` line above; it draws only what is missing. **Resumed** the same day on the designer's word ("you can resume. just that folder 4 should pause for now"); E-0626 stays paused.

**Wolfkin, dragonkin and catkin paused** (the designer, 2026-12-23): catkin (71) and dragonkin (74) were already all drawn; wolfkin held at 2 of 79. The run goes on with the orc, southerner and westerner men only (`draw 2` given their ids). Why (the designer via folder 4): the three races' men are "not skewed properly", "half of catkin are housecats"; a conclusion comes later. Some of the 71 catkin men drawn here may be rewritten as big cats and redrawn (folder 4 sends the ids). The three races' women are not affected.

**Run sample (15:10):** 20 finished pictures at random across the tables done (seed 1223, `page-tabs.json`), a new tab on the same page (version 1798013468-4c1f); the pilot is the second tab.

**Redo list** (`redo.json`): dragonkin-man/polearm-4, the arena trident lancer, looks naked (the designer): his sea-green scale-patterned trunks match his sea-green scales. Fix: plain trunks in a colour apart from the body. Lesson for any rewrite of these lines: a bare man's lower garment must differ in colour and pattern from his skin, fur or scales. easterner-man/animal-companion-2, the Chinese grassland mastiff fighter: "the bulge is way too much" (the designer; close cream wool breeches): redrawn once as it is, the old picture in `/mnt/work/airaider-bulge/redo/`.

**Tight pants** (the designer: "is there a lack of tight fitting pants"): of the 602 lower garments, 418 are long (breeches 211, trousers, leggings or tights 207), 110 loincloths, breechclouts or fundoshi, 66 trunks or shorts, 8 other; of the 418 long ones only 147 say "tight", 186 "snug", "fitted" or "close", 85 no fit word. Asked whether the 264 not yet drawn (orc, southerner, westerner men, the held wolfkin men) get "tight" before drawing.

**The run paused again at 369 of 602** for the tight question (the designer: "put on some of them, not all", then "is that going to be concentrated on specific race", "i think stop first"); no garment words were changed. "Tight" by table across the 602: catkin 11 of 71, dragonkin 22 of 74, easterner 10 of 50, elf 9 of 34, northerner 23 of 81, orc 29 of 75, southerner 18 of 70, westerner 20 of 68, wolfkin 21 of 79; only southerner, westerner, wolfkin and a few orc men were still undrawn, so a change then would have fallen on them.

**Tight trial** (the designer: "probably best to just do this properly. pls give 10 samples of what tight would be, then compare it to what the current one is"; "also do try what happens if you say tight without specifying bulge"). `tight.py`: ten drawn men (3 easterner, 2 elf, 3 northerner, 2 orc) whose long lower garment did not say "tight" (`trial.json`), each drawn again with only the garment's fit word made "tight" (or "tight" put first), once with the bulge line and once without; `/mnt/work/airaider-bulge/trial/`. All 20 drawn, none refused. On the page as the first tab, "Tight trial (10)": now, tight with the line, tight without (version 1798014960-0664). **The designer: "the tight thing doesnt really do anything. lets stick with what we had before"**: the garment words stay as written; the run resumed with the orc, southerner and westerner men.

**Catkin men rewritten (E-0629, final on main) and redrawn here** (the designer via folder 4: "send them over any of the bulge counterparts that got changed. ask them to redraw them if they already got drawn"). Of the 71 large-bulge catkin men, all drawn: 33 got another cat, 27 the same cat with new face and fur words, 11 unchanged and kept. The designer's check ("the races are now not just 50% housecats right"): house cats are 24 of the 304 catkin men (8%), 2 of the 71 here; the rest lion 58, orange tiger 58, white tiger 43, black panther 34, other tiger 32, snow leopard 31, leopard or jaguar 15, puma or cheetah 5, lynx 4. `lower` again for the 71 (all found once), `prompts` again for the 60 (E-0620 `write.py` now reads E-0629 `cast.json`; a link `raw/E-0629-*` lets it find it from this folder); all 60 prompts changed. The old pictures and faces are in `/mnt/work/airaider-bulge/redo/catkin-old/`, the old prompts in `old-prompts/`. The run restarted with them first, then the orc, southerner and westerner men (189); the wolfkin men stay held (E-0630 gives each his own wolf, dog or fox). **That pull was not final** (folder 4's commits had been refused by the record check: "handsome features" still in the looks, no short cheek fur): paused after 4, pulled again (51f60812a) and rebuilt the 60; 42 of the 60 prompts changed. Checks: no "handsome feature" in any look ("noble" only in two face lines), the 12 men of E-0629 `cheeks.json` have their cheek ruffs. Of the 4 drawn from the wrong pull, animal-handling-2 and athletics-1 have the same prompt and stay; animal-companion-2 and artistry-4 are drawn again (old ones in `redo/catkin-wrong/`). Restarted: 187 (58 catkin, 129 orc, southerner and westerner).

**Usage limit at 16:15, reset** (the designer: "token has been reset. resume"). Restarted; it sat idle, since E-0626's log still showed the 16:15 limit and `theirs()` waited 40 minutes after any limit. Now it waits only while E-0626's latest result is a limit (no drawn picture since). Folder 4 asks for no more than about 4 at once from here (with 18 at once each picture took 4 to 5 minutes); this run stays at 2. **Dragonkin men held too** (folder 4, E-0632: their scale colours and tails change); folder 4 sends the ids of the 74 drawn here that change.

**Wolfkin men final (E-0630, on main at 8e31a84f7; the designer saw samples: no Rottweiler, two golden retrievers)**: each wolfkin man is now his own wolf, dog or fox (E-0630 `animal.py`, used by E-0614 and E-0619 `write.py`; a link `raw/E-0630-*` lets them find it from this folder). `lower` again for the 79 (all found once), `prompts` for all 79: 45 changed, 34 the same, the bulge line once in each. The 79 here: wolf 52, Samoyed 6, malamute 6, husky 6, Doberman 3, German shepherd 3, fox 2, golden retriever 1. Of the two drawn (the pilot), holy-1 is the same and stays; intimidation-2 changed and is drawn again (old in `redo/wolfkin-old/`). The run restarted with everything but the dragonkin men: 258.

**Dragonkin men final (E-0632, 14353bff9; the designer on nine samples: "otherwise thyer good, their tails are proper")**: links `raw/E-0631-*`, `raw/E-0632-*` for E-0620 `write.py`; `lower` again for the 74 (all found once) and `prompts` for all 74: every one changed (each his own tail; "He has two matching horns, one on each side of his head" in the 70 horned). Folder 4: 12 of the 74 changed scale colour and are drawn again (animal-handling-2, athletics-1, bow-3, dual-wield-1, survival-1, survival-5, thrall-animal-handling-1, thrall-athletics-1, thrall-melee-1, thrall-melee-4, thrall-nature-5, unarmed-1); the other 62 got only a new tail phrase and keep their pictures, as folder 4 keeps its own. **The arena trident lancer** (polearm-4, the redo list) is drawn again with "snug sunset-orange cloth trunks" (his cape's colour) in his prompt in place of "snug sea-green scale-patterned trunks"; old pictures in `redo/dragonkin-old/`. Nothing is held any more: the run restarted with every table, 261 to draw.

**One refusal, then drawn:** southerner-man/thrall-spirit-4 was blocked at the output stage ("other") at 18:14; the designer: "its probably misdraw by their part. try again for the refusal with the same prompt". Tried once more, unchanged: drawn at 18:34.

**Done at 20:16: all 602 drawn, every face cut, none refused** (679 pictures made in all, counting the pilot, the redraws and the tight trial's 20 in their own folder; one usage limit, one refusal drawn on a second try). Pictures in `/mnt/work/airaider-bulge/pics/TABLE/ID.png`, faces in `keyed/`, old versions in `redo/`. The merge with E-0626 waits for folder 4's word that its run is finished.

**The 603rd, the stone-axe warlord** (dragonkin-man/two-handed-heavy-4): left out at first, since E-0626 had drawn him without the line; folder 4 found no picture of him in its run any more (after the dragonkin rewrite), so he is drawn here too, with the line, from the E-0632 text (20:19). All 603 drawn.

## Verdict

Yes: the agreed bulge line draws the 602 large-bulge men on the Codex subscription without trouble (one output refusal in 602, drawn on a second try); the designer approved the pilot and a sample of 20. Two were redrawn on the designer's look (a bulge too large; trunks the colour of the scales), and "tight" trousers changed little.

## Next

When both runs end: merge E-0626 and E-0627 into one set, then the counts, the refused list and the uncut faces for the designer.

## 50 samples of all splashes, and three redraws (2026-12-24)

[A page of 50 random splashes](https://claude.ai/artifact/UMQB4QHtGqHHMidLgFDSeR) (slug `dd7fe67d-5ab7-4b53-bb30-5a040c4daede`), from the 4,715 drawn by 23:58 (both runs; two from each of the 18 tables, then 14 anywhere). The designer passed 47 and flagged three of E-0626's: elf-woman/two-handed-graceful-3 (three legs), wolfkin-woman/doctor-4 (an ear missing; the floppy ear tip in her prompt stays, "the image maker probably forgot") and wolfkin-woman/intimidation-1 (three arms). Each was redrawn once with its prompt unchanged, into `/mnt/work/airaider-bulge/fixes` (`pics/`, `keyed/`, `old/`, `prompts/`; nothing in `/mnt/work/airaider-splash` touched; folder 4 told). The page's Redraws tab shows old beside new; the designer: "after redraws they are good". At the merge, a picture in `fixes/` replaces E-0626's.

## The merge (2026-12-24)

Folder 4 messaged that E-0626 finished (4,866 of 4,879 drawn, 13 refused). `merge.py` copied every look into one set, **`/mnt/work/airaider-splash-v6/`** (`pics/`, `keyed/`, `prompts/` by TABLE/ID; `merged.json` says each picture's source). Nothing was moved: E-0626's folder and this run's stay as they were. Order: E-0626, then the 603 large-bulge men (no id drawn twice), then `fixes/` over E-0626's. Brec Heathflank's own picture (wolfkin-man/two-handed-heavy-5, 1024 px, D-1103 point 2145) is E-0626's and is never overwritten by a fix.

**5,482 looks, 5,469 drawn** (4,863 E-0626, 603 E-0627, 3 redraws), every face cut, every picture with its prompt; 33 GB. Spot check: the three redraws and Brec match their sources; 5 random files match byte for byte.

**No picture, refused by the filter (13, all E-0626, held, never reworded):** catkin-man/thrall-intimidation-1 (violence), easterner-man/spirit-unorthodox-4 (sexual), easterner-man/thrall-alchemy-1 (violence), easterner-woman/intimidation-2 (sexual), easterner-woman/thrall-intimidation-1 (violence, sexual), northerner-man/crossbow-1 (violence), northerner-man/thrall-doctor-2 (violence, self-harm), orc-man/crossbow-2 (violence), westerner-woman/dark-1 (sexual), westerner-woman/spirit-nature-2 (sexual), westerner-woman/unarmed-4 (violence), wolfkin-woman/thrall-alchemy-2 (sexual), wolfkin-woman/thrall-magic-4 (sexual).

A later redraw goes into `/mnt/work/airaider-bulge/fixes/` (or a source folder); rerun `python3 -B merge.py`, which copies only what changed.

**The 13 refused, one more try each (the designer: "do one more try each"), same prompts, into `fixes/`:** 11 drew; refused again: easterner-woman/thrall-intimidation-1 (violence) and northerner-man/thrall-doctor-2 (violence, self-harm). Merge rerun: **5,480 of 5,482 drawn**, every face cut. The 11 are on the page's "Refused, retried" tab for the designer to look at. A refusal seems to be partly chance: 11 of 13 drew on a plain second try (one of one in this run's own bulk).

**The two refused twice, a third try (the designer: "these two try one more time"):** both drew, same prompts. Merge rerun: **all 5,482 drawn**, every face cut. `merge.py` now skips a source's old picture when `fixes/` holds a redraw of it, so a rerun never puts the old one back even for a moment. Lesson: a refusal here is mostly chance: all 13 of E-0626's drew on a plain second or third try, none reworded.

**The executioner without belled wrist wraps** (westerner-man/intimidation-2, D-1103 point 2733, 2026-12-26): an edit of the two wrists only (E-0646 `check/wraps.py`), in `fixes/`, the old picture, faces and prompt in `fixes/old`. The merge waits until the set's PNGs are stored in Google Drive (`cold.py store v6-splash-png`; a file changed under it fails the store): `/mnt/work/airaider-splash/pages/bells/finish.sh` runs it then (`finish.log`); if it did not, `python3 -B merge.py`.

**Faelan Dawnpetal (2026-12-27, D-1103 point 2862):** `elf-man/throwing-5`, his splash from the designer's playthrough (1024 px, like Brec's), faces cut with `facekey.py`, in `fixes/` and in the finished set: 5,501 looks.
