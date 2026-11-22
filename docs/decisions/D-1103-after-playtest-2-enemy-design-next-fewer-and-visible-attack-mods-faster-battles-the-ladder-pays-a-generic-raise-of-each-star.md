---
id: D-1103
title: "After playtest 2: enemy design is next (no OpenAI spend until designed) (images, fewer and visible attack mods, faster battles; offline and online); the ladder pays a generic raise of each star 2★ to 5★ once; the Inn follow-up and the icon re-rolls dropped"
status: accepted
date: 2026-11-22
decided-by: designer
supersedes: []
amends: [D-1100, D-1102]
superseded-by:
evidence: []
sources: []
---

## Context

The designer, after the compact that followed D-1102, verbatim: "compacted. realign yourself. then (1) inn followup ignore. (2) icon reroll ignore. (3) enemy design should be the next one. pls think and propose. in particular key feedbacks right now: (1) enemy images are basically placeholders right now. (2) this ties to abilities, need to be rebalanced and have less mods (eg -1), and in particular the mods have be to rebalanced and made more visible (with icons hoverable etc so players know what they are). battles are still a bit too slow atm. (3) make sur eprestige ladder gives one each of the genreric +1/2 star of each star level from 2* to 5* (all are only once so its fine) -- this is a btw work. (4) pls think and propose enemy design / battle design concepts. in particular, we want offline and online version. pls design for both (the online one that generate enemy images on the fly won't be coded yet but it'll eventually be). (5) put in TODO: for the offline version we probably want multiple different work sprites so that the sprites are more useful on more mercs."

## Decision

