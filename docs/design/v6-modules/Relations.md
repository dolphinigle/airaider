# Relations

Who feels what for whom, who is family, and the moods that come of it.

Uses: Core, Calendar, Units, Fort, Work, Training, Needs.

**Sources:** v5 `engine/relations/index.ts`, `kin.ts`, `moodlets.ts`, numbers in `params.ts` `P.relations` and `P.moodlets`; D-1103 points 431 to 450, 491, 492, 1426, 1536; for weddings, children and the player's own marriage [family.md](../family.md) (3997 to 4017); [v6-rules.md](../v6-rules.md); [events.md](../events.md). "(n)" is a point of D-1103. *(Claude's)* marks what I settled for the builder.

## 1. In one sentence

Once a week people meet, like or dislike each other a little more, and become friends, rivals or couples, and a married couple may have a child who comes home as a merc; this module keeps that and tells the others.

The chain is always the same (435): **chemistry** (never changes much) decides how a meeting goes, meetings make the **opinion**, the opinion makes the **status**. Both people always share one opinion of each other: there is no "Ann likes Bob, Bob hates Ann" (D-1123, 437).

## 2. Owns

**Table `Pairs`, by two unit ids, the smaller first.** A pair has a row only once something happened between them; no row reads as "strangers, status 0".

| Field | What | Why kept |
|---|---|---|
| `Meetings` | list of (week, worth, where: quest, building and which, fort, event), of the last 24 weeks; the last of them is the last meeting, for the unit's page | The opinion is worked out from it, and fades. The worth stands with it: what an event brings is no plain ±6 |
| `Status` | −2 to 3 (table in part 10) | Not worked out: it holds 10 past its threshold, so it depends on what it was |
| `Romance` | none, or lovers, engaged, married, former lovers, former spouses, with the next four | Came from a throw |
| `Since` | the week the romance began, or ended | The 12 quiet weeks of a new couple |
| `WeeksHigh` | weeks in a row above +60 | For the engagement |
| `WeddingIn` | the week the wedding is due; none once `WeddingDue` is told | Set at the engagement. Going back to none, it is told once, however long the event then waits |
| `InTrouble` | yes or no | So the news of a couple in trouble comes once |
| `MadeUp` | yes or no | Former couples get back together once only |
| `StillSince` | the week one of the two retired; none while both are here | the pair waits, see part 10 "A friend retires" |

**Table `Kin`, by person.** Units and relatives who never lived in the fort.

