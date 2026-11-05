# Now

> The status board. Rewrite it at the end of every working session. History lives in git, decisions and experiments, not here.

**Phase:** prototype v5, **balance and playtest** (built 2026-11-02/03, tagged `v5-playable`; design 2026-10-30 to 2026-11-02). **Agent:** Codex now handles playtest feedback and balancing; shared rules are in `AGENTS.md`. The one-time handover was read and removed on 2026-11-04; lasting context stays here and in the repo rules. The design decisions are complete (D-0289 to D-0322, all accepted; D-0312 to D-0314 superseded). v4 is done: code frozen at tag `v4-final`, playable in `v4/`; its spec is in [archive/v4/design/](archive/v4/design/README.md) (D-0290).

**Vision:** a turn-based RimWorld, with Song of Syx balancing principles, autobattler combat (Loop Hero-like) and skill checks ([vision.md](vision.md), D-0290). Pitch (D-0289): "Replayable turn-based mercenary squad-building simulator with real-time ai gamemaster. Inspired by Rimworld, Battle Brothers, and Songs of Syx." The itch is squad building by finding better recruits, in one 100+ hour game (~15 minutes a week, ~240 weeks).

**Final goal: Steam Early Access** ([grand-plan.md](grand-plan.md)).

## Current (2026-11-05): skills-only / trainer-WP refinement — D-0386 awaits review

**Latest accepted D-0385, full designer quote in record:** **Prisoners sale/preparation only**, no prisoner loans/competitions. **Thralls work**, can train/take thrall contracts. Names now adopted by designer. Unified Training accepted; trainer determines amount using normal **WP**, a trainer-slot expansion brings student capacity, **1 student per staffed trainer, upgradeable to2**. Preparation courses use required WP. Training must NEVER erase innate RNG: no ordinary body/personality traits, talent rerolls or replacement rolled skills. Special trainable qualities separate; Muscular vs innate Strong is the example, exact catalogue/effects pending. Contracts and exclusively prisoner-sale Orders grouping accepted, normal forging/client stock/results batch retained. D-0385 supersedes D-0383; no game code changed.

**Skills-only direction:** remove actor level/character XP/manual actor-level-up; own skill XP and steep talent-star soft caps remain. Morale supports merc skill ceilings, Terror supports thralls; **prisoner Terror is explicitly OPEN**, D-0386 recommends exempt initially. Learned progress retained on support drops. No separate global XP replacement. Item/quest levels are separate, not automatically removed. Attributes/innate identity remain. Exact support/cap behavior and all replacement numbers still to review.

**Current proposal D-0386 (UNREVIEWED), supersedes D-0384:** HP body/CON baseline rather than unit-level growth; foe damage/durability/Power rebase around actual fighting abilities. Wages from permanent trained-skill value, not temporary job/gear. Squad capacity moves to War Room upgrades; healing WP no actor-level multiplier; XP only relevant used/trained skills. Do not silently use max Cooking as a hidden combat level. Existing actor-level formulas/bench are a legacy baseline, not proof new model works. New balancer BT-007 captures dependencies, BT-003/004 still readability/challenge work. No numeric changes or sims.

**Trainer WP proposal:** teaching actors are working mercs/thralls as facility permits, not prisoners. Explicit teacher→1/2-student pairing, no active teacher no usable capacity, no self/cyclic/double assignments. Normal coaching-skill/attributes/facility WP; each student receives derived output (second-student upgrade increases throughput rather than splitting one lesson), skill XP then learner's talent/support limits, no actor XP. Special courses and induction accumulate required WP, one completion per course, no repeating tags. Slots/rates/prices still balance sketches.

**Acquisition accepted/refinement:** persistent quest-board/War Room checklist unlocks on War Room, must incur malus. D-0386 proposes **ticket leanings**, improved odds rather than guaranteed identity/trait/skill profiles, preserving normal other rolls. Initial one active detailed leaning suggested; options unlock by specificity. The affected focused quest sacrifices reward budget at same danger; other board options normal. Show penalty, apply once/no double charge, exact percentages/weights/tier nodes pending. Leaning metadata must affect real engine reveal and persist across save/load; no AI-prose-only guarantees, no current-board reroll. Existing targeting only kinds/named goods atT2, new leanings not built.

**Role/request flow retained:** cheap finite shared prisoner holding, individual thrall cells; new kept captive tickets enter Prisoners, old save workers stay Thralls with cells/jobs/data. Prepare→permanent sale or induction→workforce. Prisoner Orders exclusively buyer/preparation goals, normally multiple weeks; Contracts goods/merc-thrall loans+competitions/relic buyers/normal-forge commissions. Random eligible offers, initial shared counts/one long accepted goal remain sketches. No doubled income due two UI areas. Final preparation results usable for delivery before deadline expiry.

**Engine/AI:** engine all mechanics/WP/XP/innate-vs-learned/roles/leaning weights+malus/forge/payment. AI client PURPOSE/title/flavor in board batch; required actual request/training/induction result flavor in existing weekly report, retain instant-transfer snapshots. No per-lesson/judge/result calls. Commissions normal fee/one roll, retained unassigned finished client gear usable for another order or bound to own unit, never repeat forge or redirect already bound gear. No prompt/model/API calls this turn.

**Actual code read:** roster/index.ts unit level drives trainedLevel, maxHp, wages, XP/level-up; quest/board.ts squad gates/fallback fight level; fight/index.ts Power normalization; base/week.ts patient work requirement. All still shipped today. Pit still grants captive character XP only. All current kept captives need cells; no pool split/new request/training/pref UI implemented. Farming skill is Nature. E-0085 official reference research done earlier; no new outside research/tests/sims/code/save mutation this refinement.

