---
id: D-1244
title: "Thralls lose Obedience; a captive's conversion is its own Training Pit lesson; Obedience stays for captive selling, capping no skill"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-12-05
decided-by: designer      # D-1103 point 1056; the readings marked "Claude's" below are the build's
supersedes: []
amends: [D-1188, D-1096]
superseded-by:
evidence: []
sources: []
---

## Context

Since D-1096 a captive held a captive-only skill, **Obedience** (Lv 1 when made), trained at the Training Pit by a Trainer on Intimidation. It capped every other skill of the captive, and a thrall kept it as a second cap beside Terror (D-1096 points 21, 24, 33, 48). Since D-1188 a captive became a thrall or a merc by a tick on its Obedience lesson. The Pit's Trainer seat took only mercs holding Intimidation; the Training Ground's became any-hand (D-1103 point 1054).

The designer, verbatim (D-1103 point 1056, 2026-12-05): "i think the obedience mechanic for thralls is not working. Let's remove it. So training pit can either convert a captive to a thrall, or train a skill like training ground for thralls. I think thrallmaster having the CONTROL mechanic is enough use for intimidation. pls display control at the top bar once you start having thralls."

Then: "make-a-thrall requires intimidation merc, but doesnt matter whta the intimdation elvel is. it gives intimidation xp to the trianer"

