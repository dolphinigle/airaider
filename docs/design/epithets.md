# Epithets (v6): the core document

**FINAL (2026-12-28, D-1103 point 3283, the designer: "record and finalize the list of epithets so i can give it to the event writer").** 18 deeds. To look at: https://claude.ai/artifact/A2eDGR7ftwvQq5c3vvUZsP. How the list came about: E-0712. v5 keeps its own ([mercs.md](mercs.md) "Epithets").

An epithet is a nickname a merc or thrall earns by one deed. It is RARE (the designer), because the first of each kind in a playthrough fires an event (FT-150), is news in the week's paper, and counts for the Guild Hall's bonus (FT-149).

## The list

| Working name | Deed | Who | What is also true | Who can earn it |
|---|---|---|---|---|
| the Whole Army | Struck down every enemy in a Nightmare boss fight, the boss too | either | Two others were in the squad and struck down nobody. | once |
| By a Hair | Beat a Nightmare boss with 1 HP left | either | They won standing, one scratch from falling. | once |
| Thunderclap | Felled a Nightmare boss from over half its health with one blow | either | The fight looked long, and then it was over. | once |
| Frying Pan | Felled a Nightmare boss without having any fighting skill | either | They are a worker: a cook, a tailor, a miner. Their best work skill is known. | once |
| Last Word | Was already down when their poison finished a Nightmare boss | either | They were knocked out, so they are hurt, and they did not see it happen. | once |
| One Good Arm | Felled a Nightmare boss in melee with a 5★ injury to the arm | either | A melee fighter. The arm was ruined before the quest, not in this fight. | once |
| First Day | Won a Nightmare quest in their first week with the company | either | Hardly anybody here knows them yet. | once |
| Could Have Run | Won a Nightmare quest as a thrall after both mercs beside them were knocked out | thrall | Nobody was left to stop them from running. They stayed, won, and both mercs came home hurt. | once |
| the Brains | Passed all three skill checks of a Nightmare quest by themselves, without any fighting skill | either | A worker again. The quest itself may have been won or lost. | once |
| Against the Odds | Passed a skill check they had a 1% chance to pass | either | They have little or no skill at that task. It can be a quest of any difficulty. | once |
| Lucky Boot | Won a Mythic prize from a skill check | either | The company now owns the best thing there is to find. | once |
| Butterfingers | Failed three skill checks in one Nightmare quest | either | They were the best the squad had at each. The quest itself may have been won or lost. | once |
| the Rental | Was sent out on loan 50 times | merc | 50 separate weeks at work for other people, for a fee. | once |
| Never Good at It | Got a skill 3 levels above its natural cap | either | They have little talent for it and got there by lessons, for most of a year or longer. | once |
| Late Bloomer | Came with nothing above 3★ and now has a 5★ skill | either | Nobody expected much when they came. | several |
| Master of a skill | Reached level 21 in a skill. **21 epithets, one a skill:** the 17 work skills, and Melee, Ranged, Magic, Spirit | either, **a merc version and a thrall version** | Past level 20, where nearly everybody stops. The skill is known. | several |
| the Genius | Reached level 21 in two skills | either | They already have the epithet for one of the two. | several |
| (their core epithet) | Served the company for twenty years | either | Everybody here knows exactly who they are. See the rule under Names. | several |

- **The working name is only a handle.** The real name is the AI's, or a written one with the AI off, and it differs from game to game.
- **"Once":** only the first person to do it in a playthrough gets it. **"Several":** more people can earn it later, and only the first brings the event.
- *Claude's notes, from the rules:* the column "What is also true".

## For the event writer

- **When:** the first time in a playthrough that anybody earns an epithet of that kind. So the event is seen at most once a game.
- **The trigger is the deed itself.** {A} is the person who did it. The story may use what the deed and "What is also true" say, and nothing else: which quest, land, boss, squadmates, building or season it was changes from game to game.
- **{A} can be a man or a woman,** and a merc or a thrall unless the table says one. An event that reads wrongly for a thrall needs its own thrall version, as level 21 has.
- **The event is where the company gives {A} the name,** so the story must work with any name.
- **How many events:** 17, and the level 21 one, which is 21 kinds. *Open, the designer's:* one event for level 21 or one for each skill (38 in all).
- **Twenty years:** the story is about who {A} is, never about age or long service (the rule below).
- The rules of event writing: [prompts.md](prompts.md) "Writing events"; the design of events: [events.md](events.md).

## Names

- **RULE, for the AI and for the written names (the designer, point 3281): the twenty years' epithet is the unit's CORE epithet.** After twenty years it unlocks the name that sums up who they are. It never comes from age, time or long service ("Old Reliable", "Twenty Winters", "Gray Muzzle" are wrong). So the AI's call for this one gets the person (archetype or disposition, persona, bio, skill, their history), and never the twenty years as the thing to name. v5's `service` pool in `epithets.json` breaks this rule: never carry it to v6. To build: FT-162.
- **Every other epithet, AI on:** the AI writes the name from the deed and the person.
- **AI off: two names for each (epithet, gender, skill or fighting style, archetype or thrall disposition)** (points 3281, 3283: the full number is agreed, "everything is fine i think"). 315 gendered archetypes (165; 9 women only, 6 men only) + 64 gendered dispositions, x 46 (17 work skills + 29 fighting styles) x 2 = 34,868 for an epithet that anyone can earn; **521,504 for all 18** (the Rental mercs only, Could Have Run thralls only, Frying Pan and the Brains the 17 work skills only, One Good Arm the 10 melee styles only). The way to write them: [E-0714](../../experiments/E-0714-epithet-names-the-cheap-way-how-few-tokens-a-name-can-cost-a/README.md) (Opus, a whole person a call, no reader: about $104 by the CLI's prices, half an hour); six people are written, the rest waits for the designer's look. A name may be written for two different people; the game never gives one already worn in the company.
- *Claude's, unopposed by the designer:* the Guild Hall's bonus is full at 10 epithets.

## For the builder

- **Lucky Boot:** a check must be able to pay a Mythic (v5 caps a check's prize at 40% of the quest's budget).
- **Butterfingers, the Brains:** need a Nightmare quest with three checks.
- **Never Good at It:** the cap is the star's (2 levels a star + 10; mercs.md). XP three levels past it costs 11,157 at 1★, 17,230 at 2★, 24,833 at 3★, 70,163 at 4★: about 33, 51, 73 and 208 weeks of lessons under a level 20 trainer (338 XP a week, *Claude's estimate from the Merc WP table x 10*); out of reach by Job work alone. At 4★ it is level 21, so it can come with a level 21 epithet.
- **the Rental:** needs the loan place that is always there (FT-125).

Turned down, kept for later: [achievement-ideas.md](achievement-ideas.md).
