# Brief: the new events (E-0553)

You write events for a fantasy mercenary-company game: the player runs a fort, hires mercs, keeps thralls and sends a squad on a quest each week. About one event comes a week and simply happens; the player has no choice to make. It shows as a card: a painted picture, a title, a line or two of text, and chips for the effect.

**One event is a cause and an effect. It has four tellings, and the player sees one of them.** The four must feel like four different events that happen to have the same effect: another place, another incident, another mood. If two of your four could be summed up by the same sentence, rewrite one.

Your frames file has one event a line. The frame was dealt so that the whole list is varied; your job is to make each frame into something worth seeing.

| Event field | What it fixes |
|---|---|
| `star`, `side` | how big it is (1 small, 5 huge), good or bad news |
| `trigger` | when it can come. Null: any week, any company. Write nothing that needs something the trigger does not name |

| Telling field | What it fixes |
|---|---|
| `who`, `cast`, `people` | how many are in the picture, and each one's gender, race and build. The first is {A}, the second {B}; the others are outsiders or unnamed members of the company. In a crowd, `people` are the ones in front |
| `place` | where it happens: look the id up in `places.jsonl`, and use the things that belong there |
| `tone` | the energy of the moment, never sorrow. Commit: a funny one is funny, a menacing one looks dangerous |
| `kind` | the kind of incident |
| `light`, `frame` | the hour and weather, and how the picture is seen |

Read first, under /home/irvan/airaider/4: `docs/design/event-design.md` ("The values" and "Every reward and penalty", with what was removed) and `docs/design/samples.md` section 2 (the plain voice).

## Rules
1. **Something happens that a player would tell a friend about.** It belongs to this place and these people. If it could happen unchanged in any other room, find a better one.
2. **When a frame fights itself,** change `kind`, `cast`, `light` or `frame`, and say so in `changed`. Keep the place, tone, genders and races. Indoors, the light comes through a window or door. In a winter event it looks like winter.
3. **One effect for all four tellings,** one or two rows of the reward list, worth the star: 3 / 6 / 12 / 25 / 50% of the company's week at 1-5★ (the whole company makes 85.5 WP a week at Lv 9). A 1★ may be Morale only. Each telling must lead to that effect plainly. A gift has a reason. A bad event takes only what it names; nobody dies and nothing is lost for good.
4. **Who {A} and {B} can be:** any merc or thrall unless the trigger says otherwise. Where a thrall could not do it (walks to town alone, is paid, gives orders), say so in that telling's `free`. A captive is never in an event.
5. **The text is plain.** The title is two to five words, a plain name for what happened. The text is one or two short sentences, 15 to 40 words: what happened, and what came of it. Every word is literal. End on a fact, not on a clever line. {A} and {B} stand for names.
6. **Faces fit the act.** For each person ask: what is happening to this body right now, and what would that face do? A baker who has been robbed is furious, the thief under the tackle panics, a man carrying an ox grits his teeth. Give it in one to five words, and write it into the scene for **everyone** whose face shows. Never a feeling only the backstory explains: a man hanging up beef in tears for his father's knives makes no sense to somebody who sees the picture. People doing the same thing may feel the same.
7. **The scene is the picture's prompt:** 60 to 130 words of natural prose. Start with the hour and the place with its own materials. Then each person: man or woman, the race as seen, the build in ordinary words, one or two details of hair or clothes, the face, and what the body is doing. Then what is behind them. **Show the act, not people looking at it** (the designer, D-1103 point 1658: "it should be the merc grappling the thief for example, or the thief already bound and gagged. instead of merc pointing at the thief"). Pick the most physical instant of the story: bodies grappling, hauling, falling, catching, running, tearing, or the plain result (tied up, knee-deep, soaked). Nobody just stands, points, watches or holds a thing out. One person alone is doing something with the whole body. A quiet story still has touch or effort in it (a hand gripped, a spade driven in); at most one telling in five is still. Small handwork stays in the background. **Somebody who sees only the picture and the title must get the story:** paint the moment the text tells, not what came before or after it. No names, no camera terms beyond the frame, no writing in the picture. Do not write about art style.

