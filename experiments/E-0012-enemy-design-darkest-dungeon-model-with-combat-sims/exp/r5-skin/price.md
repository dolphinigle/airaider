# R5 skin lab: price + validity + blind prep (2026-10-23)

Question (round2-brief R5, designer's point 4): should the engine deal every foe and the AI only skin it (arm A), or should the AI compose foes from the parts list (arm B)? This record covers the **machine half**: validity of both writer outputs, the sim price of B's composed foes, repetition, and A's rename fidelity. Readability is left to the blind judge (`blind.md`, `key.json`).

Commands (sim as of 2026-10-23, uncommitted round-2 sim files; arm A packs re-derive identically, no drift warning):
- `node exp/r5-skin.mjs check` → raw/r5-check.txt (new command: A id/coverage checks, B skin-field checks, repetition B vs A)
- `node exp/r5-skin.mjs price` → raw/r5-price.txt/.json (x67 probe: 2 copies + 1 companion)
- `node exp/r5-skin.mjs price probe=ranks raw=raw/r5-price-ranks` (new option: back-rank roles get 2 companions so both copies start in ranks 3-4)
- `node exp/r5-skin.mjs blind` → blind.md (24 packs P01-P24, seed 5), key.json

Price method: each composed foe vs **K=12 engine-dealt versions** of the same role/level/star/family. **m=40 designed squads**, the same seeds for both arms (paired). ratio = squad HP lost (from full HP) with B's foe ÷ mean over the dealt versions. ± = 95% paired CI (median ±0.09). The engine's own spread is each dealt version ÷ the pooled dealt mean.

## 1. Validity (fixed nothing in the outputs)
| check | A | B |
|---|---|---|
| JSON parses, 12 contexts, arm field | ok | ok |
| ids / coverage (A: every foe and ability id once; B: slots, boss bases = kind×position kit + rule moves) | 0 issues | 0 issues |
| names / looks blank, looks > 15 words, duplicate names in a pack, addsName where adds exist | 0 | 0 |
| abilities outside the vocabulary, wrong skill, unknown mods or roles, **invented mechanics** | n/a | **0** |
| hard pack rules (count, stars, size, placement, family roles, 2-4 abilities, attack from its rank, ≤1 Healer/Horror/stunner, Marker⇄Payoff, mod count and tags, aura rank) | n/a | **0** |
| stunners per pack | – | max 1 (C05 Guard bash, C10 Brute Stomp) |
| melee kit in a back rank (no attack from where it stands) | **11/108 A abilities can't be used from the foe's starting rank** (engine-dealt, e.g. C04 Payoff in rank 1 with Prey Shot from 3-4, C05 Guard in rank 1 with Unholy Mend from 2-4) | 0/89 |
| soft notes | – | 21 off-pool picks (outside the engine's role pool, e.g. Healer with Shooting Close Shot), 12 merc skills on monster families (Constructs with Weapon and Shield / Two-handed, Undead with Polearm / Frost). The prompt allowed both. |

**Both writers followed the rules completely.** All of B's rule-adjacent problems come from what the prompt left open, not from what it forbade.

## 2. Arm B threat vs the engine's dealt kits (38 foes)
| | p10 | median | p90 | >1.5× | <0.6× | outside the dealt range (beyond ±) |
|---|---|---|---|---|---|---|
| B foe, x67 probe | 0.62 | 0.98 | 1.22 | 0 | 3 | 8/38 |
| B foe, kit only (no mods) | 0.62 | 1.00 | 1.19 | – | – | – |
| B foe, probe=ranks | 0.62 | 1.00 | 1.19 | 0 | 3 | 7/38 |
| engine's own spread per foe (12 dealt versions) | 0.89 (median p10) | 1.00 | 1.08 (median p90) | – | – | – |

- **On average B is priced right (median 1.00), but its spread is about 3× the engine's own** (p10-p90 width 0.60 vs about 0.19). The probe choice does not change this.
- **Low outliers are support roles stripped of damage:** C05 Guard 0.45±0.09 (Taunt, Guard Ally, Stun Bash; no plain hit), C03 Marker 0.52±0.10 and C06 Marker 0.53±0.11 (Mark + debuffs only), C08 Marker 0.62 / Payoff 0.64, C12 Guard 0.72, C01 Healer 0.75.
- **High end: damage roles maxed.** 5 of 7 Bruisers got Heavy Strike + Cleave (1.18-1.28, each beyond the dealt max). C02 Polearm Striker 1.25±0.13.
- Mods: 8 of 8 slots used (Brutal 3, Armored 2, Warded, Mender, Commander), all legal. With mods vs kit only, the medians are 0.98 vs 1.00, so mod picks add no bias.
- **Pack level:** B pack ÷ the same roles and stars engine-dealt is **0.74-1.17** (CI about ±0.1). B pack ÷ arm A's pack is **0.27-3.48**. B's listed threat runs 2.4-6.6 against a budget of 4 (C02: a 4★ **Brute**, 4.4 threat alone, where A's 4★ slot was a Healer; C05: Guard 2★ + Bruiser 1★, 2.4). **The danger is in role choice, not kit choice.** The prompt fixed counts and stars but not the budget, and role threat varies 0.5-2.2× per star.
- Win from a 25% start, worst B packs: C08 60% vs the same roles dealt 88% and A 63%; C02 68% vs 55% / 100%.

## 3. Repetition across the 12 contexts
| | A (engine-dealt) | B (AI-composed) |
|---|---|---|
| distinct kits / foes | 31/38 | 31/38 |
| abilities per foe | 2.8 | **2.3** (mostly the minimum 2-3) |
| most repeated kit | 2× (Prey Shot+Prey Strike; Slam+Stomp) | **5×: Bruiser = Heavy Strike + Cleave** |
| roles used | 11 (Skirmisher, Payoff, Marker, Bruiser, Striker 5 each) | 10; **Bruiser 7, Striker 6, never Summoner or Fodder** |
| pack shape | varied fronts (Payoff, Skirmisher, Bruiser, Brute, Guard) | **11/12 open with Guard/Bruiser/Brute**, then a shooter, healer or horror behind |
| Marker+Payoff packs | 5 | 4 |
| boss rules | dealt, all 7 used | all 7 used, ≤2 each (evenly spread on purpose) |
| top words in ability names | sweep 9, slam 6 | **sweep 18**, slam 8, smash 6 |

B does not repeat a whole pack, but it converges on a template: a melee front, a ranged back, and the strongest standard attacks. It reaches for more skills (52 distinct abilities in 89 picks, many off-pool), so its variety comes from the premise and not from roles.

## 4. Arm A rename fidelity (150 ability names: 108 foe + 42 boss)
No name contradicts its effect and none is missing. About 12 names (8%) imply something the ability doesn't have. They fall into two classes:
- **Premise words that are also game words** (damage type or status): Cinder Spit (Physical; the "ember" look comes from the Volatile mod), Frost Arc Sweep / Ice-Shatter Stomp / Frostbitten Jab / Jagged Frost Nick (all Physical, no Chilled), Acid Spray (Poison). B shows the same class: "Burn and Bind" is a *cure*, and Frost-Rimed Slash is Physical.
- **Area, status or verb words on a different effect:** Chalk Dust Cloud and Acid Spray (single target), Quake Stamp / Tremor Stomp (single-target stun), Silence the Weakest (no silence; lowest-HP hit), Crushing Embrace (no grapple), Draining Cut (Weakened, not a drain), Drillmaster's Command (stress + Slowed on mercs, not an ally buff).
- Good fidelity: looks carry the mods (Wick-Tender "feeding warm wax to the wounded" = Mender; Frost Squire "unmoved by blows" = Steadfast). Every stun, mark, heal, bleed and step move got a readable name.

## 5. Confounds and caveats
- **The probe strands slot-fit kits.** When the front foe dies the line collapses, and B's kits (fitted to the rank each foe stands in) fall back to the weak swing. Example: the C01 Striker made 109 fallback swings in 40 fights; 11 B foes leaned on the fallback. probe=ranks lowers that count to 7 without moving the ratios. The fallback counts are B-only; the dealt kits' counts weren't logged.
- The probe tests 2 copies of one foe, not the pack. The pack rows cover synergy (m=40, K=12, paired).
- **Arm A wasn't shown the rule moves Doom, Big Shot and Frenzied Sweep to name** (they are engine-internal). B named them, but `blind` renders neither arm's version, so the blind stays symmetric.
- **Tells for the blind judge:** A foes carry about 0.5 more abilities each, and 10% of A's abilities are visibly unusable from where the foe stands. Judges should score names and readability, not kit coherence; kit coherence is a finding about the dealer (below).
- One writer run per arm (single sample of Sonnet-as-writer). Repetition and bias patterns are from n=12 contexts.

## Principles this speaks to
1. **The engine owns the budget; the AI may own the kit.** Kit choice inside a fixed role and star stays priced (median 1.00, 0 foes over 1.5×). Role choice broke the budget by up to 1.6×. If the AI composes, the engine prices the result (threat from the built foe) and fits it to the budget. It never takes a role table at face value.
2. **Every foe keeps one main attack sized to its role.** Left free, the composer maxes damage on damage roles and strips it from setup and protect roles, which pushes both ends past the engine's spread. The dealt kits' "one main attack always" rule is what keeps their spread to ±10%.
3. **A kit covers its slot *and* its role's ranks.** The engine fits kits to the role, so 10% of A's buttons are dead in the slot they land in; that is an engine fix to make: deal to the slot. The AI fits kits to the slot, so its foes are stranded after a shuffle. In DD every enemy has a move for each rank it is likely to reach.
4. **A free composer drifts to a template** (melee front, standard attacks, minimum kit size) and leaves out the odd roles (Summoner, Fodder). The engine's dealt variety is broader on roles and kits; the AI's variety is broader on flavor and skills.
5. **Name rule for writers:** a name uses a damage type, status or area word only when the ability has that effect. This is the one class behind both arms' fidelity slips. The fix is a positive rule, not a list of words.