| Field | What |
|---|---|
| `Parents` | up to two persons, of any sex (4257); a relative made up for a newcomer has a man and a woman |
| `MarriedTo` | every person they were ever married to: for step-family, also after one has left |
| `SentAway` | only for a child born here: the week they were sent away |
| `Unit` | the unit's id, or nothing for a relative outside |
| `Outside`: name, gender, people | only for a relative outside, and for a child born here from the birth until they are home *(Claude's)*: Units has no row then, and `Phrase` needs them. For everybody who was ever here Units knows, also once they left (4233) |

**Table `BreakUps`, by unit:** the week of their last one, for as long as they want no new love.

**Whoever leaves stays in the tree** as father, sister or former wife, with name and face, and goes on counting for `MayPair` and for later kin (4239). A family goes out only as a whole: when nobody of it is here or retired and nothing else leads to any of them (`UnitForgotten`, Records part 8). *Test:* Ann's brother is dismissed in week 20 and her mother sold in week 30: in week 700 both still stand in Ann's tree, and in the tree of Ann's grown daughter after Ann has gone too.

**Table `Children`, by number:** a child on the way or growing up. The row goes when they join.

| Field | What | Why kept |
|---|---|---|
| `Parents` | two units, of any sex. A man stands before a woman; two of one sex by their number | They stay written here when one has left the company |
| `Stage` | `Unannounced` (thrown, its event not shown yet), `Expected`, `Baby`, `Away` | A stage begins when its event is shown, so nothing of a pregnancy holds before *(Claude's: one stage more instead of a mark "shown" beside it)* |
| `Next` | the week the next event is due; none once its fact is told | told once, however long the event then waits in the queue |
| `Ticket` | from shortly before the birth on (`BirthDue`): gender, people, attributes, the skills and traits that came through, given and family name | rolled once, at the birth; the return makes the merc from it (4032, 4033) |
| `Person` | from the birth on: their person in `Kin` | the family tree knows them before Units does |
| `Unit` | only while the return waits in the queue: the merc, `Unmet` | their look and card are made ahead |

**Part `Courtship`:** `LoveInterest` (a unit or none), `HasProposed` (the wedding waits in the queue), `TriesForAChild` (off at the start; 4009; off again when the spouse leaves, *Claude's*).

**Part `ChildrenSetting`:** on or off for the whole company, on at the start: the player's setting for pregnancy, same-sex couples included (4272). *(Claude's)* In the state, since it changes what the dice do; the Profile remembers the last choice for the next company.

**Part `BrokeUp`:** unit → the week of their last break-up (24 weeks without a new romance).

**Not kept, but worked out:** chemistry, the spark, the opinion, the family word, how many ties somebody has.

**The moods themselves belong to Needs.** Relations only says "give Ann *Heartbroken*" *(Claude's; the module table says "moods from it")*. So there is one list of moods for events, relations and everything else.

## 3. Commands

Between others, none: the player steers it by whom they put together. For the avatar (4001, 4006 to 4009), all free:

| Command | Refused when | Back |
|---|---|---|
| `ChooseLoveInterest(unit)` | its step of the Prestige ladder wasn't reached yet, in this company or an earlier one (4711; it holds for the player's own person alone, mercs love and marry each other from the first week); not a merc; the avatar; the avatar is married or has proposed; they have a partner; `MayPair` says no (kin); their orientation does not fit the avatar's gender. The card says which | choose another, or none |
| `ForgetLoveInterest` | there is none; already proposed | choose again |
| `Propose` | no Love Interest; not yet friends; already proposed | no |
| `TryForAChild(on or off)` | the avatar is not married | set again |
| `SetChildren(on or off)` (4272), from Options | | set again |
| `NameChild(child, given name, family name)` (4033) | not a child of the avatar; not rolled yet (it is just before the birth's event, so that the name can be chosen there); made already for the return (then Units' `Rename`); empty; over 24 letters together | name again |

*(Claude's)* Only the merc's orientation counts, not the avatar's own, which the player may change freely (3996).

## 4. Calls

| Call | Gives or does | Asked by |
|---|---|---|
| `PeopleMeet(change)` | The weekly step, part 8 | Week |
| `Between(a, b)` | Status, romance, opinion, chemistry with its reasons, family word, last meeting | Views, Events, Quests |
| `Phrase(a, b)` | One short phrase ("father of Bera, good friend"), part 10 | Views, the AI's letters |
| `RelationshipsOf(unit)` | The list for the unit's page: partner, family, then the strongest; how many more are only colleagues | Views |
| `PartnerOf(unit)` | Their lover, fiancé(e) or spouse in the company | Events |
| `HasFriendAmong(unit, others)`, `HasRivalAmong(unit, others)` | yes or no | Quests, for a squad that is only being tried |
| `BecomeTied(change, a, b, friends / rivals / lovers)` | What an event says of two people; how: part 13 | Events |
| `CouldBecomeTied(a, b, friends / rivals / lovers)` | Are they halfway there and not there yet, and may they; also a condition | Events, before `BecomeTied` |
| `MayPair(a, b)` | May these two ever be a couple? One place, asked by all of part 10, by `BecomeTied`, by Events for its cast and by whoever tells the AI about two people | all above |
| `StillDue(a, b)`, `StillDue(child)` | Does the wedding, or the child's next step, still hold, now that its turn has come? Wedding: both are here, and engaged or `HasProposed`. Pregnancy, birth and first birthday: both parents are here (4064). Return: the row is there and at least one parent is here | Events, before it shows the event |
| `Avatar()`, `Courtship()` | the player's own person, and what they have set their heart on | Views, Events |
| `ChildrenNotHome(unit)` | each child on the way or growing up: stage, with whom, where, since when; never the week of the return | Views |
| `Marry(change, a, b)` | they are married from now on; for the avatar `LoveInterest` and `HasProposed` are empty again | Events, when the wedding is shown |
| `ChildGoesOn(change, child)` | the next stage begins; at the last the child joins | Events, when a child's event is shown |
| Condition `AreTied` (friends, best friends, rivals, sworn enemies, lovers, engaged, married, former couple, siblings, parent and child; of the last, A is the parent) | true or false | Events, which looks for the pairs |
| Effects `BecomeTied`, `Marry`, `ChildGoesOn` | the calls above | Events |

## 5. Facts

**Tells:**

| Fact | When |
|---|---|
| `StatusChanged(a, b, from, to, meeting that did it)` | A status went up or down |
| `FellInLove`, `MadeUp`, `GotEngaged`, `GotMarried` (a, b) | |
| `InTrouble(a, b)` | A couple fell under its line |
| `BrokeUp(leaver, left)`, `Divorced(leaver, left)` | |
| `WeddingDue(a, b)` | Engaged for 4 weeks, or the player proposed |
| `ExpectingDue` (child, both parents), `BirthDue`, `BirthdayDue`, `ReturnDue` (child, both parents; who it is stands in its row: `Child(id)`) | Part 10, "Children" |
| `CloseTo(unit, whom, what they were)` | Before a leaver's pairs go, when a merc retires, and when a retired one comes back: for each who is here and close (the first that holds of partner, family, best friend: the list of memories.md). Records writes their memories with it ([memories.md](../memories.md)) |
| `ChildBorn(child, both parents)` | the birth is shown (`ChildGoesOn`) |
| `ChildLost(child, person)` | After the birth: a parent left before the first birthday, or nobody is left it could come home to |
| `KinFound(newcomer, anchor, tie)`, `KinInChains(captive, anchor, tie)` | A newcomer turned out to be family |

**What the player gets to hear** is Records' and Events' matter: good friends, best friends, sworn enemies, love, weddings and break-ups are small news; a new friendship or rivalry is none (3484).

**Hears:**

| Fact of | Does |
|---|---|
| Units `UnitJoined` (from "the start": the first three) | Sets the first statuses, silently. No kin |
| Units `UnitJoined` (a merc hired) | Rolls kin, then sets the first statuses, silently. The throw is an `Unseen` part of the hiring: a preview passes over it |
| Units `UnitJoined` (born here: a child who comes home) | Sets the first statuses, silently. No throw for kin: theirs is known |
| Units `UnitJoined` (a captive kept) | Rolls kin only, `Unseen` too. A captive has no pairs |
| Units `StandingChanged` (captive to merc or thrall) | Sets the first statuses, silently |
| Units `StandingChanged` (thrall sent back to the pens) | As when somebody leaves: moods for those tied to them, then their pairs go; they stay in `Kin`. So nobody stays bound to a captive *(Claude's)* |
| Units `UnitJoined` from *retirement* | Their pairs go on (part 10, "A friend retires"); with who came meanwhile first statuses, silently. No throw for kin |
| Units `UnitLeft` | First `CloseTo` is told. **Cause *retired*:** moods, but the pairs stay (part 10); `HasProposed` is emptied. **A retired one whose contact is cut:** no mood again, their pairs go. **Any other:** Moods for those tied to them who are here (part 10), then their pairs go. They stay in `Kin`. A Love Interest is none again; a spouse of the avatar who left leaves the avatar single. A wedding that waits falls away, `HasProposed` too. For their child: rule "When a parent leaves" in part 10 |

*v5 forgets the first statuses when a captive becomes a **thrall**: the thrall begins at 0 with everybody until the next weekly step sets them from the opinion, with news.* *(Claude's)* v6 sets them silently for a thrall as for a merc.

## 6. Numbers others may raise

None of its own. Relations **gives** Work's `UnitWork` a *times* 0.75 for a mother in her last 3 weeks ("Heavily pregnant", part 10), and two bonuses (442, slight on purpose; `P.relations.effects`):

| To | With a friend or their partner there | With a rival there |
|---|---|---|
| Damage on a quest | +1% | +3% |
| The work of who works with them in a building (Work's `UnitWork`) | +1% | +3% |

Each kind counts once, however many friends are there. Both together make +4%.

- **At work** Relations gives the bonus to the worker (`Whom` = that unit), reading the seats in Work.
- **On a quest** Quests asks `HasFriendAmong` and `HasRivalAmong` for the squad it is trying and hands the result to the fight as data (`SquadFactors`). It is no bonus, since the success chance tries squads nobody has picked.

## 7. Worked out

| Value | How |
|---|---|
| `Spark(a, b)` | Two dice, 2d6 − 7, so −5 to +5; from the game's seed and the two ids, so always the same. The player never sees it as such (the reasons don't name it) |
| `Chemistry(a, b)` | Sum of the table in part 10, held to ±10 |
| `Opinion(a, b)` | Fixed part + each meeting's rest, held to ±100 |
| `Ties(unit)` | How many people **here** they have a status or a romance with |
| `KinWord(a, b)` | Read off the nearest common ancestor: father, sister, grandson, aunt, nephew, cousin, else "relative"; the word follows a's gender |

## 8. In the week

One step, `PeopleMeet`, after hunger and before Morale is set. **It throws dice, so the forecast leaves it out.** In this order:

1. Meetings older than 24 weeks go.
2. **The quest's squad:** each two of them meet once, whatever the quest (437). Work's `Duty` says who was on it.
3. **At work:** each two who share a building meet with a chance of 1 in 3 (441). Whoever is away that week does not count at their seat. *(Claude's)* Teacher and pupil of a lesson share a room, so they count too.
3a. **The Love Interest** and the avatar meet once more, always, unless one of them is away on something without the other *(Claude's)*.
4. **By chance:** each merc and thrall may start one more meeting; the fewer ties, the likelier (part 10).
5. **Statuses** of all pairs, from the opinion after the week's meetings.
6. **Couples:** trouble, break-up, engagement; `WeddingDue` for whoever's wedding falls in the week that begins next.
6a. **Children:** the fact of every row whose `Next` is the week that begins next. Before `BirthDue` the baby is rolled (Units' `RollChild`), before `ReturnDue` the merc is made from the ticket (Units' `Make`). Then the chance of a pregnancy.
7. **Moods:** With a friend, Beside a rival, My love, Kin in chains.

**Must come before it:** the quest is over (who was there), the work is done. **Must come after it:** Morale, so that this week's moods count this week.

*(Claude's)* **This step belongs to the end of the old week, the event to the start of the new one** ([Week.md](Week.md) steps 14 and 38). So what is to be shown in week 45 is told at the end of week 44.

After a good meeting the romance is thrown at once, inside 2 to 4.

*(Claude's)* **Dice:** purpose `relations`, subject the pair (or the unit, for 4), so that one more person in the fort does not change what two others do.

## 9. Content

| Table | Fields | Today |
|---|---|---|
| Opposite traits | two traits | v5 `data` `PERSONALITY_PAIRS`; belongs to Units' traits |
| What a trait does to feelings (14 traits) | trait, looks, manner, falls in love, breaks up, has children: times | `P.relations.looks`, `.manner`, `.romance.traits`, `.breakup.traits`: a table of Relations' own, a row a trait, so that no trait's name stands in code and Units knows nothing of feelings |
| Statuses | rank, name, threshold | `P.relations.status`; words in `STATUS_WORD` |
| Family ties | tie, words for a man, a woman, a person; opinion; weight for a newcomer | `kin.ts` `KIN_WORD`, `P.relations.family`, `.kinWeights` |
| Moods | with all others in Needs | `P.moodlets.kinds` |

## 10. Rules and tests

Everybody means mercs and thralls, one pool (1426). Captives are outside it.

**Chemistry** (441, 442; `P.relations.chem`)

| | |
|---|---|
| each trait of character they share | +3 |
| each pair of opposite traits between them | −3 |
| same background | +1 |
| same race | +1 |
| family | +1 |
| a couple now | +1 |
| the avatar and the Love Interest, until they are married | +5 |
| expecting a child together (`Expected`, shown) | +10 |
| a child born to them | +3 |
| a former couple | −2 |
| the spark | −5 to +5 |

> *Example:* Ann and Bob are both Kind, both human, he is Lazy and she is Diligent (opposites), spark +4. 3 + 1 − 3 + 4 = **5**.

**A meeting is good** with 60% + 3% × chemistry (440; `goodBase`, `goodPerChem`).

> *Example:* chemistry 5: 60 + 15 = **75%**. Chemistry −10: 30%.

**A meeting is worth +6 or −6 and fades evenly to nothing over 24 weeks** (439, 441; `size`, `fadeWeeks`).

> *Example:* a good meeting 8 weeks ago is worth 6 × 16 / 24 = **4**. After 24 weeks: 0.

**The fixed part of the opinion** (437, 442, 448)

| | |
|---|---|
| parent or child 30, brother or sister 20, grandparent or grandchild 15, uncle, aunt, nephew, niece 10, cousin 10, further 5 | `family` |
| lovers 35, engaged 30, married 30, former lovers −15, former spouses −15 | `romanceOpinion` |
| expecting a child together 40; once it is born 20, for good (the higher of the two counts) | |
| if a could fall for b: b's looks: Handsome or Beautiful 10, Very 20, Ugly −10, Very Ugly −20; and the same the other way round | `looks` |
| each of the two who is Kind +5, Cruel −5 | `manner` |

> *Example:* Ann and Bob are cousins (10), Bob is Kind (5), they had a good meeting this week (6) and one 8 weeks ago (4): 10 + 5 + 6 + 4 = **25**.

**Statuses** (435, `status`, `hold`)

| Rank | Name | From opinion |
|---|---|---|
| 3 | best friend | 70 |
| 2 | good friend | 40 |
| 1 | friend | 20 |
| 0 | none | |
| −1 | rival | −20 |
| −2 | sworn enemy (v5's word: nemesis) | −60 |

A status is lost only 10 beyond its threshold; then the highest one below it that still holds is taken.

> *Example:* good friends at 40. Opinion falls to 31: still good friends (lost under 30). At 29: friends. At 9: nothing. Coming from nothing, 15 makes no friend.

**Who starts a meeting by chance** (441, `startByTies`): with 0, 1, 2, 3, 4 or more ties: 100, 75, 50, 25, 10%. So people settle at about three friends, rivals and lovers together (437).

**Whom they meet:** drawn by weight: 2 to the power (chemistry without its sign ÷ 2) × (1 + opinion without its sign ÷ 20), and a quarter of that if the two have no tie yet and one of them has three ties or more. *(Claude's)* The powers for 0 to 10 stand as a table in hundredths: 1, 1.41, 2, 2.83, 4, 5.66, 8, 11.31, 16, 22.63, 32.

> *Example:* chemistry −6, opinion −20: 8 × 2 = **16**. Chemistry 0, opinion 0: 1. The enemy is met sixteen times as often as a stranger.

**Love** (448, 442, 1426; `P.relations.romance`): after a good meeting, 10% × what a feels × what b feels.

- What somebody feels: 1 if the other's gender fits their orientation, 0.1 if not, 0.1 if they are asexual; × 2 if Lustful, × ¼ if Chaste.
- 0 if they are not at least friends (4001; v5: good friends), or `MayPair` says no, or one of them has a partner, or one had a break-up in the last 24 weeks, or both are thralls. A merc and a thrall may.
- Former couples may once: then they "made up", without the mood *Fell in love*.

> *Example:* friends, a straight Lustful man and a straight woman: 10% × 2 × 1 = **20%**. If she is gay: 10% × 2 × 0.1 = 2%.

**The avatar is never in a romance by itself** (4001, FT-182; [family.md](../family.md) "The player's own marriage"): 0 in the roll above, never "made up", engaged or wed by the week, and `BecomeTied` lovers refuses them. Only the player's Propose sets it, straight from none to married: never lovers or engaged. That couple is left out of "Trouble and break-up" below, at any opinion; it ends only when the spouse leaves the company. The Love Interest and the spouse are 0 for everybody else. *Test:* 350 weeks without Propose, many seeds: the avatar's `Romance` is none in every week.

**Orientation** is a trait of the unit; Units rolls and keeps it. Straight 90, bisexual 5, gay 4, asexual 1 in a hundred (437). The player chooses one of seven steps for each: Almost none, Far fewer, Fewer, Default, More, Lots, Extreme (3739, 4077); a change counts only for people who come later (3847). The steps stand in Units' `PeopleSettings`.

**Trouble and break-up** (448, `P.relations.breakup`)

- The line: +20 for lovers and engaged, 0 for married.
- Under the line: the news once (again only after they were 10 above it), and each week 10% × both people's factors, half for married.
- Factors: Fickle, Wrathful, Lustful, Deceitful × 1.5 each; Patient, Calm, Honest, Chaste × ⅔ each.
- Not in the first 12 weeks since they became a couple.
- The one with the higher factor leaves; a coin if equal. Both have no new romance for 24 weeks.

> *Example:* lovers for 15 weeks, opinion 12; one Fickle, one Fickle and Wrathful: 10% × 1.5 × 2.25 = **33.75%** a week; the second one leaves.

**Engagement and wedding, two mercs only** (4008; a merc and a thrall stay lovers): lovers above +60 for 8 weeks in a row: 10% a week. 4 weeks later the wedding is due (`WeddingDue`); they are married when the wedding's event is shown (3435). It fails in between only by a break-up or when one leaves; then the event is dropped.

**Who may be a couple** (`MayPair`; 3998, 4001). No for:

- kin of any degree on the family tree, however far;
- step-family: somebody and a person their parent was ever married to, or that person's children;
- two whose children are married to each other: their own wedding would make step-family of a married couple *(Claude's)*;
- a child born here and anybody who was already in the company in the week they were sent away (`Joined` up to `SentAway`), the avatar too;
- two thralls (1426), and any captive.

> *Test:* one family with every tie there is, one step-parent who has left, one child who came home, one merc hired before and one hired after they were sent away: of all pairs only the child and the one hired after may.

**A wedding can make step-family of two who were lovers or engaged:** they part that day, as in a break-up; the player's Love Interest is none any more, asked or not *(Claude's, after 3998)*.

**The player's marriage** (4001, 4006 to 4009)

- From the choice on, the Love Interest has no romance with anybody else; nor has the spouse.
- They become friends as anybody does, at opinion 20. `Propose` then tells `WeddingDue` at once, and its event stands first in the queue *(Claude's)*. Until it is shown they are only friends; from then on married, never lovers or engaged.

> *Example:* chemistry 1 without the choice, 6 with it: a meeting is good with 78% and there is at least one a week, so a week brings 6 × 0.56 = 3.4 on average, and they are friends after about 8 weeks.

**Children** (3997 to 4013)

| Stage | Begins when this event is shown | The next is due | Its fact |
|---|---|---|---|
| `Expected` | pregnancy, or the ritual | 9 weeks later | `BirthDue` |
| `Baby` | birth | 16 weeks later, a year (4030) | `BirthdayDue` |
| `Away` | first birthday; `SentAway` is this week | 60 to 120 weeks later, thrown now, all equally likely | `ReturnDue` |
| joins | return | | |

- **The weeks count from the week the event before was shown** ([family.md](../family.md) "What the engine must do", 3), so a full queue moves a birth but never puts two steps in one week.
- **Until the pregnancy is shown nothing of it holds:** no word on a card, no bonus, no child. The row stands only so that no other couple of mercs throws.
- **Who may:** two mercs, **of any sex** (4257, 4259), married for at least 4 weeks, with no child of theirs in `Children`. The avatar's couple only while `TryForAChild` is on. **Nobody while the setting `SetChildren` is off** (4272). *(Claude's)* Switched off, a row that is `Unannounced` goes without an event; any other goes on to the birth and the return.
- **How many:** at most one row of a couple of mercs, and beside it at most one of the avatar's (4013). The row counts from the throw, also while its event waits. Couples are asked in an order thrown by dice.
- **The chance a week:** opinion ÷ 10, in percent, × 2 for each of the two who is Lustful, × ½ for each who is Chaste; under 0 it is 0.

- **Two of one sex** go through the same stages in the same weeks. Everything is the same for them, the limit, the chance, the bonus on chemistry and opinion, the moods, the return, but for these four:
  1. **A magic ritual comes in the pregnancy's place** (4259), for two women too (4266). The fact is the same `ExpectingDue`; that both parents are of one sex tells Events which it is.
  2. **Two men always have a son, two women always a daughter** (4270). *(Claude's)* Also when the player shows only the other sex.
  3. **The child's people is thrown as for everybody, one parent's or the other's** (4279), **but the ritual, the birth and the first birthday are picked by the couple alone:** their two peoples, and two men or two women. The birth goes on with their ritual's story, so each couple has one of each ([Events.md](Events.md) rule 10). Only the birth of the avatar's own child is one of the avatar's 162, as always (4285).
  4. Those stories and pictures never say or show the child's people: the baby is a wrapped-up bundle. So the event's own line under the story says it: "A son, an elf: Eldan".
- **Which ritual a couple does is nothing the code knows or throws:** it is in the text of that couple's event. What the 18 rituals are and who does which: [family.md](../family.md) "The rituals of same-sex couples".

> *Test:* Ann and Eva, married 4 weeks, opinion 80: 8% a week. It hits: `ExpectingDue`, the ritual is shown, and the birth comes 9 weeks later.
> *Test:* 100 children each of two men, two women, a man and a woman (elf and orc): 100 sons, 100 daughters, about half and half; of each about half elves. The two men get the same birth event for an elf as for an orc.
> *Test:* the setting off for 350 weeks: no pregnancy and no ritual of anybody. Off while one waits in the queue: it never comes. Off 3 weeks after a ritual: the birth comes in week 9.
> *Example:* opinion 80, she is Lustful: 8% × 2 = **16%** a week. Opinion 30, he is Chaste: 1.5%.
> *Test:* the switch off: 350 weeks, no pregnancy of the avatar's. Switched off in week 3 of a pregnancy: the birth comes in week 9 all the same.
> *Test:* saved at the birth, loaded and played on ten times: ten times the same gender, people, name, attributes, inherited skills and traits at the return.
> *Test:* Bob leaves in week 38: no birth comes, Ann's card no longer says "expecting", and couples throw again. Bob leaves in week 50, after the birth: no birthday, nobody returns. Bob leaves in week 70: at the return Ann's page shows a daughter, the daughter's page her father Bob "who left us", and she can pair with none of his other children.
> *Test:* the avatar's child is named "Pip" at the birth: "Pip" in the story, on the card, in the tree, in the return's story and on the merc.
> *Test:* a couple of mercs has a child away: no other couple of mercs throws; the avatar's does.

- **The baby is rolled at the birth** (4032): at the end of the week before, just before `BirthDue` is told, since the birth's story is chosen by the child's people (but for two of one sex). Units' `RollChild` makes the `Ticket` from both parents, who are both here, or there is no birth (4064). **It is a ticket and no unit:** no list, card count or forecast can stumble over it.
- **Named** (4033): Units rolls the name with the ticket. For a child of the avatar the player may change it (`NameChild`), offered at the birth's event with the rolled name filled in; both are kept in the ticket and in `Kin` at once. The story holds the marker `{C}`, and so does what the AI writes about that week, so every line shows the name as it stands.
- **At the birth** they get their person in `Kin`: name, gender, people, the two parents, no unit yet; and so they are kin to all their kin, full and half, from then on. `MayPair` knows them.
- **At the return** the merc is made from the ticket, everything on it at 100% (4033), and their person in `Kin` gets the unit: son or daughter of both, also of one who left. Then Units' `Join` as a merc, "born here", 20 years old, level 1. First statuses as for somebody hired, with the bonus of being kin; **no throw for more kin.** They join also without a free bed ([Work.md](Work.md) part 3).
- **When a parent leaves** ([family.md](../family.md); the rows marked C are *Claude's* for cases it doesn't name). Nobody dies in this game, and whoever is on a quest, a loan or a lesson is home before the week's event comes, so leaving for good is the only way to lose one.

| Stage | One of the two leaves | Both |
|---|---|---|
| thrown, not shown yet | the row goes, no event | the same |
| `Expected`, `Baby` | cancelled: the row goes, no birth, no birthday, no return (4064) | the same |
| `Away` | goes on with the other | the row goes |

  *The designer:* "if parent gone the birth/birthday is cancelled". *Claude's reading:* with it the whole child, since a baby whose first birthday never comes is never sent away and can't return; the parent who left has taken the baby along. The avatar's child too. Where a row goes after the birth, `ChildLost` is told; their person stays in `Kin`, with where they are. If the merc was made already and waits, Units' `Leave` takes them. A divorce changes nothing. An event in the queue whose row is gone is dropped when its turn comes (`StillDue`).
- **She goes on quests as always, to the week of the birth** (the designer, 4283).
- **Heavily pregnant** (the designer, 4284): from 3 weeks before the birth is due until it is shown, Work's `UnitWork` of the mother is *times* 0.75, with the reason "Heavily pregnant". Only for a man and a woman, and only hers; after a ritual nobody has it. The forecast knows it.

> *Test:* the birth is due in week 44, she does 2.00 a week: 2.00 in week 40, **1.50** in 41, 42 and 43, 2.00 again in 44. The birth waits until 45: 1.50 in 44 too. She may go on quests in all of them, and fights as always. Ann and Eva after a ritual: 2.00 all along.

- **What the cards say:** on both parents, from the pregnancy on: "expecting a child with Bera", then "their daughter Eda grows up in the Elven Woods". Never when she comes back.

> **One family over the weeks.** *(Worked out by hand; "end of 33" is this module's step in that week, "36" the start of week 36, where the event is shown.)*
>
> | When | What happens | What the state holds then |
> |---|---|---|
> | end of 20 | the lovers Ann and Bob get engaged | engaged, `WeddingWeek` 24 |
> | end of 23 | `WeddingDue`; Events puts the wedding in its queue behind an epithet | `WeddingWeek` none |
> | 24 | the epithet is shown | |
> | 25 | the wedding: `StillDue` says yes, `Marry` | married, `Since` 25 |
> | end of 29 | the first throw for a child, 4 weeks after the wedding | |
> | end of 33 | the throw hits: `ExpectingDue` | a row in `Children`: `Unannounced`, `Next` none. From now on no other couple of mercs throws |
> | 34 | a raid comes, a MUST; the queue waits | |
> | 35 | the pregnancy is shown: `ChildGoesOn` | `Expected`; `Next` 44; chemistry +10, opinion +40; moods: Ann "Pregnant", Bob "My wife is pregnant" |
> | 41 to 43 | Ann is heavily pregnant | her work × 0.75 |
> | end of 43 | the baby is rolled: `Ticket`, a girl, Eda; `BirthDue` | `Next` none |
> | 44 | the birth is shown | `Baby`, the child in `Kin`, `Next` 60; chemistry +3, opinion +20; both moods end, "Our child is born" begins |
> | end of 59, then 60 | `BirthdayDue`; the first birthday is shown | `Away`, `SentAway` 60; 84 weeks are thrown: `Next` 144 |
> | 70 | Bob is dismissed and gone | the row stays, for Ann |
> | end of 143 | Eda is made from her ticket, `ReturnDue` | `Next` none; Eda is a unit, still `Unmet` |
> | 144 | the first week of Year 10: only a MUST comes, the queue waits | |
> | 145 | the return is shown: the child joins as a merc, 20 years old, level 1 | the row is gone. At the end of 145 couples throw again |
>
> *Saved and loaded in week 50, or in week 144 while the return waits:* the same goes on, since everything stands in `Children`, in Events' `Queue` and in the unmet unit, and the dice hang on the seed and the child's number.
> *Ann leaves in week 90 too:* `ChildLost`; nobody comes in 145.
> *Ann is dismissed in week 37:* the child goes with her; no birth. She goes after this module's step of 37, so other couples throw again at the end of 38.

**A friend retires** (4156, 4157; the details are *Claude's*)

- For those who stay it is as if they were dismissed: the same moods. A child on the way or a baby goes with the parent; a child away needs one parent who is here.
- **The pair is not dropped, it stands still:** no meetings, no throws, no fading, `StillSince` is set. It goes on when both are here again: every week written in it moves on by the weeks it stood still. **Engaged, and the wedding was already told:** it falls away with the retirement (`StillDue`), and is due anew 4 weeks after the return *(Claude's)*.
- They are in nobody's list of who likes whom but at its foot, "retired"; `Partner`, `AreTied` and the cast of events see only people here. **Who is married, engaged or a couple stays it:** no new romance on either side, until the contact is cut. *So nobody comes home to a husband who has married again.*
- The Love Interest of the avatar is none again; the avatar's spouse stays the spouse.

> *Test:* Ann and Bob, married, +70, last met in week 49. Bob retires in 50, is called back in 90. Between: Ann *Heartbroken* for 12 weeks, no romance. In week 90 the opinion is what it was at the end of week 50, status 3, married; `Since` has moved on by 40.
> *Test:* Bob retires in 50, Ann in 60, Bob is called back in 90, Ann in 100: still since 50, moved on by 50.
> *Test:* Bob's contact is cut in 95: Ann feels nothing new, and may fall in love from then on; in the tree Bob is her former husband "who left us".

**Kin** (448, 449): a merc who is hired, or a captive who is kept, is family of a merc of the same race and, for humans, the same `NameList` with a chance of **8%** (`kinChance`). Which merc: evenly. As what: brother or sister 5, cousin 4, parent, child, uncle or aunt, nephew or niece 1 each, grandparent, grandchild ½ each. Somebody born here is never the merc it hangs on: a new brother or sister of theirs would be a baby nobody saw *(Claude's)*. Only the ties the tree has room for are thrown among (nobody gets a third parent). Missing relatives between them are made up, with names from Units (`DealName`). The newcomer takes the family's last name. No such merc in the company: nothing.

> *Example of a weight:* the sum is 14, so a brother or sister in 5 of 14 cases, 36%.

**Moods Relations gives** (points, weeks; `P.moodlets.kinds`; what a point is worth: Needs)

| Mood | Points | Weeks | Who |
|---|---|---|---|
| With a friend | 2 | 1 | Somebody on their quest or in their building is a friend or partner |
| Beside a rival | fixed −1 Morale | 1 | The same with a rival (516) |
| My love | opinion ÷ 10, at most ±10 | 1, given anew each week | Has a partner here |
| Fell in love | 10 | 6 | Both |
| Got married | 20 | 24 | Both |
| At the wedding | 3 | 4 | All other mercs |
| Pregnant | 10 | until the birth is shown, or the child's row goes | The mother, of a man and a woman (4284) |
| My wife is pregnant | 3 | the same; a divorce ends it too *(Claude's)* | The father (4284) |
| Trying for a baby | 3 | the same | Both, after a ritual (4284) |
| Our child is born / Our child is one / Our child is home | 10 each, side by side | 16, a year (4030) | Both parents, those who are here (4029) |
| A birth in the company / A child came home | 3 each | 4 | All other mercs (4029) |
| Dumped / Divorced | −15 / −20 | 12 / 24 | The one who was left |
| Broke it off | −5 | 6 | The one who left |
| Heartbroken | −15 | 12 | Their partner is gone from the company |
| A friend is gone | −5 | 12 | A friend is gone |
| Family is gone | −10 | 12 | A relative is gone |
| Good riddance | 3 | 6 | A rival is gone |
| Kin in chains | −5 | while it lasts | A relative is a captive or thrall here |

Thralls have them too; for them they count as Terror (1536). A mood of a kind replaces the older one of that kind.

> *Example:* Ann is level 10 and Heartbroken. A point is 1% of the Morale that level 10 needs, 38: 15 × 0.38 = 5.7, so **−6** Morale; six weeks later 7.5 × 0.38 = 2.85, so −3.

**The phrase** (448): the family word first, then the status, "of" the name. Neither: "just met" if one of them is here less than 4 weeks; opinion 5 or more "on good terms with", −5 or less "on bad terms with"; else "distant colleague of". A relative who is not in the company carries where they are: "sister of Bera, sold".

**The list on the unit's page** (3845, model RimWorld's social list): partner first, then family, then by strength of the opinion. People with no tie and an opinion within ±4 are only counted ("and 9 colleagues"). As built: a button on the person's page opens it; each row has the face, what they are, a sign for partner, family, friendly or hostile, and the opinion; under the pointer what makes them get along; a press goes to that one's page.

**An event makes two people friends, rivals or lovers** (203 events, `BecomeTied`; 3863):

- **It may come only when they are at least halfway:** friends from opinion 10 (the step is 20), rivals from −10 (the step is −20), lovers from 10 (the step is friends, 20; 4001), and only two who may fall for each other and have no partner. Two who already are what the event would make them don't fit.
- **Then the opinion jumps to the step.** *(Claude's: what was missing is written down as one meeting of that size and fades over 24 weeks like the others, so they stay friends only if they go on getting along.)* Lovers become a couple at once.

> *Example:* two at 12 become friends: a meeting worth +8, opinion 20. Two at 9: the event isn't for them.

## 11. Changed from v5

| v5 | v6 | |
|---|---|---|
| Shown only as a row on the card | The whole list, on the unit's page or a popup of it | 3845 |
| A merc and a thrall may marry | Only two mercs may; a merc and a thrall can be lovers | 4008 |
| Orientation has fixed shares | Seven steps for each, in the settings | 436, 3739, 3847, 4077 |
| Married by the week's step, a notice in the paper | Married by an event of the queue, the same for mercs and the player | 4007, 4011 |
| The avatar falls in love like anybody | Only by the player's Propose | 4001, 4006 |
| No children | Pregnancy, birth, first birthday, return | 3997 to 4013 |
| New friends and rivals are in the paper | No news | 3484 |
| The week's "moment" between two people, by the AI | Gone; events with two people do it | [events.md](../events.md) "What replaces the moment of the week" |
| A lesson has two teachers | One pupil, one teacher: at most one pair a lesson | 3420 |

## 12. Doesn't fit yet

Nothing.

## 13. Questions for the designer

None. *(Settled: a year is 16 weeks, so the first birthday comes 16 weeks after the birth, 4030.)*

*(Settled, 3863: one opinion for two people, the same both ways.)*
