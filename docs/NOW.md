# Now

> The status board. Rewrite it at the end of every working session. History lives in git, decisions and experiments, not here.

**Phase:** prototype v4, **the build** (from 2026-10-24). The brainstorm phase (2026-10-19 to 2026-10-24) is closed and frozen at tag `v4-design-baseline` (D-0198 → D-0202).

**Goal:** test whether the game is fun, and work it into a vibe-coded game; if it succeeds, planning the real game starts (D-0198). **One engine, two UIs** (D-0201): a GUI for the designer, a fast text UI for Claude's playtests, same engine. Claude implements from [design/](design/README.md); the designer plays and rules.

**Final goal: Steam Early Access** (designer, 2026-10-25). The road, its gates and the ordered decision backlog: **[grand-plan.md](grand-plan.md)**. The next phase after v4: refine the design docs until the real game can start.

**Start here:** [design/v4-scope.md](design/v4-scope.md): what v4 builds, what it leaves out, what it owes, what's open, and the log of changes since the baseline.

## Next: build v4 in `v4/`

Claude's plan; each step ends playable as text and playtested by playing. How to run, working calls and status: `v4/NOTES.md`; the build contract: `v4/ARCHITECTURE.md` (D-0208).
0. ✅ **Engine and UI split** (D-0201, D-0208): pure TypeScript engine (`step` + `choices`), a text CLI, a React GUI. Placeholder sprites in three poses (D-0199 → D-0210), on `gpt-image-1.5` medium (D-0209).
1. ✅ **Fight engine:** 267 abilities, foes, D-0206 mods, packs, bosses, statuses, Death's Door; Darkest Dungeon-style fight screen.
2. ✅ **Quest loop:** board, reserve, quest lines, checks, rewards, retreat, wipe, XP.
3. ✅ **The week and the base:** nine buildings, week actions, Training Hall, recruiting, Forge, Mine, Merchant, Prestige and deeds; town, board, road and shop screens.
4. ✅ **AI text:** quest cards, run lines, foe names and flavor picks, recruits, materials, kits on `gpt-6-luna` through a local proxy; offline fallback text; the recruit-skill switch built (AI picks are the default; side-by-side in `v4/test/recruit-switch.md`).
5. ✅ A balance pass on Claude's working numbers (`v4/test/balance/report.md`) and a first-time-player GUI review; tag **`v4-playable`**.
6. **Now: the designer plays** (`cd v4 && npm run gui`, or `npm run gui:lan` to play from another PC on the network at http://<this machine>:5174). Changes made from their play so far (2026-10-25): Sonnet as a second AI text provider (D-0211); ability details and range estimates (D-0212 → D-0214); merc HP grows with level and CON (D-0213), foe hits at the level's expected CON (D-0217); Move Ally without its attack rider (D-0215); material pulls at the Mine (D-0216); attributes shown on skills and abilities (D-0218); ability mods shown (D-0219); rank circles at the top of every ability view (D-0220); **the ability budget** (D-0221 → D-0223, [design/ability-budget.md](design/ability-budget.md)): every card worth 100 points plus its drawbacks, support cards without the attack rider, every skill 10+ cards and all 313 on budget (D-0224, D-0227; E-0019); tokens near 50% (Keen +50% crit, Keen+ a sure crit, Blessed/Cursed ±20 heads, a Cursed foe gives heads instead of missing; D-0226, D-0228 → D-0230); a card's status keeps its kind whatever its element (D-0225); mods priced by the budget (D-0232 → D-0233); HP heals on the way home (D-0234); the AI names each merc's abilities in a second call (D-0235); squads of 4 from Prestige II, Prestige refreshes the board and the Merchant, the Mine digs nothing (D-0236, D-0242); skills level at quest end, capped by merc level (D-0237); dismiss a merc and sound effects (D-0238); states last 3 turns (D-0239); stress relief 12 a stress (D-0240 → D-0241); plain base card names, no adjacent-only targets (D-0243); plain quest hooks; **Prestige tiers II–X come by themselves once the deed is met** (D-0256; III also wants a merc at Lv 3); **Medium quests from IV, Marathons from VII** (D-0260); Prestige is the main chase (D-0257); no magic skill checks (D-0261); having the check skill +8 coins, checks need 6 + ceil(L/2) (D-0262); recruit tickets have levels, recruits join at Lv 1 with the XP (D-0263); **level ups mandatory and free**, other prices ×1.6 (D-0264); harsher below-level XP (D-0265); level curve 1, 2, 4, 6, 9, 13, 20, 40, 80 (D-0267); foes may cheat (D-0268), and spike past the cap when they carry a counter (D-0269: big two-space foes, weak to stuns); **hiring and taking materials free, the Merchant the gold sink with rarer stock each tier, up to 4★, 5★ only from Legendary tiers** (D-0270, D-0273); **from IV at most one Short, every board offers a ticket** (D-0271); real game: tickets the main reward, selling them makes gold (D-0272); **one coin is one point** (D-0255, D-0258, D-0259: each number on a merc card flips round(power × coins), each heads 1 point; ailments flip their own coins, scaled by the hit's power, at least 1); **the third level-up coin is the player's pick of two stats, every level fixed by the merc's seed** (D-0252 → D-0253, to playtest); merc names from lists, not the AI (D-0251, not built yet); crash logging (a crash screen; reports with the save land in `v4/saves/crashes.jsonl`, read them when the designer reports a crash). **the pull ladder** (D-0274: a ticket guarantees its star, then stops with fixed chances 1★ 50 · 1½ 60 · 2 70 · 2½ 52 · 3 70 · 3½ 75 · 4 80 · 4½ 85 · 5 100%; Merchant stock in half stars, 90% 1★ at Tier I, never 5★); **Haiku as a third AI text option** (D-0275, `--provider haiku`, the ✍ choice); **cheap common 1★ recruit tickets** (D-0276: a check can pay one; R(1★) 2.5, one steeper recruit curve, 5★ unchanged; a 1★ ticket ≈ 15% of a week's income, about 0.45 free a week, so 1–2 pulls a week, E-0023). Then:  keep taking the designer's play notes; **the balance pass** (owed item 2: foe power bump from Lv 4, move resistance and a countered spike for big foes, the ×1.6 sink scale, item 16's recovery lever); **the text pass** (v4-scope owed item 3: quest and run texts read samey; merc names from lists, D-0251); then a balance pass from their play (owed item 2) once the open numbers below are ruled.
- **Claude's test servers use port 5199**; never start, stop or kill anything on 5174 or 3211 while the designer may be playing.

Rulings made during the build: a new decision, plus a line in v4-scope's "Changed during v4". Build playtests: E-0018.

## Waiting on the designer

**Play v4** (`cd v4 && npm install && npm run gui`, http://localhost:5174). Then these, none blocking; evidence in E-0018, `v4/test/playtest-step2-3.md` and `v4/test/balance/report.md` (P1–P6):
1. **Long quests can't be won** (a decent auto-player wins ~10–13%): the boss comes after 5–6 fights with no HP back. Boss HP 1.5 → 1 pack (D-0117), a Long line one hallway shorter, or a rest at the `???` node? (P1)
2. **Fights are longer now, squads weaker** (E-0019, after the ability budget): hallway 3.8 rounds, room 4.4, boss 5.8 (was 3.2 / 3.4 / 4.2, the old P2), but Medium wins fell 63% → 48% on the bench (campaign 70% → 37%). Play the new cards first; then give some power back (foe HP or damage) if Medium feels too hard?
3. **First level up at low INT:** 37% of Lv 1 mercs end their first on-level win at 91–97/100 XP. Make the first quest always enough? (P3)
4. **A roster of 8 is out of reach:** gold, not beds, caps it near 5 (income 36–50 gold a week vs a 40-gold ticket plus a 31–85 hire). Cheaper hires or better Short pay? (P4)
5. **Retreat (+20 stress) is now the biggest stress source** (11 a week across the roster after the balance pass). +15 or +10? (P5)
6. **Brutes are nearly gone** from packs at the new pack budget (1%, was 15%); Shorts carry no foe mods. Lower the Brute's threat price, or give rooms more budget? (P6)
7. **Medium dips at Lv 9–10** (bench 49–40% vs 62–64% at Lv 1–8) though hits-to-down is flat (D-0217): foe HP's +1.5% a level (D-0115 → D-0178) outgrows merc damage at the top, so hallways run longer. Lower or drop the slope? (P8)
8. Should the quest preview show each check's pass and fail outcome before departure?
9. Should the board's bottom quest ignore a fresh Lv 1 recruit (about one board slot in five sits 3+ levels under the main squad, so Beneath me hits everyone)?
10. Recruit skills: keep AI-picked (more coherent with background) or engine-picked?
10b. **Merge the shop and quest-planning phases** into one week screen, buildings open whenever no quest runs (Claude recommends; waiting for the go-ahead).
11. **Card ideas that need a new mechanic** (from the card review, not built; "Turn the Dead" rejected by D-0231): Concentration "Recall" (recover a used per-quest card), a self "act again" and a kill that resets the card's own cooldown (the engine skips the user for both). Want any of them?
12. Holy and Alchemy now have no card that gives a plus token (three cards took the base token to stay low rarity). Keep, or make them 3★ with the plus?
13. Carousing: lore says every drink is one use per quest with a hangover after; some drinks are still once a fight. Move them all to per quest (with stronger hangovers to pay for it)?
15. **Grand Plan, Round A** ([grand-plan.md](grand-plan.md)): the v4 verdict and how fights are controlled; the pitch, team and budget; the main chase and run structure; the real-time budget. These unblock everything after.
16. **A boss after 3 fights still kills the squad** (E-0021, on D-0249's lines): Short and every Lv 1–3 line are fine (Short 88%, Medium 60%, Marathon 38% with the healing point), but Medium from Lv 4 (3 fights + boss) and the Marathon from Lv 4 win under 10% for the auto-player. Bosses were over size (fixed: 1 pack, escort 0.5); heal cap raised 15% → 25% for the playtest (a healer squad still wins Medium Lv 5 only ~10% in the sim). Levers: a small heal after each fight (D-0172 removed it), one fewer fight before the boss, a second healing point, or lighter hallways. Claude recommends a small heal after each fight.
18. **A check skill's star does nothing now** (D-0244 took away skill XP): give it an effect, or drop check-skill stars?
14. **Rename the game** (designer, 2026-10-25): now that the structure is settled (squad, quests, base, coins, cards), "airaider" is a working name; pick the real one.

Names stay working until renamed: tokens Empowered, Lingering, Echo, Grievous; states Leech, Steeled, Frostguard, Vengeful; the D-0206 foe mods.

## Notes

- **Lessons ledger** [findings.md](findings.md) (D-0005): cross-check every new idea against it. Its Open list is v4's question list.
- **Records system:** `tools/rec.mjs`, the `records` skill, hooks, and a pre-commit hook. On a fresh clone run `git config core.hooksPath tools/githooks`.
- **Reference sims:** E-0003 `partysim2.mjs`, `skills-mock2/`; E-0004 `halfstar.mjs` (rarity odds); E-0017 `sim.mjs` (stack resistances).
- **v3** is playable at `../airaider-v3` (tag `v3-final`); never reused except through a v4 decision with `sources:`.