**Canonical docs:** design/requests.md and NEW design/training.md reflect selected D-0385 principles and clearly separate the unreviewed D-0386 detail. D-0379 base families retained. Hosting, relic loans, sponsored expeditions/paid burdens and prisoner loans/competitions rejected. Factions/request ties after v5 FT-006. Exact training tag catalogue not finalized from Docile/Muscular examples.

**Events:** independent GOOD and BAD conditions at the **start of the week**, like Darkest Dungeon town events, starting **around week3–5**, definitely not game start. Exact first week/frequency/effects remain balance/detail choices. RimWorld research is done; Darkest Dungeon town-event research has NOT been done. Do not claim DD-specific effects verified. No new base-raid or permanent-loss system approved by this framing.

**EXACT next sequence:** present D-0386 refinement and STOP for designer review, especially prisoner Terror, unit-level replacement choices, teacher throughput and leaning budget mechanics. Then event list separately (Darkest Dungeon research still due), main assignment UI mock including training pairs/orders/preferences, agreed skills/pools/training/request implementation with CLI/GUI, focused checks, FAST balance including BT-007 and combat pacing, designer playtest. No coding/heavy balance sweep yet.

**Research done E-0082:** docs/reference/rimworld-quests-events.md, roughly2100words, covers Core/all-five-DLC named quest families/subtypes/sites/endings, plus146 source rows across42 storyteller/46 incidental/13world/34Anomaly/11Odyssey entries. Supplements: diseases/condition causers/Disturbing Vision/legacy. Not146 unique mechanics; public-index gaps explicitly marked, no installed-game/Def completeness claim. Official descriptions/community indexes checked; 1.7 unstable engine context checked. collect.py reruns public fetches; snapshots in ignored raw/. The hosting finding is reference history; D-0372 rejects its use here. No models/API calls, game tests/sims or UI/code changes in this research/proposal run.

**Balance handoff BT-005/006:** clear desirable next goals; make gold/goods/tickets wanted by useful purchases; compare net request/service value and consumed goods/time against home work/big quest. Tune skill/preparation difficulty, teacher/student throughput, skill-support ceilings, costly acquisition leanings, reward budgets, holding/workforce caps and wanted purchases together. Gold is one reward, not everything. “Probably stolen” remains unresearched desired-feeling reference.

**Still in flight:** Prestige ladder authorized D-0367; balancer owns regular threshold spacing and small stock rewards (earlier5/8/12 draft withdrawn). First3★ recruit attraction around week2–3; frequent mixed gold/wood/captive tickets D-0366. Main desktop UI must support easy drag assignment between base jobs, quest and services with large portraits and integrated forecast; main UI mock comes AFTER request/event design. Then agreed feature implementation, **fast** balance, designer playtest. Story/context hints after v5; broad achievements open with after-v5 recommendation.

**Already agreed:** remove blanket standing-building Prestige; preserve needs-driven choices; numerical Morale gating and meaningful quest difficulty are the balancer's job after the feature. Normal fights should have fewer readable actions and be shorter than bosses, not sped-up playback. The old full240-week round11 sweep does not override the requested fast pass.

**Combat handoff:** all quests reported near98%; fights reported around60 seconds and unreadable. Explicit request to study actual Loop Hero pacing remains **unfulfilled** and belongs to combat work after this feature stage. Measure simulation seconds, hit/action count and GUI playback separately; Run.tsx currently uses110ms per sim second at1× plus pauses. No accepted target duration, hit budget or new threat values. A quick pass is requested; no full240-week sweep or autonomous heavy multi-agent workflow implied.

**Backlog and sequence:** [future-todo.md](future-todo.md) FT-001 requests (Performance birthday work; captive with traits), FT-002 broad achievement-like objectives, FT-003 weekly modifiers such as double harvests. D-0372 establishes initial optional request/event direction; D-0385 now selects sale-only Prisoners, workforce Thralls, skill/WP training and costly preferences. Events still start around week3–5. Types/variants now saved D-0379 in design/requests.md, skills/trainer/leaning refinement D-0386 awaits review, D-0373 detail pass paused; event list next, main UI afterward. Broad RimWorld research saved E-0082. General achievement placement is now explicitly under discussion in D-0364; recommendation is after v5. FT-004 opening story and FT-005 contextual hints are confirmed after v5. [balancer-todo.md](balancer-todo.md) BT-001–006 is the fast balance handoff. D-0357 ticket/discovery continuity remains separate. Do not silently fold these into the three new features.

**Current code facts:** Morale requirements Lv2=0, Lv3/4=1, Lv5=1.5, Lv6=2, Lv7=3, Lv8=4, Lv9=5, Lv10=8. Gate exists at Lv3 but is weak. Three starting rooms give9 held Prestige; Library construction raises passive baseline to12 before staffed output; staffed T1 Prestige building has10 tier plus work/bonus. Displayed98% can mean all24 initial local fight simulations won via smoothing. These are code reads, not new calibrated outcomes. No gameplay params changed yet.

**Resume files:** **D-0385** (latest accepted corrections/quote), **D-0386** (current UNREVIEWED refinement), design/{requests,training}.md; balancer BT-007 plus001–006; future-todo FT-001/006. D-0383/D-0384 superseded history: do not revive prisoner services, generic free trainee slots, unit-XP dependency, guaranteed profile or free acquisition focus. E-0085 reference research remains. Code baseline roster/index.ts, quest/board.ts, fight/index.ts, base/week.ts, params.ts. Current changes records/proposal only; designer5175/3212 untouched, no agent servers/AI processes/live-save changes. Latest shipped game remains fdc10318.

