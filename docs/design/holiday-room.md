# The Holiday Room: people without a job go on vacation

**A new building for v6, accepted by the designer on 31 December 2026 (D-1103 points 4154, 4156, 4161).** Whoever is on vacation costs almost nothing, so spare people can be kept. *(Claude's)* marks a detail Claude settled.

**Why:** a spare merc eats a full share and makes nothing: at level 6 about 58% of what a worker makes, at level 21 about a third (balance.md R31, R39). With the room the player can keep people for other quests, and old favourites, though the manpower limit lets only some work. The brakes: few slots, wages, beds and cells, the room's own place and price.

## The rule

- **Names:** final (4196), by tier: Holiday Room, Restful Holiday Room, Splendid Holiday Room, Suite, Royal Suite, Enchanted Suite. Upgrade: **Thralls Welcome.**
- **Tier 1 gives no vacation slot; every tier from the second gives one:** 0, 1, 2, 3, 4, 5 (4699; before that tiers 1 to 5 gave one each, 4195). 3 at release, with tiers 1 to 4; the others with tiers 5 and 6 (FT-072).
- **Nothing makes everybody idle use less.** Tier 6's 25% for all idle people (4195, 4230) is gone (4699).
- **A slot holds one merc or two thralls** (a thrall takes half, as with manpower).
- **Only mercs at first.** *Thralls Welcome*, bought at tier 2, lets thralls in.
- **On vacation:**
  - they use 90% less of every need (4156; 95% before): a merc 0.10 of a good instead of 1.00 (0.02 WP instead of 0.19), a thrall 0.13 instead of 1.29;
  - **their Morale moves as anybody's does, up and down** (4192): a need counts as met when they get that small portion. If the stock has not even that, they miss the need and lose what a worker would. *Test:* a merc wants 0.10 of an ale. Got: Drink gives its full 1.90 points. Half of it: 0.95. None, and no other drink: −1.90. *(Claude's:* a thrall's Terror likewise, by the same tables as every thrall's);
  - **they can't level:** no XP from anything, and no level-up either, even for somebody whose bar is full and only waits for Morale; that level waits until they are back (4167; the full bar is *Claude's reading*). *Test:* 3★ Cooking at 5, bar full, Morale now enough for 6: on vacation they stay 5; the first week after it they are 6;
  - a thrall's Defiance doesn't count;
  - a merc still gets their wage.
- **They still count as idle,** with a vacation icon on them wherever they are shown.
- **Other idle people cost what they cost today,** and idle thralls keep their full Defiance. (A 50% cut for everybody idle from the start was in the first idea; the designer took it out.)
- **More idle people than slots:** whoever has been idle longest goes first. In the room the player swaps who is on vacation.

## Where it is found

