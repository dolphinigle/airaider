# E-0012 R5: who designs a foe, engine or AI? (2026-10-23)

Part of E-0012 (round2-brief R5, designer's point 4). The designer asked: "a fixed list of designs the AI skins, or not? Find out by experiment." The sims and the writer runs are design tools; the concrete foes are test data. Every result below is stated as a principle.

## Setup
- **12 quest contexts** (Bandits, Cult, Undead, Beasts, Constructs; levels 1-10; a one-line premise each, `r5-skin/contexts.json`). Each context = one regular pack + one boss.
- **Arm A, engine deals, AI skins** (`r5-skin/prompt-A.md`): the engine builds the pack (`buildPack`, dealt kits, boss frame and rule). The writer gives names, looks and ability names only; effects unchanged.
- **Arm B, AI composes from parts** (`r5-skin/prompt-B.md`): the same contexts, pack size and stars. The writer picks each foe's role, 2-4 abilities from the full vocabulary (no new mechanics), mods up to its star count, and the boss rule, then names everything.
- **Writer**: Sonnet as a proxy for the cheap game model, **one run per arm** (`out-A.json`, `out-B.json`).
- **Machine half** (`r5-skin/price.md`): validity checks, the sim price of each B foe vs K=12 engine-dealt versions of the same role/level/star (m=40 designed squads, paired seeds), repetition, and A's rename fidelity.
- **Blind half**: 24 packs shuffled (seed 5, `r5-skin/blind.md`). **One Opus judge** read only blind.md and scored each pack 1-5 on five criteria, noted bullshit foes, and guessed engine vs AI (`r5-skin/judge.json`). Then unblinded with `r5-skin/key.json`.
  - s1 reads as one group that fits its premise
  - s2 name/look matches what the abilities do
  - s3 a player could learn and predict the foe from its sheet
  - s4 the pack asks the squad for at least two different answers
  - s5 distinct from the other packs

```
node exp/r5-skin.mjs check | price | price probe=ranks | blind      # price.md lists the outputs
```

## 1. Blind scores, unblinded (paired by context, n=12)
B−A is the mean paired difference. ± = 95% t-interval (df 11). p = exact sign-flip permutation test on the 12 differences.

| criterion | A mean (sd) | B mean (sd) | B−A ± | B better / tie / worse | p |
|---|---|---|---|---|---|
| s1 one group, fits premise | 4.00 (0.00) | 4.75 (0.45) | **+0.75 ± 0.29** | 9 / 3 / 0 | 0.004 |
| s2 name matches mechanics | 3.33 (0.65) | 4.58 (0.67) | **+1.25 ± 0.48** | 10 / 2 / 0 | 0.002 |
| s3 learnable, predictable | 2.92 (0.79) | 4.58 (0.51) | **+1.67 ± 0.68** | 11 / 0 / 1 | 0.002 |
| s4 asks ≥2 answers | 3.75 (0.62) | 3.42 (0.79) | −0.33 ± 0.41 | 1 / 6 / 5 | 0.22 |
| s5 distinct | 2.83 (0.83) | 3.17 (0.72) | +0.33 ± 0.73 | 6 / 2 / 4 | 0.46 |
| total (5-25) | 16.8 (1.7) | 20.5 (2.0) | **+3.7 ± 1.7** | 10 / 0 / 2 | 0.003 |

- **B wins clearly on readability and coherence (s1-s3).** The largest gap is s3: A scored 2 or 3 in 11 of 12 contexts.
- **No difference on tactical demand (s4) or distinctiveness (s5).** If anything, A asks for more answers (B had two packs at 2, both thin "brute + healer"-style packs). s1 for A is flat at 4: the judge didn't discriminate within A there.
- **The judge's guess was right 22/24** (mean confidence 0.65 when right, 0.50 on the 2 misses, both C10). So the arms were not blind in practice. The judge listed the tells it used, and they are the defects themselves:
  - kits with 4 abilities and near-duplicate lines;
  - one generic fodder kit (jab / step-lunge / light-Bleed nick) reused across unrelated creatures;
  - abilities that can't fire from the foe's own rank;
  - role/kit mixes (a Bruiser that heals, a Guard with self-heal and no taunt);
  - stars and mods spent on fodder.

  The score gap and the guess come from the same cause, the dealer, so the guess accuracy doesn't by itself mean the scores are biased.
- **Bosses didn't separate the arms.** The judge called them templated in both (smash/sweep/sunder/grab plus a rule). Skin mismatches showed up in both arms where the dealt or picked kit fought the premise: a Frozen King with poison clouds (B), a wolf Mill Mother as a guarded poison-spitter (A), a Hive Queen with a "crew loading" rule (A).
- **Bullshit flags by arm.**
  - A: stalls (a Guard with self-heal and no taunt behind 30% defense), dead buttons, over-stuffed brute kits on one body, and a seize mechanic repeated across bosses.
  - B: spikes (Brutal × Mark payoff at level 2, about 19 damage; a 4★ Armored+Brutal brute at level 1), stress taxes, slogs (endless adds, rebuilding walls).
  - The pattern: **A's bullshit is noise; B's bullshit is power.**

## 2. Machine results (from price.md)
- **Validity**: both writers broke 0 hard rules. B invented no mechanics, stayed inside the vocabulary and the pack rules, and had at most 1 stunner per pack. **11 of A's 108 dealt abilities can't fire from the foe's starting rank** (an engine flaw: kits are dealt to the role, not to the slot). B: 0 of 89.
- **Price**: inside a fixed role and star, B's kit choice is priced right on average (median 1.00×, 0 foes over 1.5×), but its **spread is about 3× the engine's** (p10-p90 0.62-1.22 vs the engine's own 0.89-1.08). B stripped damage from setup and protect roles (Guard 0.45×, Markers 0.52-0.64×) and maxed damage roles (5 of 7 Bruisers = Heavy Strike + Cleave, 1.18-1.28×).
- **Budget**: **role choice broke the budget.** B's pack threat ran 2.4-6.6 against a budget of 4, and B pack ÷ A pack ran 0.27-3.48×. Against the same roles and stars engine-dealt, B was 0.74-1.17×. The prompt fixed counts and stars but not the threat budget.
- **Repetition**: B converged on a template. 11 of 12 packs open with Guard/Bruiser/Brute and put a shooter, healer or horror behind; B never used Summoner or Fodder. B drew more distinct skills (52 in 89 picks) but fewer roles. A's roles and pack shapes were broader.
- **A's rename fidelity**: 0 contradictions; about 8% of names imply an effect the ability lacks. These are premise words that are also game words ("Frost" on Physical, "Acid Spray" on a single target). B shows the same class.

## 3. Cross-check with docs/findings.md (E-0003)
- **"Fixed battle skills with an AI skin name" (Works) holds.** A's skins kept 100% of effects and named every stun, mark, heal and bleed readably. The skin layer is not the problem; the dealt kit underneath is.
- **"AI-generated battle-skill mechanics" (Doesn't work) replicates in a milder form.** With a closed vocabulary and hard rules, the E-0003 failures (wrong source, mispriced costs, invented power) vanished: 0 rule breaks. What remains is E-0003's other pattern, **free picks pile onto raw power** (E-0003: Heavy 9 and Swift 6 of 40 picks; here, Heavy Strike + Cleave 5 times, and support roles stripped of damage).
- **"Base skills + engine-priced modifiers, AI picks from engine-dealt candidates" (Works, mock)** is the fix E-0003 found for that pattern: dealing 3 candidates spread the picks out. R5 did not test a dealt menu; it is the obvious next arm.

## 4. Answer to the designer's question
**Principle: the engine owns the budget and the frame; whoever picks the kit must see the creature; the AI only ever chooses inside what the engine prices.**
- **The engine owns** each foe's role, star, slot and the pack's threat budget, and it prices whatever kit is chosen. Role choice by the AI broke the budget by up to 1.6× and narrowed the role mix. That stays out of the AI's hands.
- **Coherence comes from picking the kit with the creature in mind.** B's kits read as one creature (+1.7 on predictability, +1.25 on name/mechanic match) because the writer picked abilities to fit a premise and a rank. A's dealt kits read as noise because the dealer knows neither. That is a dealer failure, not a skin failure.
- **Of the three options:**
  1. **AI-composed from parts, free: no.** It reads best, but it breaks the budget, converges on one template, and its bullshit is power spikes. That is the "overly bullshit" the designer named.
  2. **Engine-dealt kits as dealt today: no.** It is priced and varied, but hard to read (s3 2.9/5), with dead buttons and generic fodder kits reused across families.
  3. **Fixed design list: not tested here.** A fixed list (DD's own model) would buy B's coherence by authoring, at a variety cost. It remains the safe fallback.
- **Recommended next arm, untested:** the engine fixes role, star, slot and budget, then **deals a short menu of slot-legal, priced kits** (each with one main attack sized to the role, 2-3 abilities, at most one setup→payoff line). The AI picks from that menu with the premise in mind and skins it, and the engine re-prices the result. This is E-0003's dealt-candidate fix applied to foes.
- **Dealer fixes that hold under any option:**
  - deal to the slot (every button usable where the foe stands), plus a fallback for the ranks it can be shuffled into;
  - 2-3 abilities per foe;
  - one main attack sized to the role;
  - no healing on Bruisers and no self-heal Guard without a taunt;
  - no stars or mods on Fodder;
  - writer rule: a name uses a damage-type, status or area word only when the ability has that effect.

## 5. Limits
- **One judge, one writer run per arm, 12 contexts.** The paired intervals are wide (s3 ±0.68). Only s1-s3 and the total clear zero, and s4/s5 can't be called.
- **The judge saw both packs of each premise** (it noted the pairing). It could compare within a pair, which sharpens the s1-s3 gaps and may inflate them.
- **It wasn't blind in practice** (22/24 guessed). The tells were real defects, so the scores track them, but a judge who expects "AI = tighter" could round toward it.
- **Sonnet is a writer proxy.** The game's cheap model will likely converge harder and break more rules than Sonnet did here (E-0003). B's 0 rule breaks is a best case.
- **The arms differ in more than the decider.** A's kits came from today's dealer, with its known flaws (slot-blind, 2.8 abilities per foe vs B's 2.3). Part of B's readability edge is "fewer, slot-fit abilities", which a fixed dealer could match. A fixed-dealer arm A' is the fair rematch.
- The price numbers are this sim's calibration (probe = 2 copies + 1 companion, m=40, K=12). B's spread is relative to the engine's own and holds under probe=ranks.
