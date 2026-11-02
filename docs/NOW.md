# Now

> The status board. Rewrite it at the end of every working session. History lives in git, decisions and experiments, not here.

**Phase:** prototype v5, **build** (from 2026-11-02; design 2026-10-30 to 2026-11-02). The design decisions are complete (D-0289 to D-0322, all accepted; D-0312 to D-0314 superseded). v4 is done: code frozen at tag `v4-final`, playable in `v4/`; its spec is in [archive/v4/design/](archive/v4/design/README.md) (D-0290).

**Vision:** a turn-based RimWorld, with Song of Syx balancing principles, autobattler combat (Loop Hero-like) and skill checks ([vision.md](vision.md), D-0290). Pitch (D-0289): "Replayable turn-based mercenary squad-building simulator with real-time ai gamemaster. Inspired by Rimworld, Battle Brothers, and Songs of Syx." The itch is squad building by finding better recruits, in one 100+ hour game (~15 minutes a week, ~240 weeks).

**Final goal: Steam Early Access** ([grand-plan.md](grand-plan.md)).

## Next: build v5 (D-0322)

Claude builds v5 autonomously in ultracode and balances it until it is good for the designer to play (designer: "code v5, balance proper, until u think its good for me to play"). v4's build rules carry over: a prototype; one engine, two UIs (D-0201); the GUI gamey and from the UI mock (D-0320); a text UI made for an agent; AI modes off, Luna, Sonnet, Haiku. Bring the designer only core design gaps, as proposed decisions; details are Claude's.

