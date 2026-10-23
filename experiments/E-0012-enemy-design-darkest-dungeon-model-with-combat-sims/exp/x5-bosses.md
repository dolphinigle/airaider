# E-0012 X5 bosses + X9 intents (2026-10-23)

**Question.** Is a boss a "super regular" or something else? Which boss frame and which mechanic patterns pass T1 (6-10 rounds), T3 (70-85% when reached), T4 (decisions matter), T5 (team design matters) and T7 (no bullshit)? Does each mechanic leave 2-3 valid answers? Does showing intents cut spikes or widen the smart-play gain? Does the last-stand buffer matter? Does turning boss stuns into Slowed keep control useful but not trivial?

**Short answer.** A boss is not a super regular. The regular-as-boss (a 5★ Brute with 3 mods) is the worst arm: it slogs and spikes. The super frame passes every target by itself. Mechanics mostly shift the difficulty number instead of asking for an answer. Two things the draft counts on do nothing in this content: telegraphs (the mercs rarely carry the tools to answer them) and boss control rules (a stun on a 2-action boss is worth about nothing). The last stand is inert.

## Setup

- **Bed.** lab.mjs quests: 3 rule packs (1★, fixed kits), then the boss. Designed squad, heuristic player. Foe HP uses M′, x123's fix that is not yet in `levelTable()`. Params are the calibrated defaults (`landRule` chance, `stunResist` 1.0, `restHeal` 0.15).
- **Pairing.** Regular packs are built before the boss, so every boss arm meets the same squad in the same carried HP and stress state. Arm differences are paired. Policy differences (naive, heuristic, plus, rollout) replay the same boss fight from the same state.
- **Arms.** `regular` (5★ Brute + 3 mods, no frame) · `super` (frame only: size 2, 2 actions at regular hit size, HP 1.5 packs, partial stun resist, last stand, intents) · super + one mechanic each (countdown, summoner, core, phase, crew, breaker, hostage, mirror) · `super1x` (1 action at double hit size, so the same damage per round).
- **Players.** naive, heuristic, `plus` (the heuristic plus answers to a *shown* big intent: stun or kill its user, shield, heal, guard or taunt for its target) and rollout. Telegraph arms change only what the player is shown (`hide()` nulls hidden intents while the policy decides); the fight itself is unchanged.
- **Sample sizes.** `main`: n=360 quests per level at Lv 3/5/8 (353-358 reach the boss); boss win ±4-5; paired differences ±1-6; rollout n=47-48 per arm (±7-12). `kits`: n=240 per level, each kit cell ±6-9, Δ ±10-12. `stun`: n=300 at Lv 5/8 (250-268 squads with a stunner); rule differences are paired (±~4). `x9r`: n=400 (rollout 40). `var`: n=360 at Lv 5/8.
- **Commands.** `node exp/x5-bosses.mjs main|kits|stun|x9r|var`. Raw output is in `raw/x5-*.txt` and `raw/x9r-*.txt`.

## Result 1: boss arms (heuristic, designed squad; Lv 3 / 5 / 8)

