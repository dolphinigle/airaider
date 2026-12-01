---
id: E-0359
title: Thrall art table: 378 rows, one per race, gender and top skill (D-0861)
date: 2026-11-16
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Can the 378 thrall rows keep the merc tables' race looks, appeal and archetype mix while every restraint, collar and temperament follows D-0861 to D-0865?
verdict: Yes: 378 thralls drawn on Batch ($10.16; $10.81 all runs), 0 failed, all cut and keyed into the game; no per-image check, re-rolls on the designer's picks # one line, filled in when done: the answer
decisions: [D-0870, D-0905, D-0907, D-0908, D-0909, D-0910, D-0911]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-0861 to D-0865 set the thrall look on 23 samples (E-0358); the game needs one image per race, gender and top skill: 9 races x 2 genders x 21 skills (Melee, Ranged, Magic, Spirit, 17 work skills) = 378 (the designer: "combat/magic/spirit/ranged thrall has NO unique image per style"). The designer wants the table to "just follow the rules in that table" (the E-0354 merc tables), with the similarity check loosened (D-0870). If writers cannot hold the dealt restraint mix, the collar wording or the adult read, the deal or the brief changes before any image is drawn.

## Setup

- `deal.py` (seed 359) deals each row's fixed fields from E-0354 `quotas-v4.json` and the merc tables, scaled from 45 to 21 by largest remainder: body, bulge (a third of bara/musclegut/bear plus one hunk), Northern men's body hair, heritage and skin (Mediterranean rows olive), furry; the archetype family from the merc table's own mix (at most 3 per family per table), mapped to the 20 temperaments of E-0358 `temperaments.json` (22 merc-only families mapped by meaning in `deal.py`); every temperament on at least 8 rows (Masochistic and Fearful have no merc family behind them, so 8 rows each moved off the largest temperaments); restraint weight by the D-0863/D-0864 shares per temperament, pieces and collar (iron 65%, hide 35%, a front ring on about 1 in 6 iron collars, never on a Charmer, Obsessive or Devoted in bare or open rags; chains on a collar only middle/heavy, broken ones for Defiant, Menacing, Resentful); the rag cut from the merc clothing families (`bare` skimpy, `open` revealing, `fitted` skin-tight and body-hugging, `covered` the rest).
- Deal totals: 378 rows; restraints none 115 (30%), light 126 (33%), middle 89 (24%), heavy 48 (13%); 143 collars, 24 front rings; rag cut fitted 119, covered 107, open 91, bare 61; 42 large bulges.
- Writers: Opus, `brief.md`, six tables each; `check.py` holds the dealt bundles, the merc person rules, the thrall wording (collar loose and low with clear space at the throat, "its front smooth and plain all the way round", rawhide never leather, light carries no chain), no fetish, harm, torn or youthful words, Masochistic never aroused, and D-0862 (no copy of the merc on the slot).

## Result

- **Tables:** 18 tables, 378 rows, all pass `check.py` (dealt bundles, wording, no merc copy).
- **Specs:** 378 specs, 0 `spec-check.py` errors. The pose writers got the E-0354 image-check lessons (`pose-brief.md`).
- **Samples (s1):** 8 direct samples, about $0.43. The designer judged them "acceptable".
- **Defiant redraws:** two rounds, s2 (struggle against a wall chain, D-0908) and s3 (angry while restrained, D-0909), about $0.11 each. The designer rejected both ("doesnt work"), and the poses went back to the originals (D-0910).
- **Full run:** 378 splashes and 378 sheets on the Batch API, 0 failed, $10.16 (about 30 min for splashes, 50 min for sheets).
- **All runs:** $10.81 in total (`cost.json`).
- **Cut into the game:** all 378 cut with `EXP=E-0359 PREFIX=thrall- python3 scripts/cut-unit-v3.py full` (from v5/), 19 frames each, 7,182 files. They are keyed `<race>-<gender>/thrall-<skill>` in `v5/src/web/unit-art.json`.
- **Engine:** `artKey` gives a captive or thrall its thrall key. A held unit keeps the art it was made with when it is freed or converted (D-0911).
- **No per-image check,** per the designer. The gallery (`page-gallery.py`, published as "Thrall Art Full Set") is where the designer picks re-rolls.

