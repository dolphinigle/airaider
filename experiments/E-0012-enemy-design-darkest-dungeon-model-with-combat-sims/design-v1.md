# E-0012 enemy system v1 (Claude's draft to test, 2026-10-23)

The principles first; the numbers are starting points the sims calibrate. Concrete foes appear only as test data. Sources: `research/dd-enemies.md`, `research/elites-mods-bosses.md`, `docs/findings.md`.

## A. Combat principles (both sides)

- **C1 Roles on a line.** A fight is a puzzle of roles on a Darkest Dungeon line. Each foe has one job and the ranks it does it from; the squad answers with roles. Moving a foe out of its ranks takes away its threat (D-0101 gets a job).
- **C2 Choice before the roll; coins set the size, never whether.** No misses (D-0070). Foes never flip, so they are the readable half; the mercs' coins are the drama.
- **C3 Hard by attrition, not spikes.** A regular fight rarely downs a healthy merc; a quest (fights + boss, HP carried) is where squads fail. A fight costs HP and stress that the quest remembers.
- **C4 Every big threat is answerable.** It is telegraphed (shown intent or countdown) or a merc tool counters it (kill first, stun, guard, shield, move, cleanse). No hit without a telegraph above ~40% of a merc's max HP. Stun can't chain.
- **C5 Same rules both sides (D-0070), control capped harder on mercs.** Losing a turn hurts a player more than a foe: foe control lands less often and is rarer per pack.
- **C6 Matchups, not gates.** Resists reduce, never immune. A foe trait can weaken a squad design but never shut it out.
- **C7 Synergy is visible pairs.** Setup + payoff (Mark → payoff, Shocked → big hit, guard + striker) on both sides. The player can read a foe pair and break it.
- **C8 Level keeps the fight's shape.** On-level fights take the same number of hits to kill and to die at Lv 1 and Lv 10; leveling shows as more tools, more stars and easier lower-level content.
- **C9 Team design matters.** A pack asks for at least two different answers (reach + sustain, burst + control).
- **C10 Danger pays.** Higher-star foes give more XP and loot.
- **C11 Every tool works from Lv 1.** A debuff ability that cannot land at skill level 1 is a dead button (the working landing rule; fix it).

## B. Enemy design principles

- **E1 A foe is assembled from fixed, engine-priced parts:** role template + kit (2–4 abilities, rank-gated, one weak any-rank fallback) + family twist + level + star (mods). The AI names and skins; it never writes mechanics (E-0003 finding).
- **E2 One ability vocabulary.** Human-like foes take their kits from the merc battle skills (a Two-handed foe has Heavy Strike and Cleave, with Staggered as its tell). Monsters use foe-only skills written in the same format (Horror: stress; Swarm; Venom; Undeath). Foe version of an ability: fixed damage = power × the foe standard hit.
- **E3 Role grammar** (the roles, not a bestiary):

| role | ranks | HP w | dmg w | speed (Lv 1) | job |
|---|---|---|---|---|---|
| Bruiser | 1–2 | 1.2 | 1.0 | 4 | heavy single hits, a two-foe cleave |
| Guard | 1–2 | 1.6 | 0.6 | 3 | guards / taunts for an ally, a limited stun |
| Skirmisher | 1–3 | 0.7 | 0.9 | 7 | fast, fragile; Bleed, steps |
| Striker | 3–4 | 0.8 | 1.1 | 5 | reaches merc ranks 2–4 (the back line) |
| Caster | 3–4 | 0.8 | 0.7 | 5 | debuffs (Weakened, Exposed, Blinded, Slowed), light area |
| Horror | 2–4 | 0.8 | 0.5 | 5 | stress attacks (single ~8, all ~4) |
| Marker | 2–4 | 0.8 | 0.6 | 6 | Mark + light hit (setup) |
| Payoff | 1–3 | 1.0 | 0.9 (+80% vs Marked) | 4 | cashes the Mark |
| Healer | 3–4 | 0.8 | 0.4 | 5 | heals an ally ~25% HP-w, or Emboldens |
| Summoner | 3–4 | 0.9 | 0.4 | 4 | adds Fodder (cd 3, room permitting) |
| Fodder | any | 0.5 | 0.6 | 5 | filler, summons |
| Brute (size 2) | 1–2 | 3.0 | 1.4 | 2 | big slow hits, a slam on merc 1–2 |

