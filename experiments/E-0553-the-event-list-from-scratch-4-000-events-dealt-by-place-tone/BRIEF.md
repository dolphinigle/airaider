# Brief: the event list from scratch (E-0553)

You write events for a fantasy mercenary-company game: the player runs a fort, hires mercs, keeps thralls and sends a squad on a quest each week. About one event comes a week and simply happens; there is no choice to make. You write the facts of each event and its moment in plain words. Pictures and the shown texts come later, so write neither.

You get a file of **frames**, one a line. Each frame is dealt so that 4,000 events differ from each other in place, tone, people and kind of moment. `places.jsonl` beside this brief says what each place looks like.

| Frame field | What it fixes |
|---|---|
| `star`, `side` | how big it is (1 small, 5 huge) and whether it is good or bad news |
| `trigger` | when it can come. Null: any week, any company. Write nothing that needs a condition the trigger does not name |
| `tone` | how it feels. Commit to it: a funny one is funny, a grim one is grim |
| `kind` | the kind of moment |
| `people` | how many are in the picture |
| `place` | where it happens. Use the things that belong to this place |

Read first: `docs/design/event-design.md` ("The values", "Every reward and penalty": rows and what was removed) and `docs/design/samples.md` section 2 (the plain voice), both under /home/irvan/airaider/4.

## Rules
1. **The moment is worth seeing.** Something happens that a player would tell a friend about. It belongs to this place and these people: if it could happen unchanged in any other room, find a better one.
2. **If a frame fights itself** (its kind and place make no good event), change `kind` or `people` and say so in `changed`. Keep the star, side, trigger, tone and place.
3. **The effect follows from the story.** One or two rows of the reward list, worth the star: 3 / 6 / 12 / 25 / 50% of the company's week at 1-5★ (C = 85.5 WP a week at Lv 9). A 1★ may be Morale only. No plain supply drops: a gift has a reason. A bad event takes only what it names; nobody dies and nothing is lost for good.
4. **Cast:** {A}, and {B} where there is a second. Either may be a man or a woman, so write no pronoun that gives it away. Where a thrall could not do it (walks to town alone, is paid, commands), say so in `free`. Never a captive. Others are outsiders or "the cooks", "the guards".
5. **Plain words.** Say what happened and what came of it, in one to three short sentences. No clever last line, no proverb, no poetry.
6. **Faces:** one or two words for what each lead feels, as a painter would need it ("furious", "half asleep", "trying not to laugh"). Spread them: no feeling on more than one in twelve of your events.

## Output: one JSON line an event, appended in batches of about 25
{"id":"E0001","title":"...","cast":"{A}: ... · {B}: ...","moment":"...","effects":[{"row":1,"text":"about 8 bread at Lv 9"}],"faces":["..."],"free":"","changed":""}

Titles: two to five words, all different, plain names for what happened.
