# Now

> The status board. Rewrite it at the end of every working session. History lives in git, decisions and experiments, not here.

**Phase:** prototype v5, **build** (from 2026-11-02; design 2026-10-30 to 2026-11-02). The design decisions are complete (D-0289 to D-0322, all accepted; D-0312 to D-0314 superseded). v4 is done: code frozen at tag `v4-final`, playable in `v4/`; its spec is in [archive/v4/design/](archive/v4/design/README.md) (D-0290).

**Vision:** a turn-based RimWorld, with Song of Syx balancing principles, autobattler combat (Loop Hero-like) and skill checks ([vision.md](vision.md), D-0290). Pitch (D-0289): "Replayable turn-based mercenary squad-building simulator with real-time ai gamemaster. Inspired by Rimworld, Battle Brothers, and Songs of Syx." The itch is squad building by finding better recruits, in one 100+ hour game (~15 minutes a week, ~240 weeks).

**Final goal: Steam Early Access** ([grand-plan.md](grand-plan.md)).

## Where we are (2026-11-03, before a compact)

**`v5-playable` is tagged** (commit `66fbc558`, then NOW.md fixes). How to play: [v5/PLAY.md](../v5/PLAY.md) (`cd v5 && npm run gui` → http://localhost:5175). The designer's plan (2026-11-02): "for balancing u can get it to a decent state after this then ill start playing. after i play i can let you either balance more or ill have some direct feedbacks." So the designer now plays, and then brings more balance work or direct feedback.

## Next task: make the game playable over LAN (designer, 2026-11-03)

The designer: "then i want u to make the game playble over lan". Start here after the compact.
- **What exists:** `npm run gui:lan` (`scripts/gui.mjs --host`) runs Vite with `--host`. The AI proxy (server/main.ts, port 3212) stays local and is reached through Vite's proxy (check `v5/vite.config.ts`).
- **To check:** it binds 0.0.0.0, and the LAN URL is printed. The GUI reaches the AI only through relative URLs (no `localhost:3212` hard-coded in src/web). The proxy rejects nothing from LAN origins. Each browser keeps its own save in localStorage, so export/import is the way to move a save. The firewall needs port 5175 open.
- **What "playable over LAN" may also need:** a production mode (`vite build` + a small static server with the AI proxy on one port) so another machine plays without the dev server. Each browser keeps its own save; there is no shared game.
- **Test it** on port 5199 only: `--host --port 5199`, reached from the machine's LAN IP with curl/Playwright. Never touch 5175/3212 (the designer's own server), 5174/3211 (v4), and never pkill -f. Then update PLAY.md with the LAN steps, and add a decision if a production server is added (`decided-by: claude`).

## How far the balancer has gone (D-0321 metrics, balance.md §2)

The bench is 12 seeds × 240 weeks, offline, played by the auto-player (`npm run -s cli -- bench`). Playtests are 40 weeks by hand in the text UI, by a fresh Opus agent, scored for "good for the designer to play" (D-0323's line: 7/10).

| Round | Record | Main changes | Playtests | Bench lines failing |
|---|---|---|---|---|
| 1–3 | E-0039 | first numbers, goods at the Market, Inn and Market odds | — | several |
| 4–5 | E-0039 | standing Market stock, need goods at the Market | 7/10 (round 6) | gold wall, piles |
| 6–7 | E-0039, E-0042 | D-0324/D-0325 built, the board follows squad strength, even battle mods | 6/10, 6/10 | gold wall 68–90%, stock piles on 6/12 seeds |
| 8 | E-0043 | odds played out (64 runs, HP carried), D-0326 mid-fight Retreat, foe form luck, medium/hard threat 1.1/1.0, Trainees drill battle skills, short goods shared out, Send names what's left at home, fair checks | **7/10, 7/10** | gold wall on 2/12 seeds |
| 9 | E-0044 | D-0329 Market (small stock without a Trader, premium tickets); D-0330 (dimmed upgrades scale only what they unlocked) | — (bench only) | gold wall on 1 of seeds 1–6 (seed 2, 67%) |

- **Quest results now:** easy 100% won, medium 93%, hard 93%; checks pass 49% at mean odds 48%. No seed ever has 3 weeks without progress; Morale-walled 15%; the longest pile is 9 weeks.
- **Open balance problems, ranked (E-0043 playtests, E-0044):**
  1. The board flips between sure and hopeless, mostly on the foes' Weak/Resist.
  2. Squad order outweighs which mercs go, and nothing hints at it.
  3. Injuries pile up faster than one Doctor heals (one injury per 2–3 weeks, 2 Patient slots, Patients re-placed by hand after questing).
  4. Rooms past 12 (Dormitory T3) and planks (Workshop T2 + upgrade) are the real mid-game limit; gold and Prestige pile up from week ~20–32.
  5. Late tier-4 gold costs are the remaining gold wall.
  6. Premium tickets are unmeasured (the auto-player rarely buys them); a premium recruit's level raises its price, not its strength (recruits start at Lv 1).
  7. Chores: Strangers pile up on Unknowns; the header's level cap can show 1 in a hire week.
- **AI text (Sonnet stand-in, 285/290 ok):** catchphrase repeats ("teach me something harder", "a sharper blade"), non-fighters' backstories about swords, drop lines that describe objects as people, a Stranger renamed after the reveal line.
- **Levers already built:** `cli calib` (shown vs real odds), `cli curve` (the fighter curve by week, squad size and difficulty), `cli bench --set k=v`.

## The build (D-0322, D-0323): done

- **B0–B2, stages 1–7** (commits `01599d1a`, `c13db71f`, `66426d1a`, `271e264f`, `4e59422f`): engine, text UI, auto-player, bench, AI layer (E-0040), GUI from the mock (15 screens), 38 building sheets (D-0317).
- **Stage 8, the unit art** (E-0041, D-0327): 384 sheets made once (about $7.10). `v5/scripts/cut-unit-sheets.py` keys, grounds and cuts them at full resolution (the game ships on Steam, not the web) into `v5/public/img/units/` (139 MB). The Leadership faces are placed by hand (`FACE_TOP`). The GUI wiring is in commit `d33162f7`; `test/gui/art.mjs` checks every screen. Art flaws the cutter can't fix: work poses show the top skill's work, not the Job; `catkin-man/roguery`'s splash is clipped; some work cells have walls or a background person.
- **Designer rulings in the build:** D-0324, D-0325 (checks and home work use the attribute bonus), D-0326 (mid-fight Retreat), D-0327 (fixed art set), D-0328 (battle attributes stay), D-0329 (Market small stock, premium tickets). Claude: D-0330.
- **Checks at the tag:** typecheck clean, 279 tests, vite build, GUI scripts (week, retreat, screens, art), a 12-week text smoke.

**Unit art (E-0041, D-0327), for reference.** The sheets are in `experiments/E-0041-…/raw/set/` (gitignored: this machine only). Unit sheets are 2048x1024: the splash fills the left third, and the sprites sit in two rows split 1:1:2 (idle, walk, wide attack; hurt, celebrate, wide work). Foe sheets are a 2x2 grid (idle, walk, attack, hurt). `set.mjs` and `gen.mjs` remake sheets. The contact, samples and specs pages are claude.ai/artifact/1m2DNJFZBhkfGsoZKg634z, claude.ai/artifact/MnuGi3n9sGMUhMVKRtQhwg and claude.ai/artifact/L5gyUgVarYFUm7NAMU3kMn. The designer's art rules are in `prompt.mjs` and memory `character-art-appeal.md`.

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
