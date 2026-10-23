# E-0012 Q4 skin lab v2: engine numbers, AI flavors (2026-10-23)

Part of E-0012, round 3. The designer asked: "the engine picks the threat budget, the ai just picks the flavors (eg fire xxx), the numbers are not left to the ai, engine decides it". He also asked about encounter design: "do we want fix set of monsters? how do ai pick the monsters to put on an encounter? will it always full or can sometimes only 3?". The sims and the writer runs are design tools, and the concrete foes are test data. Every result below is stated as a principle. The designer handed these calls to Claude ("for all the decisions pls just decide yourself"), so the recommendations in section 5 are **decided-by: claude**.

Setup and machine results: `q4-skin/prep.md`, `q4-skin/price.md`. Judge: `q4-skin/judge.json`. Keys: `q4-skin/key.json`, `q4-skin/key-families.json`. Unblinding: `raw/q4-unblind.mjs` → `raw/q4-unblind.txt` (gitignored scratch, reads only those three files).

## Setup in one table
12 contexts from r5, one **regular** pack each. Every arm gets the **same pack** (roles, stars, mods, slots, budget) from the round-3 builder: 6 hallway fights (3 bodies, 0.75 × budget) and 6 room fights (free fill, 2-4 bodies).

| arm | kit | names |
|---|---|---|
| **F**, fixed bestiary (DD's model) | one fixed design per family × role, dealt once | authored once by Claude, plain role names that recur |
| **N**, engine kit + AI names | a fresh round-3-dealer kit per foe | the writer (Sonnet proxy), to the premise |
| **C**, engine numbers + AI flavors | N's kit; each slot is a menu of 3 equal-price options (option 0 = N) | the writer picks 1 option per slot, then names |

One Opus judge read only the blind files. It scored 36 packs on s1-s5 (the r5 criteria: s1 one group that fits the premise; s2 name/look matches the abilities; s3 learnable and predictable from the sheet; s4 the pack asks for ≥2 answers; s5 distinct from the other packs). It also scored 15 family campaigns on s6/s7. The s6/s7 wording wasn't saved with the judge output. Its notes read s6 as **learnable across fights** (recurrence, prediction from the name) and s7 as **premise fit and fresh variety across fights**.

## 1. Validity and price parity (from price.md)
- **Validity: 0 invalid entries in any arm.** C's menu picks were 80/80 legal, and neither writer tried to set a number.
- **Threat parity holds for C.**
  - C vs N, the writer's real picks: HP lost **−0.3 ±0.3** pts (base 18%), win from 25% HP **−0.8 ±1.1** pts (clustered 95%, 12 contexts).
  - Worst case, every slot forced off option 0: −1.7 pts HP lost (≈9% relative).
- **F carries the larger threat error.** Pooled it is ≈0 (−0.9 ±2.2), but per pack it misses by up to ±7 pts (C01 −7, C03 +7, C05 −5). The engine priced F's designs by role, not by their actual kit (kit price ratio p10 0.52, p90 1.51).
- **The rider prices are off in one known direction.**
  - Debuff riders (Chilled, Shocked, Weakened) are overpriced. Weakened is worst, at −2.4 ±1.1 pts.
  - DoT riders are worth less HP than priced but more lethal at low HP. Win25 is −4.7 ±4.3, and C01 drops from 57% to 38%.
  - This is a calibration to fix (price DoTs by lethality, lower the debuff values), not a design problem.
- **The writer's flavor use was sparse and cued.** C kept option 0 in 49/59 damage slots, and all 10 changes followed a strong premise cue (burned mill → Fire+Burn, plague → Poison, drowned → Frost, hooks → Bleed).

## 2. Blind pack scores, unblinded (paired by context, n=12)
± = 95% t-interval (df 11). p = exact sign-flip permutation test on the 12 paired differences. The exact sign test agrees except where noted.

| criterion | F mean | N mean | C mean | **C−N** ± (w/t/l, p) | **F−N** ± (w/t/l, p) | **C−F** ± (w/t/l, p) |
|---|---|---|---|---|---|---|
| s1 group fits premise | 2.50 | 4.33 | 4.58 | +0.25 ±0.39 (4/7/1, 0.38) | **−1.83 ±0.46** (0/0/12, <0.001) | **+2.08 ±0.50** (12/0/0, <0.001) |
| s2 name matches kit | 3.75 | 3.75 | 4.08 | +0.33 ±0.63 (4/6/2, 0.41) | 0.00 ±0.54 (4/4/4, 1.0) | +0.33 ±0.49 (6/4/2, 0.29) |
| s3 learnable from sheet | 4.08 | 4.00 | 3.92 | −0.08 ±0.18 (0/11/1, 1.0) | +0.08 ±0.18 (1/11/0, 1.0) | −0.17 ±0.37 (0/11/1, 1.0) |
| s4 asks ≥2 answers | 3.08 | 3.58 | 3.83 | +0.25 ±0.29 (3/9/0, 0.25) | −0.50 ±0.43 (1/4/7, 0.07) | **+0.75 ±0.39** (8/4/0, 0.008) |
| s5 distinct | 1.83 | 2.75 | 3.17 | +0.42 ±0.50 (5/6/1, 0.19) | **−0.92 ±0.63** (0/5/7, 0.016) | **+1.33 ±0.41** (11/1/0, 0.001) |
| **total (5-25)** | 15.25 | 18.42 | 19.58 | +1.17 ±1.32 (6/4/2, 0.11; sign 0.29) | **−3.17 ±1.79** (0/3/9, 0.004) | **+4.33 ±1.54** (11/1/0, 0.001) |

- **C ≥ N on every criterion except s3, but no single gap clears zero.** Total +1.2 ±1.3; C beat N in 6 contexts, tied 4, lost 2. Read it as "flavor picks don't hurt and probably help a little". The lab can't call it a win.
- **F loses clearly to both skinned arms** on premise fit (12/12 contexts), distinctiveness and total, and it trends worse on tactical variety (s4). F's kits are the same dealer output, frozen once per family, so the s4 gap comes from recurring clones (two Sacrificers, two Sentinels, two Shieldbearers), not from worse kits.
- **s3 is flat at 4 in every arm**, so the judge did not separate learnability per pack. In r5 the engine-dealt arm A scored 2.92 on s3. The round-3 dealer fixes (dealt to the slot, 2-3 abilities, one main attack) look like they closed that gap. That is a cross-run comparison (different judge, different packs), so it only points the way.
- **Rename fidelity** (price.md, Claude's manual read): clear misses F 0, N 4, C 1. All of N's misses were one class: the premise element leaks into a name or look whose kit can't carry it ("Cinder Wolf" with all-Physical attacks). C fixed that class by picking the element where the menu offered it. Its 1 miss is a menu gap: the frozen keep's menu offered no Frost. The judge's s2 moves in the same direction (+0.33), but within noise.

## 3. Blind family campaigns, unblinded (n=5 families)
Per-family scores (s6 learnable / s7 premise and variety):

| family | F | N | C |
|---|---|---|---|
| Bandits | 5 / 2 | 3 / 4 | 3 / 4 |
| Undead | 5 / 1 | 3 / 3 | 3 / 4 |
| Beasts | 4 / 2 | 2 / 3 | 2 / 4 |
| Cult | 5 / 2 | 3 / 4 | 3 / 4 |
| Constructs | 3 / 3 | 2 / 4 | 2 / 4 |
| **mean** | **4.4 / 2.0** | **2.6 / 3.6** | **2.6 / 4.0** |

- **This is a clean trade, and it splits 5/5 families each way.** F − N on s6 is +1.8 ±0.6. F − N on s7 is −1.6 ±0.7. C − N is 0.0 on s6 and +0.4 ±0.7 on s7. With 5 pairs the smallest possible exact p is 0.0625, so "5 of 5" is as strong as this design can show.
- **The judge's summary note is the key finding.** "Neither delivers a recurring named core with premise-flavoured variants." F is learnable but stale and blind to the premise. N/C fit the premise but rename every foe per quest, so learning falls back to role silhouettes. And "the two skinned methods produce near-duplicate packs from the same premise". That is expected: the kit and the pack are the engine's, and C mostly kept option 0.
- **Beasts is too broad to learn as one family** in every arm (s6 2-4). Wolves and insects share no creature.

## 4. Bullshit flags: all on the engine side, and they cluster by context
13 flags: F 3, N 4, C 6. **None traces to a writer choice.** Every arm got the same pack, and 2 of C's extra flags are on mechanics that N's pack also had, unflagged. The Warded front Guard sits in the C07 pack of all three arms, and C11's positional Lunge line is identical in N. So the per-arm counts are judge noise. The classes:

| class | contexts (arms flagged) | owner |
|---|---|---|
| **same-role stacking: Guard + Guard guard-loop slog** (often with a summoner refilling) | C10 (F N C), C12 (F N C) | pack composition |
| **same-role stacking: two Mark payoffs + execute = spike** past full HP | C09 (F N C) | pack composition |
| **level-1 status stack**: four foes all Bleeding + a Bleed payoff | C01 (N C) | pack composition |
| **a mod that cancels the family weakness** where the player first tries it | C07 (C) | mod dealer |
| **one ability line doing three things** (a positional shield/step/power mix) | C11 (C) | kit dealer / display |

The judge's notes add three more encounter gaps, seen in every arm:
- no rule for pack size (2-foe Brute packs feel thin);
- no check that a family twist has a source in the pack (Blood frenzy with no Bleed foe);
- premise elements that appear in looks but in no ability. In C this comes from the menu, not the writer.

## 5. Answers to the designer, as principles (decided-by: claude)

**Should there be a fixed set of monsters? Yes for the core, no for the whole roster.**
- A fixed roster buys learning (s6 +1.8 in 5/5 families). It costs premise fit (s1 −1.8 in 12/12 contexts), freshness (s7 −1.6) and tactical variety (clones; s4 −0.5). And a role-priced fixed design misprices threat by up to ±7 pts per pack.
- **Rule: each family has a small fixed core**: a few recurring named designs (DD's model, one per role it fields), each with a stable kit identity and a priced kit. A quest **varies the core, it doesn't replace it**: the same Cutthroat with a premise flavor (a Fire or Poison option on its slots, a premise word in front of its fixed name).
- The engine prices every design by its **actual kit**, never by role alone.
- Neither arm tested this hybrid. It is the judge's own "recurring named core with premise-flavoured variants", and the next arm to run.

**With engine numbers, can the AI pick flavors safely? Yes.**
- 80/80 legal picks, 0 number attempts, threat within 0.3 pts of the unflavored kit, and only 1.7 pts even when every slot is forced off the default. That is a sixth of the per-pack error of a role-priced fixed bestiary.
- **Does it read better?** A little, by direction: fewer name/kit lies (4 → 1 clear misses) and C ≥ N on 4 of 5 criteria. No criterion clears zero with one judge and 12 contexts.
- The bigger readability gain this round came from the dealer fixes, not the flavor picks.

**What the AI chooses:**
- one flavor per slot from an engine-dealt, equal-price menu;
- the group, foe names and looks, and the ability names;
- names and looks that claim only what the kit does.

**What the engine owns:**
- the threat budget and the encounter type;
- body count, roles, stars, mods and slots;
- the kits and every number;
- the flavor prices: re-price the riders (lower the debuff values; value DoTs by lethality, not HP alone);
- the menu contents: **every damage slot's menu offers the premise's element when the premise names one**, so the AI is never forced to lie (the frozen keep's case);
- the family core.

**How are monsters picked for an encounter? The engine composes it from the family core under composition rules. The AI never picks roles or counts.**
- r5 showed AI role choice broke the budget by 0.27-3.48× and converged on one template.
- Every bullshit flag in this lab is a composition failure. So the rules go into the builder:
  1. at most one of each **setup-payoff or protect role** per pack: no Guard + Guard, no two Mark payoffs;
  2. a level cap on stacking the same status (no four Bleeders at level 1);
  3. a family twist is used only when the pack holds its source;
  4. a mod may not cancel the family's own weakness on the foe the player meets first;
  5. one effect per ability line.

**Always a full pack, or sometimes only 3? Not always full.**
- DD fields 1-4 bodies and mostly 3-4: a large foe takes two ranks, and a hallway fight is smaller than a room fight.
- **Rule: the engine sets the body count from the encounter type and budget.**
  - Hallway: 3 bodies at 0.75 × budget.
  - Room: 3-4 bodies at full budget.
  - 2 bodies only when one is a large two-rank foe.
- This lab ran 2-4 bodies, and the judge found 2-foe Brute packs thin. Body count is not what caused any flag. The count rule is a judgement from DD plus that one note, not a sim result.

## 6. Limits
- **One judge, 12 contexts, one writer run per arm, Sonnet as the writer proxy.** C−N is underpowered: a +1.2 total gap needs roughly 3× the contexts, or more judges, to call. The game's cheap model will likely use the menu less well than Sonnet did.
- **The judge saw all three arms of a context and knew F.** It named "Generic roster" vs "Skinned methods" in its notes, so F was not blind, as prep predicted. N and C looked alike to the judge, which is consistent with C keeping option 0 in 49/59 (83%) of damage slots.
- **F is handicapped by the lab setup.** The contexts were written for per-quest generation, so F's premise misses (a wolf quest with a boar and a bear) partly reflect quests not being drawn to fit the family, as DD does. F's s1 gap overstates what a DD-style game, with quests drawn to the family, would see.
- **The judge's s3 is flat (4 in 34/36 packs).** Learnability per pack wasn't measured here; the family s6 is the learnability signal.
- **Claude built the lab, authored F, and wrote the manual fidelity read.** The blind judge is the only independent check, and its flags were inconsistent across identical mechanics (section 4).
- The s6/s7 criterion wording was not saved with judge.json. The definitions above come from the judge's notes.
- The price figures are skin.mjs calibration in a heuristic sim on easy packs (HP lost 5-43%).