| arm | boss win when reached | rounds (sd) | HP lost in boss fight | spike % | slog % | heur − naive | verdict |
|---|---|---|---|---|---|---|---|
| regular (5★ + 3 mods) | 60 / 62 / 73 | 9.1 (4.0) | 47-51 | 6.4 | **13-19** | +24 / 34 / 40 | **fail** T1, T7 (slog, spikes ≥ 5; 2.2 hits ≥ 40% merc HP per fight) |
| **super (frame only)** | 75 / 73 / 84 | 6.9 (2.3) | 41-46 | 1.7-2.0 | 2.5-2.8 | +24 / 36 / 46 | **pass** |
| super1x (1 action, 2× hit) | 80 / 81 / 88 | 6.9 (2.5) | 39-42 | 4.2-5.9 | 3.7-4.8 | +16 / 27 / 34 | **fail**: easier *and* spikier |
| countdown | 61 / 57 / 68 | 6.7 (2.0) | **60** | 2.5-3.9 | 0.3-2.0 | +22 / 31 / 46 | too hard; a damage tax with no answer (below) |
| summoner | 78 / 82 / 89 | 6.4 (2.1) | 35-39 | 0.8-1.7 | 0.8-2.5 | +19 / 32 / 41 | pass (easy end: summoning spends the boss's actions) |
| core | 68 / 73 / 83 | **9.2 (3.1)** | 43-48 | 0.3-1.4 | **14-15** | +18 / 33 / 45 | **fail** T7 slog: regrowing walls |
| phase | 63 / 60 / 70 | 7.0 (2.1) | 54-56 | 3.4-4.2 | 1.4-2.0 | +24 / 37 / 46 | pass (hard end) |
| crew | 76 / 78 / 83 | 6.7 (2.0) | 42 | 1.4-2.0 | 1.1-1.7 | **+7 / 12 / 20** | **fail** T4: hitting the front (the crew) is both default play and the answer |
| breaker | 77 / 78 / 85 | 7.7 (2.4) | 43-47 | 1.1-1.7 | 2.8-5.9 | +22 / 36 / 39 | marginal (slog) |
| hostage | 70 / 64 / 75 | 7.4 (2.5) | 48-53 | **8.7-13.2** | 1.4-5.9 | +26 / 29 / 41 | **fail** T7: a held merc is crushed and can't act (1.5-1.8 held turns per fight) |
| mirror | 90 / 85 / 92 | 6.5 (2.3) | 30-33 | 0-1.4 | 1.4-3.6 | +18 / 23 / 30 | too easy: a merc kit at boss scale is weaker than the frame's |

- **T1.** The super frame lasts 6.7-7.0 rounds; regular and core run 9+ rounds with a standard deviation of 3-4. **T3.** The super frame sits inside 70-85.
- **T5.** Designed squads beat random squads by +16 to +34 quest points for every arm and level (paired), so every arm passes.
- **T4 rollout − heuristic** is −8 to +15 at n=48 (±7-14), so it is inconclusive, as it was in X123. **Luck share** (the variance in boss outcome left once the carried state is fixed, from 4 replays) is 0.35-0.6 for every arm: about half the drama is dice, and no arm is a coin flip.

## Result 2: kits. Does a boss need one kit? (`kits`, designed squads built with or without a kit from 20 recruits)

| kit | boss win with − without (Δ), super frame Lv 3 / 5 / 8 | range of Δ over all arms | the most a mechanic adds beyond the super frame |
|---|---|---|---|
| reach (hits foe ranks 3-4) | **+27 / +36 / +34** | +20 to +45 | +7 to +13 (countdown, phase, hostage, core at Lv 8; ±12) |
| healer | +7 / +18 / +22 | +2 to +25 | ≤ +5 |
| control (stun or push/pull) | −2 / +2 / −6 | −6 to +5 | ≤ +5 |
| tank | +2 / +5 / +6 | −4 to +8 | ≤ +4 |
| stun | −2 / −1 / −6 | −10 to +7 | ≤ +6 |

- **The frame, not the mechanic, sets the kit requirement.** A squad without reach wins only 31-55% of boss fights (32% against countdown at Lv 8). The back-rank escorts behind a size-2 boss cause this. In regular fights the same squads lose only about 2-3 points per fight.
- **The valid answers today are reach and sustain.** Control and tank never help, so the 2-3 valid answers C9 calls for are not there yet.

## Result 3: boss control rules (`stun`; squads with a stunner; paired across rules)

| rule | boss turns lost per fight | boss win, Lv 5 / 8 (super) | the same rule against countdown and phase |
|---|---|---|---|
| full stun (resist 0.3) | 0.67 / 0.57 | 83 / 87 | 68, 72 / 77, 79 |
| resist + stun→Slowed ½ (draft) | 0.34 / 0.32 | 81 / 86 | 67, 68 / 75, 76 |
| Slowed only | 0 | 80 / 84 | 64, 65 / 74, 74 |
| immune | 0 | 83 / 86 | 70, 71 / 76, 74 |
| interrupt (a landed stun cancels the shown big move) | 0.67 / 0.57 | 83 / 87 | 69 (plus 72), 73 / 76 (plus 78), 78 |

- **Stunning a boss is worth 0 to +5 points under any rule.** Squads with a stunner beat squads without one by −5 to +6 (±10). The draft's stun→Slowed conversion halves a small tool. Slowed-only is worse than immune by −2 to −5, because the attempts waste turns.
- **The reason.** A 2-action boss loses only one action to a stun. Before the interrupt rule, the second action still fired the shown Doom or Big Shot. Interrupt adds +1 to +3, because the big moves are small (1.5 F) and stunners are rare (3-10% of mercs).

## Result 4: last stand (lastStand 2 vs 0, the same states)

No boss fight was won within 2 rounds with the buffer off: 0.0% in every arm at every level, about 1,070 fights per arm. Win (LS2 − LS0) = +0. Boss HP of 1.5 packs already makes a round-1 lucky kill impossible, so the buffer is inert.

## Result 5: X9 intents

- **Bosses.** Shown vs hidden (heuristic): −2 to +1 (±1-2) for every arm. Big-only vs hidden: ±1. Plus (answers big intents) − heuristic: −3 to +2. Rollout, shown vs hidden: −11 to +15 at n=47 (±7-12), inconclusive. Spikes are the same shown or hidden.
- **Regular, Charging bed** (one 3★ Charging foe per pack, all foes pick at round start). Big hits stay at 0.37-0.39 per fight whatever is shown. Quest differences are 0 ± 1. Rollout, shown vs hidden: +3 ± 5 (spikes 0.03 → 0.00 at Lv 5, n=40). Smart − naive is +23 / +29 at Lv 5 / 8 and does not depend on what is shown.
- **Regular, plain bed.** Nothing needs a telegraph: the C4 clamp already holds hits ≥ 40% to 0.07 per fight, and spikes are at 1%.
- **Diagnosis** (60 countdown fights at Lv 5). A big move was shown on 15% of merc turns. On those turns the merc had a real answer in its legal actions only 3-4% of the time (stun its user 3%, guard 4%, taunt 4%, kill its user 3%). A heal or shield was available 44% of the time, but that can't cover an all-merc hit. `plus` chose differently from the heuristic on 10 of 188 such turns.

## Result 6: fixes for the failing patterns (`var`, Lv 5 / 8)

| variant | boss win | rounds | spike % | slog % |
|---|---|---|---|---|
| hostage → **hostage-safe** (a held merc is out of the fight, not punished: no crush damage, single-target attacks skip it) | 64 → 69 / 75 → 79 | 7.3 | 13.2 → **7.3** / 8.7 → **4.2** | 3.1 |
| core → **core-noregrow** | 73 → 88 / 83 → 94 | 9.3 → 7.9 | ~0 | 15 → **5-6** |

The safe hold halves spikes, but Lv 5 is still above 5%. Without regrowing walls the core gets too easy and still slogs. The protected core needs a redesign, not a tune.

## Verdict: principles

1. **A boss is not a super regular.** Stars and mods are the elite layer. A 5★ with 3 mods as a boss is a long HP sponge with untelegraphed big hits: slog 13-19%, spikes 6.4%, rounds 9 ± 4. A boss is a different object: **the frame plus one rule.**
2. **The boss frame:** size 2, **2 actions at regular hit size** (the same damage as 1 action at double size, but spikes fall from 4-6% to 2%), HP about 1.5 packs, back-rank escorts, known in advance. It passes T1, T3, T4, T5 and T7 on its own (75 / 73 / 84, 7 rounds, spikes 2%).
3. **Drop the last stand.** It never fires at this HP. Keep "boss HP ≥ about 1 pack" as the rule that prevents lucky kills.
4. **Drop stun→Slowed. Use "a stun interrupts the shown big move".** Two actions already halve a stun's value, and the conversion halves it again. The stun-proof window (X3) keeps stuns from locking. Control on a boss is useful only when it cancels something shown; today it is worth 0 to +5.
5. **A mechanic must ask for an answer that differs from default play.** Crew fails because hitting the front is both default play and the answer (heur − naive +7 to +20). Countdown fails because nothing answers it (60% HP lost, 57-68% win). Mirror fails because a merc kit is weaker than the frame (85-92% win).
6. **A mechanic's actions are its price.** Summoning spends the boss's actions, so the summoner is easier (78-89%). Price mechanics in actions given up, not only in HP.
7. **Removal ≠ punishment.** A merc that can't act must not take damage (hostage: spikes 13 → 7, 9 → 4). Blockers that regrow without end make slogs (core).
8. **Mechanics pass/fail now.** Pass: super, summoner, phase. Pass after a fix: countdown (add interrupt and halve the tax, or make the ult target shown ranks a merc can leave), hostage-safe (hold ≤ 1 round). Redesign: core (walls never regrow; or killing a wall exposes the core for 2 rounds), crew (crew stand in the back ranks or are Hidden, so reaching them is a choice), mirror (scale the kit to the frame's damage per round). Breaker is marginal (slog up to 6%).
9. **Telegraph rule.** Show target and countdown for every *big* move: single-target ≥ 30% of merc HP, all-merc ≥ 20%, and every mechanic or charged move. Clamp every untelegraphed hit at 40% (C4). Full StS-style intents add nothing measurable (±1). The sim found telegraphs worth ≈ 0 because the mercs rarely carry an answer (3-4% of turns). **A telegraph is worth only the answers it enables.** This is input for X8: guard, brace, taunt, swap, interrupt and push should be common merc tools, or telegraphs (and control and tank) stay decoration.
10. **C9 is not met yet.** Today's valid answers are reach (near-mandatory: −27 to −36 points without it) and sustain. Control and tank are never answers. Let a squad without reach get at the back escorts some other way: escorts in ranks 2-3, pulls, or escorts that flee when the boss falls. Make each mechanic reward one non-damage tool.

## Next
- X8: add common answer tools to merc kits (Guard, Brace, Taunt, interrupt, swap), then rerun `kits`, `stun` and `x9r` to check that control, tank and telegraphs start to matter.
- Redesign core, crew and mirror; tune countdown with interrupt; rerun `main` and `var`.
- The designer to rule: boss = frame + one rule (not a super regular), and the telegraph rule.
