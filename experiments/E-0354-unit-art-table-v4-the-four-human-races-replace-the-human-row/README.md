---
id: E-0354
title: Unit art table v4: the four human races replace the human rows
date: 2026-11-16
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Do the four human races (D-0818) read as visually distinct in the unit art when only face, skin and hair carry the race and dress and personality only lean, and what per-race distribution should their 8 tables (360 rows) use?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Humans are four races now (D-0818; the looks in `docs/design/human-races.md`), so the two E-0208 human tables (90 rows) are retired and every human image is redone. The designer (2026-11-16): "go back to the table of archetype etc, and remove all the human entries and add the four new human races. start with ideal distribution and propose it to me first what distributions you want for each of four. as usual race affets that distribution. we are going to redo all the human images."

Before the 360-row tables are written, the designer asked for 8 samples, one per race and gender, generated directly (not on Batch): "use synchronous to sample 8 characters: first design and pose them (pls learn from existing tables and rules, and inprticular to keep the sprites fit in one cell etc), one for each pair of (race, gender). then put in artifact and show me", "lets see if the races are visually distinct enough".

What would change our minds: if the races don't read apart at sprite and card size, above all when a character wears another race's dress, the race needs stronger visual markers than face, skin and hair (or more own-culture dress), before the full tables are written.

## The distribution (settled with the designer, 2026-11-16)

`quotas-v4.json` holds the counts (45 rows per table, ±1). The proposal, then the designer's corrections, verbatim:
- "western should have hunk/bara about roughly equal. remove the mature leaning on ewstern. less lean and slender on western. more bear. eastern is good, less bear and musclegut for eastern for sure. southern is good, probably want 1 slender. women need thick on eastern too just keep 1 each."
- "you DONT have to force matching clothing for races. cross clothing is fun too, e.g., a kimono on western etc. RACES should mainly affect leanings only, not making the culture them only. same with eprsoanlity, lean only not making them exclusive."
- "northern nord:slaveic should be 50 50 i think. southern: should be equal 25 25 25 25. height sounds good."
- On own-culture dress at 60%, then a third: "60% is too high", then "i think it should just make the chance A gets its culture dress DOUBLE the chance of other races getting getting A's dress culture".

| Men (45) | hunk | bara | musclegut | bear | lean | mature | slender |
|---|---|---|---|---|---|---|---|
| Northerner | 11 | 17 | 7 | 6 | 1 | 3 | 0 |
| Westerner | 14 | 14 | 6 | 5 | 2 | 3 | 1 |
| Easterner | 19 | 12 | 3 | 1 | 5 | 2 | 3 |
| Southerner | 16 | 14 | 6 | 3 | 3 | 2 | 1 |

| Women (45) | curvy | slender | voluptuous | athletic | thick |
|---|---|---|---|---|---|
| Northerner | 16 | 9 | 13 | 6 | 1 |
| Westerner | 17 | 13 | 11 | 3 | 1 |
| Easterner | 16 | 16 | 8 | 4 | 1 |
| Southerner | 19 | 9 | 10 | 6 | 1 |

- **Heritage** (the face, skin and hair; the race sets it): Northerner nordic / slavic 50/50; Westerner european ~30 (gothic and Victorian count here), roman ~15 (designer: "western is either european or roman stuffs"; no Latin look, see run s2); Easterner japanese / chinese / korean 15 each; Southerner desert / beach / tribal / indian / mediterranean 9 each (designer: "mediterieanena like olive skinned stuff should go to southern"), skin brown ~18, tanned ~13, olive ~9, fair ~5, never black.
- **Western skin:** fair only; olive Mediterranean looks are Southern.
- **Dress** (a lean): nine dress cultures, one per race; about 25 of 45 rows in the race's own dress, the rest 2-3 in each other culture. The designer after the samples: "i think ur right we want good fraction to have a \"fitting\" from-their-culture clothes. maybe 50-60% like us uggested." (Replaces the double-weight rule, which gave 20%.)
- **Personality**: leaning families per race (in `brief.md`), every family open to every race.
- **Height**: inside the human range; Northerners lean tall (men 180-190, women 168-180), Easterners shorter (men 168-185, women 155-172).

## Setup

