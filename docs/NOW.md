# Now

> The status board. Rewrite it at the end of every working session. History lives in git, decisions and experiments, not here.

**Phase:** prototype v5, **build** (from 2026-11-02; design 2026-10-30 to 2026-11-02). The design decisions are complete (D-0289 to D-0322, all accepted; D-0312 to D-0314 superseded). v4 is done: code frozen at tag `v4-final`, playable in `v4/`; its spec is in [archive/v4/design/](archive/v4/design/README.md) (D-0290).

**Vision:** a turn-based RimWorld, with Song of Syx balancing principles, autobattler combat (Loop Hero-like) and skill checks ([vision.md](vision.md), D-0290). Pitch (D-0289): "Replayable turn-based mercenary squad-building simulator with real-time ai gamemaster. Inspired by Rimworld, Battle Brothers, and Songs of Syx." The itch is squad building by finding better recruits, in one 100+ hour game (~15 minutes a week, ~240 weeks).

**Final goal: Steam Early Access** ([grand-plan.md](grand-plan.md)).

## Where we are (2026-11-03)

**`v5-playable` is tagged** (commit `66fbc558`, then NOW.md fixes). How to play: [v5/PLAY.md](../v5/PLAY.md) (`cd v5 && npm run gui` → http://localhost:5175). The designer's plan (2026-11-02): "for balancing u can get it to a decent state after this then ill start playing. after i play i can let you either balance more or ill have some direct feedbacks." So the designer now plays, and then brings more balance work or direct feedback.

## Latest (2026-11-04, before a compact): combat and naming built; census done; art table redo running

### Built today (all accepted, committed, 296 tests green)
- **D-0331: one 4★ founder, and weak abilities fill every merc to two.**
  - The founder has 2 real battle skills and stands first. The other 2 starters roll like any recruit, so they can have 0 battle skills.
  - Every merc has exactly 2 abilities. Missing ones are weak, half power (50%/s) and Physical: Quick Strike, Heavy Strike, Random Hits ×2, Two-Foe Attack, Weakening Strike.
  - A weak ability is based on the merc's top (then second) non-battle skill, scales with it and is trained by fights.
- **D-0332: battle skills have attributes.**

  | Attribute | Battle skills |
  |---|---|
  | STR | Two-handed, Polearm, Throwing |
  | DEX | Dual Wield, Single Weapon, Shooting |
  | CON | Weapon and Shield, Unarmed, Berserk |
  | INT | Fire Magic, Frost Magic, Lightning Magic |
  | CHA | Holy Magic, Dark Magic, Animal Companion |

  - The attribute scales the skill's level (+10% a point from 10).
  - STR, DEX and CON keep their tiny 1% fight-wide effects.
  - The merc card lists battle skills in the skills table with a red edge. Specific and common skills are told apart by row colour.
- **D-0333: Berserk** (CON, Physical, no minimum star).
  - Its abilities:
    - Mighty Attack: Strength+ on self;
    - Desperate Attack: below half HP, all its cooldowns run twice as fast;
    - Mighty Bracing Attack: Strength+ and Block+ on self.
  - New tokens: Strength+ (+30% on the next hit) and Block+ (−30% on the next hit taken).
  - E-0047 measured the haste at about 110%/s, in budget.
  - Berserk has no art yet; its mercs fall back to their next skill's sheet.
- **D-0334:** INT gives non-battle skills +1% a point, instead of merc XP.
- **D-0335: ability names come from the move's effect and mods, chosen by the merc's personality.** The abilities call gets name, race, gender and personality, with no trade or backstory. E-0046 is done.
- **GUI:**
  - the AI log, from v4 (🧾 AI log beside the AI menu; `test/gui/ailog.mjs`);
  - bundled Noto Color Emoji (`v5/public/fonts`), because older OS emoji fonts lacked 🪵🪨;
  - Vite's proxy port can be set with `AI_PROXY_PORT`.
- **E-0045 (round 10 bench, D-0331 only):** wins at 99/95/92%. Seed 4 opens slowly with one fighter, giving a 19-week pile.

### Done: E-0048 census and the ideal mix (approved: "looks good")
- **The dashboard** is at claude.ai/artifact/1r9gU6fbNoUwZYDunaCTaD. Its first tab is the ideal mix.
- **The data** is in E-0048 `samples/`:
  - `census.csv`: 369 characters;
  - `ideal-mix.csv`: body, clothing and focus with the designer's multipliers;
  - `ideal-archetypes.csv`: families with per-race weights and **twists**;
  - `ideal-clothing.csv`: clothing **subtypes**;
  - the non-revealing and uniform split JSONs.
- **The designer's changes to the census:**
  - Men's bodies: everything except hunk and bara halved; slender spread over human and kemono; no mature kemono.
  - Men's skintight cut to a third, and costume cut to a fifth for both genders.
  - Non-revealing and uniform outfits split into body-hugging and plain, checked against the art.
  - Men's focus: pecs, arms, bulge, abs and belly. The face is always visible.
  - Women: NIKKE's mix, petite removed. This replaces the older 11/3/2/2/10/4–5 target.
  - Women's thighs and legs halved.
  - Bishop cynic and golden himbo (Ryekie-type) added.
- **Archetypes are a pool, not quotas.** Adapt them to the medieval mercenary setting or drop them (designer: "dont FORCE them"; "goal is to know whats popular and to get ideas on archetypes").
- **The ideal clothing mix:**
  - Men: revealing 23%, skimpy 18%, non-revealing body-hugging 14%, armored 14%, skintight 13%, non-revealing plain 11%, uniform 7% (plain 4, hugging 3), costume 1%.
  - Women: revealing 26%, skintight 23%, skimpy 17%, uniform 19% (plain 11, hugging 8), non-revealing 10% (hugging 6, plain 4), armored 5%, costume 1%.

### In flight: the E-0041 art redo, at step 1–2 of the agreed plan
- **The plan (designer, 2026-11-04): "ok finish part (1) and (2) then ask for me yea is the plan?"**
  1. Finish the image check.
  2. Propose the re-rolls.
  3. Ask the designer, and re-roll only the sheets they pick.
- **Done so far:**
  - The table was approved ("keep frost magic wolf. the rest are ok, you may begin."): 174 regenerated plus 12 new Berserk sheets.
  - The specs were rewritten with the earlier runs' lessons and sexy SFW hurt poses (men's tops burst open; `hurtTears` in `prompt.mjs`).
  - All 186 sheets are generated ($1.75 at low; the set has cost $8.85 in all). The old sheets are in E-0041 `raw/set-v1/`.
  - Gallery of the new sheets: https://claude.ai/artifact/Kznuh7gxJgiionieddtRQQ (built from the scratchpad `gallery/`; the 7 early flags are outlined).
  - Table review page: https://claude.ai/artifact/NE6GzYBvVtMKZh3fQBWNW6 (previous account).
