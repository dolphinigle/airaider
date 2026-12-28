# Epithets (v6)

**The list is settled (2026-12-28, D-1103 points 3265, 3271, 3273, 3280, 3281; FT-159; the rounds: E-0712).** To look at: https://claude.ai/artifact/A2eDGR7ftwvQq5c3vvUZsP. v5 keeps its own ([mercs.md](mercs.md) "Epithets").

An epithet is RARE (the designer): the first of each kind in a playthrough fires an event (FT-150) and counts for the Guild Hall's bonus (FT-149).

| Example name | Deed | How often (a guess) | Who |
|---|---|---|---|
| the Whole Army | Struck down every enemy in a Nightmare boss fight, the boss too | 1 game in 10 | once |
| By a Hair | Beat a Nightmare boss with 1 HP left | 1 game in 10 | once |
| Thunderclap | Felled a Nightmare boss from over half its health with one blow | 1 game in 10 | once |
| Frying Pan | Felled a Nightmare boss without having any fighting skill | 1 game in 10 | once |
| Last Word | Was already down when their poison finished a Nightmare boss | 1 game in 10 | once |
| One Good Arm | Felled a Nightmare boss in melee with a 5★ injury to the arm | 1 game in 10 | once |
| First Day | Won a Nightmare quest in their first week with the company | 1 game in 10 | once |
| Could Have Run | Won a Nightmare quest as a thrall after both mercs beside them were knocked out | 1 game in 10 | once |
| the Brains | Passed all three skill checks of a Nightmare quest by themselves, without any fighting skill | 1 game in 10 | once |
| Against the Odds | Passed a skill check they had a 1% chance to pass | 1 game in 10 | once |
| Lucky Boot | Won a Mythic prize from a skill check | 1 game in 10 | once |
| Butterfingers | Failed three skill checks in one Nightmare quest | 1 game in 10 | once |
| the Rental | Was sent out on loan 50 times | 1 game in 3 | once |
| Never Good at It | Got a skill 3 levels above its natural cap | 1 game in 3 | once |
| Late Bloomer | Came with nothing above 3★ and now has a 5★ skill | 1 game in 3 | anyone |
| Two Thimbles | Reached level 21 in a skill (21 epithets, one for each skill; mercs and thralls get different names) | About 3 a game | anyone |
| the Genius | Reached level 21 in two skills | 1 game in 10 | anyone |
| (their core epithet) | Served the company for twenty years | Most games | anyone |

"Once": only the first person to do it in a playthrough gets it. "Anyone": several people can earn it; only the first brings the event. Level 21 in a skill is 21 epithets, one a skill.

## Names

- **RULE, for the AI and for the written names (the designer, point 3281): the twenty years' epithet is the unit's CORE epithet.** After twenty years it unlocks the name that sums up who they are. It never comes from age, time or long service ("Old Reliable", "Twenty Winters", "Gray Muzzle" are wrong). So the AI's call for this one gets the person (archetype or disposition, persona, bio, skill, their history), and never the twenty years as the thing to name. v5's `service` pool in `epithets.json` breaks this rule: never carry it to v6. To build: FT-162.
- **Every other epithet, AI on:** the AI writes the name from the deed and the person; the names above are only examples.
- **AI off:** two names for each (epithet, gender, skill or fighting style, archetype or thrall disposition) (point 3281, in place of the 24 traits). Level 21 has a merc version and a thrall version; so has every epithet both can earn. Not written yet.
- **How many:** 315 gendered archetypes (165; 9 women only, 6 men only) + 64 gendered dispositions, x 46 (17 work skills + 29 fighting styles) x 2 = 34,868 an epithet that anyone can earn. All 18: **521,504** (the Rental mercs only, Could Have Run thralls only, Frying Pan and the Brains the 17 work skills only, One Good Arm the 10 melee styles only), about 11,300 a skill. *Claude's smaller proposal, waiting for the designer:* level 21 and twenty years in full, the other sixteen without the skill: **81,106**.
- *Claude's, unopposed by the designer:* the Guild Hall's bonus is full at 10 epithets.

## For the builder

- **Lucky Boot:** a check must be able to pay a Mythic (v5 caps a check's prize at 40% of the quest's budget).
- **Butterfingers, the Brains:** need a Nightmare quest with three checks.
- **Never Good at It:** the cap is the star's (2 levels a star + 10; mercs.md). XP three levels past it costs 11,157 at 1★, 17,230 at 2★, 24,833 at 3★, 70,163 at 4★: about 33, 51, 73 and 208 weeks of lessons under a level 20 trainer (338 XP a week, *Claude's estimate from the Merc WP table x 10*); out of reach by Job work alone. At 4★ it is level 21, so it can come with a level 21 epithet.
- **the Rental:** needs the loan place that is always there (FT-125).

Turned down, kept for later: [achievement-ideas.md](achievement-ideas.md).