## Shipped: sparse merc speech and voice profiles

**D-0358 / D-0359 implemented (E-0079).** Quest speech appears above actual mercs in GUI and as attributed 💬 lines in the actual CLI. Engine selects half the encounters rounded up (2/3/3), including final when reached, using hashes independent of gameplay RNG. Each selected encounter keeps setup/result paired: combat/check one before and 1–2 after, solo one each. Check results resolve the actual performer via actor; only the real result branch speaks. Brief interjections such as Ouch! are valid. Short phase fallbacks cover AI off, rejected fields, retreat/wipe and old active saves. Dead participants do not speak; late replies do not rewrite completed nodes.

**D-0361 / E-0081 correction:** designer meant **two personal examples for each character**, beyond the two global style examples. New recruit generation returns speechExamples as two distinct short utterances; both are validated/stored/passed into run dialogue and shown in full GUI/CLI merc details. Shared voiceExamples helper reads a legacy singular speechExample for old saves without fabricating a duplicate. Older one-example profiles stay playable; no backfill calls. Runtime still uses the same recruit/run calls, no gameplay RNG change. Full renders/zero-context audit and 30 AI/dialogue tests/typecheck/build pass; no model/API calls or servers. D-0360/E-0080 fixed the earlier missing example input; D-0361 refines its count to two.

**Voice profiles:** optional speech guidance and two short examples join Persona/Bio in the existing recruit call. Full GUI/CLI merc details show them; compact cards retain unlabelled Bio then Persona. Existing mercs are not regenerated; absent voice fields mean ordinary speech guided by available Persona/traits. New run prompt uses two approved before/after examples and selected node context. No extra runtime calls or rewrite/re-roll/judge gates. Legacy queued narrative requests remain compatible.

**Verification:** 55 focused dialogue/AI/quest tests, typecheck, production build pass (known >500 kB bundle warning only). Actual offline CLI seed179772 completed a week with first fight silent, Athletics setup/actual result speech, final-fight setup/aftermath and reward/report intact. AI-blocked GUI presentation fixtures cover party/solo, 1920×1080, 1366×900, 390px, before and Ouch!/reply aftermath, clipping/overflow and no page errors. Screenshots inspected; edge bubbles are clamped with their tails anchored to speakers, and the banner yields while speech is visible. Existing mid-fight Retreat GUI test passes (cut 8.9s). Old saves gain fallbacks lazily; paired speech/silence checks keep RNG/HP/rewards/results identical. Runtime prompt variants fully rendered and independently field-audited, including terminal check failure. E-0079 makes no model/API calls; designer ports untouched; agent5199 stopped at completion.

**Design approval is settled:** E-0077 authored flow/cadence/examples were approved with “sound good. do allow things like Ouch! etc too.” One short utterance is a maximum; fragments/reactions are valid. E-0078's three model trials are preserved evidence only: 7/8 initial bubbles violated the cap, schema variant passed shape but produced awkward dots/stiff voice. Runtime therefore uses plain schemas plus independent short-utterance field validation/fallbacks, not that restrictive punctuation schema. Live-model voice is still model-dependent; no further generation was run merely to polish the lab.

**Still open, separate task:** D-0357 quest-related ticket/discovery text and meaningful continuity through quest creation/run/reveal. Earlier E-0073 scenery-only wording was rejected. No new ticket wording or discovery schema is approved, and this speech implementation does not claim to solve that gap. Balancer work is now staged after the new-feature proposal/implementation by D-0363; no balance work has begun.

**Writing principles:** Persona adds a behavioral/social hook beyond mechanical traits (Ryekie: acts like a himbo but smart underneath), not adjectives or a compulsory gimmick. Bio introduces life up to now with A/An, omitting current captive/company status. Cards show unlabelled Bio then Persona. Natural reactions and replies should carry facts. A speech habit may be absent; danger/embarrassment can change register. LAH/NIKKE are inspiration, not copied scripts or forced archetype quotas. Keep cheap-model prompts short and positive. The designer now explicitly requests two dialogue examples; ticket instructions remain example-free where requested. Full render + zero-context field audit before evaluating changed prompts; no runtime rerolls/rewrite gates.

**E-0075 completed research/lab:** [reference notes](reference/lah-nikke-dialogue.md) distinguish official introductions from community voice-line translations and NIKKE Chapter 2 transcript. Read several actual exchanges/lines, not only E-0048's archetype census. Two Codex Luna subscription calls (16,610 reported input / 364 output tokens), no API key. A tested wants/reactions; B shortened around asks/warnings/suggestions/complaints and replies, omitting Bio. Both still use forced bones/boots/pay imagery. Full prompts, audits, unedited outputs and offline checks saved. Three ordered scenes and valid cast/word limits pass; quality does not. The designer accepted the authored targets after this study; the failed A/B generated outputs remain failed evidence, not a claim of model reliability. No game code/save edits or servers started.

**Earlier rejected writing:** E-0074 expository exchanges and fixed “for now” speech tag were called cheesy. E-0073 location-only ticket fragments were rejected as irrelevant. Do not revive either as accepted work. E-0075 authored targets are now approved; E-0076 generated lines triggered the one-sentence/before-after refinement; E-0077 authored proposal is approved and implemented via E-0079; E-0078 generated output is evidence only.