- **Heavy redo (D-0913).** The designer read the full set and asked for heavier, more varied restraints, with fewer balls and ankle chains.
  - **Tests t1 to t6:** six direct samples, $0.34. t1 wolfkin storm-caller and t2 catkin cook in harness, collar and manacles. t3 to t6 rye farmer, up to the maximum: wooden stock, collar with a broken leash chain, harness, fetters, ball, whip scars, a jockstrap loincloth. The designer approved t1, t2 and t6.
  - **Re-deal:** `redeal-heavy.py` re-dealt heavy to 60 rows (16%): 38 men, 22 women. Each row gets one signature piece:

    | Signature piece | Rows |
    |---|---|
    | Harness, in 3 cuts | 15 (2 women) |
    | Collar chained to the wrists | 11 |
    | Wrist stock | 7 |
    | Neck-and-wrist stock | 6 |
    | Torso chain | 6 |
    | Bracers | 5 |
    | Yoke | 4 |
    | Wrist bar | 3 |

    Fetters fell from every heavy row to 40%, and the ball to 9%.
  - **Poses:** three Opus writers re-posed the 57 new rows (`heavy-brief.md`) to 0 `spec-check.py` errors. `spec-check.py` now fails any box that does not name the signature piece.
  - **Re-deal bug, fixed:** the script rebuilt `clothes` from the table rags. That dropped the earlier writers' covers and bulge phrases, and put the harness on a "bare chest" under shirts. Fixed after the writers' reports.
  - **Run heavy2:** 57 splashes and 57 sheets on the Batch API, 0 failed, $1.57. The sheet download dropped on a network timeout and a second poll saved the sheets.
  - **Cut:** `EXP=E-0359 PREFIX=thrall- python3 scripts/cut-unit-v3.py heavy2 t1 t2 t6` cut all 60 cleanly (1,140 frames). No per-image check. The gallery "Heavy Thralls Redo" is up for the designer's picks.

## Attack effects shortened (D-1103 point 864, 2026-12-02)

This is the merc rule (E-0354's note), applied to the thrall sheets. `specs/*.json`: in 261 of the 378 `sheet.attack` lines, the effect clause is now a short one at the hand or job piece: a thrown piece "just leaving her hand", "a small ring of sound at the drum", "a puff of violet perfume at its mouth". In 20 lines that left no "right", the direction was put back to pass `spec-check.py`. No wind-up needed a change. Before the rewrite, 222 attack lines used a large-effect word; after it, 45 do, all judged small (sparks or chips at a tool's head, the thrall's own chain or hair flying, a held bandage or rope at full reach). `pose-brief.md`'s attack bullet now says the same. `spec-check.py`: 0 errors, and 9 attack length warnings, down from 13. The images already drawn are unchanged.

## Verdict

Yes. The dealt-field tables plus pose writers carrying the merc image lessons drew all 378 thralls in one Batch pass for about $10.8, and every one is wired into the game. Thralls skip the per-image check (rarely seen), so any defects wait on the designer's picks. Defiant poses stay on the originals (D-0910).

## Next

- Poses (`pose-brief.md`, with the E-0354 image-check lessons), then one context-free read of a sample of rendered prompts, about 8 direct samples for the designer, and the full set on the Batch API only on the designer's go (378 splashes + 378 sheets, about $10).
- **No per-image check round for the thrall images for now.** The designer (2026-11-17, verbatim): "for the thralls i think you can skip the verification phase where you look at the images one by one for now. we are low on tokens." Re-rolls come only from the designer's own picks in the gallery. A missing bulge alone is never a re-roll (D-0905).
- **Next thrall run: body restraints on the heavy rows.** The designer (2026-11-17, verbatim): "note for future thrall image genration: lacking body restraints? i thought we would have some chains / harness etc on the heavy ones?" In this run only 48 rows (13%) were heavy, and only 13 of those had a body piece, always "a heavy iron chain round her waist, looped once like a belt", which draws as a belt. Claude's proposal: every heavy row gets a body restraint you can see, such as a chain across the chest and over one shoulder down to the wrist irons, a chain wound round the torso pinning the arms, or a wooden yoke or iron neck-and-wrist bar. A harness stays out under D-0861 ("absolutely no FETISH gear") unless the designer overturns it. The heavy share per temperament (D-0864) is the designer's call.
- **Ideas for future thrall runs** (the designer, 2026-11-17, verbatim: "ok acceptalbe. just put this in ideas for future runs: chains looping around shoulders through armpit (not sure what to call this). yoke doesnt work actualy maybe redo the yoke ones with this? with batch ofc. then all done."):
  - **Shoulder loops:** a chain looped round each shoulder and through each armpit, crossing at a ring between the shoulder blades. It joins the heavy signature pool. The four yoke rows were redrawn with it in run heavy3: 4 splashes and 4 sheets on Batch, 0 failed, $0.11, all four cut.
  - **The yoke is out:** it does not draw well.
- **New restraint tests (t7, direct, $0.44),** from the designer's picks out of Claude's list (verbatim: "(3) is a very good idea, basically chains connecting collar to writs but held high. try it, pick few 2-3. (4) good idea too, pick 2-3. (8) men only yea, tell them to make it emphasize the muscles maybe. try 1-2"). Each new piece replaced a similar one:
  - **collar-high,** the wrists chained up to the collar: dragonkin-man/roguery, southerner-man/artistry, wolfkin-woman/athletics.
  - **cross-chain,** one chain over a shoulder and under the other armpit: southerner-man/alchemy, wolfkin-man/alchemy, orc-woman/magic.
  - **rope-wrap,** men only, the muscles swelling between the coils: westerner-man/artistry, dragonkin-man/leadership.

  Claude's first read of the splashes:
  - collar-high reads clearly, with the hands up at the collar.
  - cross-chain is clear on bare chests and faint over the orc woman's robe.
  - rope-wrap went over the westerner's shirt, which hides the muscles. It belongs on bare-chested men.

  The designer: "meh good enough. put them in." All eight are cut into the game. The Southern musician's attack touches the canvas edge, a minor flaw.