- **Running:** the image check, workflow `wf_c179dc31-00a` (task `wiuqsk77n`). Claude agents only, no OpenAI.
  - It is resumed from cache. The first 48 sheets are done; the run had paused when the first account hit its weekly limit.
  - Its script is `~/.claude/projects/-home-irvan-airaider/6c93706d-dca2-4574-8e43-c779fa62031f/workflows/scripts/unit-art-image-check-wf_05653741-fe7.js`.
  - Its `args.sheets` is `[[key, skill, slug, action], ...]` for every non-keep row of E-0041 `table/redo-v2.json`, in table order (slug = the skill lowercased and hyphenated). To resume: `{scriptPath, resumeFromRunId: "wf_c179dc31-00a", args}`.
  - The output is `{verdicts, confirmed}`. Each verdict gives severity (reroll, minor or ok), the issues and the fix (reroll or spec, plus spec_change). For each sheet flagged reroll, a second agent tries to refute the flag (`confirm.real`).
- **Next, when it finishes:**
  1. Save the output to E-0041 `raw/image-check-v2.json`.
  2. Build a proposal page: every confirmed re-roll with its image, issue and fix (plain re-roll or a spec change), the "minor" ones listed as optional, and the cost (about $0.009 a sheet). Ask the designer to pick.
  3. Also propose the wolfkin-man Berserk, from Claude's own spot-check: a wolf head on a body that reads as skin. It needs a spec fix using the fur lessons.
- **After the designer picks:**
  1. Make the spec changes, then re-roll the picks with `set.mjs` (first move the old sheets to `raw/set-v1/`).
  2. Run `v5/scripts/cut-unit-sheets.py` to put the sheets into the game; Berserk is new.
  3. Write the E-0041 record and a findings entry, then commit.
- **Rules in force:**
  - Image re-rolls are proposed first and never run unasked (designer).
  - The designer said the account's tokens were low (2026-11-04), so keep agent use lean.