- **B0/B1 done (2026-11-02):** handoff check fixed; design pages in [design/](design/README.md) (loop, base, mercs, combat, quests, prestige, ui-ai), each verified against its decisions; no core gaps. The scaffold and data port are in `v5/`.
- **B2 done:** the build plan is **D-0323** (stages 1–8, balance before and after, the `v5-playable` exit check). The machine has 4 cores: about 2 agents at once, heavy commands serial.
- **Stages 1–6 done** (commits `01599d1a`, `c13db71f`): paper balance (E-0038), engine and agent text UI, auto-player and bench, balance rounds 1–3 (E-0039), AI layer (E-0040: Haiku 146/148 ok).
- **Stage 7 done** (commit `66426d1a`): the GUI from the mock (15 screens, Playwright verify, text parity); balance rounds 4–5. **Building sheets done** (commit `271e264f`): all 38 buildings, gpt-image-2 low 2x2 tiers, $0.28 (D-0317), in `v5/public/img/buildings/`.
- **Designer rulings since:** **D-0324** (checks use the skill's attribute, not stars: effective level = skill × (1 + 0.10 × (attr − 10)); a fixed heal after each fight; make-until production targets) and **D-0325** (the attribute bonus is universal, home work too). Both committed.
- **Rounds 6–7, exit bench, audits, smoke done** (commit `4e59422f`, E-0039 done): D-0324/D-0325 built; the board level follows the squad's fighting strength (the designer's "third best fighter" note); even-threat battle mods; check skills vary; tier-2 wood −25%. 248 tests, vite build, Playwright GUI and a text smoke all pass. **Exit bench (12 seeds × 240 weeks):** every pass line holds except two: gold is the wall in 68–90% of blocked weeks (line: ≤60%; 1–30% of it is goods bought at the Market) and stock piles past 10 weeks on 6 of 12 seeds late. Playtest 5 (round 6) scored **7/10**; round 7 is not yet played by hand.
- **Core gaps from the audits, all answered:** (1) gold wall: Claude's reading (Market-bought goods count as a goods wall; built in round 8). (2) need goods stay manual (designer). (3) battle attributes: **D-0328** (designer: "i agree with your pick on battle attributes"), so D-0298's combat effects stay. (4) mid-fight Retreat: **D-0326**, built in round 8. (5) fixed art set: **D-0327**.
- **E-0042 done (commit `83b7081e`): the exit playtests fail the 7/10 line.** Both 40-week round-7 playtests scored 6/10; the Sonnet run passed (304 calls, no errors). Top problem: the fight estimate under-reads a fight's HP cost 1.3–2.3×, so runs shown at 83–96% wipe (likely `P.fight.estimateCal`). Also: fighter-curve cliffs, Morale swings from fighters holding need Jobs, checks that fall back to absent skills. 6 bugs fixed with tests (256 pass).
- **Round 8 done (E-0043, commit `651cb8ce`):** both 40-week playtests score **7/10** (seed 108 offline; seed 109 Sonnet, 285/290 calls ok). The shown odds play the real fight out and match the runs within 2–3 points; D-0326 mid-fight Retreat is built. The exit bench holds every line except gold as the wall on 2 of 12 seeds (late tier-4 costs). Open for later: the board flips on Weak/Resist, squad order outweighs squad choice, healing is slow, rooms and planks are the real limit, gold piles up late, the Trader's stall is a chore.
- **Art cut (commit `78ff5ae7`):** `v5/scripts/cut-unit-sheets.py` keys, crops and writes the whole set at full resolution (the game ships on Steam) to `v5/public/img/units/` (3,024 webp, 149 MB) and `v5/src/web/unit-art.json` (postures, foe keys). The Leadership faces are placed by hand (`FACE_TOP`).
- **Stage 8 done** (commits `9989bf49` art cut, `d33162f7` GUI wiring): the fixed set shows on every screen (D-0327), D-0316 code gone, `test/gui/art.mjs`. A bug the art check exposed is fixed as **D-0330** (`fa9c3cba`: a dimmed upgrade scales only what it unlocked; a shortfall used to switch whole need buildings off, Morale 8 → 0).
- **D-0329 built (E-0044, commit `cecbf3e6`):** without a Trader the stall sells the 1★ recruit, 2 of the week's wares and the tier-1 goods at 5; a Trader opens the full stall and premium tickets (the late gold sink). Bench seeds 1–6: every line but gold as the wall on seed 2 (67%). The auto-player rarely buys premiums, so their price waits on the designer's play.
- **`v5-playable` tagged (2026-11-03).** How to play: `v5/PLAY.md` (`npm run gui` → http://localhost:5175). **Now: the designer plays**, then gives more balance work or direct feedback.
- **The designer's plan (2026-11-02):** "finish generating set. for balancing u can get it to a decent state after this then ill start playing. after i play i can let you either balance more or ill have some direct feedbacks." So: (1) finish the set and check it (failed or bad sheets get re-rolled; show a contact sheet); (2) stage 8: wire the art (crop the splash and six sprites, key out the magenta, scale by `HEIGHTS` and `posture`, attack and work cells about double-wide; mercs and captives by race, gender and top skill, foes by family; remove the D-0316 hire-image code) into `v5/public/img/units/`; (3) balance to a decent state (round 8's playtests ≥ 7/10, else another round); (4) the exit check (typecheck, tests, vite build, Playwright GUI, a text smoke), tag `v5-playable`, and a note to the designer on how to play; (5) the designer plays, then gives more balance work or direct feedback.
- **Small leftovers** (from E-0042): the header's level cap shows the roster's lowest; the run line's paid-vs-banked gap is unexplained; met recruits pile up on Unknowns; AI text repeats catchphrases, every leveling merc asks for "a sharper blade", and drop lines describe objects as people.