- **E4 Speed trades for HP:** fast foes are fragile, slow foes tanky, so "kill it before it acts" stays possible.
- **E5 Packs from a threat budget** (Battle Brothers): later packs get better roles, not just bigger numbers. Pack rules: at least two roles; at most one stunner, one healer and one Horror per pack (early); a setup role brings its payoff.
- **E6 Foe AI is soft:** weighted ability choice, mostly random targets in reach with soft 2–4× biases (Marked, low HP, the healer). Never perfect focus fire. Big or charged moves show an intent (target + countdown).
- **E7 Stars = rarity.** 1★ normal · 2★ veteran (+HP, +damage, no mod) · 3★ 1 mod · 4★ 2 mods · 5★ 3 mods. HP sits mostly on the star (×1, 1.25, 1.5, 1.9, 2.4), little per mod. The star is shown; XP and loot scale with it.
- **E8 Mods do one thing each,** tagged (`dmg` `def` `heal` `aura` `tempo` `death` `control` `stress` `reward`): at most one `dmg` mod per foe; all damage multipliers on a foe share a cap (×1.6); a mod reduces, never makes immune; auras live on a foe the squad can reach and kill. Priced in threat.
- **E9 Bosses are a super version plus one mechanic.** Super: size 2, 2 actions a round at regular hit size, HP ≈ 2× a full pack, control resisted partly (a stun becomes Slowed half the time), a last-stand buffer against round-1 lucky kills. Mechanic: one pattern from the list (countdown ultimate, summoner, protected core, phase threshold, crew-powered, formation breaker, hostage, mirror of a merc skill). Two or three valid answers each. Shown in the quest preview. A boss can carry stars and mods too.
- **E10 Families are a resist profile + one twist**, both small: Undead (Bleed and Poison 75% reduced, weak to Fire), Beasts (fast, Bleed, weak to Fire), Constructs (Physical defense 30%, weak to Lightning), Cult (stress, Chaos, weak to Physical), Bandits (merc kits, no twist beyond Mark/payoff pairs). Placeholder twists; the sim tests the frame, not these.

## C. The math (calibrated by sim)

- Foe standard HP **H(L) = k_hp × M(L)**, M(L) = a merc's expected 100% hit at level L (measured: about 6 at Lv 1, ~2.2× by Lv 10). Starting k_hp ≈ 2.5 (a weight-1 foe dies to about 2–3 merc attacks; DD: 1.1–1.5 hero hits for a small foe).
- Foe standard hit **F(L) = k_dmg × mercHP(L)**, mercHP(L) the average merc HP at level L (~31 → 43). Starting k_dmg ≈ 0.17 (a merc survives about 6 basic foe hits, as in DD).
- Offense outgrows HP on the merc side (2.2× vs 1.4×), so foe HP grows faster than foe damage.
- Stress: a Horror hit ~8 (single) / ~4 (all) at Lv 1, flat across levels (stress is 0–100 at every level).
- Speed: foe speed bands stay near the merc's DEX heads (5.5 → 7 over a career): +0.15 a level.

## D. Targets (what "hard but winnable, never bullshit" means in numbers)

Designed squad, heuristic player, on level, 4 mercs, quest = 3 fights + boss with HP carried:
- **T1 length:** regular fight 3–5 rounds; boss 6–10.
- **T2 cost:** a regular fight costs 15–35% of squad HP.
- **T3 odds:** regular fight win 93–99%; quest success 60–80%; boss 70–85% when reached.
- **T4 decisions matter:** quest success, heuristic − naive ≥ 30 points; rollout ≥ heuristic.
- **T5 team design matters:** designed − random ≥ 15 points.
- **T6 leveling matters:** 2 levels under → quest success at most half; 2 over → ≥ 90%.
- **T7 never bullshit:** a healthy merc (≥ 70% HP) downed or at Death's Door within one foe round without acting: < 5% of fights; a merc losing 2+ turns in a row to control: < 1%; slogs (> 12 rounds) < 2%; a merc downed in round 1: ~0.
- **T8 stars:** each star step raises threat by a steady price; a 5★ ≈ 2–2.5× a 1★.
- **T9 synergy readable:** against setup + payoff packs, killing or disabling the setup first is what good play does (rollout picks it, and it improves outcomes).

## E. Experiments (flexible)

- **X1 math:** calibrate k_hp, k_dmg so one level-flat formula meets T1–T3 at Lv 1, 3, 5, 8, 10.
- **X2 landing:** the merc → foe status rule from Lv 1 (C11): skill flip ≥ 2 (working) vs ≥ 1 vs attack heads vs resist vs flat chance.
- **X3 foe control on mercs:** fixed chance vs the merc saving by a flip; stun caps; lost turns.
- **X4 stars and mods:** price each mod in threat; find spike mods and combos; check the damage cap.
- **X5 bosses:** a 5★ regular with 3 mods vs super only vs super + each mechanic: T4, T5, T7, variance.
- **X6 kits from merc skills:** engine-dealt foe kits from a role's skill vs a fixed hand kit: threat spread at the same role and weight.
- **X7 pack rules:** rule-built packs vs random packs: spike and slog rates.
- **X8 merc balance:** dominant and dead abilities; buffs that never pay; fixes.
- **X9 intents:** shown intents for big moves vs none: spikes and smart-play gains.
