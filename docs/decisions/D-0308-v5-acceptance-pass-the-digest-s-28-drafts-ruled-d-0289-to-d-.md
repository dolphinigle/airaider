---
id: D-0308
title: v5 acceptance pass: the digest's 28 drafts ruled; D-0289 to D-0307 accepted
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-01
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
amends: [D-0291, D-0301]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []
sources: [archive/v4/design/mercs.md]
---

## Context

Step 1 of the road to the v5 build: the designer accepts the v5 decisions. Claude published a digest (claude.ai/artifact/PsMSRta6oMkZbay5sbBHrA, docs/v5-digest.html): each proposed decision reduced to what it rules now, and 28 of Claude's unruled drafts as numbered questions with a recommendation each; anything that is only a number went to the balancer.

## Decision

**The rule for answers** (designer, 2026-11-01): "the ones that i dont mention means yes i agree with your rec". **The frame:** "lots of unimportant decisions, wtf. we are concerned with prototypeing so we want the core decisions. the details u can just prototyep then we fix as we play". Details are Claude's to decide, prototype and fix in play (KISS, v4's way where v4 solved it).

Rulings (the designer's words in quotes; everything else is Claude's recommendation, accepted by silence or left to Claude):
- **Q1 retreat share:** yes, a retreat keeps what was found plus a share for the fights cleared.
- **Q2, Q3 (Prestige small sources; shortfall overflow), Q7 (opposed pairs):** "obsolete/unimportant"; Claude's recommendation stands as the engine's default.
- **Q4, Q5, Q8, Q13, Q16:** yes (a merc with no battle skill can quest for checks; an ability's level is its skill's; merc XP from quests and work, skill XP from use, XP fills while Morale is short, no decay; captives never become mercs, escape or revolt in v5; captives have no needs, only Terror).
- **Q6 mod count is RNG, as in v4:** "check v4, it should be rng. merc star just skew the rng towards higher stars." The count is rolled (v4: the battle skill's star sets the odds, more at higher stars); the merc's star skews it upward. No AI deal of count + 2 rule beyond v4's.
- **Q9 Skill Star-up:** "defer postgame". After v5.
- **Q10 signature-skill ordering:** "no why do you make things complex for u, check v4." Skill stars are rolled per skill (D-0298's tilted distribution), as in v4; no AI ordering rule.
- **Q11 trait details:** "why the \"at least one upside per merc\"? keep things simple stupid." No guaranteed upside; the trait lists stay Claude's to prototype.
- **Q12:** "no, kiss." No guaranteed starting cook, no fallback skill for checks.
- **Q14 theme:** "more or less, pls check our earlier convo / recorded docs on what is good. ill leave it to you." Claude's call: the theme (AI) sets the Job's title and flavor, 0–2 wanted traits, and the Style the building's relic slot wants; skill, slots and output stay fixed (D-0300, D-0303).
- **Q15, Q17, Q22, Q23, Q24, Q27:** "unimportant" / "whatever". Claude's recommendation stands.
- **Q18 running out:** "design roughly: since we are turn based, u can tell if prestige / stock etc will run out. if so just disallow their usage or something. there should be somewhere tha player can see the goods balance including use and production." A toggle or use that the week's stock (or Prestige) can't cover is not allowed to run; a goods screen shows each good's production and use per week.
- **Q19 spiral dampers:** "no, kiss."
- **Q20 day labor:** "market should replace this \"automated\" thing. no automated purchase. kiss." Day labor is dropped; the Market (goods for gold) replaces it (amends D-0291, D-0301).
- **Q21:** "yes drop it." No goods-for-goods trading building in v5 (amends D-0291).
- **Q25:** "up to u to decide, make sense wins." Claude: the own-good unlock cost applies to raw gatherables only.
- **Q26:** "up to u / balancer / playtesting / self testing." Claude: difficulty set against the roster's Power, the best merc takes a check, the 4th injury kills; tuned in play.
- **Q28:** "yup." Nothing refunds goods or gold; Disable frees only Prestige.

**D-0289, D-0291 to D-0307 are accepted** with these rulings (the digest's protocol: after the answers, the records are marked accepted). Their stale lines (old Consequences, answered open questions) are cleaned in the design pages, not in the records.

## Consequences

- Claude writes the v5 design pages from the accepted records plus this one.
- Next: the designer's gap check for any key design still missing, then the UI mock or Balance.