1. **The Inn follow-up is dropped for now** (D-1100 point 31: the Inn as the main early hiring source, the recruit weight refit). The designer: "inn followup ignore."
2. **No trait icon re-rolls** (E-0384's candidates stay as drawn). The designer: "icon reroll ignore."
3. **Enemy design is the next work,** with battle design, for an offline version (fixed art) and an online version (enemy images made on the fly; designed now, not coded yet). The designer's feedback:
   - "enemy images are basically placeholders right now";
   - "this ties to abilities, need to be rebalanced and have less mods (eg -1), and in particular the mods have be to rebalanced and made more visible (with icons hoverable etc so players know what they are)": an attack's mod count one lower (the example), the mods rebalanced, each with a hoverable icon;
   - "battles are still a bit too slow atm".
   Claude's proposal: the section below; the designer rules on it (a later record).
4. **The Prestige ladder pays one generic raise (Raise any skill, +½★ up to its star) of each star 2★ to 5★, once each,** in place of a consumable rung's drawn consumable. Built: `P.prestige.ladder.raises`, written by the paper (balance.md R87): each on the first consumable rung paid at or after the reach of the raise's own level (`P.loot.itemLevel` 'raise:generic'), the two Lv 21 raises on the game's last two consumable rungs: rungs 39 (2★), 62 (2½★), 91 (3★), 119 (3½★), 185 (4★), 278 (4½★), 279 (5★). Claude's: "each star level from 2* to 5*" read as the half stars too (seven raises); the 2★ generic raise exists only on the ladder (loot deals 2½★ up), its level the specific 2★'s cap level (9) + 2 as the other generic stars, its rarity a tier under the 2½★'s (Epic). A test (`ladder-raises.test.ts`).
5. **TODO: several work sprites a unit sheet for the offline version** (future-todo.md FT-022).

6. **No OpenAI spend yet: the enemy design is designed first.** The designer, verbatim: "openai: not yet. we will design first."
7. **TODO: events get forecasts and a calendar,** so shortages and the like are predictable (future-todo.md FT-023). The designer, verbatim: "btw add todo later for events to add FORECASTS and CALENDAR so shortages etc are predictable."
8. **The enemy and battle design is about the quest's play, not its rewards; its key design document is the artifact "Quest Play",** https://claude.ai/artifact/9vTR4x1u9P2BFGgMpFFnka (source `docs/design/quest-play.artifact.html`), iterated with the designer as the Quest Rework was. The designer, 2026-11-22, verbatim: "ok first create an artifact that will serve as the key design document for enemy / battle designs. So first, you understand this is ORTHOGONAL to rewards right? quest reward etc is finished, whats not finished is what happens during quest itself, for example, how to make skill checks fun, how to make battles fun to watch, things like that. understand?" Skill checks are in scope with the fights.
9. **The quest's play: keep "no input once the quest is sent"; the work is making the fight satisfying to watch; the mods' problem is presentation, not power.** The designer, 2026-11-22, verbatim: "key concepts to keep: "no input once quest is sent", because we are generating next week behind the scene. -- honestly i think games like Limbus Company also has simple autobattle, but what makes it fun is the fight is satisfying to watch, we are missing that mainly. so its mainly how do we make watching it fun." Then: "so for example, key issue now is say we have a merc that deals fire damage vs a monster weak to fire. its not satisfying because its not shown it being "effective" (or not readable), and lack of animations (eg flame effects)." Then: "same with mods, its not the mod power thats issue, its mostly presentational issues". So the proposal's mod rebalance (point 3 of it) is not the target; whether one fewer mod a star still stands, for readability, is open. Research: E-0385. Quest Play v2 to v3.
10. **The prototype needs the fight's core concept of what makes it satisfying to watch, not its polish.** The designer, 2026-11-22, verbatim: "note that we are in still in prototype v5. we want the core concepts done. For example, right now workplace assignemnt etc doesnt feel satisfying, but im not worried, we can make them look very nice and satisfying once we finish the prototype. for battles, we DONT have the core concept done on how to make them satifsying". So the first job is an idea of what the player watches for, one that works with placeholder art; effects, shake and sound come after the prototype. Quest Play v4.
11. **Event idea, later: Enemy at the Gates** (future-todo.md FT-024). The designer, verbatim: "(btw, add ideas for events: - enemy at gates: one of the quests become a difficult quest that if you do not do have a penalty, eg., cause a bad event to occur the next week)"

## Claude's proposal (point 3; awaiting the designer's rulings)

Problem now: a foe is a name on its family's one sprite, every foe in a fight alike, the battle mods quest-wide and invisible; an attack has up to 5 mods, most +10% and unfelt, emoji icons; a normal fight about 14 s of fight time, about 21 s watched at 1x (a held beat on every hit).

1. **Foes you can read.** A foe is a species: a look plus at most one rule. Eight battle mods move from the quest onto foes (Thorns, Mirrored, Evasive, Ethereal, Vampiric, Venomous, Volatile; Regenerating as a Mender that heals the pack): the rule bites while its carrier lives. Plain foes (no rule) fill the line. Stars, numbers and counters unchanged (poisons already act on the foe hit). Swarm, Single target and Ambush stay fight shapes on the card. Place is part of the rule: walls (Thorns, Ethereal, Evasive) in front, support (Mender, Vampiric) behind (needs reach: Magic, Double Shot, Finishing Shot, bombs), so kill order is a squad choice. Each family deals its own 4-5 rules (the family tells what to bring). Every foe keeps the same HP and hit (variety is look + rule; no new threat formula). Weak / Resist stay.
2. **A boss is a big foe plus one boss rule whose answer is a killable target:** Guardians (two guards in front; half damage to the boss while one lives: hit-all, Cleave, Double Shot), Summoner (a plain foe joins the front every 8 s: burst or hit-all), Totem (a totem behind heals the boss: reach the back), Enrage (below half HP attacks twice as fast: a tough front, burst). Elite mods (nightmare) stay.
3. **Attack mods: one fewer at every star** (the designer's -1: 1★ none ... 5★ 3-4); the list cut to 12 that visibly work, power (Potent, Quick, Keen, Guarded, Evasive) or an answer to a foe rule (Accurate, Warded, Wounding, Cleaving, Focused, Slayer, the element conversion); cut Heavy, Charging, Slow Start. Each mod bigger (about +15% for +10%) so an attack's total mod worth at each star stays (no foe refit), set on paper.
4. **Visible:** a painted icon for every mod and foe rule (the trait-icon recipe) on the attack tile, the squad picker, over the unit on the stage (flashing when it fires), hover for name and numbers; the text UI prints name and one-line rule; the matchup chips say which mod answers which foe.
5. **Speed by playback, not the fight** (no rebalance): the held beat only on a crit, a down, a boss hit or a rule firing; 2x default, remembered; Skip to the result card. Target about 8 s watched a normal fight, 12 s a boss. If still slow: shorter fights in the engine (both sides' damage up together, on paper).
6. **Offline:** a fixed bestiary drawn once: per family 2 plain foes, one foe per rule, 2 bosses, totem and guard props; Unknown borrows from all; about 45 sheets on the merc recipe (about $1 on Batch); names from authored lists, renamed from the premise by the card call with the AI on.
7. **Online (designed, coded later):** the engine deals every rule and number (AI-composed foes broke the threat budget up to 1.6x, E-0012); when a card is dealt a week ahead the card call names each foe and writes one look line showing its rule; the image call draws the sheet on a fixed foe template; the card shows when its art is done, the bestiary's species of that family and rule standing in until then or on failure. Each made foe joins the save's bestiary; new cards reuse a known foe about 2 in 3 (1-3 new sheets a week, about $0.05-0.15); bosses always new, named from the premise. Idea: a boss that wipes the squad returns named and a star stronger until beaten (a nemesis).

Questions put to the designer: (1) mods onto foes as rule species? (2) a boss rule from the short list? (3) one fewer mod a star, 12 mods, each bigger with the total kept, or attacks weaker overall (foes refit)? (4) speed by playback first, or shorter engine fights too? (5) OpenAI spend: answered "not yet", design first (point 6).

## Consequences

- `docs/NOW.md`: the Inn follow-up leaves; enemy design is in flight.
- `--check` clean with R87; 1026 tests pass.
