# Now

> The status board: live state only, in these four sections, under 10 KB (`rec.mjs check` enforces both). **Rewrite it, never append:** what is done leaves (its record is the decision, the experiment or the commit), deferred ideas go to [future-todo.md](future-todo.md), balance feedback to [balancer-todo.md](balancer-todo.md), working rules to `AGENTS.md`. The board before the 2026-11-18 rewrite: `git show e02a51e4e:docs/NOW.md`.

**Phase:** prototype v5, feature build and **balance and playtest** (tag `v5-playable`). Vision: [vision.md](vision.md); road to Steam Early Access: [grand-plan.md](grand-plan.md). Next free ids: D-1121, E-0408 (list `docs/decisions` and `experiments` in every worktree first; `code/balance-quick` holds drafts D-1011 to D-1013 and E-0374).

## In flight

- **Quest play: built for the designer's playthrough (D-1103 points 160-162; E-0387, D-1107, D-1108), on main.** The full list: E-0387; the one ability system D-1109; hits in steps D-1111 (E-0392: easy, medium, hard packed 12/12, nightmare packed 10/12). Pages: Quest Play (https://claude.ai/artifact/9vTR4x1u9P2BFGgMpFFnka), Foe Archetypes (https://claude.ai/artifact/WBVCxrsRuj9LB9Z81KsYk7), Enemy Mods (https://claude.ai/artifact/PwsoTFfzSgQnbsFKBcdMxG); balance.md R93, R100-R102.

- **Loot playtest 1 and playtest 2** (D-1100 to D-1102): fixed and merged; open items in balancer-todo.md. The auto-player's company still empties on 2-3 of 6 seeds by week 25.

## Next

