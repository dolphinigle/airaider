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
- **Open for the designer (core gaps the audits raised):** (1) gold wall: left to Claude ("its up to u"): Market-bought goods count as a goods wall in the ≤60% line (Claude's reading, balance.md). (2) need goods stay manual (designer: "keep it manual. i think with player agency itll be fine"). (3) battle attributes: the designer asked "if same rule wont it make STR etc overloaded since battle skills are mostly that?"; Claude answered yes and offered: keep combat's D-0298 effects (Claude's pick) or a small 3%-a-point battle scale (STR 15 = +15% damage). **Awaiting the designer's pick.** (4) mid-fight Retreat cuts the fight: **D-0326** accepted, to build after the playtests. (5) the fixed art set replacing D-0316/D-0319's per-hire images: the decision record waits on the E-0041 specs.
- **RUNNING at compact:** workflow `wf_e7f29f60-cb5` (E-0042; journal `~/.claude/projects/-home-irvan-airaider/6c93706d-dca2-4574-8e43-c779fa62031f/subagents/workflows/wf_e7f29f60-cb5/journal.jsonl`): playtest 6 (seed 106, offline) then playtest 7 (seed 107, `--ai sonnet`), 40+ weeks each; they may fix small bugs, uncommitted. When done: read, typecheck + tests, commit, close E-0042.
- **Next for v5 (D-0323 exit):** build D-0326 and the gold-wall metric reading, re-run the exit bench, then stage 8: wire the unit art into the GUI, foe sheets, the exit check, tag `v5-playable`, a note to the designer.

**Unit art side job (E-0041; designer: "this is side job, the main thing is still impl prototype v5"):**
- Direction (designer): a **fixed art set**, one sheet per race × gender × top skill (6 × 2 × 31 = 372) plus 12 foe sheets; a merc uses the sheet of its highest-star skill. Replaces D-0316's per-hire generation: **write the decision record** once the specs are accepted. Low quality for now (medium ~$14 for the set).
- **DON'T generate images until the designer says so.**
- Template (`prompt.mjs`): D-0319's style line word for word, plus the inked **Rendering** line (run 11 C, designer: "yup third one is great"); a full-body, dynamic splash with the face visible (no light streaks); sprites face right; torn clothes on the hurt sprite only; "kemono (furry)" and a Scales line for anthro dragons only. Who is furry: wolfkin men and women ("bara furry build" wording, never "fully furred"); dragonkin men are anthro dragons (Giansar, the Red Prince); dragonkin women are dragon girls (humanoid); catkin and orcs never. Heights: the game crops each splash and scales it by `HEIGHTS` (the model ignores asked heights).
- The table (`table/*.json`, page claude.ai/artifact/5bpd4upfmQJSqgtGRGMc5R) is weighted for hotness by research (`research/archetypes.json`, `research/quotas.json`), with rare types at 1 row each; the designer: "looks pretty good". Five sample units (`units.mjs`, page claude.ai/artifact/PWoCKXfyrvPj8LuTww1nWT, runs 12–16).
- **Full specs done** for all 384 sheets (`specs/*.json`, page claude.ai/artifact/L5gyUgVarYFUm7NAMU3kMn, built by `specs-page.mjs`; commit `f56422b2`), at the four samples' level, reviewed per group; no images. **Next (designer, at compact): "sampling etc"**: generate a sample of the specs on the designer's word (low, ~$0.0075 a sheet; `gen.mjs` must read a spec from `specs/*.json` — today it reads only `units.mjs`; pass `foe` for foes), show them, iterate; then the whole set (~$2.90), the fixed-art-set decision (supersedes D-0316's per-hire images) and stage 8 wiring.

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
