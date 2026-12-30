# Family (v6): the core document

**Couples, pregnancy, birth and the children who come home.** Settled with the designer on 2026-12-30 (D-1103 points 3997, 3998; FT-181). **The engine must support all of it:** the list is in "What the engine must do". How two mercs become friends, lovers and a married couple, and how the family tree works, is v5's and stays ([D-1123](../decisions/D-1123-relationships-and-the-morale-moodlets-built-chemistry-opinio.md)); v6 builds it with Relations ([v6-build.md](v6-build.md)). What is *Claude's* is marked, and may be changed.

## Two rules that never bend

1. **No incest, in anything** (the designer: "per steam guidelines no incest"). Two people who are kin of any degree on the family tree (parent, child, sibling, half-sibling, grandparent, uncle, aunt, nephew, niece, cousin and further) never have romance, a wedding or a pregnancy. *Claude's reading:* the same for a step-parent or step-sibling, and for a child who came home with anybody who was married to one of their parents. It holds everywhere: the roll for romance; **every event that makes two people lovers or needs a couple (the game never casts kin in it; 72 such events now)**; what the AI writes and says (kin are told to it as family, and never flirt); written texts and pictures.
2. **Everybody seen is an adult.** A child is never a unit, a sprite, a face or a name on a card while growing up. The birth picture shows a wrapped bundle and nothing more. The child comes home at 20 years of age, years that were really lived.

## The steps

A year is 12 weeks, so a week is about a month.

| Step | When | What comes |
|---|---|---|
| **Pregnancy** | a married man and woman, both mercs of ours; the chance is below | An event, QUEUED |
| **Birth** | exactly 9 weeks later | An event, QUEUED. The elves take the baby to a special magical realm of theirs, where time runs four times as fast, because a mercenary fort is no place for a baby |
| **Return** | exactly 60 weeks after the birth: 5 years here, 20 there | An event, QUEUED. The child stands at the gate, 20 years old, and joins as a merc |

- **None of them is random:** they come by the count of weeks, never from the week's roll ("these should NOT be ranodm events, instead they are triggered by math"). They wait their turn in the queue as every queued event does, and what an event brings comes with it.
- **One child at a time:** while a couple has a child growing up, there is no new pregnancy until that child has returned. No other limit.
- **Same-sex couples have no children, for now** (the designer).
- **Thralls and captives have none** (*Claude's*).
- **Quests** (*Claude's*): she works on as always, and stays off quests in the last 3 weeks.
- **If a parent leaves the company** (*Claude's*): a pregnant merc who leaves takes the pregnancy with her. A child already with the elves still comes home to the parent who is here, divorced or not; with both gone, nobody comes.

## An expected child holds the couple together

The designer: "it should also add a very strong compaitblity bonus making it difficult to get divorced when pregnant"; "agree with your divorce thing". The numbers are *Claude's*:

| | Chemistry | Opinion of each other |
|---|---|---|
| While she is pregnant | +10 (the most there is: about 90% of their meetings go well) | +40, on top of the +30 of being married |
| From the birth on, for good | +3 | +20 |

A divorce needs an opinion below 0.

## Who the child is

| | How |
|---|---|
| **Man or woman** | even chance, or by the player's own setting for gender where there is one |
| **People** | a coin flip between the father's and the mother's |
| **Skills** | every skill of both parents is a lean of 50%. A lean that applies gives the skill at that parent's star or better, as on a recruit's ticket ([mercs.md](mercs.md), "Rolling a merc's skills"). *Claude's:* a skill that both have gets two tries, the higher star first; two parents have about seven skills together, so about three and a half are passed on, as many as a usual merc has. Whatever is left is rolled as for anybody |
| **Traits** | every trait of both parents is a lean of 50%. *Claude's:* of two that exclude each other (Brave and Craven) a coin picks one; never more than a merc may have |
| **Name, family** | the family name of one parent; son or daughter of both on the family tree, and kin to all their kin |
| **Face** | one of the cast, of that people and gender, not in the company already |
| **Work experience** (the designer: "with job expereince mabye?") | *Claude's proposal:* they learned a trade among the elves: a background that suits their best skill, and the levels of a recruit found that week, never level 1 in a late game |

## The chance of a pregnancy (OPEN, being discussed)

*Claude's proposal:* from 4 weeks after the wedding, each week **a tenth of the couple's opinion of each other, in percent** (the lower of the two): a happy couple at 80 has 8% a week (about 12 weeks to wait), a cool one at 30 has 3%. Lustful doubles it, Chaste halves it, once for each.

**Couples themselves are the bottleneck.** On v5's numbers a company holds about 0.3 couples in the long run ([balance.md](balance.md), "Couples come slower than the page's pace"), and only some are a man and a woman, so most playthroughs would never see a wedding, much less a child. For the family to be part of the game, romance must come more often. *Claude's proposal:* it may start from Friend (opinion 20), not only from Good friend (40). To be checked on paper.

## The events

| Event | One for each | How many | It comes when |
|---|---|---|---|
| Pregnancy | people of the father × people of the mother | 81 | the roll above |
| Birth | man or woman × people, of the child | 18 | 9 weeks later |
| Return | man or woman × people, of the child | 18 | 60 weeks after the birth |

**117 events, not written yet.** They are written as every event is ([prompts.md](prompts.md), [events.md](events.md)), with a pilot first. In a birth or a return the event fixes only the child's people; the other parent may be of any people, and the story must fit that.

## What the engine must do

1. **Kin check** in one place, asked by romance, weddings, pregnancy, the casting of every event, and the facts the AI is given. A test tries every tie of the tree, step-family included, and must find none that can pair up.
2. **Pregnancy as a state of a couple:** mother, father, the week it began; the weekly chance; one child at a time.
3. **The count of weeks:** birth at +9, return at +60, kept in the save, each put into the event queue on its week.
4. **The bonus** to chemistry and opinion while pregnant, and the smaller one that stays.
5. **Off quests** in the last 3 weeks, said on her card.
6. **The child rolled at the birth** (gender, people, skills, traits: the birth event needs the first two), kept off every list until the return.
7. **A unit made from leans** by the same code that makes a recruit from a ticket; on the family tree at once.
8. **The parents' cards** say that a child is growing up, and when they come home.
9. **What happens when a parent leaves,** as above.