**Unit art (E-0041, D-0327): the set is DONE and reviewed** (designer, 2026-11-03: "rest looks good"). All 384 sheets are in `experiments/E-0041-…/raw/set/<race>-<gender>/<skill>.png` (372 units, 2048x1024, a splash on the left third plus six sprites: top row idle, walk, wide attack; bottom row hurt, celebrate, wide work, so each row splits 1:1:2) and `raw/set/foes/<name>.png` (12 foes: **four sprites, no splash**, a 2x2 grid of idle, walk, attack and hurt, each cell half the image wide; designer: "foes dont need splash art"). Magenta background; game crops, keys and scales. `raw/` is gitignored, so the sheets exist only on this machine until copied into `v5/public/`. `manifest.json` holds the costs: about $7.10 in all, a few dozen at medium at the designer's word. `set.mjs` regenerates any missing sheet; `gen.mjs spec <file> <skill>` makes one, with `QUALITY=medium` as an option. Old versions are in `raw/set/_old*`. Contact page: claude.ai/artifact/1m2DNJFZBhkfGsoZKg634z. Samples page: claude.ai/artifact/MnuGi3n9sGMUhMVKRtQhwg. Specs page: claude.ai/artifact/L5gyUgVarYFUm7NAMU3kMn.
- **Rules the designer set while reviewing** (all in `prompt.mjs`, the specs and memory `character-art-appeal.md`):
  - adults only, never childlike;
  - no furry girls (wolfkin women are wolf girls; dragonkin women are dragon girls);
  - at most one hyper-muscular woman per race;
  - no tongue-out;
  - Athletics sheets are sleeveless day-laborer mercs;
  - any other person in a pose is a dark silhouette;
  - every cell is self-contained, with a short effect burst "for example";
  - the splash shows only the character, from a full-body camera distance;
  - low splashes (`posture` kneeling, crouching or sitting) are drawn at the scale where a tall character standing would fill the panel;
  - wide attack and work cells;
  - the whole body, with exactly two arms and two legs.
- **Next: stage 8 wiring, after round 8 is committed.**
  1. Copy the set into `v5/public/img/units/`.
  2. Crop: the splash is the left third; the sprites are 3 per row at a 1:1:2 width split; foes are a 2x2 grid.
  3. Key out the magenta with a tolerance (backgrounds drift to about 245,20,230).
  4. Scale the splash by `HEIGHTS` and `posture` (kneeling or crouching about 2/3, sitting about 1/2).
  5. A merc or captive shows its race, gender and top-skill sheet; foes go by family and kind, mirrored to face left.
  6. The game draws projectiles and fades effects near cell edges.
  7. Remove the D-0316 hire-image code.
  8. Then the exit check (typecheck, tests, vite build, Playwright GUI, a text smoke), tag `v5-playable`, and a note to the designer on how to play. The designer then plays, and gives more balance work or direct feedback.

**Build notes** (where the decisions leave a reading to Claude; the handoff check found these):
- **Balance is measured by progress, not a schedule (D-0321).** It replaces D-0302's plan to check the 1.2–1.35 band over the reference path: the metrics are weeks with no progress, the gap to the next goal, and whether XP, Morale and Prestige stay in step. D-0302's band, D-0297's +20% a level and D-0306's 85–115%/s are starting sketches.
- **The exit check for `v5-playable`** is set in B2 from D-0321's metrics: auto-played seeds over many weeks with no no-progress weeks and XP, Morale and Prestige in step, plus Claude's own full text playtest that feels good and hard.
- **AI modes:** off is the engine's own deals plus fallback text (D-0208, v4's `AiMode = 'off' | Provider`). The built game defaults to Luna (D-0275); tests, labs and balance runs use off or the Claude stand-ins, never the OpenAI key.
- **The engine stays pure (D-0208):** it builds the AI requests with their fallback and validates the replies; the transport stays outside it. D-0322's "the engine holds every AI request" means this.
- **Gear never sells once forged (D-0304);** D-0320's Market "gear" is the unforged material.
- **War Room targeting is a guarantee (D-0305 rule 4):** one quest on next week's board carries the wanted drop inside its budget. The balancer sets how much the targeted drop costs of the budget (D-0305's "targeting chance" is stale).
- **Foe art** uses D-0319's call (gpt-image-2 low, 2048x1024, splash plus six poses), one normal and one boss sheet per family; D-0310's gpt-image-1-mini line is replaced (record it in B2).
- **The mock images** live in [img/](img/) next to [ui-mock.html](ui-mock.html). The repo copies of every page are the source; republish them to their artifact URLs.