**Quest pipeline gap remains:** engine skeleton/rewards → one quest-card AI call chooses deals, names/title/hook and ticket strings → validated fields → departure/run call gets hook/names/node kinds → actual person/item rolls and reveal AI. The run call receives neither ticket text nor its drop-node linkage; recruit request carries `found` but recruit prompt ignores it. No carried discovery scene connects the calls. E-0075's authored scene moments are richer than runtime. A voice instruction does not itself solve continuity. D-0357 still has no approved wording/schema.

**Speech follow-up:** D-0358 speech is shipped and D-0361 requires two personal samples on new profiles. Do not restart its prompt sweep. Current priority is the designer’s read of D-0364 under accepted D-0363 above; D-0357 discovery continuity remains separate.

**Files/IDs:** D-0358 accepted writing/feature; D-0359 technical method; E-0079 README/scripts/full prompt variants/audit/CLI trace. Runtime: engine/quest/dialogue.ts, quest/run.ts, text/ai.ts, types/{quest,text,roster}.ts, params.ts; ai/prompts/{run,recruit}.ts; web/screens/Run.tsx + styles.css, full Merc/Profile; CLI event/merc rendering. New tests: v5/test/dialogue.test.ts. Earlier target E-0077, model evidence E-0078, references E-0075. D-0357 remains proposed.

**Balancer TODO:** [balancer-todo.md](balancer-todo.md), BT-001–004 cover free Prestige, weak early Morale gating, uniform near98% quests and long/unreadable fights. Fast balance is staged after features under D-0363; the old full round-11 sweep is not the current plan. Keep adding playtest feedback there. Designer ports untouched; no agent servers/processes remain.

**D-0355 / E-0071 complete:** desktop Steam is the sizing reference. Shared faces 56px (from 30/36), card portraits 128px (from 88), quest sprite scale 200–300px on a 420–560px stage, work report poses 256×192px (from 96×72), pose previews 96px tall, larger reveal/victory panels; content uses up to 1600px. Surrounding grids follow image sizes, with narrow fallbacks. Existing assets/crops and relative unit heights retained. Actual CLI produced a full quest/reward/report; GUI checks at 1920×1080 and 1366×900 verify sizes and readable layouts, with 390px overflow checks. Quest/report/board desktop screenshots inspected. No image calls or art regeneration.

**D-0356 / E-0072 complete:** upgrade costs were tiny and hidden on fully owned nodes. Every upgrade now has a clear cost line, including locked/owned/maxed. Repeatable nodes show next price; fully owned nodes show their final-copy price under current rules (not a historical receipt). CLI matches. Actual CLI and browser cover owned, available, locked and maxed slot cases; screenshot inspected. Prices/gates unchanged.

**Balancer TODO:** [balancer-todo.md](balancer-todo.md) is the curated home for incoming designer playtest balance feedback. BT-001: early game has far too much Prestige; reconsider the blanket 3 per standing building, especially non-Prestige rooms. Designer explicitly requested record-only: no balance change approved or made. Keep adding feedback there; round-11 work remains deferred.

**Other question answered:** Meet Stranger uses the engine’s numerical rolls and deals; AI chooses allowed work/battle skills and room Style, then writes identity/flavor. Counts/stars/traits/attributes stay engine-owned, starter skills fixed; AI off keeps engine fallback picks.

**Verification:** typecheck and production build pass; known nonblocking bundle-size warning remains. Actual offline CLI and desktop GUI checks pass with AI off and `/ai/` aborted. Agent 5199 stopped; designer ports untouched. No extra unit tests for presentation-only changes.

**Earlier UI work is complete.** D-0358 speech is shipped; D-0357 discovery/ticket continuity remains open above. Full balance round 11 remains backlog until requested.

**D-0354 / E-0070 complete:** Prestige groups now expand into named contributions. Buildings standing starts expanded: Dormitory, Work Yard, War Room and each later building with its own amount. Enabled upgrades list their labels; relics list names and placement; Prestige buildings split into tier/effectiveness, Job work and unique bonus. CLI prints the same itemization. Current and Expected columns remain distinct.

**Snapshot accuracy:** optional `PrestigeState.sourceDetails` records details at the same recount as source totals. A newly built Library has current standing contribution 0 and expected 3, rather than being attributed to the earlier held total. Older saves without details recover standing-building detail only when the stored aggregate covers all buildings present; otherwise current item amounts show a dash until the next recount. Expected detail is available immediately. Economic formulas unchanged.

**Verification:** 83 base/engine/preview tests passed, along with typecheck/build before the power outage. The code survived intact; resumed the interrupted final checks afterward. Actual offline CLI verifies named buildings/upgrades, a placed-relic fixture and Library work/tier/bonus, expected held matching the resolved week, then a new recount recording Library’s standing contribution. Browser verifies default expansion, all named children/amounts, collapse, 1366px/390px fit and no runtime errors; mobile inspected. Agent 5199 stopped, designer ports untouched, no AI spend. Production build retains the known nonblocking 500 kB bundle warning.

**Next:** designer continues playtesting. No unfinished implementation or pending approval; full balance round 11 stays backlog until requested.

**D-0353 / E-0069 complete:** click Prestige in the top bar during planning or Base’s Prestige button for a dedicated source menu. It shows held, in use and free, then current/expected contributions from standing buildings, enabled upgrades, placed relics and contributing Prestige buildings. Current sources match the stored last-recount snapshot; expected sources use the shared home-week forecast. Timing and rounding are explained. CLI: `show prestige` / `[prestige]`; Back returns to board or base. No economic rules changed.