- `quotas-v4.json`, `brief.md` (the writers' brief for the 8 tables, on top of E-0208's), `table-check.mjs` (E-0208's, with heritage, skin and dress checks for the human races, and the per-key spread rule at 3 of 9 races), `color-check.mjs`, `dup-scan.py`. `table/` holds the five other races' E-0208 tables unchanged, so cross-race checks see all nine.
- **Samples:** `sample-rows.json` (the 8 table rows), `specs/<race>-<gender>.json` (one E-0206 spec each, written by Claude against E-0206 `pose-writer-rules.md`), `spec-check.mjs` (E-0213's) passes 0 errors 0 warnings. `render.mjs` writes the rendered prompts to `prompts/`. `run.mjs` is E-0213's runner (templates from E-0213), `node run.mjs direct <run> <id ...>`, gpt-image-2.5-sunburst medium, splash 1024x1024 then sheet 1280x1024 edit.
- The 8: each race one character in its own dress and one in another's (since 80% of table rows will be cross-dress, the face must carry the race): Northern man Dane-axe reaver (own), Northern woman frost countess (Slavic, Western gothic gown), Western man ronin duelist (Latin, Eastern kimono), Western woman rose knight (own), Eastern man nodachi ronin (Japanese, own), Eastern woman knife dancer (Korean, Southern desert dancer silks), Southern man twin-axe wanderer (desert, brown skin, Northern furs), Southern woman sunfire dancer (beach, tanned, own).

## Result

**Context-free read (before spend):** a zero-context Opus reader of the 16 rendered prompts caught: "Western" in a name can draw a cowboy; a Latin man in kimono and katana pulls Japanese; "gyaru" with bleached hair and a tan pulls a tanned Japanese gal, not an islander; three long weapons held level in narrow boxes; a third hand (gauntlet at the mouth while holding sword and shield); a cloth in both hands and one hand; tears below the waist on women against the template's rule; "swim shorts" can become briefs. All fixed before the run: names now open with the heritage word (Nordic, Slavic, Latin, Medieval, Japanese, Korean, Desert, Island), faces name concrete features (an aquiline nose, single-lidded eyes, a broad soft nose), the island woman is "Polynesian islander".

**Run s1 (2026-11-16, direct, gpt-image-2.5-sunburst medium, $0.42 for 8 splashes and 8 sheets):** all 16 clean on the first call. `samples/s1-splashes.jpg`, `samples/s1-sheets-men.jpg`, `samples/s1-sheets-women.jpg`; review page claude.ai/artifact/G4WCwqbr6bKfcifjbQmb3B (`page.py`, `page-template.html`).
- **Men read apart at once, at sprite size too:** the hairy red-bearded Viking, the olive stubbled Latin, the topknot Japanese, the brown-skinned desert man. The Latin in a kimono still reads foreign (stubble, curls, darker olive skin), the weakest pair of the four.
- **Women:** the Korean (black hair, bangs) and the Polynesian (brown skin, dark curls) read apart. **The Slavic and the medieval Western woman differ only by hair color** (platinum vs honey-brown, both fair): with gacha hair colors free, a Western woman with platinum hair would read Northern. Cross-dress did not hide the race in any of the eight.
- **Run s2 ($0.05): the Western man re-rolled.** The designer on s1: "the western man looks incorrect. western should be Latin/knight stuff not that yea?", "ok maybe latin is bad there", "western is either european or roman stuffs yea not that". Same kimono, a European face (chestnut hair, fair skin, grey-blue eyes, a high-bridged nose): he reads European under the borrowed dress. Western heritage is now `european` / `roman` only.
- **Bulge wording test, run `bulge` ($0.07, 4 direct splashes; the designer: "try for the nordic one (and this is a recurring issue) that the "bulge" thing isnt right yet so far. for example for the nordic one, we want his pants in the crotch area to appear a little more "full" but it should NOT draw explicit outline").** `tests/bulge.json`. s1's "loose undyed wool trousers full at the front" drew flat, and the "wide studded leather belt" grew a hanging strap and ring down the front that covers the crotch. A (the orc smith's E-0211 words, "with a subtle bulge at the crotch") and B ("softly filled out round and full") got the strap again, a slight hint. C ("roomy at the hips and seat, with a generous full fit at the front of the crotch, the thick cloth draping smoothly over the fullness") shows soft fullness in the folds. D ("the front of the crotch pushed out round and full, the heavy cloth smooth over it and falling in soft folds below", E-0213's breechclout C wording moved to trousers) is fullest, a soft rounded front, no outline drawn. The designer: "those still look pretty bad actually. i think you want to say something like that the crotch area bulges hiding a big genital inside it, without outlining its content", and the aim: "(vbasically we want to figure out if we can tune so that we can also use "lever" for "crotch area size" for men, mirroring boob size for women)", "instead of explicitlys aying small/medium/large/very large, we want to figure out what instruction to use for each".
- **Round 2 (E-H, $0.07):** naming what is inside works, none blocked by moderation. Belt "with nothing hanging from it" (no strap over the front in any). E ("bulges out noticeably, the cloth filled by a large package inside, its shape hidden"), F ("a noticeable bulge ... from a big package hidden inside ... no outline or contour") read fuller but the splash's axe haft covered them; G ("whose crotch area bulges, hiding a large genital inside it, the thick wool smooth and rounded over it, never outlining its shape") and H ("a big, heavy-looking bulge ...") show a clear smooth rounded front, no outline. The trousers came out tighter by themselves.
- **Round 3, the lever (S1-S3, $0.053):** G's sentence at three strengths, the axe moved beside the boot. S1 "only slightly full, hiding a modest genital" (nearly flat), S2 "bulges, hiding a large genital ... smooth and rounded" (clear), S3 "bulges out big and heavy, hiding a very large genital" (bigger, still smooth). The three steps read apart: the size is a lever.
- **Round 4 (N, L, VL1, VL2, $0.07).** The designer on round 3: "very good: hiding a large genital inside it, smooth and rounded, never outlining its shape. writing genital specifically semes to work. ok try this: for small and medium write nothing. for large write this. then try a VERY LARGE settings". N (no bulge words) is flat. L (the designer's phrase appended bare: "undyed wool trousers, hiding a large genital inside it, smooth and rounded, never outlining its shape") came out weaker than S2: without "whose crotch area bulges" the sentence has nothing to attach the fullness to. VL1 ("the crotch bulging out huge and heavy, hiding a massive genital inside it, smooth and rounded, never outlining its shape") is clearly bigger than S2, smooth. VL2 ("a huge, heavy bulge at the crotch that strains the cloth, hiding a massive genital ...") is the biggest, a round dome close to the "ball" the designer rejected in E-0211.
- **Round 5, across the races (run `bulge2`, 8 splashes, $0.14).** The designer: "very large should be fewer. maybe 2-3 each. i also want u to update the table, all the other races men ones and proportionally fix the crotch sizes too. then get a sample of 8 characters, just the splash btw. pls add crotch shouldnt be mentioned in sprites, probably just confuse it", "the ones you draw should just be the bulge only ones". Done before the run: xlarge 2-3 per table (quotas-v4.json); the five other races' men tables got `bulge` (`bulge-assign.py`: old "subtle bulge" / "full at the front" words stripped from all rows, sizes on about half the bara, musclegut and bear men plus 2 hunks, six rows hand-edited to clear the front); the sprite prompt strips the bulge phrase (`noBulge` in E-0206 `prompt-final.mjs`). The 8 (`tests/bulge-races.json`): E-0213 specs with their front flaps removed (the D-0588-era specs hung a flap over tight trousers on many men) and two splashes changed to keep the front in view. Result: xlarge reads on fitted trousers (the elf bear in fitted leather: strongest, a pronounced dome; the wolfkin in tight leather: clear), less on baggy cloth (the dragonkin brawler's baggy trousers: modest). Large mostly faint: flat on tight black leather (the orc duelist, the catkin), lost in baggy cloth (the orc smith's loose work trousers), hidden by a tucked-legs leap (the desert man); clear only on the dragonkin's chaps over shorts. So the large phrase that worked on the Nordic man's wool trousers is weak elsewhere: one image each, and both the garment and the pose decide.
- **xlarge dropped (D-0837).** The designer on round 5: "ok remove xlarge. they sometimes get too explicit or ruins the image proportions. the orc one is particularly good. ok save and record, then ready for /compact. after this, you'll have to redo the table". A man's bulge is `none` or `large`; the other races' xlarge rows are large now; quotas, brief and check updated. My reading of "the orc one": the orc smith (low-slung rust-red work trousers on a rope belt), the designer's favourite bulge since E-0211.
- **The table writers were stopped** before they saved anything (the designer asked for the tables to be redone after the /compact); `brief.md` is ready for the rerun.
- Sheets: every pose sits inside its box, the long weapons upright; heights on the guide line.

## Verdict

Running. So far: the four human races read apart when the face line names the look and features and the hair palettes are kept apart; borrowed dress doesn't hide the race. The bulge is a two-step lever (none, large) with one fixed phrase naming a hidden genital (D-0835, D-0837), and the garment and pose decide as much as the words.

## Next
