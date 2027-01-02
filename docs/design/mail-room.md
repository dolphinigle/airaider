# The Mail Room: mercs retire, and can be called back

**A new building for v6, asked for by the designer on 31 December 2026 (D-1103 points 4156, 4157, 4159, 4161, 4165).** A merc who has served long enough retires instead of being dismissed; the fort keeps writing to them and can call them back. *(Claude's)* marks what Claude proposed; the designer saw it and raised no objection.

**Beside the [Holiday Room](holiday-room.md):** a vacation is for somebody needed again soon; retirement is for somebody not needed now whom the player doesn't want to lose.

## The rule

- **Names:** final (4196), by tier: Mail Room, Trusty Mail Room, Swift Mail Room, Post Office, Royal Post Office, Magic Post Office. A mail theme is the designer's. The rooms and every small picture are *proposed* on [one page](https://claude.ai/artifact/EAo2ozTpyQHQv4H6rXjfzx) (4191; v6-todo B61).
- **It keeps track of 10 retired mercs at tier 1, 20 at tier 2, 30 at tier 3, 100 at tier 4.**
- **Only mercs with 16 weeks in the company can retire;** anybody else is dismissed, for good. **The weeks count as a merc only** (the designer, 4190): from the day they joined, or for a captive from the day they became a merc.
- **Only one merc can retire a week** (the designer, 4215). While somebody is leaving, Retire is grey for all others and says who leaves; taking it back frees it *(Claude's)*.
- **Retiring takes the week: they leave at End week, not at once** (the designer, 4157). Until then they keep their job, bed and relic, as with a dismissal *(Claude's)*.
- **Without the building there is only dismissal** *(Claude's)*. The button says which of the two it is.
- **When it is full, the player either dismisses the merc for good or cuts contact with one of the retired,** who is then gone for good.
- **Only one merc a week can come back** (4228). Rehire is grey for the others while one is on the way *(Claude's)*.
- **Calling back takes a week:** they arrive the next week. Free, but needs a free bed, which is kept for them from the call on *(Claude's)*.
- **They walk in as themselves, no hooded unknown: the next week they stand in the roster at once** (the designer, 4157). Nothing to reveal or to hire; a small "They're back!" moment *(Claude's)*.
- **They keep what they had and are never treated as a newcomer, in events above all.** *(Claude's list)* Level, skills, stars, traits, look, name, epithets, friends, rivals, marriage, family, memories, the date they first joined. Their relic stays in the fort when they retire.
- **No loss of work, only a mood that fades: "Came back from retirement".** It is severe (the designer, 4159): at first half of the Morale their level needs (50 points), fading evenly over 16 weeks. The same for everybody *(Claude's)*. *Test:* at level 5, who needs 12 Morale: −6 at first, −3 after 8 weeks, gone after 16. At level 21, who needs 172: −86 at first, which carries level 16.
- **They start with the Morale of their old level,** less that mood *(Claude's)*. A newcomer starts at 0 and works at level 1 for a week; they must not.
- **Retiring is one special event with an epilogue: [epilogue.md](epilogue.md) has all of it** (the designer, 4164): what became of them, a farmer for example, written by the AI when it is on. The newspaper shows its title and that it can be clicked; a click opens the whole epilogue. The picture is the place of the new life (a farm) with the merc in it (4219). The designer makes the list of all endings; then the pictures are made.
- **Both are the week's event, 3★, for every purpose** (the designer, 4214): what the paper shows is in [epilogue.md](epilogue.md), "The paper on that day".
- **Coming back shows that place again,** the same picture or an alternate one of it (the designer, 4164).
- **Thralls never retire, only mercs can** (the designer, 4190): a thrall sent back to the pens keeps who they are and costs nothing there.

## Where it is found, and what is read there

- **Behind the Inn in the building tree,** beside the Training Hall and the [Holiday Room](holiday-room.md) (4161).
- **Its goal, "Old friends"** (4161): build the Mail Room; retire a merc; rehire a retired merc. It opens when 6 manpower is first **in use** ([goals.md](goals.md)).
- **The word is "rehire"** (the designer's); "calling back" on this page is the same thing.
- **An epilogue for everybody who retires** (4164, 4165): what they do afterwards. By the AI when it is on; else one written ahead. The newspaper opens it, and it stands on their card here *(the card is Claude's)*. v6-todo B60.
- **Its screen:** [E-0776](../../experiments/E-0776-inside-the-holiday-room-and-the-mail-room-their-screens-as-a/README.md), a mock. **The retired have a page of their own (4168): a cute little post office where everybody is a letter** with a picture of their new life (their sprite on a backdrop) in the portrait's place, and all their data beside it. **The look is accepted (4173),** `screens/mail-room-1-letters.jpg`; `mail-room-2-letters.jpg` has the changes of 4173 and is accepted too (4176; each letter also shows the rarity's colour): no buttons on the letters (a click opens one at the right; Rehire, Memories and Cut contact are only there), every letter with paper, edge, fastening and stamp of its own, room for a long epilogue, the merc's own sprite. *Memories* opens their Memories page. It becomes one kind of card on the one screen for all lists of people (4173). Where its code is: [v6-screens.md](v6-screens.md), "The Mail Room".

## For the builder *(Claude's)*

- Until End week a retirement can be taken back, as a dismissal can (2197). The avatar never retires.
- While retired they use nothing: no bed, needs, wage, manpower, no place in events or counts, but for two kinds of event: "a retired friend" writes, never by name (4164), and the one event of their home, with their name (4199). Their person and all rows that belong to them are kept. **Relations drops a leaver's pairs today; for a retired merc it must keep them.** Cutting contact is then an ordinary leaving.
- For those who stay it feels as a dismissal does today. A child on the way goes along with the parent, as today.
- Nobody works in the building, and it has no toggles.

## Price and words (4234)

**On the building page:** "Retired mercs write to you here, and you can rehire them."

| Step | Gold | Goods | Prestige | What the player reads |
|---|---|---|---|---|
| Build | 15 | 4.21 wood | 0 | Mercs can retire. Keeps up to 10 of them. |
| Tier 2 | 23 | 2.89 clay, 2.89 hides | 0 | Keeps up to 20 retired mercs. |
| Tier 3 | 102 | 13.42 planks, 13.42 furniture | 0 | Keeps up to 30 retired mercs. |
| Tier 4 | 246 | 32.37 rugs, 32.37 velvet | 0 | Keeps up to 100 retired mercs. |

*Every number is the Core Balancing Table's price for that step, the same as at the Hostel, the Tavern or the Common Room* (balance.md R17, R49, "prices"; v5 `P.base.cost.half`, `.tierStep`; the goods are the line "Halls", as at the Hostel). No Prestige: only gatherers and workshops hold it (1635). No gold level: nobody works here and there are no toggles (3025). Tiers 5 and 6 with FT-072. If the balance pass moves the table, these move with it.

**Heard in it:** in E-0758 [`sounds/fort-rooms.json`](../../experiments/E-0758-the-sound-system-of-v6-every-kind-of-sound-the-content-needs/sounds/fort-rooms.json), `mail-room-t1` to `-t4-below`: pigeons at tier 1, then letters and a kettle; all from the finished list, no new recording. *(The words and the picks are Claude's; the picks from what the rooms' pictures will show.)*

## Still to make

| What | Note |
|---|---|
| Its place in the plan of v6 | *done, 1 January 2027:* a module of its own, [Retirement.md](v6-modules/Retirement.md); the person stays in Units for good (4233) |
| What tiers 5 and 6 give | with FT-072 |
| Its events (4164) | all written, in E-0553's final list: built 1, random 4, tier-ups 6, and one for each of the 43 homes, where the retired merc writes, visits or sends something (4199). Pictures wait for Codex |
| Concepts, one sentence a tier | accepted (4196, 4201), on the page above; into E-0648 `tiers.txt` before the pictures are cut |
| Pictures | **done and accepted** (4302), in the assets: 8 rooms, messy but nothing broken (4298, 4299), no letters hanging on strings (`v6/fort/rooms`), boxes, two woodcuts, the sign and the icons Retire, Rehire, Cut contact (E-0670 `where.json`), carved strip, goal picture; its decoration is a Mailbox, not a pigeon house |
| Texts | the epilogues (B60); what a merc says when they retire and when they come back |