- **Behind the Inn in the building tree,** beside the Training Hall and the [Mail Room](mail-room.md) (4161).
- **Its goal, "The first vacation"** (4161, 4699): build the Holiday Room; upgrade it to tier 2; have a merc on vacation for a week. It opens with the building, at 271 Prestige, tier 10 "Popular" (4701; [prestige-gates.md](prestige-gates.md)).
- **Its screen:** [E-0776](../../experiments/E-0776-inside-the-holiday-room-and-the-mail-room-their-screens-as-a/README.md), a mock, **accepted** (4167); notes for the builder in [concept-art.md](concept-art.md). The vacation icon in it is the finished "Resting" one, a hammock *(Claude's)*.

## Details *(Claude's)*

- **Idle** = no job, not on a quest or a loan, not in a lesson, not in a bed of the Infirmary. Captives never count.
- Nobody works in the room, and it has no toggles.
- Who is chosen stays until they get something to do or the player swaps them. Equally long idle: the first by number. No dice, so the forecast and the week agree.
- An odd half slot stays free when only mercs are waiting.
- The 90% comes last, as a factor of its own after thrift, events and difficulty, never added to their shares. It makes the portion smaller, not the points, as thrift does. *Test:* a merc on Normal (75%): 1.00 × 0.75 × 0.10 = 0.075, so 0.08 of a good. A thrall on Hard without other shares, at a full Control share: 1.29 × 0.95 × 0.10 = 0.12.
- Those on vacation may stand in the room in their leisure pose; every merc and thrall has one.

## Price and words (4234)

**On the building page:** "Mercs without a job take a vacation here and use up almost no goods."

| Step | Gold | Goods | Prestige | What the player reads |
|---|---|---|---|---|
| Build | 15 | 4.21 wood | 0 | Nothing yet: the first vacation place comes with tier 2. |
| Tier 2 | 23 | 2.89 clay, 2.89 hides | 0 | One merc without a job goes on vacation: 90% fewer goods, but no leveling up. |
| *Thralls Welcome*, at tier 2 | 86 | 11.32 planks, 11.32 furniture | 0 | Thralls can go on vacation too. Two share one place. |
| Tier 3 | 102 | 13.42 planks, 13.42 furniture | 0 | One more vacation place. |
| Tier 4 | 246 | 32.37 rugs, 32.37 velvet | 0 | One more vacation place. |

*Every number is the Core Balancing Table's price for that step, the same as at the Hostel, the Tavern or the Common Room* (balance.md R17, R49, "prices"; v5 `P.base.cost.half`, `.tierStep`; the goods are the line "Halls", as at the Hostel). No Prestige: only gatherers and workshops hold it (1635). No gold level: nobody works here and there are no toggles (3025). Tiers 5 and 6 with FT-072. If the balance pass moves the table, these move with it. *Thralls Welcome* is priced as every upgrade that improves a building (its tier's upper half, `nodeHalf`).

**Heard in it:** in E-0758 [`sounds/fort-rooms.json`](../../experiments/E-0758-the-sound-system-of-v6-every-kind-of-sound-the-content-needs/sounds/fort-rooms.json), `holiday-room-t1` to `-t4-below`: a creaking hammock, birds, leaves, a harp; two quiet ones have nothing; all from the finished list, no new recording. *(The words and the picks are Claude's; the picks from what the rooms' pictures will show.)*

**What it is worth** *(Claude's sum, from the table's rows; made before 4699, so each row now needs a room one tier higher, and the first place costs tiers 1 and 2 together: 38 gold and their goods)*. The table counts 1, 3, 4 and 5 people without a job at levels 6, 11, 16 and 21, and what a merc uses of all needs there is worth 2.7, 4.4, 6.8 and 12.7 WP a week.

| Level | Places used | Saved a week | Of all the company makes | The last tier pays for itself in |
|---|---|---|---|---|
| 6 | 1 of 1 | 2.4 WP | 7% | 1 week |
| 11 | 2 of 2 | 8.0 WP | 5% | 1 week |
| 16 | 3 of 3 | 18.3 WP | 4% | 2 weeks |
| 21 | 4 of 4 | 45.8 WP | 3.5% | 2 weeks |

A new place for a worker at tier 2 pays for itself in about one week as well, so the usual price fits. The table itself doesn't know the room yet: for C25, [balancer-todo.md](../balancer-todo.md).


## Still to make

| What | Note |
|---|---|
| Its place in the plan of v6 | *done, 1 January 2027:* a module of its own, [Vacation.md](v6-modules/Vacation.md) |
| Its events (4164) | all written, in E-0553's final list: built 1, random 4, somebody on vacation 3, tier-ups 6 (4199; they lean on nothing that stands in only one of a tier's two rooms). Pictures wait for Codex |
| Concepts, one sentence a tier | names final (4196); the rooms and every small picture accepted (4201, 4203), on [one page](https://claude.ai/artifact/EAo2ozTpyQHQv4H6rXjfzx); drawn 1 January 2027: E-0776 [pictures/HOWTO.md](../../experiments/E-0776-inside-the-holiday-room-and-the-mail-room-their-screens-as-a/pictures/HOWTO.md) |
| Pictures | **done and accepted** (4299, 4302), in the assets: 8 rooms and a winter one (`v6/fort/rooms`), boxes (`v6/fort/increase-tier`), two woodcuts; carved strip, goal picture; its decoration, the Potted Palm |