**Verification:** 21 engine/preview tests pass, including navigation from board/base and a pure source breakdown matching resolved held Prestige. Actual offline CLI works before Library and after assigning a Scribe, with expected 32 matching resolution (buildings 12 + Library 20; current held still 9). GUI verifies top-bar and Base entry, exact source rows/totals, Back and 390px fit; mobile inspected; no runtime errors. Typecheck/build pass. Build notes the existing monolithic bundle has crossed Vite’s 500 kB warning threshold (successful build); no unrelated bundling refactor. AI off, designer ports untouched, agent 5199 stopped.

**Next:** designer keeps playtesting and brings feedback. No implementation or approval pending; full balance round 11 stays backlog.

**D-0352 / E-0068 complete:** Farm and Inn no longer start researched. Build Library → research either at its ordinary Prestige cost → build it. Starting built rooms remain Dormitory, Work Yard and War Room. Library stays unlocked/recommended, building Inn still includes its T1 Recruiter slot, and ticket recruitment remains Inn-independent. The cancelled zero-wood/one-wood-Library idea was never implemented: starting wood remains 6 and Library price is unchanged.

**Current saves:** loading removes unused former free Farm/Inn unlocks, but preserves built buildings, paid research and established descendant branches. Refresh/Continue to load the gates. No current playtest save was edited directly. Auto-player now prioritizes researching the newly gated Inn when it needs recruits; its former default priority left it without hires.

**Verification:** 83 relevant base/engine/integration tests pass across the focused runs, including save migration and legal 40-week auto-play walks; actual CLI and browser verify initial Build excludes both rooms and Library research then construction works. Existing Inn slot is included at T1. Typecheck/build pass; browser has no errors; research screenshot inspected. Test server 5199 stopped, designer ports untouched, no AI spend.

**Next:** designer keeps playtesting and brings feedback. No implementation or approval pending; full balance round 11 remains backlog. Historical E-0065’s free Farm/Inn unlock assumptions are superseded by D-0352.

**D-0351 / E-0067 complete:** designer clarified the forecast belongs in Stock’s existing Made / wk and Used / wk columns, not a new Base panel. Those columns now predict this week from current Jobs/upkeep; Net and After sit in the same goods table. Held Prestige change and wages/gold appear above it. Base’s separate forecast panel is removed in both GUI and CLI. The ordinary End week warning remains. D-0351 supersedes D-0350’s placement; its shared engine calculation remains unchanged.

**Verification:** actual offline CLI shows current forecasts even with historical flows deliberately set to 999 made / 888 used. Browser verifies one existing Stock table, current values, live worker-removal update, Base-panel absence and desktop/390px fit; mobile inspected, no browser errors. Typecheck/build pass. No new unit tests for this presentation-only move; E-0066’s 77 relevant tests and real-resolution checks established the unchanged calculation. No AI spend, designer ports untouched, agent 5199 stopped.

**Preview principles retained:** use the same home-resolution hooks on a temporary copy; account for full quest squad absences, targets, recipes, toggles and needs; show held Prestige change rather than an accumulated payout. Reading it changes no save/RNG. Quest rewards and casualties can change the final result.

**Next:** continue designer feedback. No implementation or approval pending; full balance round 11 stays backlog until requested. E-0066’s Base-location checks are historical; use E-0067 for current UI checks.

**D-0349 implemented and verified (E-0065).** New games start with only Dormitory, Work Yard and War Room. Farm and Inn were initially unlocked but unbuilt; D-0352 now requires research first. The Library gets an automatic recommendation on the quest board and base; the base includes a direct Build Library button. The recommendation disappears once built. Building the Inn includes its only Recruiter slot at T1. Recruit tickets can be revealed and hired without an Inn.

**Existing saves:** retain all already-built buildings. Loading a D-0347 save restores its included Recruiter slot, keeps staffing, and removes the obsolete paid-slot node and its Prestige claim. No new starting layout is forced onto an ongoing game. Refresh/Continue to load current rules. Designer ports 5175/3212 untouched; agent test port 5199 stopped.

**Verification:** 158 relevant tests (150 focused plus 8 integration), typecheck, production build, actual offline CLI and desktop/mobile GUI pass. CLI played Library construction, ticket reveal/hire without Inn, T1 Inn construction/staffing and a week yielding an Inn Stranger. Browser checks cover three starting tiles, recommendation/build, 390px fit and hiring without Inn; no browser errors. Strong 4★ wolfkin Two-handed-art seed 179772 is unchanged. No AI spend. E-0064’s ownership-aware idle labels and E-0063’s stock totals remain in place.

**Next:** designer continues playtesting and brings feedback; no unfinished implementation or pending approval. Full balance round 11 remains backlog until requested. D-0347’s T2 Recruiter gate and E-0062/E-0064 Inn fixtures are historical, superseded by D-0349; do not restore that gate.

**D-0348 accepted and implemented:** top bars in GUI and CLI show summed stock units by category. Food first (edible raw/prepared goods), remaining goods by their first producer, essences together; each good counts once. Food is always visible; producer groups appear when built or stocked. GUI hover lists each group's goods; the separate Stock screen retains detail. E-0063 verifies exact sums/rounding, actual CLI header, 1366px/390px GUI and both Inn states. Header controls wrap and app width is constrained to prevent phone overflow. Final build passes; only agent test port 5199 used and stopped; no AI spend. Next: designer plays and brings feedback. The full balance round 11 remains backlog.