- **The presentation is designed and approved; the plan is next (D-1103 points 175-197).**
  - **The page:** [design/presentation.md](design/presentation.md), with links to every mock. **The plan:** [design/presentation-plan.md](design/presentation-plan.md).
  - **The order (point 199):** locations, then skill-check places, then the effects system (tried on enemies first). Claude does not look at generated images (point 197); Claude's own gpt-image spend is capped at $2 (point 200).
  - **Now, step 1 (quest locations, with the skill checks folded in):** the Quest Locations page (E-0398, https://claude.ai/artifact/KDdizXRfpkNVwTi889waX1; D-1103 points 199-214).
    - **Done (points 199-249), awaiting the re-roll pick:** E-0398 v34, all 230 LOCATIONs drawn and read; samples https://claude.ai/artifact/St2DH29J34cKsr4B2bmDkW; flags in its `flags.txt`.
    - **Done (points 250-271): unit effects, approved for v5** (E-0399; system https://claude.ai/artifact/TNVFvjzDNunAumXZtJTQWR).
    - **Now (points 287-333): the presentation is in v5** (engine D-1114, stage D-1115, quest player D-1116, board/homecoming D-1117, sound D-1118, battle items shown D-1119), plus the designer's playtest fixes (points 306-331). Each checkout needs its gitignored links: `v5/public/loc`, `v5/public/sound`, `v5/public/img/units/foes/arch` (to /home/irvan/airaider-assets). **Enemy art:** E-0403's 352 normal foe sheets drawn, read and wired (bosses borrow theirs; boss art waits on the designer). **The Prestige ladder's rewards are built** (point 333, E-0406, https://claude.ai/artifact/B6kPRT6k6rLGPeX2Roezpg): a fixed table of 18 potions, 110 Skill XP, 55 gold, 13 raises at the cusps (best skill first) and 12 rares. Re-run E-0406 rewards.mts when the rungs are re-applied (the paper has 353 rungs, params 278). Balance: math only, never a bench (point 324); BT-020/021: the auto-player never builds the Warehouse or packs items. E-0401 waits on the dragon pick.

- **Factions: the system is designed (D-1103 pts 342-411); roster non-name data redrafted for review (pt 411), names later. Then loot tables, Relationships, World Map, Events.** Factions page (https://claude.ai/artifact/QztaQRoBSBiGsmb7xiwtLk): factions with favours and own loot table; ladder, two lanes; faction-or-not roll per deal, weight 1-4 by tier; weird mod: -40% damage, X (skill or race) hits x4. E-0404 hosts await review.

- **v5 is the final prototype (D-1103 point 334).** What is left in it: factions, relationships, the world map, then the events rebalancing (point 342), then a final balance pass. The real game's frame and reminders: the Final Game Blueprint (docs/design/final-game.artifact.html, https://claude.ai/artifact/DG8pxWvjQD1NGC1St7ysiJ). Core idea pools (linked in docs/README.md): Relationships, Factions, World Map, Events (point 337).

- **First: the loot and values rework,** step by step per [design/loot-and-values-plan.md](design/loot-and-values-plan.md).

1. **The auto-player against the paper's opening (D-1079):** it sits at Lv 2 for 30 weeks on six seeds (Morale: a second need building waits on gold); set the paper walkthrough beside it week by week and fix the habits; two policy-winter tests are skipped for it. **The designer's playtest of a NEW GAME** goes on meanwhile. After it, debug the auto-player's lag (seed 3 about a level behind the paper at week 15; the designer: "you can debug the lag once you done balancing and i playtest it").
2. **Then step 2** (only when the designer says): the fast simulation on the key table, E-0372's quest-mod misses, BT-015 to BT-018, the 71 skipped tests.
3. **Then feature completion.**

## Waiting on the designer

- **The quest-play playthrough, then these (balance.md section 6, points 5-9):** (5) `edgeMargin` 0.85, one injury at the balanced squad (the bare edge costs 2-3; Claude's reading of "a slight multiplier"); (6) a failed deterrent eats about all of that margin; (7) a failed reward check lowers the expected pay, outside the table (the auto-player's company empties on 1 of 6 seeds, 2-3 before tonight); (8) the Map fills a fight-pack slot; (9) a dealt line lasts 0.93-0.96 × its length. Also easy's variance, nightmare's Ironclad / Undying losses, and the economy around the new quests (the paper still models one fight a quest and is not re-applied: `--check` 24 keys differ).

- **D-1076 (reserved): should the manpower limit fall when Prestige held falls?** Built but parked uncommitted in the git stash "D-1076 manpower follows held (awaiting designer option)" (manpower.ts, ladder.ts `rungsHeld`). Held swings with the staff on quests (seed 4: 32 -> 14 in a week; seed 3 over the limit 53 of 60 weeks), so the options are: 1 the limit by Prestige capacity with everyone home (Claude's pick), 2 the lowest held of the last weeks, 3 this week's held as asked.

- **The thrall rework's open consequences (E-0378 verdict):** (1) captives come at the recruits' weight, one every 25-30 weeks (the Captive Market's Trafficker now adds one a week for sale): a target "thralls held at each tier's peak" is the designer's to set; (2) the optional thrall company's nodes count in every company's weeks a level.
- **Balance pass 1 questions (E-0376, D-1044):** winter halts food 3 weeks and a tier-1 company cannot bank food (the Mess Hall serves the whole stock), so a merc can leave after the halt: keep it, start it later, or make leaving take a fourth week? A built need building's tier-1 item cannot be switched off: keep? The star cap holds low-star workers' Job skill under their level while the table assumes skill = level. The Broker's work is paid as gold, 10 a WP, at End week (D-1035). Claude's choices with no formula, flagged in the trace: the walkthrough's purchase order and makers, the office at Lv 2, the 10% trait share, `MATERIAL_WEEKS` 3, Prestige staff floored, a quest's goods = what was eaten last week.

- **Upgrade prices read "any of A or B".** The designer, verbatim: "why are the upgrade prices things like \"any of plank or stone\" instead of both?" … "(shelf this, focus on the spech fix first) (but dont forget to this later)". Still printed so (`v5/src/cli/views.ts`).
- **Food and "got none of the goods":** should Food use the same rule as the other needs (D-0546)?
- **The week strip:** does a failed quest show one hurt merc or the whole squad?
- **Art style.** The designer, verbatim: "looking at this, i think our chosen artstyle isnt ideal for this game. the splash art is fine. the non splash art probably wants a differnt style."
- **Listen to the voice sets (E-0365):** men https://claude.ai/artifact/Dh9q9KEx2F6v6XvniwhdSh, women https://claude.ai/artifact/MSUGLiuBYUeMKnTyoEZqNb, thralls https://claude.ai/artifact/T6dhscQLYUpuDwPeuuWpmh.
- **Re-roll picks, by id:** thralls (gallery https://claude.ai/artifact/Kq6doEhhrHS3vjFy91qQRR), frames (E-0213, https://claude.ai/artifact/UfooRLWT5iWWEVJSZjwq2x), skill icons (E-0212). 3 human images show a bare breast; they pass under D-0907 unless the designer says otherwise.
- **The dialogue branch `code/quest-lines`** waits on the designer's read of `experiments/E-0330-*/samples.md` (see below).

Claude's own small debts (not the designer's): with Prestige held below Prestige in use, every cost may read "short of Prestige" (unverified); D-0664's formulas in the open cover buildings only; the GUI check's Reward step still expects the unit card (D-0609); skill names reach the model as game words ("failing Athletics"); rain is still a common recruit remark; the human races never had a browser look or AI samples against their masks (D-0823).

## Branches and worktrees

- `code/balance-quick` (branch only, no worktree): the stopped pass 1, WIP 8765fea16; its simulator is reused, its numbers are not.
- `code/quest-lines` (branch only, b51613b00; D-0751, D-0752, E-0330): built, not merged; main has moved far, so it likely needs a rebuild rather than a merge.
- `fix/inline` (`/home/irvan/airaider-fix`): the merge worktree.
- The v3 reference: tag `v3-final` (check it out in a worktree when needed).
- Cleaned 2026-11-24 (disk): 13 sibling worktrees and 10 merged agent worktrees removed, 12 merged `code/*` branches deleted; a worktree costs ~1.3 GB because `v5/public` art is tracked, so remove each one once merged.
- Cleaned 2026-11-18: 19 merged worktrees and 67 merged branches removed; the old stash kept as tag `archive/stash-night-2026-11-07`; the abandoned v3/v4 scratch diffs of `.claude/worktrees/` saved in `/home/irvan/airaider-old-worktree-patches/`.