#### How it was run (workflow `wf_d3f2aa68-e4e`)
- **The designer's brief:** "start with four rows per entry: body type, archetype (with sub), cltohing (with sub), and whether this needs to be regenned or resue.d iterate over it, dont just "once and done"".
- **The script:** `~/.claude/projects/-home-irvan-airaider/6c93706d-dca2-4574-8e43-c779fa62031f/workflows/scripts/unit-art-table-redo-wf_d3f2aa68-e4e.js`. Resume with `{scriptPath, resumeFromRunId}`.
- **The tables:** 12 (race × gender) × 32 entries: the 31 existing skills plus a new Berserk entry. The quotas are in E-0041 `research/quotas-v2.json`, hit within ±1. The rules are in the script's RULES string and in the E-0041 README's last bullet.
- **Each table goes through:**
  1. an Opus draft, which records each sheet's current look;
  2. a code check;
  3. an Opus critic, which checks keeps against the images;
  4. a reviser, looping to a fixpoint (5 rounds max).
  - Then a cross-table critic, and up to 3 more rounds on the tables it flags.
- **Its output** is `{quotas, tables: {key: {rows, history, converged, remaining, regen, medRegen}}, cross}`.
- **Next:**
  1. Read the result.
  2. Save it to E-0041 (`table/redo-v2.json`, plus `raw/` for the history).
  3. Publish a review page with each entry's four fields (body, archetype + twist, clothing + variant, keep or regen) and the regen count. Flag any unconverged tables and any protected medium sheets marked for regen.
  4. Record the result and commit.
  5. NO images until the designer OKs the tables. After approval, rewrite the specs for the regen rows, price the batch and generate only on the designer's word.
- **Known:** catkin men become furry, so most of the 31 catkin-man sheets regenerate. Wolfkin and catkin men keep at most 2 ears-only entries each.
- **Standing art rules for the table** (all designer; the script's RULES carries them):
  - **Men:** bara and hunk are the majority. Humans have about 10 bara and elves a few. Fewer bare chests, some men clothed, including tight clothes.
  - **Personas:** at most 4 per race and gender.
  - **No petite or childlike characters,** ever. At most 1 hyper-muscular woman per race.
  - **Two-handed women** are graceful katana or nodachi users.
  - **Berserk:**
    - men are battle-crazed hunks with a two-handed weapon or bare hands;
    - dragonkin and wolfkin men fight with claws and fangs;
    - the wolfkin berserker is as skimpy as SFW allows;
    - women are wild variants.
  - **Archetypes to include:**
    - bimbo airhead, genki, gyaru, dandere, dojikko and chuunibyou;
    - ice king and queen;
    - Bishop cynic and heartless sellsword, one per race for men at least;
    - sadistic prince and princess.
  - **Merciless assassin** is not an archetype.
  - **No furry women:** catkin and wolfkin women are cat and wolf girls, dragonkin women are dragon girls.
  - The designer wants it right "so we DONT HAVE TO KEEP REVISITING THIS".
- **Protected medium sheets (21; keep unless a rule forces a change):**
  - human-man Smithing;
  - elf-woman Dual Wield and Frost Magic; elf-man Frost Magic and Athletics;
  - dragonkin-woman Mining, Nature and Roguery; dragonkin-man Two-handed;
  - catkin-woman Lore, Polearm and Single Weapon;
  - wolfkin-man Polearm, Single Weapon, Smithing, Cooking and Doctor;
  - wolfkin-woman Unarmed, Doctor and Negotiation;
  - orc-woman Performance.

  Note: catkin men all regenerate, since they become furry; no catkin man is a protected medium sheet.
- **Files:** the specs are in `experiments/E-0041-*/specs/*.json` and the sheets in `raw/set/<race>-<gender>/<skill>.png`. The review-page builder is `specs-page.mjs`.

### Still open
- **Balancer:** the auto-player (policy.ts `fitFighters`) should count weak-only mercs by Power; then re-bench with D-0331 to D-0334 in.
- **After that re-bench:** restore `balance-r7.test.ts` "check skills vary" to 3 skills with the top under 50%.
- **The designer plays** and brings feedback. Seeds with a 4★ wolfkin man (Strong, Two-handed as his top skill): 47769, 180727, 367595, 398944, 450345, 561108, 135373, 449456, 346135, 189140 (on the code of that time; later skill changes reshuffle them).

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