**D-0346 accepted and implemented:** designer requests "fix change the 10% bonus from attributes to skill (eg str bonus for athletics) to 5%". Shared `P.roster.skillAttr` is now 0.05 per point from 10, everywhere (work, checks, real/weak abilities, Power, board level, GUI/CLI). Existing mappings and separate 1% attribute effects stay as accepted. Athletics 5 with CON 12 works at 5.5; CON 8 at 4.5. E-0061: 181 base/quest/roster/fight tests, typecheck and actual offline CLI pass. A Berserk test target was extended to let both moves fire. Current spec/examples updated. No generator changes: both current seed batches below remain valid. No task or approval in flight; next is designer playtest feedback.

**E-0060 complete:** designer requested "find 10 more" after reviewing the refreshed wolfkin table. Ten additional distinct Strong 4★ wolfkin male Two-handed-art founders pass full newGame and the actual offline CLI; highest-star ties allowed. Both D-0345 seed batches are current (twenty choices below). No code changes or AI spend. No task or approval in flight; next is designer playtest feedback.

**D-0345 accepted and implemented:** rolled skill slots now use 2/3/4/5/6/7 at 5/55/37/2.7/0.29/0.01%. Designer approved the table ("sounds good"). Mean 3.3831 slots, down from 4.3; one or two battle skills still share one slot, giving 3.7831 actual rolled skills on average and a 2–8 actual range. Default common skills, weak abilities and starter coverage grants are outside the roll budget. Existing mercs retain their skills. E-0059's 100,000 real rolls match; 75 roster/AI tests and typecheck pass. Ten refreshed Strong 4★ wolfkin male Two-handed-art seeds passed full engine and actual CLI checks (see below). No implementation or design approval in flight. Next: designer plays and brings feedback; full balance round 11 remains backlog.

**Caching question answered:** user messages can be cached too; stable prefix reuse matters, not System alone. Quest prompt currently mixes some fixed directions after dynamic data. No cache refactor was requested or made. If pursued, measure actual cache-read tokens first (current transport logs omit separate cache-read counts); keep cheap-model prompts short and preserve the accepted voice/one-call principles.

**D-0344 accepted and implemented:** character cards/reveals now display unlabelled Bio first, Persona underneath, in GUI and CLI. The generation order and prompt remain Persona then Bio. E-0058 verifies shared GUI rendering, the actual CLI, and the old-save Bio-only case; build passes. No AI calls or engine changes. No implementation or approval in flight.

**D-0343 accepted and implemented:** the designer clarified that Persona is not a list of personalities already present in Traits. It adds a distinctive character hook beyond them, e.g. acting like a himbo while actually smart, or treating even flirting as a business negotiation. E-0057 compared two short instructions on four real characters (eight live calls). Chosen instruction: "persona: one specific pattern in how they act or relate to people, adding character beyond the listed traits." All eight passed field checks; selected B yields four useful hooks in the small manual read. Exact runtime-match check, full zero-context prompt audit, 25 focused tests and build pass. Actual examples and comparison are in E-0057 samples/. No implementation or new approval in flight. History retains its A/An life-so-far introduction. D-0342's descriptor-list interpretation is superseded. The designer requested actual generated examples, then `/compact`, clarifying: "not losing data sry, losing principles". Next: resume as the playtest-feedback agent; the designer plays and brings feedback. Balance round 11 stays backlog until requested.

### Principles to carry forward

- **Designer examples define the target.** Agree on a few ideal texts before tuning prompts. The designer accepted the paired examples as sufficient for v5, including some sameness; ship that bar and use later playtest feedback for refinement. This is now explicit in `AGENTS.md`.
- **Profile meaning and display (D-0339–D-0344).** Persona = temperament, recognizable archetype and individual twist. Bio's target is the character's life up to now, rooted in former trade (accepted D-0341). Persona adds a distinctive character hook beyond the mechanical trait list (D-0343, superseding D-0342); Bio/history keeps an A/An noun-phrase introduction (D-0341). The earlier role/reputation-only interpretation was too narrow. Display Bio then Persona without labels (D-0344); generation stays Persona then Bio. Keep these two purposes distinct. Bio adds identity beyond visible status: "now held captive by the company" repeats a fact already shown by the UI.
- **The archetype's twist matters.** Ryekie-type means a loud/affectionate show-off who is smart underneath, not automatically stupid. Other characters can be selfish cynics without a hidden caring side. Use LAH/NIKKE archetypes as inspiration, not quotas (E-0048). Latest implementation uses existing traits/skills and approved style examples; it adds no new taxonomy or art-table changes.
- **Short prompts for cheap models.** Positive instructions and concrete examples; merge/cut when adding instructions. Render all touched variants and use a zero-context field reader. One call per artifact; validation keeps individual bad fields' fallbacks. No runtime rewrite/judge/retry pipeline.
- **Readability first.** Skill names get individual cells in two columns; battle skills belong in the same Skills list and are marked distinctly. Identity, vitals, abilities, skills and Job are separate card groups.
- **Photos come from splash art.** Large card portraits are 88px. The designer requested a cursory crop check: 26 sampled entries, seven obvious fixes, then stop. Full art audit was not requested; preserve original splash/pose resolution and spend no image credits on crop fixes.
- **Small loops, KISS, record and commit.** Accepted decisions outrank design pages; core design belongs to the designer, implementation details to the agent. GUI and CLI ship together. Preserve the safety/spend/port rules in `AGENTS.md`.

### Shipped this session