## Design summary (all accepted)

- **Loop and core:** D-0289 (loop, quests as the oomph, pitch, tickets, Path of Exile), D-0290 (v5 start), D-0291 (base, Morale, levels to 20, work skills, roster), D-0292 (Prestige: a held level that research spends). Paper tests E-0025 to E-0028.
- **Combat:** D-0293 to D-0297, D-0306 (two core abilities a merc, cooldowns, battle mods with answers, the ramp, the 100%/s budget; 44 abilities on [battle-abilities.html](battle-abilities.html)); sim E-0029. Foes: D-0310, D-0315.
- **Mercs, captives, relics:** D-0298 (merc card), D-0299 (captives with Terror; relics: Type, subtype, star, level, Craftsmanship, Skill/Element/Style).
- **Buildings and goods:** D-0300 (39 cards, five tiers, tier 5 after v5), D-0301 (goods; only relics and captives sell), D-0302 (work points, split baskets), D-0303 (the building card); the ledger is [production-chains.html](production-chains.html) (71 goods).
- **Tickets and gear:** D-0304. **Quests:** D-0305 (value budget, easy/medium/hard, 0 HP = 1 injury, 4th kills, auto-resolve, Retreat). **Research:** D-0307 ([research-mock.html](research-mock.html)). **Unmet needs:** nobody leaves; low Morale caps skills; gold can go negative (D-0298).
- **Gap check, UI, art:** D-0309 (gap check), D-0311 (Live A Hero-like style), D-0316 (images on hire or keep), D-0317 (base grid, building sheets), D-0318 (Dormitory and Captive Quarters grids), D-0319 (character sheets), D-0320 (15 screens, the weekly path Quest board → Base grid (End week) → Quest run → Reward → Base report; [ui-mock.html](ui-mock.html)).
- **Balance and build:** D-0321 (principles), D-0322 (the build).

**Balance backlog:** the quest value budget, its goods discount and Unknown prices (v4 as a start), the Market markup and seed amounts, the targeted drop's cost (D-0305); recruit ticket odds (D-0289, D-0300); fractional skill levels from gear (about +3 at 5★; D-0304, D-0298); forge odds and gold cost; gear mod counts (v4's odds, no 0-mod pieces); amounts, prices, room and cell counts, Job shares per tier (about 1/3–1/2, 2/3, all); captives around tier 2; split baskets and the WP-to-gold peg (D-0302, D-0321); D-0298's Balance line; E-0029's combat issues (uneven battle mods, area in 3-foe fights, Thorns, Boss).

**After v5:** tier 5 (postgame) for every building and need (D-0303); scouting by region; a memorial for dead mercs; building specials beyond the essentials; the AI game master; AI-chosen materials; evolving stories; relationships.

## Notes

- **Pages:** digest claude.ai/artifact/PsMSRta6oMkZbay5sbBHrA ([v5-digest.html](v5-digest.html)); research mock claude.ai/artifact/Hfuo9RdbQRkyz3jCXAkiep; abilities claude.ai/artifact/J6h4ch9z6ekzZHaDgiyL1g; ledger claude.ai/artifact/Lvj5kjWmbtN85Yg2YMHoZq; UI mock claude.ai/artifact/Go5S8KKqys9GzEgaSt8gAv. The repo copy in `docs/` is the source.
- **Lessons ledger** [findings.md](findings.md) (D-0005): cross-check every v5 idea against it; v4's lessons are there.
- **Records system:** `tools/rec.mjs`, the `records` skill, hooks, and a pre-commit hook. On a fresh clone run `git config core.hooksPath tools/githooks`.
- **v4** stays playable (`cd v4 && npm run gui`, http://localhost:5174). Claude's test servers use port 5199. **v3** is at `../airaider-v3` (tag `v3-final`).