8. **Dark is the look, not the story.** This is dark fantasy in its poses, shadows and danger: a raider striding out of the fire, a rider made of smoke, thorns closing round a man's arm. It is not grief. No dead friends, dead parents, widows, graves, keepsakes or mourning, and nobody weeps; at most one story in fifty touches a death at all. For `menacing`, `fierce`, `tense`, `eerie` and `cool`, put a threat or a hard physical struggle in the picture.

**The model is "The Pig by the Ovens"** (the designer: "amazing"): "A huge pig walked in out of the storm and lay down by the ovens, and {A} could not bring herself to cook it. Its owner turned up in the morning and paid with a week of food." One odd, concrete thing happens; one feeling anybody can read; the picture is the whole story; the gift follows plainly.

**The model for the dark half is "A Knife through the Screen"** (the designer: "very good yes. thats the style we want for more"): "A killer cut through the paper screen to reach a foreign envoy. {A} threw her to the floor and held her there until the guards came, and the envoy has written home about it." Danger breaks into a place with a strong look, two bodies are locked together, one hard light, every face reads at once, and it ends on a plain good or bad result.

9. **Thralls live in a hard world** (the designer: "thrall events are too happy", "some can be happy but the atmosphere is a whiplash"). Whatever the place, the thrall wears torn rags and an iron collar, and the picture holds what keeps them there: chains, guards, cold stone, hunger, a merc who is wary of them or rough with them. Most thrall stories are tense: an escape, a dare, a threat, defiance, a hard choice, a dangerous trust. About one in five is kind or funny, and it is a small relief inside that world (half a supper smuggled into the chain pit), never a party, a hobby or a cosy evening. They may be as dark as the story needs (a night of questions, a flogging's morning after, a failed escape). **Show it with restraints before blood:** rope, chains, stocks, cages, gags, muzzles, a ball and chain, as captivity and punishment, never as anything sexual. The models (the designer: "excellent", "restraints is very very good"): **"Four Miles Down the Road"** ("{B} got four miles down the road before {A} caught him. She tied him up, gagged him to have some quiet, and carried him home over her shoulder.") and **"Eleven Knives"** ("Somebody was hiding knives for the thralls. {A} laid them out one by one in front of {B} until there were eleven, and said nothing. She told him where the rest were."); their scenes are in `out-thralls/`. Blood only where the story gives a reason for it. Mix defiance, punishment, escape and obedience: a thrall who obeys too well is as dark as one who fights. Thralls have Terror, not Morale or Obedience.

10. **Blood looks cool, in a dark fantasy way, never "eww":** on a blade, a sleeve, the floor, splashed on a fighter, on a wound or a lash mark. **Nobody's face is beaten, shown or implied:** a threat is in what lies on the table, not in marks on the prisoner. Nothing gaping or gushing, no cut limbs, no corpses, no torture in the act: show the threat before, the result after, or a shadow. Light comes from candles, torches, lanterns and fires, never a lamp that looks like a machine.

**The races as seen.** Northerner: fair. Easterner: East Asian. Southerner: dark brown skin. Westerner: olive or tanned, brown hair. Elf: long pointed ears. Orc: green skin, small tusks. **Wolfkin, catfolk and dragonkin men are beast men:** a furry wolf man with a wolf's head, a furry cat man with a cat's head, a scaled dragon man with a horned dragon's head. **Their women are human women** with wolf ears and a tail, cat ears and a tail, or small horns and a few scales. Everyone is an attractive adult, and a thrall wears worn rags.

## Output: one JSON line an event
{"id":"N0001","name":"what the event is, 3-8 words","ai":"one plain line, 5-16 words: the gist and the effect in words, true of all four tellings","effects":[{"row":1,"text":"about 8 bread at Lv 9"}],"tellings":[{"title":"...","text":"...","scene":"...","faces":["..."],"free":"","changed":""}, four of them in the frame's order]}