- **D-0349 / E-0065:** three starting buildings, Library recommendation, T1 Recruiter included with Inn construction, tickets work without Inn; supersedes D-0347’s old paid slot gate.
- **D-0348 / E-0063:** summed stock category row in both top bars, with hover breakdowns and mobile wrapping.
- **D-0346 / E-0061:** universal skill-attribute factor reduced from 10% to 5% per point; both positive and negative points; shared engine and display.
- **D-0345 / E-0059:** fewer rolled skill slots, mostly 3–4; extremes preserved; refreshed starter seed list.
- **D-0344 / E-0058:** unlabelled Bio then Persona on shared GUI profiles and text cards/reveals. Prompt and generation order unchanged.

- **D-0336 / E-0050:** **Luna (Codex)** and **Sol (Codex)** in GUI and CLI, IDs `codex-luna` / `codex-sol`. Saved ChatGPT subscription login is required, API-key env vars are removed, and both share a two-process queue. Luna API remains the default. Existing Sonnet/Haiku stay available. Tests/labs do not spend the OpenAI key.
- **D-0337 / D-0338 / E-0051:** readable merc cards; all skills in two columns; battle skill markers; larger photos. All 384 face assets were rebuilt from existing splash art. Cursory corrections live in `v5/scripts/cut-unit-sheets.py` (`FACE_CROPS`); `--faces-only` regenerates just portraits. No image generation.
- **D-0343 / E-0057:** Persona adds an individual character concept beyond Traits. Previous descriptor-list direction (D-0342 / E-0056) was rejected and superseded. Bio/history retains its A/An introduction and life-up-to-now purpose.
- **D-0341 / E-0055:** Bio/history uses an A/An noun-phrase introduction. History describes the life they have lived up to now, rooted in their former trade. This replaces the role/reputation-only interpretation; the existing fields and both UIs stay the same.
- **D-0340 / E-0054:** Bio adds information beyond visible UI status. The prompt uses a neutral character introduction and room preference for mercs/captives, with the Bio target subsequently refined to life-so-far history in D-0341. No phrase filter or additional call.
- **D-0339 / E-0053:** recruit call writes `persona` then `bio`, each up to 140 characters. Store Persona in optional `Merc.persona`; Bio in existing `Merc.backstory`. Both display in GUI reveal/card and CLI. Old saves and completed old bios remain usable and are not regenerated.
- **Verification:** typecheck, **25 focused tests**, production build, real CLI and desktop/mobile GUI checks pass. Four live Codex Luna profiles passed engine field validation. Small models can still drift from the specified former trade; no extra semantic verification gate added for v5. Only agent ports 5199/5198 were used; test servers are stopped. Designer ports 5175/3212 untouched. A GUI/proxy restart is needed once to load the added server transport; user has not reported doing it.

### Files to reread on resume

- `AGENTS.md` (shared rules; `CLAUDE.md` points there), this page, and the relevant accepted D-0336–D-0349 records (D-0347 is superseded). Read the live task above before acting. For Recruiter: base `tree.ts`/`rules.ts`/`actions.ts`, `upgradeSave`, E-0062. For stock totals: `engine/stock.ts`, GUI `shell.tsx`, CLI `screen.ts`, E-0063. For attribute scaling: `P.roster.skillAttr`, `effLevel`/`abilityLevel` in roster, E-0061. For skill-count work: `v5/src/engine/params.ts`, `docs/design/mercs.md`, E-0059 scripts/samples.
- `v5/src/ai/prompts/recruit.ts` (current paired prompt); `v5/src/engine/text/ai.ts` (field validation/application); `v5/src/web/ui.tsx` (`Profile`); `v5/src/cli/screens/roster.ts` (text display).
- [E-0053](../experiments/E-0053-v5-paired-persona-and-profile-bio-in-the-recruit-prompt/): current prompt renders, zero-context audit, live profiles, screenshots and rerunnable checks. `samples/live.json` has the initial three profiles; `samples/live-135497.json` has the fresh final-prompt starter. The initial starter mixed former trades and triggered removal of the unrelated Quarryman/Laborer example; keep that limitation in mind when selecting samples.
- [E-0052](../experiments/E-0052-v5-archetype-led-merc-bios-prompt-proposal-lab/): earlier single-field comparisons; these are evidence, not the final paired prompt. [E-0048](../experiments/E-0048-archetype-and-body-type-census-of-live-a-hero-and-nikke/) and E-0041's approved table are the archetype/art sources.

### Playtest seeds

Additional [E-0060](../experiments/E-0060-v5-ten-more-strong-wolfkin-two-handed-starter-seeds/) batch: **123162, 176482, 179772, 183937, 184886, 189140, 201501, 209066, 237955, 248620**. Same requirements, no repeats from any earlier offered list; comparison table in the experiment.

[E-0059](../experiments/E-0059-v5-fewer-rolled-skill-slots-with-rare-extremes/) refreshed and verified **31757, 32388, 52487, 53000, 56458, 57533, 91673, 96699, 101370, 113943** after D-0345: 4★ Strong wolfkin men with the Two-handed portrait; highest-star ties allowed. Skills/stats comparison is in the experiment. The E-0049 list is historical and was replaced after the count change reshuffled rolls. Handover was read and deleted as requested; no replacement handover file was created.

## Where we are (2026-11-03)