Asked how a captive is won over as a merc, the designer chose "Keep it, on the Trainer's work" (the same Resistance formula and weeks, the Trainer's work on its best work skill, no Obedience or Intimidation needed). Asked how a captive becomes a thrall, the designer chose "1-week Pit job".

Then, reversing the first reading that Obedience goes from captives too: "wait your'e right. we still want obedience for captives. CAPTIVE SELLING will always have minimum obedience. thes kills are capped at obedience." / "obedience is not exclusively for captive selling only". Then: "so the old mechanic is preserved for CAPTIVE SELLING only." And: "when captive is turned into a thrall, obedience stop mattering, terror and control now is the way for them to level". And, the reason: "yeah the issue with thrall is they have double duty with obedience and terror, whichi s very annoying."

Then: "i think also for captives lets's simplify the system. instead of obedience capping skills, just make every captive request require a certain level of obedience"

Then: "obedience should basically replace intimidation in captives", corrected at once: ""captive never hold intimiation" ok discard that. what i meant is aptive intimidation cannot be trained, same as thralls." And: "it can still be leveld up via skill books" / "skil xp items*".

## Decision

1. **A thrall has no Obedience.** A captive made a thrall drops it; a thrall has no Obedience lesson and no Obedience cap. Its skills are held by Terror alone (its Morale cap), and Terror by Control against Defiance (D-1063). A thrall sent back to the pens is a captive again at a fresh Obedience Lv 1.
2. **Obedience caps no skill, on anyone** (amends D-1096 points 21, 24, 33, 48). A captive keeps Obedience as a skill of its own: Lv 1 when made, trained at the Pit by a Trainer on Intimidation (held to that Trainer's Intimidation, as today), its XP in the captive's price as today.
3. **Every captive request asks Obedience at its level.** A Broker's Hall request at level L asks Obedience L besides its skills and trait; a captive below it does not fill the request (it is listed as near, with what it lacks: "Obedience 1 → 3"). A faction's captive sale (D-1137) asks Obedience at its level too; Claude's: the sale is dealt at a level the picked captive's Obedience already reaches, as its skill level is today, since the one-week offer leaves no time to train. The request's training XP and pay already counted Obedience to L (D-1096 point 30) and stay as they are. Selling at the Captive Market asks no Obedience (it never did).
4. **A captive's conversion is a Pit lesson of its own** (amends D-1188 points 1, 3, 5, 7):
   - **make a thrall:** the Trainer must hold Intimidation, at any level (even 1); it works on Intimidation that week, so its Job XP goes there; the captive becomes a thrall at End week into a free cell (1 week). Refused, with the reason, when the Trainer holds no Intimidation.
   - **win over as a merc:** the old formula and weeks (D-0902, D-1188 point 1: weeks = 1 + 6.25 x (1 - share), refused under 20%), share = the Trainer's work on its best work skill at the Pit / the captive's Resistance (unchanged). Claude's: the best work skill is the highest BASE level among its work skills, ties by the skill list's order; the Trainer works on it and gains its Job XP there. A free Dormitory room at the end.
   - Claude's: while it runs, the conversion is the captive's one Pit lesson: starting it replaces the Pit's other lessons, and a skill or Obedience lesson set for that captive ends it (its progress lost, said on the choice). Stopping it loses the progress; set again with the same Trainer and tick it keeps it. A Trainer away pauses it.
   - The new unit, thrall or merc, drops Obedience and its Pit lessons.
5. **The Pit teaches like the Training Ground.** Its Trainer seat is any-hand (as D-1103 point 1054 made the Training Ground's): any merc sits there and teaches a trainee's held skills it is better at, up to its own level. A captive or a thrall learns its held skills there; a captive also Obedience (on Intimidation). Claude's reading (the coordinator's, with the designer's words naming thralls only): captives keep their skill lessons, so the Broker's Hall route (D-1173) stands.
6. **Captives and thralls never learn Intimidation at the Pit** (D-1096 point 22 kept; the designer: "aptive intimidation cannot be trained, same as thralls"). A captive keeps any Intimidation it holds. A skill XP item still raises a captive's or a thrall's Intimidation ("skil xp items*").
7. **Control on the top bar once there are thralls.** The GUI's top bar shows 🔗 Control / Defiance beside Terror (red when Control is short, the share and what to do in the tip), the text UI's header "🔗 Control N / Defiance M: Terror at P%" (with "(SHORT)"), both hidden with no thrall.
8. **Old saves** (no migration, D-0449): a thrall's leftover Obedience is ignored (no cap, no lesson; back in the pens it starts again at Lv 1); an old converting Obedience lesson reads as a conversion lesson.

## Consequences

- Amends D-1096 (points 21, 24, 33, 48: Obedience no longer caps; a thrall has none; requests ask it) and D-1188 (the tick on the Obedience lesson becomes a lesson of its own; make a thrall needs only some Intimidation; win over reads the Trainer's best work skill). D-1096 point 22 (no Intimidation lessons for captives and thralls) and D-1188's formula, housing, warnings and no-upgrade rule stand.
- Built: `roster/index.ts` (`obedienceOf`, `convertSkill`; the Obedience cap gone from `trainedLevel`, `skillTop`, `xpBar`, `skillCapWhy`, `gainSkillXp`), `roster/convert.ts` (the forecast on the Trainer's skill, `convertTrainer` by kind, the hint, the new unit drops Obedience), `base/training.ts` (the conversion lesson: `convertStatus`, `convertChoices` pp<captive>t<trainer>th / wo, the 'convert' work line, the command), `base/rules.ts` (`workJob`), `data/index.ts` (the Pit's Trainer any-hand), `contracts/broker.ts` (`requestShort`, the Obedience ask), `contracts/index.ts` (the faction sale's Obedience), both UIs (Pens, the lesson bench's conversion card and picks, the requests' ⛓ ask chip, the top bar's Control chip; the CLI's Pit block, header, roster lines), `cli/policy.ts`, `docs/production-chains.html` (ported). Tests: `test/convert.test.ts` (rewritten), `test/thrall-pit.test.ts` (new).
- Paper: no key moves. The request's ask XP already counted Obedience to L. The win-over's work now reads the Trainer's best work skill instead of its Intimidation, so the same Resistance table gives about the same weeks to a hand with an equal skill; the balancer may re-read R-rows on the Pit's conversion.
- design/: captives.md sections 2 to 4, training.md, mercs.md "Captives and thralls", base.md, loop.md, quests.md and forge.md follow this record.