**`v5-playable` is tagged** (commit `66fbc558`, then NOW.md fixes). How to play: [v5/PLAY.md](../v5/PLAY.md) (`cd v5 && npm run gui` → http://localhost:5175). The designer's plan (2026-11-02): "for balancing u can get it to a decent state after this then ill start playing. after i play i can let you either balance more or ill have some direct feedbacks." So the designer now plays, and then brings more balance work or direct feedback.

## Latest (2026-11-04): combat and naming built; census done; art table redo done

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

### Done: the E-0041 art redo (the sheets are placeholders)
- **Designer (2026-11-04): "the one that has to be thorough (and i believe is done and you did a good jbo) is the TABLE. the image themself is fine,t herey placeholders. later we get 200$ worth of api credits from openai and we'll redo them all in medium/high".**
- **The table** is E-0041 `table/redo-v2.json`: 12 race-gender tables × 32 skills, giving body type, archetype and twist, clothing and variant, and fur for each. It was approved ("keep frost magic wolf. the rest are ok, you may begin."), and the specs in `specs/` follow it.
- **In the game:** the 186 new low-quality sheets (174 regenerated, 12 new Berserk) are cut into `v5/public/img/units/`. Berserk shows its own sheet now (`ART_PENDING` is empty). The set has cost $8.85 in all.
- **The image check was stopped** at 162 of 186 sheets, with nothing re-rolled. Its partial notes are in E-0041 `raw/image-check-v2.json`, and the recurring failure classes are in the README and findings.md. Use them for the redo.
- **Later: the final-art redo at medium/high,** from the same table and specs, once the OpenAI credits ($200) arrive. Final art made once may use medium/high (D-0209). Price the batch first.
- Gallery of the new sheets: https://claude.ai/artifact/Kznuh7gxJgiionieddtRQQ.

### Still open
- **Balancer:** the auto-player (policy.ts `fitFighters`) should count weak-only mercs by Power; then re-bench with D-0331 to D-0334 in.
- **After that re-bench:** restore `balance-r7.test.ts` "check skills vary" to 3 skills with the top under 50%.
- **The designer plays** and brings feedback. Use the current verified seed list in E-0049 above; the older seed list was replaced after skill changes reshuffled the rolls.

## How far the balancer has gone (D-0321 metrics, balance.md §2)

The bench is 12 seeds × 240 weeks, offline, played by the auto-player (`npm run -s cli -- bench`). Playtests are 40 weeks by hand in the text UI, by a fresh Opus agent, scored for "good for the designer to play" (D-0323's line: 7/10).

| Round | Record | Main changes | Playtests | Bench lines failing |
|---|---|---|---|---|
| 1–3 | E-0039 | first numbers, goods at the Market, Inn and Market odds | — | several |
| 4–5 | E-0039 | standing Market stock, need goods at the Market | 7/10 (round 6) | gold wall, piles |
| 6–7 | E-0039, E-0042 | D-0324/D-0325 built, the board follows squad strength, even battle mods | 6/10, 6/10 | gold wall 68–90%, stock piles on 6/12 seeds |
| 8 | E-0043 | odds played out (64 runs, HP carried), D-0326 mid-fight Retreat, foe form luck, medium/hard threat 1.1/1.0, Trainees drill battle skills, short goods shared out, Send names what's left at home, fair checks | **7/10, 7/10** | gold wall on 2/12 seeds |
| 9 | E-0044 | D-0329 Market (small stock without a Trader, premium tickets); D-0330 (dimmed upgrades scale only what they unlocked) | — (bench only) | gold wall on 1 of seeds 1–6 (seed 2, 67%) |
| 10 | E-0045 | D-0331 founder 4★ and weak abilities | — (bench only) | gold wall on seed 2; a 19-week pile on seed 4 (one-fighter opening) |

The next balance round is 11: weak-only mercs, then D-0331 to D-0334 together. Before trusting that bench:
- Keep the engine's `boardSquad` (`v5/src/engine/quest/board.ts`), the auto-player's `fitFighters` and other `m.battle.length` filters (`v5/src/cli/policy.ts`), and fighter statistics (`v5/src/cli/bench.ts`) in step. They currently favor real battle skills; `power()` already counts weak abilities at half power. Rank by Power so weak-only mercs can fill seats; review any visible change to "Fill the squad" with the designer first.
- Re-bench offline: `cd v5 && npm run -s cli -- bench --seeds 12 --weeks 240`. Record the round, compare the progress metrics in `docs/design/balance.md` §2, and only then restore the "check skills vary" test in `balance-r7.test.ts` to 3 skills with the top under 50%.
- A balance round combines before/after bench evidence with a fresh 40-week text-UI playtest (E-0042/E-0043 templates; current bar 7/10). Check that the auto-player plays changed rules sensibly. `cli calib`, `cli curve` and `cli bench --set k=v` are the existing probes.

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

**Unit art (E-0041, D-0327), for reference.** The sheets are in `experiments/E-0041-…/raw/set/` (gitignored: this machine only). Unit sheets are 2048x1024: the splash fills the left third, and the sprites sit in two rows split 1:1:2 (idle, walk, wide attack; hurt, celebrate, wide work). Foe sheets are a 2x2 grid (idle, walk, attack, hurt). `set.mjs` and `gen.mjs` remake sheets. The contact, samples and specs pages are claude.ai/artifact/1m2DNJFZBhkfGsoZKg634z, claude.ai/artifact/MnuGi3n9sGMUhMVKRtQhwg and claude.ai/artifact/L5gyUgVarYFUm7NAMU3kMn. The designer's art rules are in `prompt.mjs` and `AGENTS.md` "Art rules".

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
- **v4** stays playable (`cd v4 && npm run gui`, http://localhost:5174). Agents' test servers use port 5199. **v3** is at `../airaider-v3` (tag `v3-final`).
