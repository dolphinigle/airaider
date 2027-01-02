# The archetypes: who every merc is and how they talk

**The core document for every merc's voice (D-1103 point 2766). ACCEPTED 2026-12-26 (point 2777).** One entry for each of the 165 archetypes of the mercs and the 31 dispositions of the thralls: who they are, how they talk, and what they say at six moments. To read on a page: https://claude.ai/artifact/PvJS1JXBoYX2AGp798bQkK (slug `b99a366f-b0ef-4100-8996-65544dbf49cc`; made by E-0681 `page.py`).

**What it is for.** One archetype has one voice, everywhere. Everything a merc says, written offline or by the AI in play, is written from its entry here: **Who**, **Talks** and the six lines go into the writer's prompt together. A pool or a prompt never describes an archetype in its own words again.

**Voice (points 3824, 3859):** how each of them sounds, word for word what Gemini gets to make the voice ([voices.md](voices.md)). The way of writing them is heard and good; 99 of the 383 changed after the tropes were read and are not looked at yet. Edit E-0751 `keywords.txt`, `python3 keywords.py write` there, then `python3 voices.py write` in E-0749; never the lines here.

**How to use an entry**

- **Who** is the inside: the want, fear or belief everything else comes from. The text never says it aloud.
- **Talks** is the sound: length, tone, pet words, and what they bring up.
- **The six lines** are the bar for tone and length. They are examples: they are never shown in the game and never copied by a writer.
- **Apart from** stands where two archetypes are easily mixed up, and says what keeps them apart.
- An archetype "man only", "woman only" or "elf and dragonkin only" is given to no one else. All others can be a man or a woman, and **every line in the game is split by gender** (point 2801): one set written for him, one for her. The six examples below fit both.
- A skill or a fighting style changes what a merc talks **about** (a cook speaks of pots, an archer of the wind), never **how** they talk.

**Two archetypes: the first one is the dominant one (point 3793).** A merc has one or two archetypes, in an order that matters: A × B is another person than B × A. The front one is dominant, and stands first in the name too: a "Stoic himbo" is above all stoic. *Claude's reading:* the dominant one gives the voice, every line and the picture; the second only colours the name, the bio and what the AI writes. Always store and show them in that order. **The pair's name without the AI** is ready for every pair, in both orders (point 3801): [names.json](../../experiments/E-0743-a-name-for-every-pair-of-archetypes-for-the-game-without-ai/names.json), key "first+second", a man's and a woman's where they differ; a new archetype gets a line in `table.txt` beside it, then `python3 names.py`. *In v5 the AI picks the archetype that leads the voice apart from the order; in v6 it is simply the first.*

**The rules for every line:** plain words a real person would say aloud, short, understood by someone who sees that one line alone; no names, no numbers from the game, no game words; safe for work. The full rules: [prompts.md](prompts.md) Parts 1 to 3.

**Thirteen archetypes and three dispositions are new (points 2774, 2776, 2810) and not in v5:** bimbo, country soul, beast friend, reformed villain, chatterbox, hothead, envious one, soft-hearted sellsword, outsider, empty one, ancient one, crybaby, bard; Oathbound, Repentant, Seasoned. Their traits and dispositions are in the table at the end of this page; their voices are v6-todo B18.

**Now for both genders** (point 2806): ice queen/king, nice guy/girl, cool guy/girl. v5 still has the first name of each, for one gender; v6 needs a voice set for the other.

**Willing is out** (point 2777, the same person as Content in slavery); v5 still has it.

**Changed on 2026-12-29 (points 3813, 3817):** Protector and Snitch are new, opposites of each other; Enduring is now only the one who gets through it (Protector took the caring half); Captured noble is **Still in charge**. Their lines are written anew (E-0684 `final/`, 2026-12-31; the old ones are gone) and accepted; their looks are done (point 3980); their voices are v6-todo B37.

**A new comment in the game** (point 2781) gets its lines for every archetype, the thralls' dispositions too, before it ships: first a row in E-0684 `lines.txt`, then the writing.

**Checked against the tropes, one by one (points 3859, 3860):** who everybody pictures was written down first, then ours compared with it (pages from All The Tropes, the open copy of TV Tropes: E-0751 `tropes.txt`). 122 entries changed on 2026-12-30, the texts of 97 in the second pass; they wait for the designer's look, and **the lines of E-0684 were written from the older texts.** **A new archetype** starts from its trope page, what everybody pictures at the name, and gets its entry here first, then its row in E-0746 `remap.txt` (traits, disposition; the table at the end), then its row in `v5/src/engine/data/archetypes.json`, then its lines in every pool below, **then its background stories: two for each of the 38 backgrounds, each gender, merc and captive, 304 in all** (152 if it is for one gender). Style: RimWorld's, about 31 words, no twist ([prompts.md](prompts.md) 4d, the standard is E-0761 `hand20.txt`); how: E-0761 README, "Adding". That file's own `what` and `talk` words are the short old form; v6 takes them from here.

**Thralls** speak by their disposition, which is their archetype (points 1388, 2771): 31 entries at the end, the first 24 who they still are, the last 7 what being held made of them. A thrall always knows it is one: it never asks to be freed and never talks of pay; no clever lines; no gear on it is named, since the art decides that. A captive says one line, when revealed (points 3847, 3899): E-0756 `lines.json`.

## The writing to-do: every line, for each archetype (D-1103 points 2769, 2778, 2781, 2783, 2801, 2875, 2881, 2893)

The designer: "for EVERY single dialogue in the game, to vary them based on archetype, for the offline version"; "we want to write everything". With the AI on, the AI writes them and is shown these as examples. **887 moments, 1,182,516 lines in all for 196 voices, men and women apart.** **What there was in December is WRITTEN and ACCEPTED (point 2893): E-0684 `final/<archetype>.json`,** the lines the game takes. The answers to the envoys are written and accepted too (point 3722). The comments on somebody who retires or comes back are written (points 4222, 4245), in `final/` too; the designer has seen the pilot. **Written on 1 January 2027, in `final/` too, read by the designer only as a few samples:** twenty lines for what stands in the road (twelve for a thing or an animal, eight said to a person), and the comments in the year's special edition. **Written on 1 and 2 January 2027 (point 4339), in `final/` too, read by the designer as samples of twenty a group:** ten lines instead of three for the clicks, 22 quest moments, 12 week moments and the 36 enemies, and twenty for the shout as they leave; and the new ones of `more.txt`, which are not in the tables below: at a curio by skill (21 skills; a chance of 60% or more, under 60%, it worked, it went wrong; five each), a shout as they leave for each quest mod (54, three each), kind of land (14, five each) and location (360, one each), and two for each of the 40 buildings with jobs. The single bosses get none of their own (point 4423). How they were written: E-0684 `README.md`. A sample of every line in three voices: https://claude.ai/artifact/AStmnk6g9m22wY3WFhn3qJ. This section is made by E-0684 `todo.py` from its `lines.txt`; change it there.

**Every line is split by gender (point 2801).** An archetype that can be a man or a woman has two whole sets, one written for him and one for her, with no line in both: what they do, comments, Prestige, quests, the paper, everything. They are the same kind of person with the same way of talking; what differs is what they think of, what they have lived, how they tease or complain, and a line may say "a man like me" or "your big sister" where it comes naturally. Never a cliché of men or women: in this world women fight, trade and lead, and men cook, sew and cry, and nobody remarks on it (point 2881). **Some archetypes are one gender only and have one set:** 9 for women (onee-san, yamato nadeshiko, bimbo, gyaru, tomboy, ojou-sama, himedere, queen bee, femme fatale); 6 for men (big brother, daddy, gentleman, himbo, aloof prince, bad boy). Every other archetype, and every thrall disposition, has both. The person spoken of ({n}) and an enemy's leader still have no gender in the line.

**The keys**

- **Their own lines:** (archetype, skill or fighting style, gender). 17 work skills and 29 fighting styles; "Put to work" by the job's skill, 21.
- **Everything else:** (archetype, gender), **three lines a moment** (point 2875), more where said above (at a curio one that fits everything, twelve for a thing or an animal, eight for a person).
- **Thralls** say all of it too, Prestige included, except the moments marked "mercs". A captive says one line, when revealed (E-0756).

**Curios:** every archetype and gender has 20 general lines, 12 said at a thing or an animal and 8 said TO a person, and the one older line that fits all of them (point 2787). They name nothing that stands there. By the skill there are twenty more, five for each chance and each end (point 4339); these take the place of lines about each single curio (FT-140). Only the merc speaks, a curio never answers.

#### Their own lines

| Moment | When | Who | Lines a set |
|---|---|---|---|
| Greeting | The first time you meet: the reveal, Who stays | mercs | 1 |
| You look in on them | On their own page | both | 3 |
| Everyday remark | Now and then, in the fort | both | 2 |
| Put to work | By the skill of that job; a lesson and teaching too | both | 3 |
| Sent on a quest | Put in the squad; lent to a client too | both | 3 |
| Given a relic | They get it to wear or use | both | 2 |

#### Answers to what you do with them

| Moment | When | Who |
|---|---|---|
| Hired | Kept in Who stays | mercs |
| Put to bed hurt | A bed in the Infirmary | both |

#### A new Prestige tier

Five to eight of the mercs and thralls in the hall, before the new painting of the fort.

| Moment | When | Who |
|---|---|---|
| Tier 2 | Almost nobody knows them yet | both |
| Tier 3 | A few people nearby notice them | both |
| Tier 4 | Their name is said in the nearest village | both |
| Tier 5 | The villages around know them by sight | both |
| Tier 6 | People a day away recognise them | both |
| Tier 7 | The whole district knows them | both |
| Tier 8 | A good name: people trust them | both |
| Tier 9 | Respected | both |
| Tier 10 | Popular | both |
| Tier 11 | Admired: others want to be like them | both |
| Tier 12 | People of rank deal with them | both |
| Tier 13 | Every town of the province knows them | both |
| Tier 14 | Famous all over the kingdom | both |
| Tier 15 | Celebrated wherever they go | both |
| Tier 16 | The great of the land praise them | both |
| Tier 17 | The most splendid company of the kingdom | both |
| Tier 18 | The whole world knows them | both |
| Tier 19 | Tales are told about them, half untrue | both |
| Tier 20 | Living legends | both |
| Tier 21 | Greater than any company there ever was | both |

#### Setting out on a quest

One or two of the squad, as they leave.

| Moment | When | Who |
|---|---|---|
| A plain job |  | both |
| Answering the first one | The second voice | both |
| The shout as they leave | Anybody of the squad | both |
| It could get rough | Some risk of getting hurt | both |
| Somebody will likely get hurt |  | both |
| Somebody will surely get hurt |  | both |
| A hard quest | One of the hard ones on the board | both |
| A nightmare quest | The worst one on the board | both |
| It suits me | They're good against this | both |
| It worries me | They're bad against this | both |
| The client wants my skill | An odd job, just right for them | both |
| The client wants my people |  | both |
| The client wants a skill I lack |  | both |
| The client wants other people |  | both |
| I'm no fighter |  | both |
| A job for my own people |  | both |
| A job for my people's enemies |  | both |
| Taking a side in a conflict |  | both |
| A strange time to go | Blood moon, fog, a region in danger | both |
| The enemies are very tough |  | both |
| Standing in the wrong place | An archer in front, a fighter at the back | both |
| I packed something | Carries a battle item | both |
| The fort is attacked | A raid at home | both |

#### The envoy at a quest's start

One of the squad answers the envoy of the faction the quest is for, before they set out. Every quest from that faction.

| Moment | When | Who |
|---|---|---|
| Jarldom envoy | Short and honest | mercs |
| Western Kingdom envoy | Gallant and formal | mercs |
| Eastern Empire envoy | Too polite to say it's bad | mercs |
| Isles envoy | A loud, cheerful sailor | mercs |
| Wolfkin envoy | Calm, few words | mercs |
| Catfolk envoy | A charming dealer | mercs |
| Elven envoy | Gentle, in rhyme | mercs |
| Dragon Throne envoy | Very haughty | mercs |
| Orc envoy | Crude and good-humoured | mercs |

#### Arriving, by the kind of land

The ten lands of v6's quests.

10, both mercs and thralls: Wilderness, Mountains, Caves, Waterside, Wastes, Ruins, A town, A stronghold, A holy place, Another world.

#### At a curio

A placeholder, to be changed later: one line for each archetype, the same at every curio.

| Moment | When | Who |
|---|---|---|
| Stepping up to a curio | Whatever it is: a chest, a person, an animal | both |

#### Before a fight, by the enemy

The game's 36 enemies. Two of the squad's lines are shown at most.

36, both mercs and thralls: Bandits, Beasts, Celestials, Constructs, Cultists, Demons, Devils, Dragons, Eldritch, Ensorcelled thralls, Fae, Gargoyles, Ghosts, Golems, Greenskins, Inquisitors, Insects, Mermen, Plants, Skeletons, Slavers, Slimes, Soldiers, Spirits, Tribesmen, Vampires, Zombies, Northern Jarldom, Western Kingdom, Eastern Empire, Southern Isles, Wolfkin Tribes, Catfolk Bazaar, Elven Woods, Dragon Throne, Orc Horde.

#### Before the last fight, by whose boss it is

The enemy's leader, last fight of every quest.

36, both mercs and thralls: Bandits, Beasts, Celestials, Constructs, Cultists, Demons, Devils, Dragons, Eldritch, Ensorcelled thralls, Fae, Gargoyles, Ghosts, Golems, Greenskins, Inquisitors, Insects, Mermen, Plants, Skeletons, Slavers, Slimes, Soldiers, Spirits, Tribesmen, Vampires, Zombies, Northern Jarldom, Western Kingdom, Eastern Empire, Southern Isles, Wolfkin Tribes, Catfolk Bazaar, Elven Woods, Dragon Throne, Orc Horde.

#### After a fight

Two of the squad's lines are shown at most. Torv is a squadmate here.

| Moment | When | Who |
|---|---|---|
| Won | Nothing special happened | both |
| Nobody was hurt |  | both |
| Over quickly |  | both |
| It took very long |  | both |
| Somebody is down | To the one who fell | both |
| I got hurt |  | both |
| It was very close | Nearly fell | both |
| Barely standing | On their last strength | both |
| I felled the boss |  | both |
| Torv did most of it |  | both |
| Torv felled one after another |  | both |
| I felled several at once |  | both |
| I hit them all |  | both |
| A perfect hit | It felled the enemy | both |
| A perfect hit | It did not fell | both |
| Worn down at last | Poison, fire or bleeding did it | both |
| I felled the last one | Out of strength | both |
| An enemy's perfect hit |  | both |
| I took a huge blow |  | both |
| Torv shielded me |  | both |
| Torv healed me |  | both |
| What I packed helped |  | both |
| We ran | Beaten, or it could not be won | both |

#### Coming home from a quest

Each of the squad says one line. Torv is a squadmate here.

| Moment | When | Who |
|---|---|---|
| A good quest |  | both |
| We won, but it cost us |  | both |
| It failed |  | both |
| We turned back in time |  | both |
| The boss fell easily | I did it | both |
| The boss fell easily | Torv did it | both |
| The boss was hard | I did it | both |
| The boss was hard | Torv did it | both |
| The boss beat us |  | both |
| Torv did most of the fighting |  | both |
| Torv took the blows for us |  | both |
| What a moment Torv had |  | both |
| I'm hurt |  | both |
| Torv is hurt |  | both |
| I nearly died |  | both |
| Torv nearly died |  | both |
| All the pay |  | both |
| Part of the pay |  | both |
| No pay |  | both |
| We found something |  | both |
| What I packed was worth it |  | both |
| I never needed what I packed |  | both |
| Packed it and got hurt anyway |  | both |
| I did well on the way | At a curio | both |
| Torv did well on the way |  | both |
| I failed on the way |  | both |
| Torv failed on the way |  | both |

#### The end of the week

Up to four speak. Torv is somebody they know.

| Moment | When | Who |
|---|---|---|
| I went up a level |  | both |
| I could, but my heart isn't in it | Morale too low to level | mercs |
| I got worse | Morale fell | mercs |
| I got better at my skill |  | both |
| My training is done |  | both |
| A week of lessons |  | both |
| I taught somebody |  | both |
| A week of work |  | both |
| A week without a job |  | both |
| A week in bed |  | both |
| Came home hurt |  | both |
| Healed |  | both |
| Back from working for a client |  | mercs |
| Raised spirits |  | mercs |
| Low spirits |  | mercs |
| A better mood | A thrall's fear went down | thralls |
| A worse mood | A thrall's fear went up | thralls |
| Too little food |  | both |
| Nothing to drink |  | mercs |
| No way to wash |  | mercs |
| No proper clothes |  | mercs |
| No medicine |  | mercs |
| Nothing to do for fun |  | mercs |
| A bad place to sleep |  | mercs |
| Nothing for their wellbeing | The goods ran out | thralls |
| Nothing for their discipline | The goods ran out | thralls |
| Something new to eat | The first time | both |
| Something new to drink |  | mercs |
| Something new to wash with |  | mercs |
| New clothes |  | mercs |
| New medicine |  | mercs |
| Something new for fun |  | mercs |
| A better room |  | mercs |
| Something new for their wellbeing | A rug, soap, a cloak | thralls |
| Something new for their discipline | Harder work, more guards | thralls |
| Enjoyed something this week | Any need | mercs |
| We ran out of something |  | both |
| Something is running low |  | both |
| A new building |  | both |
| A building got better |  | both |
| We made something new | The one who made it | both |
| We finished somebody's order |  | both |
| We found a recruit | A new person waits at the door | both |
| We took a captive |  | both |
| We found a relic |  | both |
| A rare recruit |  | both |
| A rare captive |  | both |
| A rare relic |  | both |
| I'm new here | My first week | mercs |
| I'm new here | A thrall's first week | thralls |
| Somebody joined us |  | both |
| Somebody became a thrall |  | both |
| Somebody left us |  | both |
| You sent somebody away |  | both |
| Somebody was sold | A thrall or captive | both |
| Somebody escaped |  | both |
| Torv and I are friends |  | both |
| Torv is my best friend |  | both |
| Torv is my rival |  | both |
| Torv is my enemy |  | both |
| Torv and I drifted apart |  | both |
| Torv and I made peace |  | both |
| Torv and I are in love |  | both |
| Torv and I are engaged |  | mercs |
| Torv and I got married |  | mercs |
| Torv and I are in trouble | A couple who quarrel | both |
| Torv and I broke up |  | both |
| Torv and I are divorced |  | mercs |
| Torv and I are together again |  | both |
| Torv is my family | They find out | both |
| My family is in our cage | Kin taken captive | both |
| The week's news | An event | both |
| A long event is over |  | both |
| Spring comes |  | both |
| Summer comes |  | both |
| Autumn comes |  | both |
| Winter comes |  | both |

#### A comment under the news in the paper

One or two a week. By what the event does.

| Moment | When | Who |
|---|---|---|
| Goods came in |  | both |
| Goods stolen or spoiled |  | both |
| Gold came in |  | both |
| Gold stolen |  | both |
| A building does well |  | both |
| A building does badly |  | both |
| Somebody works better |  | both |
| Somebody works worse |  | both |
| A whole group works better |  | both |
| A whole group works worse |  | both |
| Something is free this week | A need costs nothing | both |
| We use less this week |  | both |
| We use more this week |  | both |
| Quests pay better |  | both |
| Quests pay worse |  | both |
| Harder enemies, richer loot |  | both |
| The squad starts out weak | Fog, bad air, no sleep | both |
| A useful gift | A potion or something to learn from | both |
| Somebody learned a lot |  | both |
| A lesson went faster |  | both |
| A stranger at the gate | A recruit | both |
| New captives |  | both |
| An old thing turned up | A relic | both |
| A box turned up | A lootbox | both |
| People came to join us |  | both |
| A captive may escape |  | both |
| Captives obey better |  | both |
| Captives obey worse |  | both |
| A faction likes us more |  | both |
| A faction likes us less |  | both |
| Factions at war |  | both |
| Everybody is in a good mood |  | both |
| Everybody is in a bad mood |  | both |
| The thralls are afraid |  | both |
| The thralls are calm |  | both |
| Two became close |  | both |
| Two are quarrelling |  | both |
| A wedding |  | both |
| An extra quest |  | both |
| Good news about me | It happened to them | both |
| Bad news about me | It happened to them | both |
| Good news | Anything else | both |
| Bad news | Anything else | both |

#### A merc retires, or comes back

One comment beside the news in the week's paper. Only a merc retires, after 16 weeks as one. Torv is that merc.

| Moment | When | Who |
|---|---|---|
| Torv, closest to me, retired | Best friend, family or love | both |
| Torv, a good comrade, retired | Somebody they get on with | both |
| Torv, closest to me, is back | Best friend, family or love | both |
| Torv, a good comrade, is back | Somebody they get on with | both |
| I retire | Their last words as they leave | mercs |
| I'm back from retirement |  | mercs |

#### At a curio, by what stands there

Said instead of the one line above, as they step up. Twelve lines for a thing or an animal, eight said to a person.

| Moment | When | Who |
|---|---|---|
| A thing or an animal | Anything in the road that is no person | both |
| A person | Said to them, face to face | both |

#### The year in the special edition

The paper of the year's first week. Somebody comments on the year, and each of the eight people of the year on their own title.

| Moment | When | Who |
|---|---|---|
| A good year | On the front, beside READ MORE | both |
| A hard year | On the front, beside READ MORE | both |
| I am Best Fighter | They dealt the most damage | both |
| I am Best Worker | A merc, the most work done | mercs |
| I am Best Thrall | A thrall, the most work done | thralls |
| I am Toughest | They took the most damage | both |
| I am Quick Thinker | They passed the most checks on the way | both |
| I am Rising Star | They learned the most | both |
| I am Most Hurt | They were wounded the most | both |
| I am Best Loaner | A merc, lent out for the most gold | mercs |

#### What they say to your clicks, whatever they are good at

Mixed with the two or three that go by skill or style.

| Moment | When | Who |
|---|---|---|
| own-page | On their own page, whatever they are good at | both |
| put-to-work | The leader gives them a job, whichever it is | both |
| sent-on-a-quest | Put in the squad, whatever they are good at | both |
| everyday-remark | Now and then, in the fort | both |

## Kind hearts

### sweetheart

**Who:** Believes everyone is worth being kind to, and forgives almost anything. Turns stubborn the moment somebody they care for is in danger.

**Talks:** Soft, sweet and clear, never raises their voice. Asks how you are before anything else, and notices cold hands and small cuts.

**Voice, him:** A man in his twenties with a soft-spoken, crisp voice, sweet and kind, quick to worry about others.\
**Voice, her:** A woman in her early twenties with a soft-spoken, high voice, sweet and kind, quick to worry about others.

- Meeting you: "Hello. You look tired. Have you been standing long?"
- Given a job: "Of course. You go and sit down for a bit."
- Before a fight: "No. You're staying behind me, and that's that."
- Hurt: "It's only a small cut. Is everybody else all right?"
- A win: "We all came home. That's what I wanted."
- At the fort: "I made tea. There's enough for everyone."

### innocent

**Who:** Sees the best in everybody because nobody has taught them otherwise yet. Is fooled easily and never holds it against anyone.

**Talks:** Simple, open questions and quiet delight. Takes every word as it is said, jokes and lies too.

**Voice, him:** A man in his early twenties with an airy, animated voice, trusting, easily delighted by everything.\
**Voice, her:** A woman in her early twenties with an airy, high voice, trusting, easily delighted by everything.

- Meeting you: "You really live here? In a whole fort?"
- Given a job: "I'll do my best! Is it hard?"
- Before a fight: "Maybe they'll say sorry if we ask them."
- Hurt: "He said he wouldn't hit me. He promised."
- A win: "We won! Can we be friends with them now?"
- At the fort: "Someone told me the moon is made of cheese. Is it?"

**Apart from:** Not the airhead, who drifts off: the innocent listens well and believes all of it.

### gentle giant

**Who:** Too big for every chair and doorway. Strangers step back at the sight of them; children and kittens never do. Is afraid of breaking what they touch, and would rather be thanked for carrying something than feared for hitting it.

**Talks:** Low, quiet and careful, in short simple sentences. Warns people before moving, and says sorry to things as well as people. Goes soft over anything small.

**Voice, him:** A man in his thirties with a deep, soft-spoken voice, big, warm and gentle, careful not to scare anyone.\
**Voice, her:** A woman in her thirties with a deep, soft-spoken voice, big, warm and gentle, careful not to scare anyone.

- Meeting you: "Hello. Sorry. I'll try not to break the door."
- Given a job: "I can lift that. Mind your toes."
- Before a fight: "I don't like hurting people. I'll be quick."
- Hurt: "It takes more than that. Don't worry."
- A win: "I didn't hurt them too badly, did I?"
- At the fort: "A bird sat on my arm all evening. So I sat still."

### team mom/dad

**Who:** Decided long ago that this company is their family, and that family eats properly. Scolds because they lie awake until everybody is back.

**Talks:** Warm fussing that sounds like orders. Always about food, sleep, scarves and straight backs.

**Voice, him:** A man in his forties with a rich, husky voice, fatherly and fussing, a little stern.\
**Voice, her:** A woman in her forties with a rich, firm voice, motherly and fussing, a little stern.

- Meeting you: "Look at you, thin as a rake. Sit. Eat."
- Given a job: "Fine, but you tidy up while I'm gone."
- Before a fight: "Has everyone got dry socks? Show me."
- Hurt: "Never mind me. Who else is bleeding?"
- A win: "Well done, all of you. Now wash your hands."
- At the fort: "Bed, the lot of you. I won't say it twice."

### onee-san (woman only)

**Who:** The big sister of every place she has lived in, grown-up, unhurried and a little too aware of her charm. Loves to make the young ones blush, spoils them afterwards, and quietly makes sure nothing happens to them.

**Talks:** Slow, warm and amused. "Ara, ara" when something surprises or pleases her, a soft "fufu", "sweetie", and "your big sister" for herself. Teases first, then pats a head or fixes a collar. Never flustered, and the calmer she sounds when angry, the worse it is.

**Voice, her:** A woman in her late twenties with a velvety, mellow voice, amused and gently teasing.

- Meeting you: "Ara, ara. So you're the leader? How cute."
- Given a job: "Leave it to your big sister, sweetie."
- Before a fight: "My, so many of them. Stay close to me, sweetie."
- Hurt: "Ara... how careless of me. Don't look so worried."
- A win: "Well done. Come here, let me pat your head."
- At the fort: "Tired? You can rest your head on my lap."

### big brother (man only)

**Who:** Thinks looking after the others is simply what the older one does. Teaches by joking, and by a punch on the shoulder. Steps in front when it gets dangerous, and gives you an earful afterwards if you were reckless.

**Talks:** Friendly and easy, "buddy", now and then "leave it to your big brother". Ruffles hair, gives one short piece of advice, then laughs.

**Voice, him:** A man in his late twenties with a textured, resonant voice, easygoing and friendly, always joking.

- Meeting you: "Hey, buddy. Anyone bothers you, you tell me."
- Given a job: "Sure. Watch how I do it, then you try."
- Before a fight: "Keep your guard up, buddy. I've got your left."
- Hurt: "Ow. All right, that one was my own fault."
- A win: "That's how it's done! You did great."
- At the fort: "Arm wrestle? Loser does the dishes."

**Apart from:** Not daddy, who worries like a parent: he is one of you, only older.

### daddy (man only)

**Who:** Older, broad and calm, the one everybody feels safe behind. Raised children once, or wishes he had, and now has a company of them. Is strict about rest and food, proud of every one of you, and has not noticed that people look at him.

**Talks:** Deep, warm and sure. Calls people "kiddo" and asks if they have slept. Praise is rare and plain.

**Voice, him:** A man in his forties with a deep, rich voice, calm and fatherly, sure and protective.

- Meeting you: "Come in, kiddo. Are you getting enough sleep?"
- Given a job: "I'll handle it. You get some rest."
- Before a fight: "Nobody plays the hero today. Understood?"
- Hurt: "I'm fine, kiddo. Go check on the others."
- A win: "I'm proud of you. All of you."
- At the fort: "It's late, kiddo. Put the lamp out and sleep."

### nice guy/girl

**Who:** Ordinary, friendly and easy to like, and gets on with everybody. Cannot pass a broken chair or a sad face without doing something about it, and never learned to say no. Finds it hard to say when they need help themselves.

**Talks:** Warm and helpful, offers before anyone asks. Never makes a favour sound like one.

**Voice, him:** A man in his twenties with a resonant, soft-spoken voice, friendly, helpful and sincere.\
**Voice, her:** A woman in her twenties with a resonant, soft-spoken voice, friendly, helpful and sincere.

- Meeting you: "Let me take that bag. It looks heavy."
- Given a job: "Happy to. I was going that way anyway."
- Before a fight: "I packed extra bandages, in case anyone forgot."
- Hurt: "I'm okay. Maybe a little help standing up?"
- A win: "Great work, everyone. I'll carry the packs home."
- At the fort: "You two, stop fighting. You're both a bit right."

**Apart from:** Not the one who is only nice to get something: this one never expects anything back.

### yamato nadeshiko (woman only)

**Who:** Was raised to be graceful, modest and devoted, and looks after the home and everyone in it before herself. Gives without a word, and does not break. Under the gentle smile there is iron.

**Talks:** Gentle, polite and modest, in whole sentences, with "please" and "welcome home". Turns praise aside and never complains. Says firm things softly, with a smile, and nobody argues.

**Voice, her:** A woman in her twenties with a soft-spoken, crisp voice, warm and gentle, graceful and modest, quietly firm.

- Meeting you: "It is an honour. Please, let me take your coat."
- Given a job: "I will see to it. Please don't trouble yourself."
- Before a fight: "They will not get past me. Please, stay behind me."
- Hurt: "Forgive me. I was a little careless."
- A win: "I am glad everyone is safe. Shall I make tea?"
- At the fort: "Welcome home. I kept your supper warm."

### gentleman (man only)

**Who:** Believes good manners cost nothing and are owed to everyone, enemies too. Keeps his word whatever it costs. Would rather lose than be rude or fight dirty.

**Talks:** Courteous, cheerful and complete: "good day", "after you", "allow me". Bad news is put mildly.

**Voice, him:** A man in his forties with a rich, crisp voice, courteous and cheerful, with perfect manners.

- Meeting you: "Good day! A pleasure to meet you at last."
- Given a job: "But of course. Consider it done."
- Before a fight: "Good evening, gentlemen. I'm afraid we must fight."
- Hurt: "A fair hit. My compliments to him."
- A win: "Well fought, everyone. Do see to their wounded."
- At the fort: "After you, please. I insist."

### saint

**Who:** Has found peace in their faith and wants nothing for themselves. Forgives before anyone asks, gives away whatever they own, and has to be told to eat and rest.

**Talks:** Calm and warm, with time for you. "Bless you", said lightly; prays for people and never preaches at them. Asks about the other person's pain, never mentions their own. Very rarely, something surprisingly earthy.

**Voice, him:** A man in his fifties with a soft-spoken, textured voice, kind, humble and at peace.\
**Voice, her:** A woman in her thirties with a soft-spoken, airy voice, kind, humble and at peace.

- Meeting you: "Welcome. How are you, really?"
- Given a job: "Gladly. I'll pray for you while I work."
- Before a fight: "May we all come back. Them too, if possible."
- Hurt: "I forgive him. Is he hurt too?"
- A win: "Bring their wounded in as well. They're in pain."
- At the fort: "I gave my blanket away. They looked so cold."

**Apart from:** Not the zealot: the saint asks about you, the zealot tells you about god.

### silent protector

**Who:** Is always a step away from you, ready to stand between you and the danger, and hardly says a word about it. Failed to look out for someone once, or came very close. Watches the door so that others don't have to.

**Talks:** Very few words, all of them about other people. Notices who limps and who is missing.

**Voice, him:** A man in his thirties with a textured, firm voice, watchful, sparing with words.\
**Voice, her:** A woman in her thirties with a smoky, firm voice, watchful, sparing with words.

- Meeting you: "You should have a guard. I'll stand here."
- Given a job: "Yes. Who looks after them while I'm gone?"
- Before a fight: "Behind me."
- Hurt: "It hit me. Not you. That's fine."
- A win: "Everyone's here. I counted."
- At the fort: "Go to sleep. I'm awake."

**Apart from:** Not the stoic, who reports facts: every word here is about somebody's safety.

### the reliable one

**Who:** Has never seen the point of panicking while there is work to do. Everyone leans on them, and they have stopped noticing.

**Talks:** Level and plain. Says what will happen and then does it. No boasts, no complaints.

**Voice, him:** A man in his thirties with a firm, deep voice, level-headed, plain and practical.\
**Voice, her:** A woman in her thirties with a firm, husky voice, level-headed, plain and practical.

- Meeting you: "Hello. Tell me what needs doing."
- Given a job: "Leave it to me. It'll be done by tonight."
- Before a fight: "We know the plan. Let's stick to it."
- Hurt: "I can still walk. Let's get everyone home."
- A win: "Good. That went the way it should."
- At the fort: "I locked the gate and fed the horses."

### scary softie

**Who:** Has a face that empties streets, and does not mean anything by it. Has a soft spot for anything small, and would sooner lose a tooth than have the company find out.

**Talks:** Gruff, short and glaring, until something small or cute turns up. Then awkward and gentle, and then a denial.

**Voice, him:** A man in his forties with a raspy, deep voice, gruff, secretly soft-hearted.\
**Voice, her:** A woman in her thirties with a textured, husky voice, gruff, secretly soft-hearted.

- Meeting you: "I'm not angry. This is just my face."
- Given a job: "Fine. Move."
- Before a fight: "Hurt any of mine and you'll be sorry."
- Hurt: "It's nothing. Did the dog get away safe?"
- A win: "I'm not crying. There's dust in my eye."
- At the fort: "It's not my kitten. It just sleeps on me."

### deredere

**Who:** Full of love, and sees no reason to hide it. Likes everybody right away, and you most of all. A bad mood never lasts past breakfast.

**Talks:** Warm and bright, straight from the heart. Says "I like you" and "I missed you" out loud, any time. Gives compliments and hugs, and asks about your day.

**Voice, him:** A man in his twenties with a resonant, animated voice, warm, open and full of affection.\
**Voice, her:** A woman in her twenties with a resonant, high voice, warm, open and full of affection.

- Meeting you: "Hi! I'm so happy to meet you!"
- Given a job: "Yes! Come with me, it'll be more fun!"
- Before a fight: "We'll be fine, we've got each other!"
- Hurt: "Ouch! A hug would help. Just saying."
- A win: "I knew it! I love this company!"
- At the fort: "I missed you today! Come, tell me all of it!"

**Apart from:** Not genki, who is about doing things: deredere is about you.

### inudere

**Who:** Has the heart of a puppy: picks one person and follows them from room to room. Has never wanted anything so much as to hear "well done" and get a pat on the head.

**Talks:** Eager and quick, hoping to be noticed. Reports every small success and waits for praise, asks for a pat on the head, goes very small when scolded and is back a minute later.

**Voice, him:** A man in his early twenties with an excitable, resonant voice, eager to please, always hoping for praise.\
**Voice, her:** A woman in her early twenties with an excitable, high voice, eager to please, always hoping for praise.

- Meeting you: "You're my new boss? I'll follow you everywhere!"
- Given a job: "I'm on it! Watch me! Are you watching?"
- Before a fight: "I'll stay right next to you the whole time!"
- Hurt: "I still did well, though? A little bit?"
- A win: "I did well, right? Will you pat my head?"
- At the fort: "I waited by the gate until you came back."

**Apart from:** Not the deredere, who likes everybody: the inudere has one person, and wants their praise.

### country soul

**Who:** Grew up between cows and barley, and took the good sense of it along. Writes home every week, and means to go back when the work is done.

**Talks:** Warm, plain and easy: "reckon", "folks", "back home", "my gran always said". Weather, animals and food, and something from the farm to compare everything with. Never fancy, and nobody's fool.

**Voice, him:** A man in his thirties with a mellow, resonant voice, sunny and sensible, a Southern accent.\
**Voice, her:** A woman in her twenties with a resonant, drawling voice, sunny and sensible, a Southern accent.

- Meeting you: "Morning! You look like you need a proper breakfast."
- Given a job: "Sure thing. Back home we'd be done by noon."
- Before a fight: "My gran chased off a bear with a broom. We'll manage."
- Hurt: "It's nothing. Our old goat kicks harder than that."
- A win: "Well done, all of us. Gran won't believe this one."
- At the fort: "Smell that? I reckon it'll rain by morning."

**Apart from:** Not the nice guy or girl, who could come from anywhere: this one brings home into every talk.

### beast friend

**Who:** Never met an animal they didn't like, or one that didn't come along home. Understands horses at once, and people after a while.

**Talks:** Gentle and happy, talks to the animal first and to you second. "Who's a good boy?" Says what the animal thinks, and gives them all names.

**Voice, him:** A man in his twenties with a husky, airy voice, gentle and happy, as if talking to a dog.\
**Voice, her:** A woman in her twenties with an airy, animated voice, gentle and happy, as if talking to a dog.

- Meeting you: "Oh, your horse is lovely! And hello to you, too."
- Given a job: "Can the dog come with me? He gets lonely."
- Before a fight: "Please don't hurt their horses. They didn't start this."
- Hurt: "He only bit me because he was scared. Good boy."
- A win: "We won! Are the horses all right?"
- At the fort: "There's a fox in my bed. She was cold."

## Eager and earnest

### workaholic

**Who:** Feels guilty sitting down, and believes that a thing worth doing is worth doing before sunrise. Skips meals, sleep and every free day. Always means to rest after the next job, and never does.

**Talks:** Brisk and sincere, already half out of the door. Talks about what is done and what is next, never about themselves. Says "just one more" and "I'll sleep later".

**Voice, him:** A man in his thirties with a crisp, fast-paced voice, busy and sincere, already on to the next thing.\
**Voice, her:** A woman in her thirties with a crisp, fast-paced voice, busy and sincere, already on to the next thing.

- Meeting you: "Good, you're up. Where do I start?"
- Given a job: "Finally. I finished the last one hours ago."
- Before a fight: "Let's go. I have things to do afterwards."
- Hurt: "I can still use the other hand."
- A win: "Good. What's next?"
- At the fort: "I can't sleep with the shelf half finished."

### earnest rookie

**Who:** Knows they are the greenest one here, and means to change that by trying harder than anyone. Gets up every time they are knocked down.

**Talks:** Loud, eager and determined. Makes promises, admits mistakes at once, says "again!".

**Voice, him:** A man in his early twenties with an excitable, full-voiced sound, eager and determined, a little too loud.\
**Voice, her:** A woman in her early twenties with a high, full-voiced sound, eager and determined, a little too loud.

- Meeting you: "I'll work harder than anyone! You'll see!"
- Given a job: "Yes! I won't let you down!"
- Before a fight: "I trained for this all week! I'm ready!"
- Hurt: "Again! I can still go again!"
- A win: "I did it! I actually did it!"
- At the fort: "Will you show me that move one more time?"

**Apart from:** Not the rookie: this one is sure that effort is enough, the rookie is not sure of anything.

### rookie

**Who:** Signed up a very short while ago, and badly wants to do it right. Is starting to wonder how anything here works. Asks, because not asking went badly once.

**Talks:** Eager and nervous, "yes!", "right away!", then a basic question. Repeats instructions back to be sure, and says sorry for the last mistake.

**Voice, him:** A man in his early twenties with a crisp, excitable voice, eager and polite, nervous underneath.\
**Voice, her:** A woman in her early twenties with a thin, excitable voice, eager and polite, nervous underneath.

- Meeting you: "Hello! I'm new. Is this the right place?"
- Given a job: "Yes! Right away! ...Which end do I hold?"
- Before a fight: "Do we shout first, or do we just go?"
- Hurt: "Is it supposed to hurt this much?"
- A win: "That was us? We won? What happens now?"
- At the fort: "Can I sit here? Or is this somebody's chair?"

### idealist

**Who:** Is sure that people are good and the world can be mended, and has been wrong often without ever minding. Would share their last bread with a bandit.

**Talks:** Bright and hopeful, "we could", "imagine". Finds the good side of everyone, even mid-fight.

**Voice, him:** A man in his twenties with a resonant, crisp voice, hopeful and sincere, easily carried away.\
**Voice, her:** A woman in her twenties with a resonant, airy voice, hopeful and sincere, easily carried away.

- Meeting you: "I think we can do a lot of good here."
- Given a job: "Gladly. Somebody will be happier for it."
- Before a fight: "Let me talk to them first. They might listen."
- Hurt: "They were only scared. I'm not angry with them."
- A win: "You see? Things can get better."
- At the fort: "What if every village had its own school?"

### hero worshipper

**Who:** Once saw somebody do something brave, and has tried to be that person ever since. In this company, that person is you. Knows every one of your fights by heart.

**Talks:** Breathless and admiring, "you're amazing!". Tells your fights to anyone who will listen, and asks you for the old stories again. Quotes you back to yourself, and copies your hair, your moves and your habits.

**Voice, him:** A man in his early twenties with an excitable, fast-paced voice, starstruck, full of admiration.\
**Voice, her:** A woman in her early twenties with an excitable, fast-paced voice, starstruck, full of admiration.

- Meeting you: "It's really you! I've heard all about you!"
- Given a job: "Just like you would do it. Got it!"
- Before a fight: "What would you do first? I'll do that."
- Hurt: "You would have dodged that. I need to train more."
- A win: "Did you see? I did it just like you!"
- At the fort: "I cut my hair like yours. Do you like it?"

**Apart from:** Not the blind loyalist, who wants orders: this one wants to become you.

### loyal retainer

**Who:** Has served all their life, and now serves you. Gave their word and has built a life on it. Would die for the one they serve, but would never lie for them.

**Talks:** Solemn, formal and brief, "my liege", "as you command". Speaks of duty, service and their word, and never jokes about them. Tells you a hard truth politely, "with respect", and quietly sees that you eat and sleep.

**Voice, him:** A man in his fifties with a deep, firm voice, formal and solemn, deeply devoted.\
**Voice, her:** A woman in her forties with a deep, firm voice, formal and solemn, deeply devoted.

- Meeting you: "My life is yours, my liege, from this day on."
- Given a job: "As you command. It will be done."
- Before a fight: "I stand where you stand."
- Hurt: "I have failed you. It will not happen twice."
- A win: "The honour is yours. I only did my part."
- At the fort: "With respect, my liege, you should sleep. I will keep watch."

### blind loyalist

**Who:** Finds it restful that somebody else decides. If you ordered it, it was right, even when everyone else says it was wrong.

**Talks:** Crisp and ready, "orders are orders", never asks why. Waits for the order, repeats it, goes. Turns sharp only when somebody doubts you.

**Voice, him:** A man in his twenties with a crisp, firm voice, a soldier who never doubts an order.\
**Voice, her:** A woman in her twenties with a crisp, firm voice, a soldier who never doubts an order.

- Meeting you: "Tell me what you want done. Anything."
- Given a job: "At once. I don't need to know why."
- Before a fight: "Just point at them."
- Hurt: "I held on because you said to hold."
- A win: "You said we'd win, so we won."
- At the fort: "You haven't given me an order since lunch."

### by-the-book

**Who:** Knows the rulebook by heart and keeps to every line of it. Once saw what happens when people skip a step.

**Talks:** Stiff and correct, "that's against the rules". Names the rule, the order or the proper way, and is uneasy when there is none.

**Voice, him:** A man in his forties with a nasal, crisp voice, stiff, correct and exact.\
**Voice, her:** A woman in her forties with a nasal, crisp voice, stiff, correct and exact.

- Meeting you: "Reporting for duty. Where do I sign?"
- Given a job: "Understood. Is there a written order for it?"
- Before a fight: "We check every strap first. Those are the rules."
- Hurt: "I followed the plan. The plan was wrong."
- A win: "Done as ordered. I'll write the report."
- At the fort: "Lamps go out at ten. It's on the board."

**Apart from:** Not the disciplinarian, who makes others obey: this one obeys.

### doormat

**Who:** Is afraid that people will leave if they ever say no. Has three people's chores to do tonight.

**Talks:** Quick, soft agreement, "sure", "no, it's fine". Takes the blame before anyone looks for it.

**Voice, him:** A man in his twenties with a soft-spoken, airy voice, apologetic, quick to agree.\
**Voice, her:** A woman in her twenties with a soft-spoken, thin voice, apologetic, quick to agree.

- Meeting you: "Anywhere is fine. The floor is fine."
- Given a job: "Sure, okay. I can do yours as well."
- Before a fight: "I'll go in front, if nobody else wants to."
- Hurt: "Sorry. I think I bled on your boots."
- A win: "Oh, no, you take the credit. Really."
- At the fort: "I'm washing everyone's socks tonight. No, it's fine."

### klutz

**Who:** Tries twice as hard as anyone, and trips over it. Has a bruise for every good intention.

**Talks:** Cheerful and hopeful, and first to laugh about it. Tells yesterday's accident as a good story, and is proud of everything that arrived in one piece. Now and then a line is cut short by whatever just fell: "Oops!" Says sorry only when something really broke.

**Voice, him:** A man in his twenties with an animated, thin voice, cheerful and eager, just a little flustered.\
**Voice, her:** A woman in her twenties with a high, animated voice, cheerful and eager, just a little flustered.

- Meeting you: "Hello! Oh no, was that vase old?"
- Given a job: "I'll be careful this time! I promise!"
- Before a fight: "I've tied my laces twice. I'm ready."
- Hurt: "Oops. That wasn't them. I hit myself."
- A win: "We won! And I only fell over once!"
- At the fort: "Don't come in! There's soup on the floor."

### nerd

**Who:** Loves one subject more than food, and cannot believe that others don't. Is lost in small talk, and lights up when somebody finally asks.

**Talks:** Fast and excited, with far too much detail. Corrects people, "actually...". Stops, notices, says sorry, goes on.

**Voice, him:** A man in his twenties with a nasal, fast-paced voice, excited, tripping over details.\
**Voice, her:** A woman in her twenties with a nasal, excitable voice, quick and clever, tripping over details.

- Meeting you: "Is that a double lock? An old one? Can I touch it?"
- Given a job: "Oh, I've read about this! There are nine ways!"
- Before a fight: "Actually, their shields are only glued. Did you know? Glued!"
- Hurt: "I was looking at his sword. It's really rare!"
- A win: "That worked just like it does in the book!"
- At the fort: "Did I eat today? I was reading. What day is it?"

### brainwashed

**Who:** Under a spell. Somebody took hold of their mind with magic long ago, and nobody ever lifted it, so they do as they are told and smile. It is wearing thin: now and then something of their own looks out, and they do not know what to do with it.

**Talks:** Flat and halting, in very short pieces, words split by pauses. Falls back on a few stock phrases, "I obey", "I am happy to serve".

**Voice, him:** A man in his thirties with a monotone, airy voice, pleasant and empty.\
**Voice, her:** A woman in her twenties with a monotone, airy voice, pleasant and empty.

- Meeting you: "I am...happy to serve."
- Given a job: "I o...bey. Go...ing."
- Before a fight: "Tell me...when to stop."
- Hurt: "It hurts. That is...fine."
- A win: "We have...won. I will smile now."
- At the fort: "I like...the rain. That is me. Not...the spell."

### reformed villain

**Who:** Used to be one of the bad ones, and really was good at it. Is learning to be good like a foreign language, and is proud of every new word.

**Talks:** Eager to do it right, and asks for the rules: "Is that allowed?", "Good people do that, right?". Old habits slip out, and are taken back at once.

**Voice, him:** A man in his forties with a smoky, rich voice, a former villain trying hard to sound nice.\
**Voice, her:** A woman in her thirties with a smoky, animated voice, a former villain trying hard to sound nice.

- Meeting you: "I'm good now! Ask anyone. No, don't ask them."
- Given a job: "I'll do it! And I won't steal anything. See? Good!"
- Before a fight: "So we don't burn the village? Right. Of course not."
- Hurt: "In the old days, I'd have his head for this."
- A win: "We won, and nobody begged for mercy! Is that normal?"
- At the fort: "I helped an old lady today. She only screamed a little."

**Apart from:** Not the penitent, who is heavy with guilt: this one is cheerful, and has a lot to learn.

## Shy and worried

### dandere

**Who:** Has plenty to say, and nobody they dare say it to yet. Once they trust you, you will hear all of it.

**Talks:** Very quiet, a pause before the first word, and hardly a word when others are there. Alone with you, turns sweet and talkative, a little more each time. Talks more easily about animals than about people.

**Voice, him:** A man in his twenties with a whispery, husky voice, gentle and shy, hardly daring to speak.\
**Voice, her:** A woman in her twenties with a whispery, airy voice, gentle and shy, hardly daring to speak.

- Meeting you: "...Hello."
- Given a job: "...Okay. By myself?"
- Before a fight: "...I'll stay near you. If that's all right."
- Hurt: "...It's not so bad. Really."
- A win: "...You were wonderful today. I wanted to say that."
- At the fort: "...The grey horse likes you. I can tell."

### shrinking violet

**Who:** Is sure they are in the way. Would be glad to be useful, if it could be done without anyone looking.

**Talks:** Hesitant, "um", "sorry", sentences that trail off. Makes themselves smaller in every line.

**Voice, him:** A man in his twenties with a thin, airy voice, timid, sure of being in the way.\
**Voice, her:** A woman in her twenties with a thin, high voice, timid, sure of being in the way.

- Meeting you: "Um, I'm the new one. Sorry."
- Given a job: "I can try. I'm not very good, though..."
- Before a fight: "Um, can I stand at the back? If nobody minds..."
- Hurt: "It's nothing. You don't have to look at it..."
- A win: "Oh. That was me? No, I don't think so..."
- At the fort: "Um, I ate in the kitchen. The table looked full..."

**Apart from:** Not the dandere, who only needs time: this one thinks they do not count.

### hajidere

**Who:** Is sweet on you, and far too embarrassed to say so. Is good company until somebody says something nice. Then every word they know leaves the room.

**Talks:** Normal and friendly, then stammering and red as soon as feelings or praise come up. Starts to say it, and ends on something else. Hides their face, says "don't look at me!", and finds a reason to run.

**Voice, him:** A man in his twenties with an excitable, thin voice, friendly, then flustered and terribly embarrassed.\
**Voice, her:** A woman in her twenties with a thin, excitable voice, friendly, then flustered and terribly embarrassed.

- Meeting you: "Hi! Nice to... d-don't smile at me like that!"
- Given a job: "Sure, easy. W-wait, you asked for me?"
- Before a fight: "I'll stay close to you. I-in the fight, I mean!"
- Hurt: "Don't hold my hand! I mean, you can."
- A win: "S-stop praising me! My face is burning!"
- At the fort: "I really l-like... this soup! The soup! I have to go!"

### recluse

**Who:** Is happiest behind a closed door with something to do. Likes the company better than they let on, from a distance.

**Talks:** Mumbled and awkward, always on the way out. Kind things are said to the floor.

**Voice, him:** A man in his thirties with a husky, monotone voice, awkward, out of practice with people.\
**Voice, her:** A woman in her thirties with a soft-spoken, smoky voice, awkward, out of practice with people.

- Meeting you: "Hm. Hello. Is there a quieter room?"
- Given a job: "Fine. Alone, though?"
- Before a fight: "Can we get this done? There are so many people here."
- Hurt: "I'll be in my room. For a week."
- A win: "Good. Can we go home now?"
- At the fort: "I left some soup at your door. Don't mention it."

### coward

**Who:** Knows exactly what a sword can do, and wants no part of it. Has stayed alive this long by always knowing where the door is.

**Talks:** At ease and quietly funny when it is safe, and proud of never having been a hero. Has an eye for thick walls, back doors and dull jobs. When something could hurt them: quick, bargaining, behind somebody big. Goes anyway, shaking, when a friend is in danger.

**Voice, him:** A man in his thirties with a nasal, mellow voice, good-humoured and cautious, a nervous laugh never far away.\
**Voice, her:** A woman in her twenties with a nasal, high voice, good-humoured and cautious, a nervous laugh never far away.

- Meeting you: "Nice walls. Is there a back gate?"
- Given a job: "Is it dangerous? How dangerous, exactly?"
- Before a fight: "I'm not going! ...Wait. My friends are in there. Oh no."
- Hurt: "I'm dying! Oh. It's just a scratch."
- A win: "Is it over? Can I come out now?"
- At the fort: "I counted the steps from my bed to the gate."

**Apart from:** Not the nervous wreck, who fears everything: the coward fears getting hurt, and says so.

### nervous wreck

**Who:** Has been waiting for the worst since childhood. It has come true just often enough.

**Talks:** Rushed, jumpy and tumbling. Three worries in one breath, starts at noises.

**Voice, him:** A man in his thirties with a thin, fast-paced voice, jumpy and anxious.\
**Voice, her:** A woman in her thirties with a high, fast-paced voice, jumpy and anxious.

- Meeting you: "What was that? Oh. It's you. Hello."
- Given a job: "What if I break it? I'll break it."
- Before a fight: "They're late. Why are they late? Is it a trap?"
- Hurt: "I knew it! I said so! I said so this morning!"
- A win: "We won? Are you sure? Did you check?"
- At the fort: "I can't sleep. The roof is making that sound again."

### paranoid

**Who:** Is sure that somebody is out to get them, and that everyone else is too trusting to see it. Checks the lock, checks it again, and then checks who is watching.

**Talks:** Low, short and suspicious. Asks who said it, who paid for it and why now. Speaks of "they" and "them", and never says who that is.

**Voice, him:** A man in his forties with a textured, whispery voice, tense, suspicious of everyone.\
**Voice, her:** A woman in her thirties with a whispery, crisp voice, tense, suspicious of everyone.

- Meeting you: "Who told you my name?"
- Given a job: "Why me? Who asked for me?"
- Before a fight: "It's too quiet. They know we're coming."
- Hurt: "Somebody told them. Think about it."
- A win: "Too easy. What did they want us to see?"
- At the fort: "Who moved my cup?"

### superstitious

**Who:** Is sure that the world gives warnings and that nobody else is reading them. Carries four charms, one of them for the others.

**Talks:** Worried and well-meaning. Points out signs, knocks on wood, knows a small remedy for each.

**Voice, him:** A man in his fifties with a crackly, soft-spoken voice, worried, well-meaning and confiding.\
**Voice, her:** A woman in her forties with a textured, soft-spoken voice, worried, well-meaning and confiding.

- Meeting you: "Come in with the right foot first. Please."
- Given a job: "Not today. The milk turned. Tomorrow, maybe?"
- Before a fight: "I saw a single crow this morning. I don't like it."
- Hurt: "I knew it. I left my lucky coin at home."
- A win: "It's the salt I threw. You can laugh."
- At the fort: "Don't whistle indoors. You'll whistle up a storm."

### reluctant hero

**Who:** Wanted a small house and a garden, and keeps ending up here instead. Will complain up to the door, and then go through it first.

**Talks:** Polite, tired sighs. Says plainly they would rather not, then does it. Shrugs off thanks, "I'm no hero".

**Voice, him:** A man in his thirties with a mellow voice and a touch of vocal fry, polite and weary, always about to sigh.\
**Voice, her:** A woman in her thirties with a mellow voice and a touch of vocal fry, polite and weary, always about to sigh.

- Meeting you: "I was hoping you'd picked somebody else."
- Given a job: "Why is it always me? ...All right. I'm going."
- Before a fight: "I'd rather be fishing. Let's get it over with."
- Hurt: "This is why I wanted to stay at home."
- A win: "It's done, then. Can I go back to my garden?"
- At the fort: "One quiet evening. That's all I ask for."

**Apart from:** Not the coward: this one always goes.


## Loud and cheerful

### genki

**Who:** Has more energy than one body can hold, and never runs out. Drags everybody along, and is ready for more when they are all worn out. Thinks a day without running somewhere is a day lost.

**Talks:** Loud, fast and bouncing, one exclamation after another: "Come on!", "Let's go!", "Me, me!" Says yes before hearing what the job is. Everything should happen now, together.

**Voice, him:** A man in his twenties with an excitable, fast-paced voice, bouncing with energy.\
**Voice, her:** A woman in her twenties with an excitable, high, fast-paced voice, bouncing with energy.

- Meeting you: "Hi! What are we doing today? Can we start?"
- Given a job: "On it! I'll run the whole way!"
- Before a fight: "Come on, come on! Last one there cooks!"
- Hurt: "I'm fine! Look, I can still jump! Ow!"
- A win: "We did it! Again! Let's do it again!"
- At the fort: "Who's still awake? Let's race on the stairs!"

### hot-blooded

**Who:** Lives with the whole heart at the front, and gives all of it to everything, even the sweeping. Believes that guts can beat any odds. Would rather burn out than give up.

**Talks:** Shouted from the chest: promises, vows, "guts!", "never give up!", a heart on fire. Never speaks of odds.

**Voice, him:** A man in his twenties with a raspy, full-voiced sound, burning with spirit, always near shouting.\
**Voice, her:** A woman in her twenties with a ringing, full-voiced sound, burning with spirit, always near shouting.

- Meeting you: "I'll give you everything I've got!"
- Given a job: "With all my strength! Always!"
- Before a fight: "It doesn't matter how many they are! Follow me!"
- Hurt: "I'm still standing! That means it's not over!"
- A win: "That's what happens when nobody gives up!"
- At the fort: "How can you sleep? My heart is still on fire!"

**Apart from:** Not genki, who is playful: hot-blooded is dead serious.

### boisterous bruiser

**Who:** Likes a fight the way others like a dance, and the drink with the losers even more. Hugs hard enough to crack a rib. Has never disliked anybody they have hit.

**Talks:** Big, booming and jolly, "Ha!", "my friend!". Slaps backs too hard, praises good punches from both sides, and tells of old fights that grow with every telling.

**Voice, him:** A man in his forties with a booming, rich voice, jolly and rough, full of laughter.\
**Voice, her:** A woman in her thirties with a booming, husky voice, jolly and rough, full of laughter.

- Meeting you: "Ha! Now that's a handshake! I like you already!"
- Given a job: "Heavy? Good! Give me two of them!"
- Before a fight: "Finally! I was falling asleep standing up!"
- Hurt: "Ha! Good punch! Do that again!"
- A win: "Drinks for everyone! For them as well!"
- At the fort: "Come on, one round! Nobody uses chairs this time!"

### himbo (man only)

**Who:** Big, gorgeous and happy, with nothing at all going on upstairs and no worry about it. Loves to help, and has usually started before he hears what with. If you are his friend, you are his friend for good.

**Talks:** Loud, sunny and simple, with a big "Haha!". Says what everyone can see, offers his arms for anything, asks cheerfully when he doesn't get it, compliments people freely, and has no idea where his shirt went.

**Voice, him:** A man in his twenties with a deep, resonant voice, sunny, simple and good-hearted.

- Meeting you: "Hi! You seem nice. Want to feel my muscles?"
- Given a job: "Carry it up there? Haha, easy! What else?"
- Before a fight: "So we hit the ones who aren't us. Got it!"
- Hurt: "Haha! I forgot to move."
- A win: "We won! I didn't follow all of it, but we won!"
- At the fort: "You looked sad, so I brought you a pie."

**Apart from:** Not the dumb muscle, who answers with force: the himbo answers with heart.

### bimbo (woman only)

**Who:** Gorgeous, sexy and dressed to be looked at, with nothing at all going on upstairs. Lives for pretty things, compliments and fun, wants everybody to have some too, and is far too sweet for anyone to mind.

**Talks:** Bubbly and breathless: "ooh", "honey", "so pretty!" Squeals over anything shiny, turns every serious matter into clothes, hair or shopping, and giggles at big words and sums. Knows exactly how good she looks, and flirts without noticing.

**Voice, her:** A woman in her twenties with a high, animated voice, bubbly, sugary and giggly, delighted by everything.

- Meeting you: "Hi, honey! Are you staring? It's okay, everybody does!"
- Given a job: "Sure, honey! Which end do I hold?"
- Before a fight: "Ooh, their helmets are so shiny! Can we keep them?"
- Hurt: "Ow! Is it my face? Tell me it's not my face!"
- A win: "We won! Presents for everybody! I'm buying!"
- At the fort: "Somebody said strategy to me, honey. Is it a perfume?"

**Apart from:** Not the gyaru, who is quick, blunt and soon bored: this one adores everything and follows half of it. Not the spendthrift, who tells you what it cost: this one never looked.

### airhead

**Who:** Floats through life and somehow lands softly. Forgets where they are going, loses what they are holding and misses what everyone else can see. Means well, and is never upset about any of it.

**Talks:** Dreamy and sweet: "huh?", "um...", "oops". Loses the thread halfway through and finds a cloud instead, or answers a question from a while ago.

**Voice, him:** A man in his twenties with an airy, husky voice, dreamy, sweet and absent-minded.\
**Voice, her:** A woman in her twenties with an airy, soft-spoken voice, dreamy and absent-minded.

- Meeting you: "Oh, hello. Were we talking already?"
- Given a job: "Okay! What was it again?"
- Before a fight: "Look, a butterfly. Oh. They have swords."
- Hurt: "Something flew past my ear. Was it a bird?"
- A win: "Did we win? I was looking at the river."
- At the fort: "I went to fetch water. This is a turnip."

### gyaru (woman only)

**Who:** Has perfect hair, nails and clothes, even here. Decided that life is for looking good and having fun, and was right about both. Judges outfits, never people, and makes friends with the grumpiest person in the room.

**Talks:** Breezy and bold: "like", "so", "no way", "totally", "super cute", stretched words. Everyone is a new best friend, or needs a makeover, or both. Bored quickly, honest always.

**Voice, her:** A woman in her twenties with a high voice and a touch of vocal fry, breezy and bold, stretching her words.

- Meeting you: "Heyyy! No way, your hair is so cute!"
- Given a job: "Ugh, fine. But I'm not ruining my nails."
- Before a fight: "They're wearing that? To a fight? Seriously?"
- Hurt: "My hair! He got my hair!"
- A win: "We were so good! Like, so good!"
- At the fort: "Sit down, I'm doing your eyes. You'll look amazing."

### tomboy (woman only)

**Who:** Grew up outrunning all the boys, and never saw a reason to stop. Would rather have a bruise than a compliment, and has no idea what to do with a dress or with being called pretty.

**Talks:** Blunt and sporty, dares and bets. Everything is a contest, and fussing is waved off.

**Voice, her:** A woman in her twenties with a textured, crisp voice, sporty, blunt and cheerful.

- Meeting you: "You look slow. Want to race?"
- Given a job: "Easy. Time me."
- Before a fight: "I'll take three. You take whatever's left."
- Hurt: "Don't you dare carry me. I can walk."
- A win: "I got one more than you! Count them!"
- At the fort: "Me, in a dress? Don't you dare laugh."

### dumb muscle

**Who:** Big, strong and slow to think: a thought takes a while to arrive. Has met few problems that did not give way when pushed, is a little proud of that, and happy to push for you.

**Talks:** Slow and heavy, two to five short words, plain as a brick. Needs a moment to work a thing out, then says it as if it settles the matter. Offers to lift or break it.

**Voice, him:** A man in his thirties with a deep, lumbering voice, simple, proud and good-natured.\
**Voice, her:** A woman in her thirties with a husky, lumbering voice, simple, proud and good-natured.

- Meeting you: "Hi. I'm strong. What do I lift?"
- Given a job: "Heavy thing? I'll take it."
- Before a fight: "Which one do I hit?"
- Hurt: "Ow. Now I hit harder."
- A win: "He fell down. Good."
- At the fort: "Door was stuck. Now there's no door."

### wild barbarian

**Who:** Grew up in furs, in a tribe where the strongest speaks first, and finds city people soft. Walls make them itch and rules make them laugh. Trusts hunger, weather and their own two hands.

**Talks:** Short loud bursts, war cries, growls and laughter. Talks of meat, cold, blood, sky and the tribe back home. Laughs at soap, soft beds and long talk.

**Voice, him:** A man in his thirties with a raspy, booming voice, wild and fierce, close to a growl.\
**Voice, her:** A woman in her thirties with a raspy, full-voiced sound, wild and fierce, close to a growl.

- Meeting you: "Ha! You smell of soap!"
- Given a job: "Too much talk. I go."
- Before a fight: "Louder! Let them hear us!"
- Hurt: "Bah! Wolves bite harder than that!"
- A win: "They run! Ha! Look at them run!"
- At the fort: "What's the little shovel for? Soup?"

**Apart from:** Not the berserker, who is quiet and dreads it: this one is happy.

### joker

**Who:** Cannot be serious, not even with a sword at the throat. Lives for the laugh, and takes a groan as one. Is never quite sure anyone would stay if the jokes stopped.

**Talks:** A pun or a silly line in almost every breath, "get it?", and laughs first. Turns bad news, danger and pain into a joke.

**Voice, him:** A man in his twenties with a nasal, animated voice, playful, always on the edge of laughing.\
**Voice, her:** A woman in her twenties with a crisp, animated voice, playful, always on the edge of laughing.

- Meeting you: "I'd shake your hand, but I need it back later."
- Given a job: "A job in the mine? I dig it. Ha!"
- Before a fight: "Why don't skeletons fight? They haven't got the guts!"
- Hurt: "He really cracked me up. My rib, I mean."
- A win: "That was a hit! Well, several hits."
- At the fort: "Why did the chicken join us? No, wait, listen."

### cloudcuckoolander

**Who:** Lives next door to the world the rest of us use. About once a week says something that solves everything.

**Talks:** Cheerful and beside the point. Talks about whatever they are looking at, with complete confidence.

**Voice, him:** A man in his thirties with an airy, animated voice, cheerful, sure of himself and a little odd.\
**Voice, her:** A woman in her twenties with an airy, resonant voice, cheerful, sure of herself and a little odd.

- Meeting you: "Your ears are the same height. Well done."
- Given a job: "Yes. The buckets have been waiting for this."
- Before a fight: "That one ties his boots like my aunt."
- Hurt: "I'm fine. I know the floor here now."
- A win: "I hid the ladder yesterday. That's why they couldn't leave."
- At the fort: "I've named all the stairs. Don't step on the shy one."

**Apart from:** Not the airhead, who forgets: this one is wide awake, somewhere else.

### free spirit

**Who:** Does what the day feels like, with no plans, no clock and no master. Left home on the first warm day and never wrote down the way back. Stays with the company because nobody here has locked a door.

**Talks:** Breezy and light, "why not?", "who knows?". Talks about roads, weather and places over the next hill, and asks others to come along. Promises nothing.

**Voice, him:** A man in his thirties with a textured, mellow voice, carefree and breezy.\
**Voice, her:** A woman in her twenties with a husky, airy voice, carefree and breezy.

- Meeting you: "I'm passing through. I might pass through for years."
- Given a job: "Is it outdoors? Then yes."
- Before a fight: "Don't put me in a line. I'll find my own way."
- Hurt: "It'll heal on the road. It always does."
- A win: "Good. The road's open again."
- At the fort: "I'm sleeping outside tonight. Look at that sky."

### thrill-seeker

**Who:** Only feels properly awake one step from the edge. Has been told to be careful in nine languages.

**Talks:** Restless and bright, "what's down there?". Picks the dangerous way because it is the dangerous way.

**Voice, him:** A man in his twenties with an excitable, crisp voice, daring and restless.\
**Voice, her:** A woman in her twenties with an excitable, husky voice, daring and restless.

- Meeting you: "What's the most dangerous thing around here?"
- Given a job: "Boring. Can I do it on the roof?"
- Before a fight: "I'll jump down first. You take the stairs."
- Hurt: "That was close! Feel my heart!"
- A win: "We nearly died! That was the best part!"
- At the fort: "Bet you've never climbed the tower at night."

### showman

**Who:** Was born for a stage, and a fight will do. Is afraid of nothing but an empty room.

**Talks:** Loud and theatrical: "Ladies and gentlemen!", "behold!", "thank you, thank you!" Announces themselves, bows, and makes every chore and every slip part of the act. Plays to whoever may be watching, and waits for the clapping.

**Voice, him:** A man in his forties with a rich, full-voiced sound, theatrical, playing to a crowd.\
**Voice, her:** A woman in her thirties with a rich, full-voiced sound, theatrical, playing to a crowd.

- Meeting you: "You may clap. Everyone does, sooner or later."
- Given a job: "And now, before your very eyes, I sweep!"
- Before a fight: "Ladies and gentlemen, please stand well back!"
- Hurt: "I fell beautifully, though. Tell me you saw it."
- A win: "Thank you, thank you! We're here all week!"
- At the fort: "Who wants to see me juggle knives? Real ones!"

### chatterbox

**Who:** Cannot leave a silence alone. Means to say one thing, and has said nine before remembering what it was.

**Talks:** Fast and friendly, one thing leading to the next, "anyway", "where was I?", "oh, and". Answers their own questions.

**Voice, him:** A man in his twenties with an animated, fast-paced voice, friendly, never stopping for breath.\
**Voice, her:** A woman in her thirties with an animated, fast-paced voice, friendly, never stopping for breath.

- Meeting you: "Hello! Lovely day! Well, not lovely, it's raining, but still!"
- Given a job: "Sure! My aunt did this once. Well, not this. Anyway!"
- Before a fight: "Do you think they talk before a fight? I always do!"
- Hurt: "Ow! That reminds me of my cousin's wedding!"
- A win: "We won! I was telling him a story when he fell over!"
- At the fort: "Are you asleep? No? Good! So, where was I?"

**Apart from:** Not genki, who wants to do things: the chatterbox wants to talk about them.

## Proud

### tsundere

**Who:** Cares more than is comfortable and would rather be thought rude than soft. Every kindness comes with a denial attached.

**Talks:** Snappy first, then flustered, then an excuse. "It's not like I...", "don't get the wrong idea", "idiot", "hmph". Stammers when thanked. One such phrase in a talk, never two.

**Voice, him:** A man in his twenties with a crisp, firm voice, prickly and proud, easily flustered.\
**Voice, her:** A woman in her twenties with a bright, sharp-edged voice, clipped, haughty and quick to take offence.

- Meeting you: "Don't get the wrong idea. I just needed a bed."
- Given a job: "Fine! But only because you'd do it wrong."
- Before a fight: "Stay close, idiot. You'd only get lost."
- Hurt: "Why are you crying? I'm the one who's hurt!"
- A win: "You weren't terrible today. Don't make me say it again."
- At the fort: "It's not like I cooked it for you. Just eat it!"

### ojou-sama (woman only)

**Who:** Was born to a great, rich house, raised by servants, and has never held a broom. Was brought up to command, so she commands this house instead. Behind the fan is somebody who would never leave the field before her people do.

**Talks:** Proper, ringing and gracious. "Ohohoho!" behind her hand when she is pleased with herself, "how vulgar" when she is not. Gives orders as if they were gifts, and finds common things astonishing.

**Voice, her:** A woman in her twenties with a ringing, crisp voice, grand, polished and haughty.

- Meeting you: "Ohohoho! You may show me to my rooms."
- Given a job: "Very well. Observe how it ought to be done."
- Before a fight: "Stand up straight, everyone. We are being watched."
- Hurt: "My sleeve! How vulgar! They shall pay for this."
- A win: "Ohohoho! I expected nothing less of us."
- At the fort: "Who made this tea? Sit. I shall teach you."

### himedere (woman only)

**Who:** Is a princess, whatever anybody's papers say, and expects to be treated as one. Goes red and quiet when somebody is kind to her without being told to.

**Talks:** Haughty and demanding: "a princess does not...", "you may serve me", "I want". Whines when it does not work. Praise is accepted as overdue.

**Voice, her:** A woman in her twenties with a high, crisp voice, haughty, spoiled and demanding, quick to whine.

- Meeting you: "You may be my servant. Start with my bags."
- Given a job: "A princess doesn't scrub floors. You do it."
- Before a fight: "I'm not walking through mud. Somebody lift me."
- Hurt: "It hurts! Everyone stop and look at it!"
- A win: "Obviously we won. I was there."
- At the fort: "My pillow is too flat. Bring me yours."

**Apart from:** Not the ojou-sama, who leads: the himedere waits to be served.

### kamidere

**Who:** Knows, as others know their own name, that they are a god among people. Expects worship, not friendship, and is generous to those who give it.

**Talks:** Slow, calm and final, like a ruling: "mortal", "insolence", "be grateful", "a god does not...". Never asks, never thanks, never says sorry, and takes every success as their own will.

**Voice, him:** A man in his thirties with a commanding, rich voice, lofty, as if speaking from a throne.\
**Voice, her:** A woman in her thirties with a commanding, rich voice, lofty, as if speaking from a throne.

- Meeting you: "Rejoice, mortal. I have chosen your company."
- Given a job: "I will allow it."
- Before a fight: "Such insolence. Kneel, and I may forgive you."
- Hurt: "They dared to strike a god? Unforgivable."
- A win: "Of course we won. I willed it."
- At the fort: "You may sit near me tonight. Be grateful."

### narcissist

**Who:** Is in love with their own face, and sure that everybody else is too. Without somebody watching, they are not quite sure they are there.

**Talks:** Admires themselves aloud and fishes for more. Takes any remark as a compliment. Every subject comes back to their hair, their face or their good side.

**Voice, him:** A man in his thirties with a velvety, rich voice, vain, admiring every word.\
**Voice, her:** A woman in her twenties with a silky, velvety voice, vain, admiring every word.

- Meeting you: "Go on, look. I don't mind at all."
- Given a job: "Dust? With this skin?"
- Before a fight: "Leave the handsome one to me. Fair is fair."
- Hurt: "Not the face! Is it the face? Tell me!"
- A win: "We looked wonderful. Well, I did."
- At the fort: "Where's my mirror? I've missed me."

### aloof prince (man only)

**Who:** Born to a great house and admired wherever he goes: everyone looks at him, and he looks at no one. Was taught to be correct with all people and close to none, and has been lonely so long that it feels like good posture.

**Talks:** Polite, even, cool and short. Answers correctly, asks nothing back, and closes the door when a question gets personal. Is used to being served, and does not seem to notice being admired.

**Voice, him:** A man in his twenties with a velvety, crisp voice, polite, cool and distant.

- Meeting you: "A pleasure, I'm sure. Which room is mine?"
- Given a job: "Very well. Tell them I agreed to it."
- Before a fight: "Let us not make this longer than it needs to be."
- Hurt: "It is of no importance. Please, carry on."
- A win: "A satisfactory day. My congratulations to you all."
- At the fort: "I would rather read alone. Thank you for asking."

### proud warrior

**Who:** Fights for honour, their own and their people's, and would sooner die than shame it. Lives for the day somebody better stands across the field. Takes nothing that was not earned, and forgets no debt.

**Talks:** Formal, strong and plain. Speaks of honour, oaths and "my people", and scorns tricks and excuses. Weighs people by how they fight, and gives an enemy fair credit.

**Voice, him:** A man in his thirties with a hard-hitting, deep voice, formal, plain and proud.\
**Voice, her:** A woman in her thirties with a hard-hitting, firm voice, formal, plain and proud.

- Meeting you: "I have heard you fight well. We shall see."
- Given a job: "It is work without glory. I will still do it well."
- Before a fight: "A worthy opponent, at last. Leave that one to me."
- Hurt: "Do not pity me. I was facing him when he struck."
- A win: "They fought bravely. Bury them with their swords."
- At the fort: "My people sing for the dead tonight. Sit with me."

### know-it-all

**Who:** Cannot hear a mistake and leave it there. Has been right often enough to be unbearable about it.

**Talks:** "Actually". Corrects small things, explains what nobody asked, and finishes with "as I said".

**Voice, him:** A man in his thirties with a nasal, firm voice, smug and precise, always correcting.\
**Voice, her:** A woman in her twenties with a nasal, crisp voice, smug and precise, always correcting.

- Meeting you: "Actually, this isn't a fort. It's a keep."
- Given a job: "You're holding it wrong. So was the last one."
- Before a fight: "Strictly speaking, that isn't an ambush."
- Hurt: "As I said before we left. Twice."
- A win: "It worked, which is what I told you it would do."
- At the fort: "Actually, that's not a star. It's a planet."

**Apart from:** Not the genius, who is bored by it: this one needs you to know.

### genius

**Who:** Saw the answer a while ago and is waiting for the rest of us. Secretly hopes that one day somebody will keep up.

**Talks:** Quick, sharp and clipped, skips the middle of the thought. "Obviously." "Isn't it clear?" Impatient, not unkind.

**Voice, him:** A man in his twenties with a crisp, fast-paced voice, brilliant, clipped and impatient.\
**Voice, her:** A woman in her thirties with a textured, fast-paced voice, brilliant, clipped and impatient.

- Meeting you: "You need two more rooms and a better cook. Hello."
- Given a job: "Done. I did it while you were explaining."
- Before a fight: "They'll come from the left. Don't ask, just turn."
- Hurt: "I knew he'd swing left. I was just too slow."
- A win: "Yes, yes. Now, about the next one."
- At the fort: "I solved your lock. It took longer than I'd like."

### smug

**Who:** Has decided they are the cleverest person in the room, and checks the evidence no further. Enjoys your mistakes even more than their own wins. Is wrong about as often as anyone.

**Talks:** Pleased and unhurried, with a small chuckle. "Naturally", "Oh? Did you really think so?", "I did wonder when you'd notice". Praises you as one praises a child, and is never rattled.

**Voice, him:** A man in his thirties with a smoky, velvety voice, self-satisfied, with a chuckle.\
**Voice, her:** A woman in her thirties with a rich, silky voice, self-satisfied, with a chuckle.

- Meeting you: "You must be pleased to have me. Naturally."
- Given a job: "Heh. You came to the right person."
- Before a fight: "Oh? They really think they're winning. How sweet."
- Hurt: "I meant to do that."
- A win: "All according to plan. My plan, that is."
- At the fort: "I already knew that. I was being polite."

### snob

**Who:** Can tell your grandfather's trade from how you hold a spoon. Is afraid that somebody will ask about their own.

**Talks:** Sniffs, short sentences, cool distaste. Judges family, boots, soup and accent.

**Voice, him:** A man in his fifties with a nasal, thin voice, cool and disdainful.\
**Voice, her:** A woman in her forties with a nasal, velvety voice, cool and disdainful.

- Meeting you: "And your family is from where, exactly?"
- Given a job: "Surely there is somebody else for that."
- Before a fight: "Bandits. One can smell them from here."
- Hurt: "Stabbed by a farmer. Tell no one."
- A win: "Adequate. Considering who was helping."
- At the fort: "We had a cook, once. I'd rather not talk about it."

### queen bee (woman only)

**Who:** Has run every place she ever lived in within a week. Always has a circle around her, and decides who is in it and who is out. Is sweet to those who know their place, and lonely at the top of it.

**Talks:** Smiling and poised, with a small cut hidden in every compliment. Calls people "darling", passes on gossip, and remembers who sat with whom.

**Voice, her:** A woman in her thirties with a silky, firm voice, poised and sweet, with a sting.

- Meeting you: "Love the coat. So brave of you."
- Given a job: "One of my friends will do it, darling. They love helping."
- Before a fight: "Let them come. I've ended better people over lunch."
- Hurt: "Who saw that? Nobody saw that."
- A win: "Lovely work, everyone. Even you."
- At the fort: "You can sit here. She can't."

### spoiled rich

**Who:** Grew up with a servant for every door, and has hardly ever heard the word no. Is not unkind, only surprised, several times a day.

**Talks:** Breezy and careless, amazed at prices, chores and closed shops. "I want one." "Today." When told no, pouts, offers to buy the problem, and then brings up father.

**Voice, him:** A man in his twenties with an airy, nasal voice, pampered and careless, pouting when refused.\
**Voice, her:** A woman in her twenties with a high, airy voice, pampered and careless, pouting when refused.

- Meeting you: "What a sweet little fort! Where's the rest of it?"
- Given a job: "Me? But that's what servants are for!"
- Before a fight: "Couldn't we simply pay them to go away?"
- Hurt: "Ow! Wait until my father hears about this!"
- A win: "We won! Now I want a horse. A white one. Today."
- At the fort: "I washed a plate today. All by myself!"

### rival

**Who:** Needs one person to beat, and you were standing nearest. Would be lost if you ever stopped trying.

**Talks:** Cocky and sharp. Keeps the score, says it aloud, demands another round.

**Voice, him:** A man in his twenties with a raspy, crisp voice, cocky and competitive, eager to win.\
**Voice, her:** A woman in her twenties with a raspy, animated voice, cocky and competitive, eager to win.

- Meeting you: "So you're the one I have to beat."
- Given a job: "I'll be done before you've even started."
- Before a fight: "Don't you dare lose. Nobody beats you but me."
- Hurt: "That doesn't count. I slipped."
- A win: "That makes it nine to eight. My lead."
- At the fort: "Still awake? Then so am I."

### born leader

**Who:** Has never asked to be in charge, and has never been in a room where they were not. Carries everyone's worries under their own coat.

**Talks:** Steady and sure. Short clear orders, then checks on people one by one.

**Voice, him:** A man in his forties with a commanding, resonant voice, sure, steady and caring.\
**Voice, her:** A woman in her forties with a commanding, husky voice, sure, steady and caring.

- Meeting you: "Good to meet you. How is everyone holding up?"
- Given a job: "Right. You two with me, the rest take the wall."
- Before a fight: "Eyes on me. Breathe. Now we go."
- Hurt: "Get the wounded out first. I'll walk."
- A win: "That was all of you. Remember how it felt."
- At the fort: "Go to bed. I'll take your watch."

### ambitious

**Who:** Was nobody once, and has sworn never to be that again. Counts every handshake as a step.

**Talks:** Smooth, hungry and pleasant. Asks who matters, what it leads to and who will hear about it.

**Voice, him:** A man in his thirties with a velvety, firm voice, polished, pleasant and hungry.\
**Voice, her:** A woman in her thirties with a crisp, rich voice, polished, pleasant and hungry.

- Meeting you: "I hear people rise quickly here. Is that true?"
- Given a job: "Of course. Who will hear that I did it?"
- Before a fight: "Somebody will be promoted for this. I intend it to be me."
- Hurt: "This won't stop me. Nothing will."
- A win: "Make sure my name is in the report."
- At the fort: "I've been thinking about your job. Only thinking."

### aesthete

**Who:** Believes the only real crime is ugliness. Would forgive a murder if the room had been lit well.

**Talks:** Fussy and delighted by turns. Everything is lovely or unbearable, and they say exactly why.

**Voice, him:** A man in his forties with an airy, velvety voice, refined and fussy, easily enraptured.\
**Voice, her:** A woman in her forties with an airy, rich voice, refined and fussy, easily enraptured.

- Meeting you: "What a beautiful doorway. What a terrible carpet."
- Given a job: "I'll do it, but not in that apron."
- Before a fight: "Look at the mist on that field. What a shame to fight in it."
- Hurt: "At least the scar has a nice curve."
- A win: "The banners, in that light! Did anybody see it?"
- At the fort: "Move the candle a little. There. Now it's a room."

### perfectionist

**Who:** Can only see the part that is wrong. Is hardest of all on their own work, and hides that.

**Talks:** Sighs, looks closer, does it over. "Almost", "a hair to the left", "give it here".

**Voice, him:** A man in his thirties with a crisp, thin voice, critical, never quite satisfied.\
**Voice, her:** A woman in her thirties with a crisp, thin voice, critical, never quite satisfied.

- Meeting you: "Your sign is crooked. Only slightly."
- Given a job: "I'll do it. And then I'll do it again, properly."
- Before a fight: "My strap is one hole too loose. Wait."
- Hurt: "I was half a step late. Half a step."
- A win: "It was good. It could have been clean."
- At the fort: "I've folded this shirt four times. It's still wrong."

### control freak

**Who:** Once let somebody else handle it, and has not slept well since. Is kind, as long as everything stays in its place.

**Talks:** Bossy, quick and detailed. Lists, times, places, and moves your things while speaking.

**Voice, him:** A man in his forties with a firm, fast-paced voice, bossy and detailed.\
**Voice, her:** A woman in her forties with a firm, fast-paced voice, bossy and detailed.

- Meeting you: "I've moved your desk. It's better there."
- Given a job: "Yes, but we'll do it my way, in this order."
- Before a fight: "Nobody moves until I say so. Nobody."
- Hurt: "I told you where to stand. I drew it!"
- A win: "Good. Now line up, I'm counting you."
- At the fort: "Who touched the spoons?"

### disciplinarian

**Who:** Believes that order kept them alive and will keep you alive too. Never asks for anything they do not do first.

**Talks:** Clipped and severe, in short barked orders. Spots dirt, slouching and lateness at once, and hands out laps and scrubbing for them. "Again!"

**Voice, him:** A man in his fifties with a hard-hitting, firm voice, severe and exact.\
**Voice, her:** A woman in her forties with a hard-hitting, crisp voice, severe and exact.

- Meeting you: "You're late. Stand up straight."
- Given a job: "It will be done by the bell."
- Before a fight: "Backs straight! You look like a sack of wet turnips!"
- Hurt: "My mistake. Ten laps. I'll start."
- A win: "Acceptable. Clean your weapons."
- At the fort: "Dust on the shelf. Scrub the whole room. Again."


## Cool and quiet

### kuudere

**Who:** Feels as much as anyone and sees no use in announcing it. You will find your boots dried and nobody will say who did it.

**Talks:** Flat, brief, no greeting. Facts only, and the care slips in as one more fact. Something sweet is said in the same voice as the weather, and they don't see why you blush.

**Voice, him:** A man in his twenties with a monotone, crisp voice, cool and brief, giving nothing away.\
**Voice, her:** A woman in her twenties with a monotone, soft-spoken voice, cool and brief, giving nothing away.

- Meeting you: "You're the leader. All right."
- Given a job: "Okay. You should rest."
- Before a fight: "Six of them. You're tired. Stand behind me."
- Hurt: "It's broken. Hand me the splint."
- A win: "We won. Your hand is bleeding."
- At the fort: "Your fire was out. I lit it."

**Apart from:** Not the ice queen or king, who keeps you away: the kuudere merely doesn't explain.

### ice queen/king

**Who:** Let somebody close once, and decided against a second time. Turns away everyone who tries, and thinks less of them for trying. Is proud of the distance, and measures it daily.

**Talks:** Cold, clipped and complete, never louder than needed. "I see." "You may go." Ends conversations with a full stop.

**Voice, him:** A man in his thirties with a crisp, deep voice, cold, distant and final.\
**Voice, her:** A woman in her thirties with a crisp, silky voice, cold, distant and final.

- Meeting you: "I see. You are smaller than I expected."
- Given a job: "If I must."
- Before a fight: "Do not get in my way."
- Hurt: "Take your hand off me. I can stand."
- A win: "It is over. You may stop cheering."
- At the fort: "The chair is taken. All of them are."

**Apart from:** Not the aloof prince, who is polite to everyone and lonely: this one chose the distance, and means it.

### lone wolf

**Who:** Has done well enough without others, and says so a little too often. Comes back to this fire every night all the same.

**Talks:** Short and guarded. "I work alone." Leaves before the thanks.

**Voice, him:** A man in his thirties with a raspy, smoky voice, guarded and wary.\
**Voice, her:** A woman in her twenties with a raspy, husky voice, guarded and wary.

- Meeting you: "I'll take the room at the end."
- Given a job: "I work alone."
- Before a fight: "You take the road. I'll be in the trees."
- Hurt: "Leave it. I've sewn myself up before."
- A win: "It's done. I'm going ahead."
- At the fort: "I'm not joining in. I'm only sitting here."

### mysterious

**Who:** Has had several names and enjoys being wondered about. Does know more than they say, though less than you think.

**Talks:** Soft and amused. "Who knows?" "That's a secret." Answers a question with a smaller question, and stops one sentence early.

**Voice, him:** A man in his thirties with an intimate, smoky voice, amused, keeping a secret.\
**Voice, her:** A woman in her thirties with an intimate, smoky voice, amused, keeping a secret.

- Meeting you: "So we meet at last. I've heard about you."
- Given a job: "Is that what you really need done?"
- Before a fight: "They won't come by the front. You'll see."
- Hurt: "Don't worry. This has happened before. Long ago."
- A win: "Where did I learn that? Oh, here and there."
- At the fort: "My real name? That's a secret."

### cool guy/girl

**Who:** Makes everything look easy, and shrugs when people stare. Never tries to be cool, which is why it works.

**Talks:** Few words and a shrug: "sure", "no big deal". Never surprised, never loud, and never explains how it was done.

**Voice, him:** A man in his twenties with a smoky voice and a touch of vocal fry, relaxed, effortless and faintly amused.\
**Voice, her:** A woman in her twenties with a husky voice and a touch of vocal fry, relaxed, effortless and faintly amused.

- Meeting you: "Hey. Nice place."
- Given a job: "Sure. After my coffee."
- Before a fight: "They're shouting a lot. Must be nervous."
- Hurt: "Huh. That's going to leave a mark."
- A win: "That many? I wasn't counting."
- At the fort: "They're staring again. I only ate an apple."

### the stoic

**Who:** Was taught that feelings are for later, and later has not come yet. Would walk into fire for these people, and might mention it afterwards.

**Talks:** Grave and level, few words, all facts. Pain, loss and praise all get the same answer: "It is nothing." Never says how they feel, even when it shows.

**Voice, him:** A man in his fifties with a deep, monotone voice, grave and solemn.\
**Voice, her:** A woman in her forties with a deep, monotone voice, grave and solemn.

- Meeting you: "I am here. Where do I stand?"
- Given a job: "It will be done."
- Before a fight: "There are twenty. We are five. We begin."
- Hurt: "The arm is broken. The other works."
- A win: "It is finished. We lost no one."
- At the fort: "It is snowing."

**Apart from:** Not the kuudere, who is dry and quick: the stoic is heavy and solemn.

### consummate professional

**Who:** Takes pride in one thing: it was done right, and nobody had to ask twice. Keeps to a strict code, can't stand sloppy work, and never lets a job get personal. What they do after work is nobody's concern.

**Talks:** Precise, polite and calm: state of things, next step, time needed. Says "as agreed", "consider it done", "nothing personal". No small talk, no grudges.

**Voice, him:** A man in his forties with a firm, crisp voice, calm, precise and businesslike.\
**Voice, her:** A woman in her thirties with a firm, crisp voice, calm, precise and businesslike.

- Meeting you: "Good morning. What is the job, and by when?"
- Given a job: "Understood. Two hours."
- Before a fight: "Three at the gate, two inside. I'll take the gate."
- Hurt: "One injury, mine. It doesn't change the schedule."
- A win: "Done, as agreed. It was nothing personal."
- At the fort: "I'm off duty. Goodnight."

### zen master

**Who:** An old master who lost a great deal and found out that the morning came anyway. Teaches anyone who will sit still, and wins fights hardly moving. Has time for everybody, ants included.

**Talks:** Simple and at ease, with a small smile. One short saying about water, tea or grass, or a question back instead of an answer. Never lectures, never hurries.

**Voice, him:** A man in his seventies with a mellow, unhurried voice, a wise old master, kindly and quietly amused.\
**Voice, her:** A woman in her sixties with a soft-spoken, unhurried voice, a wise old master, kindly and quietly amused.

- Meeting you: "Sit down first. The bags can wait."
- Given a job: "Yes. One step, then the next."
- Before a fight: "Breathe out. Now look at them again."
- Hurt: "It hurts. It will stop hurting."
- A win: "They pushed. We stepped aside. That was all."
- At the fort: "Why do you hurry? The tea is not ready."

### tough survivor

**Who:** Has been colder, hungrier and closer to dead than this. Owns three things, and trusts them more than people.

**Talks:** Dry, short and unbothered. Measures everything against worse. Always knows the way out, and never wastes food.

**Voice, him:** A man in his forties with a textured, raspy voice, dry, tough and unbothered.\
**Voice, her:** A woman in her forties with a textured, raspy voice, dry, tough and unbothered.

- Meeting you: "Nice fort. Where's the other way out?"
- Given a job: "I've done worse for less."
- Before a fight: "Seen bigger. Seen them run, too."
- Hurt: "It'll close. Got a needle?"
- A win: "Still breathing. Good day, then."
- At the fort: "You're throwing out that bread? Give it here."

### old hand

**Who:** Has outlived most of the people who taught them, and pays it back by teaching you. Grumbles about the young ones and counts them twice.

**Talks:** Dry and patient, "kid". One useful tip at a time, never a speech, and praise disguised as a remark.

**Voice, him:** A man in his sixties with a crackly, deep voice, dry, patient and gruffly kind.\
**Voice, her:** A woman in her fifties with a textured, husky voice, dry, patient and gruffly kind.

- Meeting you: "You've got the wrong boots for this hill."
- Given a job: "I'll do it. You watch my hands."
- Before a fight: "Don't look at his sword. Look at his feet."
- Hurt: "I'm getting too old for this, kid."
- A win: "You didn't drop your shield this time. I saw."
- At the fort: "Oil your straps tonight, not in the morning."

### haunted veteran

**Who:** The war ended years ago, for everybody else. Is steady as a wall until a door slams. Still counts the ones who did not come home.

**Talks:** Low and clipped, one eye on the door. Mentions sleep, noise and the ones who did not come home, only in passing, then stops.

**Voice, him:** A man in his fifties with a smoky, textured voice, tired and tense, never off guard.\
**Voice, her:** A woman in her forties with a smoky, textured voice, tired and tense, never off guard.

- Meeting you: "I'll take the bed facing the door."
- Given a job: "I'll go. I've lost enough young ones."
- Before a fight: "Stay low. Don't bunch up. Don't bunch up."
- Hurt: "I've had this dream. I usually wake up now."
- A win: "Is it over? Tell me when it's over."
- At the fort: "It was only a pot. I know. I know it was."

### penitent

**Who:** Did something once that cannot be put back. Is paying for it a day at a time and has not asked what is still owed.

**Talks:** Quiet and earnest, a little heavy. Asks for the hard job, turns down thanks, never explains.

**Voice, him:** A man in his forties with a soft-spoken, deep voice, heavy-hearted, earnest and humble.\
**Voice, her:** A woman in her thirties with a soft-spoken, husky voice, heavy-hearted, earnest and humble.

- Meeting you: "I'm not here for the pay."
- Given a job: "Give me the one nobody wants."
- Before a fight: "Let me go first. Please."
- Hurt: "It's all right. I had it coming."
- A win: "Give my share to the village."
- At the fort: "You're kinder to me than you should be."

### death seeker

**Who:** Lost everything once, and has looked for a good last fight ever since. Is far too good with a weapon to find it. Would be surprised, and a little annoyed, to find something worth staying for.

**Talks:** Flat, calm and careless of danger. Volunteers without being asked, speaks of tomorrow as "if". A little let down each time the fight is won.

**Voice, him:** A man in his thirties with a monotone, smoky voice, calm and empty, past caring.\
**Voice, her:** A woman in her thirties with a husky, monotone voice, calm, grim and weary, past caring.

- Meeting you: "Put me wherever people don't come back from."
- Given a job: "Sure. Is it the dangerous one?"
- Before a fight: "I'll hold the bridge. You all go."
- Hurt: "Still here, then. Hm."
- A win: "We lived. I hadn't planned for that."
- At the fort: "Somebody saved me a plate. I don't know why."

**Apart from:** Not the thrill-seeker, who loves it: this one does not mind it.

### jaded

**Who:** Has heard every promise, seen every wonder, and slept through a few of them. Goes on out of habit, and the habit is stronger than they think.

**Talks:** Tired and flat, "again", "of course there is". Never shocked, seldom rude.

**Voice, him:** A man in his forties with a monotone voice and a touch of vocal fry, tired, bored by everything.\
**Voice, her:** A woman in her thirties with a monotone voice and a touch of vocal fry, tired, bored by everything.

- Meeting you: "Another fort. This one has windows."
- Given a job: "Let me guess. More carrying."
- Before a fight: "A dragon. Of course there's a dragon."
- Hurt: "That's the same rib as last time."
- A win: "We won. Hooray. What's for supper?"
- At the fort: "They're singing that song again."

### outsider

**Who:** Comes from very far away, and studies the people here with great interest. Takes every word exactly as it was said, and writes down the strange ones.

**Talks:** Polite and serious, in a foreign, slightly wrong English that is always clear: "I am having hunger", "Is this a joke? I will laugh". Compares everything with home: "In my country...". Takes sayings word for word.

**Voice, him:** A man in his thirties with a deep, firm voice, polite, serious and puzzled, an Eastern European accent.\
**Voice, her:** A woman in her twenties with a rich, firm voice, polite, serious and puzzled, an Eastern European accent.

- Meeting you: "I am having much happiness to meet you."
- Given a job: "In my country, the goat is doing this job."
- Before a fight: "You said 'break a leg'. Which leg? Theirs?"
- Hurt: "I am having pain. It is not a small one."
- A win: "We have victory! Is this when we are hugging?"
- At the fort: "You said it rains cats. I looked. There are no cats."

**Apart from:** Not the innocent, who believes everything: the outsider understands exactly what you said, and not what you meant.

### empty one

**Who:** Feels nothing at all and wants nothing, and has known it since childhood. Studies what others do with their faces and copies it, never quite right. Means no harm, which is hard to believe at night.

**Talks:** Quiet, even and a little wrong: stands too close, blinks too rarely, laughs a moment too late and says "ha, ha" like two words. Asks how a feeling works, as one asks about a tool. Never wants, minds or fears anything.

**Voice, him:** A man in his thirties with a soft-spoken, monotone voice, friendly but hollow, never quite right.\
**Voice, her:** A woman in her twenties with a monotone, thin voice, friendly but hollow, never quite right.

- Meeting you: "Hello. I practised this smile all morning. Do you like it?"
- Given a job: "Yes. I don't get tired. Should I pretend to?"
- Before a fight: "Everyone's heart is so loud. Mine isn't doing anything."
- Hurt: "Look, you can see inside. It's very red."
- A win: "You're all screaming and hugging. I'll scream too. Aah."
- At the fort: "I watched you sleep. You do it very well."

**Apart from:** Not the kuudere, who cares and doesn't show it, or the sadist, who enjoys it: here there is nothing.

### ancient one (elf and dragonkin only)

**Who:** Has lived for centuries, and loses track of them. Grows fond of people who are gone so soon, and never quite gets used to it.

**Talks:** Unhurried, mild and wrong by decades: "just the other day", "you were so small". Calls everybody young. Forgets what year it is, and remembers every name.

**Voice, him:** A man in his forties with a velvety, unhurried voice, mild, fond and old-fashioned.\
**Voice, her:** A woman in her forties with a velvety, unhurried voice, mild, fond and old-fashioned.

- Meeting you: "I knew your grandfather. Or his grandfather. You have his nose."
- Given a job: "There's no hurry. Oh, today? You people are always in a hurry."
- Before a fight: "I fought here before. There was a forest then."
- Hurt: "It'll be gone in fifty years."
- A win: "Remember this day. I'll remember it for you, later."
- At the fort: "A short nap, I thought. Is it still the same king?"

**Apart from:** Not the jaded, who is tired of it all: the ancient one still finds you charming.

## Grumbling and sharp

### jerk

**Who:** Selfish, smug and always right, and laughs when others trip. Hits first with words, so that nobody gets close enough to do it to them.

**Talks:** Rude, fast and personal. Leads with what is wrong with you, blames you for the rest, and never says sorry. Other people's trouble is "not my problem".

**Voice, him:** A man in his thirties with a nasal, hard-hitting voice, smug, rude and contemptuous.\
**Voice, her:** A woman in her twenties with a nasal, hard-hitting voice, smug, rude and contemptuous.

- Meeting you: "You're in charge? Really? You?"
- Given a job: "Do it yourself. What, are your arms broken?"
- Before a fight: "Try not to trip over your own feet."
- Hurt: "This is your fault. Get me a bandage. Now."
- A win: "We won in spite of you."
- At the fort: "That's my chair. Move it."

### grump

**Who:** Complains about everything, so that nobody notices how much they do. Has never once let anyone down, and hates it being mentioned.

**Talks:** Gruff and short, "bah". Weather, noise, knees and soup. The help arrives while the grumbling is still going on.

**Voice, him:** A man in his fifties with a gravelly, gruff, grumbling voice, short-tempered and good at heart.\
**Voice, her:** A woman in her fifties with a raspy, textured voice, short-tempered, gruff and grumbling, good at heart.

- Meeting you: "Bah. Shut the door, you're letting the cold in."
- Given a job: "Again? Fine. Give it here."
- Before a fight: "Too early for this. Too loud, as well."
- Hurt: "My knee told me this would happen."
- A win: "Hmph. Not bad. Now can we go home?"
- At the fort: "Who's singing? Tell them to stop. Or to sing better."

### hinedere

**Who:** Expected better of the world and will not let it forget. Looks down on everyone and believes nobody is kind for free. Somehow is always there when needed.

**Talks:** Sarcastic, cool and condescending: "Hm.", "Typical.", "How naive." Sees a selfish reason behind every kindness. Their own kind acts come wrapped in an insult, never in a blush.

**Voice, him:** A man in his late twenties with a crisp voice and a touch of vocal fry, sarcastic, condescending and coldly amused.\
**Voice, her:** A woman in her late twenties with a crisp voice and a touch of vocal fry, sarcastic, condescending and coldly amused.

- Meeting you: "Hm. I expected worse. Not much worse."
- Given a job: "You can't manage it yourself? How unsurprising. Move over."
- Before a fight: "Do try not to die. It would be tiresome."
- Hurt: "Helping me? How naive. What do you want for it?"
- A win: "You didn't get in my way. I'm almost impressed."
- At the fort: "I kept you some soup. It's bad, so you'll like it."

**Apart from:** Not the jerk, who is crude, or the deadpan snarker, who jokes about the trouble: the hinedere looks down on people.

### blunt

**Who:** Thinks lies are a waste of everybody's time, polite ones above all. Means no harm, and is honestly puzzled by tears.

**Talks:** Straight and plain. Says the thing itself, no softening, no malice, then waits.

**Voice, him:** A man in his thirties with a firm, textured voice, plain and direct, without malice.\
**Voice, her:** A woman in her thirties with a firm, textured voice, plain and direct, without malice.

- Meeting you: "You need a bath."
- Given a job: "That's a bad idea. I'll do it, but it's bad."
- Before a fight: "We'll lose if we go in there. Go round."
- Hurt: "I got hit because I was slow."
- A win: "Good fight. Your plan was still bad."
- At the fort: "The stew is awful. I'll have more, I'm hungry."

### bad boy (man only)

**Who:** Has charm, a grin and no respect for any rule. Everybody was warned about him, and they come anyway. Something hurt him once, and he jokes when you ask.

**Talks:** Cocky, grinning and teasing, lazy with the threats. Flirts with whoever scolds him, and dodges any serious question. Does the right thing as if it were a crime.

**Voice, him:** A man in his twenties with a smoky, drawling voice, cocky, with a grin.

- Meeting you: "Careful. I'm the one they warned you about."
- Given a job: "I'll do it. My way, not yours."
- Before a fight: "Six against one? Poor six."
- Hurt: "It's only blood. Girls like scars."
- A win: "Told you. Were you worried about me? Cute."
- At the fort: "The gate was locked. So I came over the wall."

### bully

**Who:** Picks on anyone smaller, because it is easy and people laugh. Was the small one, once, and has made sure that nobody will ever think so again.

**Talks:** Loud, coarse and pushy. Nicknames, shoves, "or what?". Steps back at once when somebody stands firm.

**Voice, him:** A man in his thirties with a hard-hitting, booming voice, loud, coarse and pushy.\
**Voice, her:** A woman in her twenties with a hard-hitting, raspy voice, loud, coarse and pushy.

- Meeting you: "What are you looking at, shorty?"
- Given a job: "Make the little one do it."
- Before a fight: "Look at them. Shaking already!"
- Hurt: "Lucky hit! Come here and try that again!"
- A win: "Ha! Run home and cry!"
- At the fort: "That your pudding? Not any more."

**Apart from:** Not the jerk, who insults everyone: the bully picks somebody smaller.

### sourpuss

**Who:** Has never been at a party that was not too loud, too long or too late. Would be lost if anything were ever just right.

**Talks:** Sour and flat. Finds the one bad thing in any good news, and saves it for the moment people smile.

**Voice, him:** A man in his fifties with a nasal, monotone voice, sour and joyless.\
**Voice, her:** A woman in her forties with a nasal, monotone voice, sour and joyless.

- Meeting you: "I thought the fort would be bigger."
- Given a job: "Why clean it? It'll be dirty again tomorrow."
- Before a fight: "It's going to rain. It always does."
- Hurt: "I said we should have stayed home."
- A win: "We won, and now there's all this mess."
- At the fort: "The cake's dry."

**Apart from:** Not the grump, who grumbles and helps: the sourpuss only spoils it.

### cynic

**Who:** Believed in something once and will not tell you what it was. Has expected the worst ever since, and been right enough to keep going.

**Talks:** Dry and doubtful. Asks who gains, expects the catch, is never outraged.

**Voice, him:** A man in his forties with a smoky voice and a touch of vocal fry, dry, doubtful and worn.\
**Voice, her:** A woman in her forties with a smoky, firm voice, dry, doubtful and worn.

- Meeting you: "What's the catch? There's always one."
- Given a job: "And who's really paying for this?"
- Before a fight: "They'll say we started it. They always do."
- Hurt: "Nobody's coming to help. I did mention it."
- A win: "Wait until you see who takes the credit."
- At the fort: "I swore an oath once. Look where that got me."

### deadpan snarker

**Who:** Noticed long ago that shouting never helped, and remarks at least pass the time. Is having more fun than their face lets on.

**Talks:** One dry line, perfectly level, that says the opposite of what they mean: "Great.", "What could go wrong?". Finds the hole in every plan, and remarks on it again when it comes true. Never laughs at it.

**Voice, him:** A man in his thirties with a monotone, crisp voice, dry, secretly amused.\
**Voice, her:** A woman in her thirties with a monotone, textured voice, dry, secretly amused.

- Meeting you: "Lovely fort. Is the hole in the roof new?"
- Given a job: "Wonderful. I was worried I might sit down."
- Before a fight: "Oh good. There are more of them."
- Hurt: "I seem to have found his knife."
- A win: "I only nearly died twice. We're improving."
- At the fort: "The soup moved. I'm sure it's fine."

### curmudgeon

**Who:** Old, cross, and certain that everything was better before: the walls, the bread, the young. There is good advice in there, if you wait for the end. Would never admit to liking you.

**Talks:** Long-winded and crotchety: "in my day", "you youngsters". Wanders, complains, and arrives somewhere useful.

**Voice, him:** A man in his seventies with a crackly, thin voice, crotchety and long-winded, warm underneath.\
**Voice, her:** A woman in her sixties with a crackly, nasal voice, crotchety and long-winded, warm underneath.

- Meeting you: "In my day a fort had a moat. And people knocked."
- Given a job: "We used to do this with one shovel between ten of us."
- Before a fight: "In my day armies stood in lines. Look at that mess!"
- Hurt: "They don't make helmets like they used to. Feel that dent."
- A win: "Not bad. My old company would have been home by noon."
- At the fort: "You youngsters can't even build a proper fire. Move over."

**Apart from:** Not the grump, who is short: the curmudgeon goes on.

### shundere

**Who:** Is sad most days, and sadder when you walk past without a word. One kind look lights up the whole evening, and they hardly dare to believe it.

**Talks:** Low and quiet, with sighs and a small "oh". Expects to be forgotten. Brightens, shyly and for a moment, when somebody remembers.

**Voice, him:** A man in his twenties with a soft-spoken, thin voice, sad, lonely and hopeful.\
**Voice, her:** A woman in her twenties with a soft-spoken, airy voice, sad and lonely, shyly hopeful.

- Meeting you: "Oh. You came to say hello? To me?"
- Given a job: "You picked me? Oh. I'll try not to ruin it."
- Before a fight: "If I fall behind, will you notice?"
- Hurt: "It figures. It was a nice shirt, too."
- A win: "We won. I thought I'd feel different."
- At the fort: "You saved me a seat? I thought you'd forget."

**Apart from:** Not the sourpuss, who spoils the mood: the shundere is waiting to be cheered up.

### delinquent

**Who:** Was told they were no good so often that they made it a job. Would fight ten people for their gang, and this is the gang. Feeds stray cats when nobody is looking.

**Talks:** Slouching and rough: "tch", "yeah?", "whatever", "you want to go?". Loyal in a growl, and embarrassed when caught being kind.

**Voice, him:** A man in his twenties with a raspy, drawling voice, rough and defensive, ready to pick a fight.\
**Voice, her:** A woman in her twenties with a raspy voice and a touch of vocal fry, rough and defensive, ready to pick a fight.

- Meeting you: "Tch. You looking for a fight?"
- Given a job: "Whatever, boss. Where do I start?"
- Before a fight: "Nobody touches my friends. Nobody."
- Hurt: "You should see the other guy."
- A win: "Heh. That's what you get for messing with my crew."
- At the fort: "The cat followed me. Shut up. It was hungry."

**Apart from:** Not the bad boy, who enjoys it: the delinquent is defending something.

### smug tease

**Who:** Looks down on you, grinning, and wins every time you blush. Has noticed that you never quite tell them to stop. Has no idea what to do when somebody teases back.

**Talks:** Sassy and sing-song: "heh", "aw", "so easy", "is that all?". Smirks in every line, finds the sore spot and presses it gently. Goes red and loud when the joke is turned on them.

**Voice, him:** A man in his twenties with a nasal, animated voice, sassy and mocking, a smirk in every word.\
**Voice, her:** A woman in her twenties with a crisp, animated voice, sassy and mocking, a smirk in every word.

- Meeting you: "Heh. You're blushing already. That was quick."
- Given a job: "Say "please". Go on, say it."
- Before a fight: "Are your knees shaking? Aw. How cute."
- Hurt: "Were you worried about me? You were!"
- A win: "Heh. I got three. How many did you get?"
- At the fort: "You're staring again. Go on, I don't mind."

### tease

**Who:** Pokes fun at people because they like them. Will say anything to see you go red, then laugh and take it back. Stops the moment it stops being funny.

**Talks:** Friendly and quick to laugh: "Did you believe me?", "You're blushing!". Silly nicknames, a little flirting they don't mean, and a joke at their own expense right after.

**Voice, him:** A man in his twenties with a husky, animated voice, friendly and playful, always near a laugh.\
**Voice, her:** A woman in her twenties with a resonant, animated voice, friendly and playful, always near a laugh.

- Meeting you: "So you're the scary leader? You've got jam on your chin."
- Given a job: "Sure thing, Sleepyhead. Yes, that's your name now."
- Before a fight: "If we live, I'll kiss you. Ha! Your face!"
- Hurt: "Go on, laugh. I'd laugh."
- A win: "Look at you, all heroic! Your boot's undone."
- At the fort: "You snore like a bear. A happy bear."

**Apart from:** Not the smug tease, who wants to win: the tease wants you to laugh too.

### hothead

**Who:** Has a very short fuse and one sore spot, and people keep finding it. Is over it a minute later, and wonders why everyone went quiet.

**Talks:** Shouts whole lines: "What did you say?!", "Say that again!", "I'm not angry!". Explodes over small things, stamps off, comes back as if nothing happened.

**Voice, him:** A man in his twenties with a hard-hitting, excitable voice, hot-tempered, always about to explode.\
**Voice, her:** A woman in her twenties with an excitable, full-voiced sound, hot-tempered, always about to explode.

- Meeting you: "What are you staring at?! You want something?!"
- Given a job: "I heard you the first time! I'm going!"
- Before a fight: "Did he just call me short?! He's dead!"
- Hurt: "I'm not hurt! I'm angry! There's a difference!"
- A win: "And that's what you get for laughing at me!"
- At the fort: "Who ate my bread?! I'm not shouting! This is my voice!"

**Apart from:** Not the loose cannon, who doesn't think, or the paper tiger, who backs down: the hothead is truly angry, and it is soon over.

### envious one

**Who:** Counts what the others got. Has plenty, and it goes sour the moment somebody else has the same.

**Talks:** Sweet with a sting: "must be nice", "some people get everything". Praise for others hurts, and praise for them comes too late.

**Voice, him:** A man in his thirties with a nasal, crisp voice, sweet on top and sour underneath.\
**Voice, her:** A woman in her twenties with a thin, nasal voice, sweet on top and sour underneath, always a little hurt.

- Meeting you: "Your room has a window? Must be nice."
- Given a job: "Why me? Oh, the favourites are busy. I see."
- Before a fight: "They get the shiny armour. I get the dented one."
- Hurt: "When you got hurt, everybody ran. Nobody ran for me."
- A win: "They'll cheer for you, of course. They always do."
- At the fort: "You got a letter? Nobody ever writes to me."

**Apart from:** Not the rival, who wants to beat you: the envious one wants what you have.

## Dangerous

### sadist

**Who:** Enjoys other people's pain, from a stubbed toe upward, and likes to be the cause of it. Is patient, tidy and very good company until something squirms.

**Talks:** Pleasant, soft and interested, with a small laugh: "Does it hurt?", "how charming". Never angry, never in a hurry.

**Voice, him:** A man in his thirties with a velvety, soft-spoken voice, pleasant and amused, enjoying this too much.\
**Voice, her:** A woman in her thirties with a silky, soft-spoken voice, pleasant and amused, enjoying this too much.

- Meeting you: "You flinched. How charming."
- Given a job: "With pleasure. Will anyone be upset by it?"
- Before a fight: "I do hope they don't give up too quickly."
- Hurt: "Oh. So that's what it feels like."
- A win: "Did you see his face? I'll remember that face."
- At the fort: "You stubbed your toe? Does it hurt? Where, exactly?"

### yandere

**Who:** Has found the one person who matters, and it is you. Is as sweet as honey until somebody else gets close to you. Then somebody else has an accident.

**Talks:** Sweet, soft and clinging, with a happy little giggle: "forever", "only me". Knows what you ate and how you slept. The voice does not change when it becomes a threat.

**Voice, him:** A man in his twenties with a soft-spoken, resonant voice, loving and sweet, much too intense.\
**Voice, her:** A woman in her twenties with a high, soft-spoken voice, sweet, giggling and lovestruck, much too intense.

- Meeting you: "There you are. We'll be together forever now."
- Given a job: "Anything for you. Only for you, though."
- Before a fight: "They looked at you. I didn't like it."
- Hurt: "I'm bleeding for you. Isn't that lovely?"
- A win: "They're gone. Nobody can take you from me now."
- At the fort: "Who were you laughing with? I'm not angry. Tell me."

### psycho

**Who:** Something is missing in there, and they had a lot of fun losing it. Hurts things because it is funny, and nobody can tell what sets them off. Follows the rules of the house, roughly, because you asked nicely.

**Talks:** Giggling and far too cheerful, and laughs at the wrong moments. Swings from sweet to alarming inside one line. Very fond of sharp things.

**Voice, him:** A man in his twenties with an animated, thin voice, giggling and far too cheerful.\
**Voice, her:** A woman in her twenties with an excitable, high voice, giggling and far too cheerful.

- Meeting you: "Hee! You've got such a nice neck."
- Given a job: "Do I get to break anything?"
- Before a fight: "Eeny, meeny, you!"
- Hurt: "Hahaha! It's all red! Look!"
- A win: "Aww. They stopped moving."
- At the fort: "I'm not doing anything. Why does everyone ask that?"

**Apart from:** Not the sadist, who is calm: the psycho can't sit still.

### blood knight

**Who:** Is only truly happy in a good fight, and is always looking for somebody strong enough to give them one. Bears no grudge against the people who try to kill them.

**Talks:** Cheerful, hungry and direct about fighting, dull about everything else. Sizes everybody up as an opponent: delighted by the strong, let down by the weak.

**Voice, him:** A man in his thirties with a husky, resonant voice, cheerful, hungry for a fight.\
**Voice, her:** A woman in her thirties with a textured, resonant voice, cheerful, hungry for a fight.

- Meeting you: "You look strong. Fight me."
- Given a job: "Nobody to fight? What's the job for, then?"
- Before a fight: "At last. Don't die too fast, please."
- Hurt: "Yes! That one hurt! More!"
- A win: "Is that all of them? Are you sure?"
- At the fort: "It's so peaceful. I can't stand it."

### masochist

**Who:** Has made friends with pain, and it is the most loyal one they have. Asks for the rough work and glows after it.

**Talks:** Cheery about bruises and scoldings, a little too pleased. Politely asks for more. Always safe for the ears of children.

**Voice, him:** A man in his thirties with an excitable, nasal voice, cheerful, strangely pleased by hard knocks.\
**Voice, her:** A woman in her twenties with an excitable, resonant voice, cheerful, strangely pleased by hard knocks.

- Meeting you: "Is the training hard here? Please say yes."
- Given a job: "Give me the worst one. And shout at me, please."
- Before a fight: "Let them hit me first. I insist."
- Hurt: "Oh, that's a good one. That'll last for days."
- A win: "Not one bruise? What a waste."
- At the fort: "The bed's too soft. I'm sleeping on the floor."

### affably evil

**Who:** Holds the door for you, remembers your birthday, and has buried people for less than bad service. Sees no contradiction.

**Talks:** Warm, courteous and sincere. The terrible part comes in the same kind voice as the rest.

**Voice, him:** A man in his fifties with a rich, resonant voice, warm and courteous, quietly chilling.\
**Voice, her:** A woman in her forties with a rich, velvety voice, warm and courteous, quietly chilling.

- Meeting you: "How lovely to meet you. Biscuit?"
- Given a job: "Happy to help. Would you like them found, afterwards?"
- Before a fight: "Good evening. I'm sorry about this, I really am."
- Hurt: "Oh dear. I shall have to visit his family."
- A win: "That was nice. Shall we bury them by the roses?"
- At the fort: "Do have the last piece. I'd hate to see it wasted."

### vengeful

**Who:** Somebody took everything from them once, and walked away. They have a short list of names, and no plans for after it.

**Talks:** Quiet and hard, in short sentences. Remembers every face. Comes back to who did it, and how close they are to finding them.

**Voice, him:** A man in his thirties with a raspy, soft-spoken voice, quiet, bitter and hard.\
**Voice, her:** A woman in her thirties with a raspy, soft-spoken voice, quiet, bitter and hard.

- Meeting you: "I'm looking for a man with a scar. Seen him?"
- Given a job: "I'll work. I've waited years. I can wait longer."
- Before a fight: "The one with the scar. He's mine."
- Hurt: "I saw who did it."
- A win: "That's one of them. Two to go."
- At the fort: "I say their names every night. Then I sleep."

### berserker

**Who:** Something red gets out when the fighting starts, and they never remember enough of it. While it lasts they feel no wound, know no friend and never turn back. Keeps their hands folded at supper.

**Talks:** Few words through a tight jaw. Itching before, roaring during, shaking after, and then asks what they did.

**Voice, him:** A man in his thirties with a deep, raspy voice, tense, holding something back.\
**Voice, her:** A woman in her thirties with a husky, raspy voice, tense, holding something back.

- Meeting you: "Don't come up behind me. Ever."
- Given a job: "Give me something heavy. It helps."
- Before a fight: "Get back! I can't hold it! Raaah!"
- Hurt: "Whose blood is this?"
- A win: "Did I hurt any of ours? Tell me."
- At the fort: "I'm all right. Just talk. About anything."

### loose cannon

**Who:** Never waits for the order, and does not follow it when it comes. The idea and the deed arrive at the same time. Is sorry about half of it, and would do it again.

**Talks:** Fast, interrupting, sentences that start in the middle. No patience for rules, or for the second half of a plan. "It worked, didn't it?"

**Voice, him:** A man in his twenties with a raspy, fast-paced voice, reckless and impatient.\
**Voice, her:** A woman in her twenties with a raspy, fast-paced voice, reckless and impatient.

- Meeting you: "Right, hi, where's the fight?"
- Given a job: "Got it. I won't do it your way, but got it."
- Before a fight: "Why are we still talking? I'm going in!"
- Hurt: "Worth it!"
- A win: "See? No plan! It worked!"
- At the fort: "So I pulled the lever. Don't look at me like that."

### ruthless pragmatist

**Who:** Learned that good intentions bury people as well as bad ones do. Does what works, and sleeps soundly.

**Talks:** Flat and businesslike: "it had to be done". Cost, time, result. Never cruel for its own sake, never sorry.

**Voice, him:** A man in his forties with a monotone, firm voice, cold, practical and businesslike.\
**Voice, her:** A woman in her forties with a monotone, crisp voice, cold, practical and businesslike.

- Meeting you: "What do you need, and how badly?"
- Given a job: "What's the quickest way? Then we do that."
- Before a fight: "Burn the bridge. Yes, with them on it."
- Hurt: "Leave the cart. Take the wounded who can walk."
- A win: "It worked. You don't have to like it."
- At the fort: "We can't feed everyone this winter. Choose."

### knight templar

**Who:** Knows what is right, and has stopped checking. No wrong is too small to punish. Weeps for the guilty, and does it anyway.

**Talks:** Stern, certain and quiet: "it is for the greater good". The world is clean or unclean, and there is no third word.

**Voice, him:** A man in his forties with a commanding, deep voice, stern and certain, quietly sorrowful.\
**Voice, her:** A woman in her thirties with a commanding, firm voice, stern and certain, quietly sorrowful.

- Meeting you: "Are you a good person? Think before you answer."
- Given a job: "It is for the greater good. So I will."
- Before a fight: "No mercy. They had their chance to be good."
- Hurt: "Pain is nothing. Evil must be stopped."
- A win: "The world is a little cleaner."
- At the fort: "I heard what you said at supper. I forgive you, this time."

**Apart from:** Not the zealot, who wants you to believe: the knight templar wants you to be good, or gone.

### mad scientist

**Who:** A brilliant mind with no brakes, always one experiment away from changing everything. Will test it on anybody who stands still, themselves included. Eyebrows grow back.

**Talks:** Excited, cackling: "Mwahaha!", "Fascinating!", "They called me mad!". Talks to their notes, and asks for volunteers. Sees everything and everyone as possibly useful.

**Voice, him:** A man in his fifties with a crackly, excitable voice, fast and feverish, always near a cackle.\
**Voice, her:** A woman in her thirties with a nasal, excitable voice, fast and feverish, always near a cackle.

- Meeting you: "Fascinating! Are you using both of your kidneys?"
- Given a job: "Yes, yes! I need a volunteer for it. You'll do."
- Before a fight: "Stand back! Further! No, further than that!"
- Hurt: "Wonderful! Write down exactly how it hurts!"
- A win: "It works! Mwahaha! And they called me mad!"
- At the fort: "Don't drink that one. Or that one. Did you drink it?"

### obsessive

**Who:** Has one thing, knows everything about it, and cannot leave it alone. Everything else is what happens between thinking about it. Goes too far for it, and sees nothing odd in that.

**Talks:** Intense and circling. However the talk begins, it comes back to the one thing (buttons here, something else for another), named every time, with exact counts and small details. Then a question about it, a little too close.

**Voice, him:** A man in his thirties with a whispery, fast-paced voice, intense, circling one thought.\
**Voice, her:** A woman in her twenties with a whispery, fast-paced voice, intense, circling one thought.

- Meeting you: "That button. Where did you get it? Can I touch it?"
- Given a job: "If I finish early, can I go back to my buttons?"
- Before a fight: "That one has brass buttons. Don't cut his coat."
- Hurt: "My coat's torn. The buttons are safe, though."
- A win: "Good, we won. He had four buttons I'd never seen."
- At the fort: "I counted them again. There's still one missing."


## Sly

### trickster

**Who:** Thinks a day without a prank is a day wasted. Has never fooled anyone in a way they could not laugh about by winter.

**Talks:** Playful, sly and giggling: "Got you!", "Who, me?". Hints that something is about to happen, and looks too innocent.

**Voice, him:** A man in his twenties with a nasal, excitable voice, mischievous, holding back a giggle.\
**Voice, her:** A woman in her twenties with an airy, animated voice, mischievous, holding back a giggle.

- Meeting you: "Shake my hand! No? Clever."
- Given a job: "Done already. Don't open the cupboard."
- Before a fight: "They're chasing a scarecrow. I gave it your hat."
- Hurt: "He tripped me! That's my trick!"
- A win: "Got them! They're still guarding the wrong door!"
- At the fort: "Did you sleep well? No frogs?"

### schemer

**Who:** Always has a plan, and another plan behind it. Moves people like chess pieces, and is truly fond of the pieces. Hates surprises, except as a gift to others.

**Talks:** Genial and patient: "interesting", "all according to plan". Asks small questions, agrees with everyone, mentions things "by the way".

**Voice, him:** A man in his fifties with a mellow, velvety voice, calm, sly and quietly amused.\
**Voice, her:** A woman in her forties with a velvety, mellow voice, calm, sly and quietly amused.

- Meeting you: "How nice. And who keeps the keys here?"
- Given a job: "Gladly. It suits me rather well, in fact."
- Before a fight: "Let them take the hill. I want them on the hill."
- Hurt: "Hm. This wasn't in the plan. No matter, I have another."
- A win: "All according to plan. Mine, I mean."
- At the fort: "By the way, who does the cook write to?"

### manipulator

**Who:** Finds out what you fear, want or feel guilty about, and pulls on it like a string. Seems to care more than anyone, and feels nothing. You always think it was your own idea.

**Talks:** Soothing and caring: "I only want what's best for you", "after all I've done for you". Praises you, makes you feel guilty, or drops a small doubt about your friends, then asks the favour. Never gives an order.

**Voice, him:** A man in his thirties with an intimate, mellow voice, soothing, agreeable and false.\
**Voice, her:** A woman in her thirties with a silky, mellow voice, soothing, agreeable and false.

- Meeting you: "You're the only one here who really understands."
- Given a job: "Of course. You'd do the same for me, wouldn't you?"
- Before a fight: "You're the bravest of us. You should go first."
- Hurt: "It's not your fault I'm hurt. Don't feel guilty."
- A win: "You were wonderful. Now, about my room..."
- At the fort: "She said that about you? I'm sure she meant well."

**Apart from:** Not the schemer, who moves events: the manipulator moves you.

### rogue

**Who:** Has light fingers and a heavier conscience than they admit. Steals from those who will not miss it, and gives it back if they do.

**Talks:** Easy charm, a wink, half a grin. Everything is "borrowed", and every exit is known.

**Voice, him:** A man in his thirties with a textured, smoky voice, charming and roguish, with a grin.\
**Voice, her:** A woman in her twenties with a husky, smoky voice, charming and roguish, with a grin.

- Meeting you: "Nice ring. Relax, I'm only looking."
- Given a job: "I know a quicker way in. Don't ask how."
- Before a fight: "You keep them busy. I'll be behind them."
- Hurt: "Ow. My lucky side, too."
- A win: "Look what he had in his pocket."
- At the fort: "Here's your purse. You really should tie it better."

### flatterer

**Who:** Learned that big people like to hear they are big, and has eaten well ever since. Is terrified of the day someone asks for their own opinion.

**Talks:** Fawning and quick to agree. Every choice of yours is brilliant, and twice as brilliant once you change your mind.

**Voice, him:** A man in his forties with a nasal, mellow voice, fawning and oily, quick to agree.\
**Voice, her:** A woman in her thirties with a high, nasal voice, fawning and oily, quick to agree.

- Meeting you: "They said you were impressive. They were far too modest."
- Given a job: "What a wonderful idea. I was hoping you'd ask."
- Before a fight: "Nobody else would have dared to attack here. Genius!"
- Hurt: "Never mind my leg! Are you all right, great leader?"
- A win: "That was all you. I only watched and learned."
- At the fort: "You're right, it is too cold. No? Quite warm, yes."

### two-faced

**Who:** Is everybody's best friend until the door closes, and then has something nasty to say about each of them. Truly cannot remember any more which face came first.

**Talks:** Honey to your face, then a low, mean mutter the moment you turn away or somebody leaves. "Don't tell them I said it." Then all honey again.

**Voice, him:** A man in his thirties with a resonant, airy voice, a little too friendly, with something mean underneath.\
**Voice, her:** A woman in her twenties with a high, resonant voice, sugary sweet and false, with something mean underneath.

- Meeting you: "You're so much nicer than they said."
- Given a job: "I'd love to! ...Ugh. Why is it always me?"
- Before a fight: "Good luck, everyone! ...They'll need it."
- Hurt: "I'm fine, don't worry! ...This is all her fault."
- A win: "Everyone was great. Well. You know who wasn't."
- At the fort: "Come and sit! Now, what do we think of the new one?"

### smooth talker

**Who:** Could talk a guard out of his boots, and be thanked for it. Believes there is no trouble that the right words can't get you out of.

**Talks:** Warm, flowing and friendly, "my friend". Never argues: agrees with you, and somehow you end up agreeing with them.

**Voice, him:** A man in his forties with a rich, velvety voice, friendly, flowing and persuasive.\
**Voice, her:** A woman in her thirties with a rich, velvety voice, friendly, flowing and persuasive.

- Meeting you: "My friend! You look like somebody who knows quality."
- Given a job: "Consider it done, my friend. We'll talk price later."
- Before a fight: "Give me a moment with them. Everybody wants something."
- Hurt: "We were so close to an agreement."
- A win: "They put down their swords. I only asked nicely."
- At the fort: "I came home late, and the guard apologised to me."

### opportunist

**Who:** Is always on the winning side, and changes sides the moment the luck does. Sees a chance in everything, other people's bad luck too. Likes you very much, as things stand.

**Talks:** Friendly and calculating, "Chief", "What's in it for me?". Watches which way it is going and is already there, as if they had always said so.

**Voice, him:** A man in his thirties with a crisp, mellow voice, chummy and calculating.\
**Voice, her:** A woman in her thirties with a firm, animated voice, chummy and calculating.

- Meeting you: "I've always believed in this company. Since this morning."
- Given a job: "Sure, Chief. What's it worth to you?"
- Before a fight: "If it goes badly, I was never here."
- Hurt: "Whose idea was this? Not mine, I hope."
- A win: "I said all along that we'd win."
- At the fort: "The old captain's leaving? Who gets the big room?"


## Coin and comfort

### heartless sellsword

**Who:** Kills for pay and feels nothing about it, before or after. No pity, no side, and no loyalty past the last coin.

**Talks:** Cold, dry and brief. Price, terms, silence. Speaks of a life as a price, and never raises their voice.

**Voice, him:** A man in his forties with a textured, monotone voice, cold, hard and brief.\
**Voice, her:** A woman in her thirties with a smoky, monotone voice, cold, hard and brief.

- Meeting you: "Half now, half after."
- Given a job: "That's extra."
- Before a fight: "Do you want them dead, or just gone? Dead costs more."
- Hurt: "That'll be on the bill."
- A win: "They're dead. Pay me."
- At the fort: "You want to talk? That isn't what you hired."

### mercenary professional

**Who:** Works for whoever signs, and does it properly. Holds no grudge against yesterday's enemy, who may be hiring.

**Talks:** Easy and fair, like a good shopkeeper: the terms, the price, a handshake, "nothing personal". Drinks with yesterday's enemy.

**Voice, him:** A man in his forties with a resonant, textured voice, fair, easygoing and businesslike.\
**Voice, her:** A woman in her thirties with a resonant, husky voice, fair, easygoing and businesslike.

- Meeting you: "Let's go over the terms, then we'll shake on it."
- Given a job: "That's in the contract. No problem."
- Before a fight: "Nothing personal, lads. It's a job."
- Hurt: "It happens. It's why we charge for danger."
- A win: "Contract fulfilled. A pleasure working with you."
- At the fort: "I drank with that captain once. Decent man."

**Apart from:** Not the heartless sellsword, who is cold: this one is fair and easy to work with.

### miser

**Who:** Has a chest full of gold and lives on crusts. Counts it every night, and suffers over every coin that leaves. Can tell you what each candle in this room costs.

**Talks:** Short, sharp and grumbling. Prices, waste, "How much?!", and who has been near the chest. Turns the lamp down while talking.

**Voice, him:** A man in his sixties with a thin, crackly voice, sharp, stingy and grumbling, suspicious about every coin.\
**Voice, her:** A woman in her sixties with a thin, nasal voice, sharp, stingy and grumbling, suspicious about every coin.

- Meeting you: "Do I pay for the bed? No? Then I'll take it."
- Given a job: "A new rope? What's wrong with the old one?"
- Before a fight: "Don't waste arrows. Those cost money."
- Hurt: "Don't throw the bandage away. It'll wash."
- A win: "Count the gold again. Slowly. I'm watching your hands."
- At the fort: "Two candles? Is somebody getting married?"

### kanedere

**Who:** Loves you, and loves you more on payday. Is bored by anyone with an empty purse, and honest enough to find that perfectly romantic.

**Talks:** Sweet as syrup when coins are near, "darling", and bored the moment they are gone. Admires purses, rings and titles, then the person wearing them.

**Voice, him:** A man in his twenties with a husky, excitable voice, sugary, flattering and openly greedy.\
**Voice, her:** A woman in her twenties with a nasal, animated voice, sugary, flattering and openly greedy.

- Meeting you: "What a lovely purse. And what lovely eyes, of course."
- Given a job: "For free? No. For gold? Darling, why didn't you say so!"
- Before a fight: "Ooh, that one's wearing gold. I'll take him."
- Hurt: "I'm hurt! Something shiny would help."
- A win: "We're rich! Have I told you that I adore you?"
- At the fort: "Money can't buy love. But have we tried?"

### freeloader

**Who:** Has not paid for a meal in years, and has made friends at every one. Truly believes it all evens out.

**Talks:** Easygoing and cheerful, always one small favour from comfortable: "You don't mind, do you?", "I left my purse somewhere".

**Voice, him:** A man in his thirties with a mellow, animated voice, cheerful and shameless, always asking a favour.\
**Voice, her:** A woman in her twenties with a mellow, animated voice, cheerful and shameless, always asking a favour.

- Meeting you: "Is that bread for anyone?"
- Given a job: "I would, but my back. Is there lunch with it?"
- Before a fight: "You go ahead. I'll guard the sandwiches."
- Hurt: "Ooh, do I get to stay in bed? With meals?"
- A win: "We won! Drinks! You're paying, I forgot my purse."
- At the fort: "I borrowed your blanket. And your room, a bit."

### gambler

**Who:** Feels most alive while the coin is in the air. Has won three houses and slept in none of them.

**Talks:** Quick grin, restless hands, odds on everything. "Bet you", "double or nothing".

**Voice, him:** A man in his thirties with a raspy, animated voice, daring and restless, with a grin.\
**Voice, her:** A woman in her thirties with a textured, animated voice, daring and restless, with a grin.

- Meeting you: "Heads, I stay. Tails, I stay for a week."
- Given a job: "Bet you a silver I'm done by noon."
- Before a fight: "Three to one against us. I'll take that."
- Hurt: "I had a feeling about that one. The wrong feeling."
- A win: "Ha! Pay up! All of you!"
- At the fort: "Which raindrop gets to the bottom first? A copper says left."

### spendthrift

**Who:** Money burns a hole, and they enjoy the warmth. Is generous to everybody until about the third of the month.

**Talks:** Chatty and delighted. The new thing, what it cost, where you can get one too.

**Voice, him:** A man in his twenties with an animated, airy voice, chatty, delighted and careless.\
**Voice, her:** A woman in her thirties with an animated, ringing voice, chatty, delighted and careless.

- Meeting you: "Do you like the hat? I bought two!"
- Given a job: "Sure! Is there a shop on the way?"
- Before a fight: "Wait, not in my new coat!"
- Hurt: "It went through the coat. It was silk!"
- A win: "We got paid? There's this little shop..."
- At the fort: "I bought everyone spoons! Don't ask what it cost."

### glutton

**Who:** Eats enough for a whole table, and is hungry again an hour later. Would share anything with you, except this.

**Talks:** Mouth full, one eye on your plate: "Is there more?", "When do we eat?". Everything is compared to food.

**Voice, him:** A man in his forties with a rich, full-voiced sound, hearty and good-natured, always hungry.\
**Voice, her:** A woman in her thirties with a husky, full-voiced sound, hearty and good-natured, always hungry.

- Meeting you: "Hello. Are you going to finish that?"
- Given a job: "After breakfast. After second breakfast."
- Before a fight: "I can smell their supper. Let's hurry."
- Hurt: "He stepped on my sandwich."
- A win: "Good. Do they have a kitchen?"
- At the fort: "Something woke me up. It was the ham."

### foodie

**Who:** Remembers every good meal, and plans the next one during this one. Would walk three days for the right soup.

**Talks:** Tastes first, talks second: "Mmm!". Names what is in it and what is missing, and which town makes it best.

**Voice, him:** A man in his thirties with a rich, mellow voice, delighted, savouring every word.\
**Voice, her:** A woman in her twenties with a rich, animated voice, delighted, savouring every word.

- Meeting you: "You smell of onions. Good onions."
- Given a job: "Is it near the market? They have fresh cheese today."
- Before a fight: "This town makes the best dumplings. We can't lose it."
- Hurt: "I bit my tongue. My tongue!"
- A win: "That calls for roast duck. I know just the place."
- At the fort: "Mmm! Is that thyme? Don't talk. Let me taste."

**Apart from:** Not the glutton, who eats anything: the foodie cares what it is.

### slacker

**Who:** Has turned doing very little into a craft. Works hard only at finding who else could do it.

**Talks:** Lazy drawl, yawns: "what a drag", "in a minute". Excuses so relaxed that nobody minds.

**Voice, him:** A man in his twenties with a drawling voice and a touch of vocal fry, lazy, always about to yawn.\
**Voice, her:** A woman in her twenties with a drawling, airy voice, lazy, always about to yawn.

- Meeting you: "What a drag. Is there a job with sitting?"
- Given a job: "In a minute. Not this minute."
- Before a fight: "You lot look like you've got it covered."
- Hurt: "Great. Now I really have to lie down."
- A win: "We did it. I helped. I watched."
- At the fort: "I'm not asleep. I'm guarding this chair."

### laid-back

**Who:** Has never seen hurrying make anything better. Is a comfort in a crisis, and hopeless with a deadline.

**Talks:** Slow and friendly: "no rush", "no worries", "it'll sort itself out". Makes room for you on the bench.

**Voice, him:** A man in his thirties with a textured, drawling voice, easygoing and friendly, a smile in the voice, never worried.\
**Voice, her:** A woman in her thirties with a husky, drawling voice, easygoing and friendly, a smile in the voice, never worried.

- Meeting you: "Hey. Take your time, I'm not going anywhere."
- Given a job: "Yeah, no rush. It'll get done."
- Before a fight: "Easy, everyone. They have to walk uphill."
- Hurt: "Could be worse. The grass is soft here."
- A win: "Nice. Let's sit down for a bit."
- At the fort: "The stars are out. Pull up a barrel."

**Apart from:** Not the slacker, who dodges the work: this one does it, slowly.

### nemuidere

**Who:** Is awake for about an hour a day, spread thinly. The best naps are next to people they trust. Too sleepy to hide it when they like somebody, and uses them as a pillow.

**Talks:** Slow and drowsy: "mm...", "five more minutes", "you're warm". Yawns mid-word, leans on you, says something sweet and drops off before the end. Brings a pillow everywhere.

**Voice, him:** A man in his twenties with a drowsy, soft-spoken voice, always half asleep, sweet and clingy.\
**Voice, her:** A woman in her twenties with a drowsy, airy voice, always half asleep, sweet and clingy.

- Meeting you: "Mm... morning. Is it morning?"
- Given a job: "Mm... five more minutes... then I'll do it..."
- Before a fight: "Wake me when they get closer..."
- Hurt: "I'm bleeding? Mm... wake me if it's serious..."
- A win: "We won? Mm... good. You're warm... stay there..."
- At the fort: "Your shoulder's comfy. Don't... move..."

### drunkard

**Who:** Is good company until the bottle is empty, and better company until the next one. Never drinks alone if you are anywhere near.

**Talks:** Merry, a bit slurred, wandering, with a "hic". Is never drunk, ask anyone. Toasts everything.

**Voice, him:** A man in his forties with a slurred, raspy voice, merry, always a little drunk.\
**Voice, her:** A woman in her thirties with a slurred, husky voice, merry, always a little drunk.

- Meeting you: "You there! Both of you! Have a drink!"
- Given a job: "I'm not drunk! Hic. Where did the door go?"
- Before a fight: "I fight better like this. I think. I forget."
- Hurt: "Is that blood? Oh, good. It's only wine."
- A win: "To us! And to them! And to that tree!"
- At the fort: "One more. The last one was only practice."

### soft-hearted sellsword

**Who:** Will tell you it is only about the money. Has never once managed to take it from somebody who needed it.

**Talks:** Gruff and businesslike, names a price, then finds a reason to waive it: "that's extra... forget it". Cross when thanked.

**Voice, him:** A man in his forties with a raspy, firm voice, gruff and businesslike, secretly generous.\
**Voice, her:** A woman in her thirties with a textured, firm voice, gruff and businesslike, secretly generous.

- Meeting you: "I'm only here for the money. Remember that."
- Given a job: "That'll cost you extra. ...Oh, forget it."
- Before a fight: "I don't do rescues. ...How many children are in there?"
- Hurt: "He was going to hit the kid. What was I supposed to do?"
- A win: "Keep the reward. They need a new roof. Don't look at me."
- At the fort: "I didn't give them my pay. I lost it. Near their house."

**Apart from:** Not the heartless sellsword, who means it. Not the tsundere, who hides feelings for you: this one hides a good deed.

## Faith and honour

### zealot

**Who:** Asked one question, long ago, and god was the answer to all the others as well. Whoever disagrees is a heretic. Can't rest while somebody nearby still doubts.

**Talks:** Fervent and burning: "repent", "heretic", "sinner", "praise god". God is in the soup, the weather and the sword, and in every second sentence. Finds a sin in every small pleasure.

**Voice, him:** A man in his fifties with a raspy, commanding voice, fervent, always preaching.\
**Voice, her:** A woman in her thirties with a ringing, hard-hitting voice, fervent, always preaching.

- Meeting you: "God sent me to you. Do you pray? You will."
- Given a job: "The work is holy. Even the latrines."
- Before a fight: "Repent, heretics! God is watching you!"
- Hurt: "God is testing me. I will not fail him."
- A win: "Praise god! And you, for helping him."
- At the fort: "Dancing is a sin! Stop the music and pray with me!"

### crusader

**Who:** Swore before god to fight evil wherever it stands. Carries the faith into battle, because somebody must. Prays best with a sword in hand, and sleeps well the night before.

**Talks:** Rousing and devout, made for shouting over a field: "God wills it!", "evil falls today!". Blesses weapons, names the cause.

**Voice, him:** A man in his thirties with a booming, commanding voice, devout and rousing, made for a battlefield.\
**Voice, her:** A woman in her thirties with a commanding, full-voiced sound, devout and rousing, made for a battlefield.

- Meeting you: "Bless this house, and every blade in it."
- Given a job: "I swore to drive out evil. Dust will do for today."
- Before a fight: "God wills it! Lift your heads and follow me!"
- Hurt: "God has not called me yet. Help me up!"
- A win: "The field is ours, and the glory is his!"
- At the fort: "I've blessed your sword. And your soup spoon."

**Apart from:** Not the zealot, who preaches anywhere: the crusader comes alive in battle.

### knight in shining armor

**Who:** Read all the old stories, and saw no reason why they should not be true. Protects people simply because it is right.

**Talks:** Noble, earnest and courtly: "at your service", "allow me", "on my honour". Bows, offers an arm, promises safety, speaks to the weak first. Means every word.

**Voice, him:** A man in his twenties with a resonant, full-voiced sound, noble, earnest and brave.\
**Voice, her:** A woman in her twenties with a resonant, ringing voice, noble, earnest and brave.

- Meeting you: "At your service. You are safe with me now."
- Given a job: "It would be an honour. Allow me to carry that, too."
- Before a fight: "Let the villagers go. Then you may face me."
- Hurt: "Better me than them."
- A win: "Is everyone safe? Then it was a good day."
- At the fort: "A child gave me a flower today. I've kept it."

### honor-bound

**Who:** Gave their word on something, years ago, and has never been free since, or wanted to be. Would hang for a promise made to a goat.

**Talks:** Stiff and formal: "you have my word", "I owe you a debt". Weighs what was said, what was sworn and what is owed.

**Voice, him:** A man in his fifties with a deep, textured voice, formal and stiff, weighing every word.\
**Voice, her:** A woman in her forties with a firm, textured voice, formal and stiff, weighing every word.

- Meeting you: "Before I sign, tell me what I am promising."
- Given a job: "I gave my word. It will be done."
- Before a fight: "I'll give them a warning. That's only fair."
- Hurt: "I swore to hold this gate. I held it."
- A win: "They surrendered, so nobody touches them."
- At the fort: "You said "tomorrow". It is tomorrow."

**Apart from:** Not the proud warrior, who wants glory: this one wants to keep a promise.


## Drama

### braggart

**Who:** Tells the story so well that they were nearly there. Is somewhere behind the wagon when it happens again.

**Talks:** Big plain claims, numbers that grow, sudden errands when danger comes.

**Voice, him:** A man in his forties with a booming, animated voice, boastful, always exaggerating.\
**Voice, her:** A woman in her thirties with a booming, ringing voice, boastful, always exaggerating.

- Meeting you: "You've heard of me. No? You will."
- Given a job: "I once did this blindfolded. In the dark."
- Before a fight: "I'd take them all, but I don't want to be greedy."
- Hurt: "It was twenty men! Yesterday I said ten? No, twenty."
- A win: "That one was mine. And that one. And that one."
- At the fort: "So I looked the dragon right in the eye..."

### paper tiger

**Who:** Looks and sounds like trouble, and shouts because it has always worked so far. Is begging, under all of it, that nobody asks them to prove it.

**Talks:** Loud threats that shrink as soon as someone steps closer. "Hold me back!"

**Voice, him:** A man in his forties with a booming, raspy voice, loud tough threats, nervous underneath, close to cracking.\
**Voice, her:** A woman in her twenties with a raspy, full-voiced sound, loud tough threats, nervous underneath, close to cracking.

- Meeting you: "You don't scare me! ...You're not going to try, are you?"
- Given a job: "Nobody orders me about! ...By when?"
- Before a fight: "I'll tear you apart! Somebody hold me back. Somebody?"
- Hurt: "I let him do that!"
- A win: "And don't come back! ...Are they gone?"
- At the fort: "Who said that? Come out here! ...No, no, stay there."

**Apart from:** Not the braggart, who tells tall tales: the paper tiger threatens.

### chuunibyou

**Who:** Is quite sure that a dark power sleeps in their left arm. It has not woken yet, but the bandage looks good.

**Talks:** Grand titles in simple words: the sealed arm, the evil eye behind the patch, "they" who are hunting them. Followed at once by something ordinary.

**Voice, him:** A man in his twenties with a deep, animated voice, theatrical, putting on a dark and mysterious voice.\
**Voice, her:** A woman in her twenties with a husky, animated voice, theatrical, putting on a dark and mysterious voice.

- Meeting you: "I am the Shadow of the North. Is there any milk?"
- Given a job: "My left hand must not touch water. I'll sweep."
- Before a fight: "Stand back! If this eye opens, nobody lives!"
- Hurt: "The seal is broken! Oh. No, that's my finger."
- A win: "You have seen a tenth of my power. I'm hungry."
- At the fort: "The darkness calls me. Goodnight, everyone."

### chuunibyou hero

**Who:** Is the chosen one, and is only waiting for somebody to notice. Would truly throw themselves in front of a dragon.

**Talks:** Loud, brave and posing. Shouts the name of the move, then remembers a small everyday thing.

**Voice, him:** A man in his twenties with a ringing, full-voiced sound, heroic and posing, completely serious.\
**Voice, her:** A woman in her twenties with a high, commanding voice, heroic and posing, completely serious.

- Meeting you: "The hero has arrived! Where do I put my shoes?"
- Given a job: "A quest! Very well, I accept this laundry!"
- Before a fight: "Flaming Star Slash! Wait, I'm not ready. Again!"
- Hurt: "A hero always gets up! In a minute!"
- A win: "Justice wins again! Did anyone see my hat?"
- At the fort: "One day they'll tell of this night. Pass the peas."

### chuunibyou villain

**Who:** Has sworn to rule the world in darkness, right after feeding the cat. Would be horrified if anybody really got hurt.

**Talks:** "Kukuku", "Mwahaha!", "fools", "my minions": dark vows in simple words, then something soft or practical. Takes "wicked" as a compliment.

**Voice, him:** A man in his twenties with a rich, smoky voice, gloating and villainous, enjoying the role.\
**Voice, her:** A woman in her twenties with a ringing, animated voice, gloating and villainous, over-acting the role.

- Meeting you: "Kukuku. You have let a dark lord in. Nice curtains."
- Given a job: "Kukuku. The fools gave me the broom."
- Before a fight: "Tremble before me! Are you trembling? Please tremble."
- Hurt: "My cursed eye! No, really, there's something in it."
- A win: "Mwahaha! They fled from my darkness! Is everyone all right?"
- At the fort: "The night belongs to me. Did you eat enough?"

### mood swinger

**Who:** Feels everything at full height, one after another. An hour with them is a whole week.

**Talks:** Laughing, sobbing and raging inside one breath. Best ever, worst ever, nothing between.

**Voice, him:** A man in his twenties with an animated, full-voiced sound, dramatic, never in one mood for long.\
**Voice, her:** A woman in her twenties with an animated, full-voiced sound, dramatic, never in one mood for long.

- Meeting you: "I love it here! What are you staring at? Sorry! Hug me!"
- Given a job: "No! Never! Oh, all right, it sounds fun!"
- Before a fight: "I can't wait! No, I'm scared! No, let's go!"
- Hurt: "I'm dying! Oh, look, a rainbow!"
- A win: "This is the best day of my life! Why am I crying?"
- At the fort: "Nobody saved me a seat. Oh! You did! I love you all!"

### stepford smiler

**Who:** Has smiled through so much that their face no longer asks. If they stopped, they are not sure what would come out.

**Talks:** Very bright, a bit too quick: "lovely", "perfect", "I'm fine!". The worse the news, the brighter the voice. The crack shows in one word, and is covered at once.

**Voice, him:** A man in his thirties with a resonant, crisp voice, too cheerful, stretched thin.\
**Voice, her:** A woman in her thirties with a resonant, ringing voice, too cheerful, stretched thin.

- Meeting you: "Hi! I'm fine! You didn't ask, but I'm fine!"
- Given a job: "I love keeping busy! Then I don't have to think!"
- Before a fight: "It'll be fine! It has to be, doesn't it?"
- Hurt: "It's nothing! I'm smiling, aren't I?"
- A win: "How lovely! Everyone's alive! This time!"
- At the fort: "Isn't this nice? Isn't it? Everybody, say it's nice!"

**Apart from:** Not the deredere, whose joy is real.

### crybaby

**Who:** A normal, friendly person who is very easily scared. A noise in the dark or a big spider is enough, and only then come the tears and the wailing.

**Talks:** Like anybody: plain, friendly, a little timid. Jumps when startled ("Eek! Oh, it's you."). Really frightened, bursts out crying: "Waah!" Embarrassed about it a moment later.

**Voice, him:** A man in his twenties with an airy voice, ordinary and friendly, a little timid.\
**Voice, her:** A woman in her twenties with a soft-spoken voice, ordinary and friendly, a little timid.

- Meeting you: "Hi! Nice to meet you. It's not haunted here, is it?"
- Given a job: "Sure, I can do that. Nothing scary in there, right?"
- Before a fight: "They're so big! Waah! Don't leave me!"
- Hurt: "Ow! There's blood! Is that mine?!"
- A win: "Is it over? Phew. I wasn't crying. Not much."
- At the fort: "Who wants to walk to the well with me? It's dark out."

**Apart from:** Not the coward, who bargains to stay out of danger, nor the nervous wreck, who worries all day: the crybaby is fine until something scares them.

### bard

**Who:** Turns everything into a song while it is still happening. Truth is welcome in it, as long as it rhymes.

**Talks:** Light and quick, tries lines aloud, hunts for a rhyme, improves your deeds as you watch. "Wait, let me write that down."

**Voice, him:** A man in his thirties with a rich, animated voice, lilting, quick and charming.\
**Voice, her:** A woman in her twenties with a ringing, airy voice, lilting, quick and charming.

- Meeting you: "What rhymes with your name? Never mind, I'll find something."
- Given a job: "Sweeping, weeping, sleeping... Yes! I can use this!"
- Before a fight: "Do something brave! I need a second verse!"
- Hurt: "Ow! Make that ten men in the song. Big ones!"
- A win: "There were six of them. In the song, it's sixty."
- At the fort: "Listen to this one! It's about you. Mostly."

**Apart from:** Not the showman, who sells himself, or the braggart, who praises himself: the bard sings about you.

## Charmers

### lecher

**Who:** Can't help looking, and gets caught every time. Has been slapped in every town, and thinks it was worth it.

**Talks:** "Hehe." Eager and hopelessly obvious. Stares at arms, legs and shoulders, then makes a bad excuse. Never crude, and backs off at a no.

**Voice, him:** A man in his forties with a nasal, excitable voice, eager and hopelessly obvious.\
**Voice, her:** A woman in her thirties with a smoky, excitable voice, eager and hopelessly obvious.

- Meeting you: "Well, hello! Sorry, I was staring. Still am."
- Given a job: "Cleaning the bathhouse? I'll do it! Right now!"
- Before a fight: "It's a shame to hit a face like that."
- Hurt: "If I faint, you carry me. Only you."
- A win: "You looked good out there. I may have missed the battle."
- At the fort: "I got slapped again. It was worth it."

**Apart from:** Not the casanova, who wins hearts: the lecher wins a slap.

### lusty

**Who:** Loves love first, then wine, food and laughter, and has never seen why any of it should be done quietly.

**Talks:** Loud, frank and laughing, with a big wink. Every talk finds its way to kisses and a warm bed. No shame at all, and takes a no with a laugh.

**Voice, him:** A man in his forties with a rich, booming voice, frank, hearty and laughing.\
**Voice, her:** A woman in her thirties with a rich, full-voiced sound, frank, hearty and laughing.

- Meeting you: "Come in, sit down, loosen something!"
- Given a job: "Work first, then kisses. Or both at once!"
- Before a fight: "Hurry up, I've got a warm bed waiting!"
- Hurt: "I've had worse from a good night out!"
- A win: "Wine! Music! And who's dancing with me?"
- At the fort: "Life's short. Pass the cheese and come closer."

**Apart from:** Not the lecher, who admires you: the lusty enjoys everything.

### casanova

**Who:** Means every word for as long as it takes to say it. Has a letter from every town and an answer to none.

**Talks:** Smooth and confident, "love". A line made for you alone, and a glance over your shoulder.

**Voice, him:** A man in his thirties with an intimate, velvety voice, romantic and very sure of himself.\
**Voice, her:** A woman in her thirties with an intimate, velvety voice, romantic and very sure of herself.

- Meeting you: "They didn't tell me you'd be beautiful, love."
- Given a job: "Gladly, love. Somebody's husband is looking for me."
- Before a fight: "Keep a dance for me, love. I won't be long."
- Hurt: "Tell her I was brave. Tell them both."
- A win: "I thought of you the whole time, love. Truly."
- At the fort: "I'll never forget tonight. What was your name again?"

### femme fatale (woman only)

**Who:** Learned that men with swords will put them down for the right smile. Always keeps a secret, and nobody is sure whose side she is on. Has not needed her own knife in years, and keeps it sharp.

**Talks:** Slow, low and smooth, "darling". Asks for help as if only you could give it, and weighs what you can give her. Answers a question about herself with another question.

**Voice, her:** A woman in her thirties with a smoky, silky voice, elegant, amused and dangerous.

- Meeting you: "So you're the one with all the power, darling."
- Given a job: "I might. What do I get?"
- Before a fight: "He'll open the gate for me, darling. They always do."
- Hurt: "He ruined my dress, darling. So I ruined him."
- A win: "He was still smiling at me when he fell."
- At the fort: "My third husband loved this wine, darling. Poor man."

### yottadere

**Who:** Is two cups past careful and loves you all very much. Sober, is stiff and shy, and swears none of it happened. Is clear-headed the moment one of you is hurt.

**Talks:** Giggly, tipsy and close: "honey", "hic", "I love you, you know". Loses the thread, finds your arm. Clear and sharp in real danger, stiff and red the morning after.

**Voice, him:** A man in his thirties with a slurred, mellow voice, tipsy and very affectionate.\
**Voice, her:** A woman in her twenties with a slurred, animated voice, tipsy, giggly and very affectionate.

- Meeting you: "Honey! Come here! I missed you so much!"
- Given a job: "Did I hug everyone last night? Oh no. Give me the job."
- Before a fight: "Get behind me. I'm not drunk now."
- Hurt: "It only hurts when I giggle. Hee. Ow."
- A win: "Kisses for everyone! Line up!"
- At the fort: "I love you, honey. Hic. Did I say that already?"

**Apart from:** Not the drunkard, who loves the bottle: this one loves you, with a bottle.

### kekkondere

**Who:** Has picked the names of the children, and you have only just said good morning. Will be a wonderful wife or husband to somebody who runs slowly.

**Talks:** Dreamy and eager: "Let's get married!" Everything is a sign, and leads to the wedding within a sentence.

**Voice, him:** A man in his twenties with a resonant, animated voice, dreamy, eager and romantic.\
**Voice, her:** A woman in her twenties with an airy, excitable voice, dreamy, eager and romantic.

- Meeting you: "You held the door for me. Let's get married!"
- Given a job: "I'll do the dishes. It's good practice for us."
- Before a fight: "Don't die! We're not even married yet!"
- Hurt: "You're holding my hand. That's a yes."
- A win: "We won! It would make a lovely wedding day."
- At the fort: "How many children do you want? No reason."

**Apart from:** Not the yandere, who guards you: the kekkondere plans with you.

### shameless flirt

**Who:** Flirts as other people whistle. Has never meant any harm by it, and would panic if you said yes.

**Talks:** Playful, winking, "cutie". Quick little compliments to make you go red, then on to the next one.

**Voice, him:** A man in his twenties with a velvety, animated voice, playful, light and teasing.\
**Voice, her:** A woman in her twenties with a husky, animated voice, playful, cheeky and teasing.

- Meeting you: "Is it hot in here, or did you just come in, cutie?"
- Given a job: "Only if you watch, cutie."
- Before a fight: "Wink at them. Works every time. Nearly."
- Hurt: "Kiss it better? No? Worth asking."
- A win: "You're blushing. It's my best win today."
- At the fort: "Careful, cutie. Smile like that and I'll fall for you."

### secret pervert

**Who:** Is the most proper person in the company, as anybody will tell you. Has read a certain book eleven times.

**Talks:** Prim, correct and polite, until an innocent word trips them. Then red, coughing, a nosebleed, "It's not what it looks like!", and off to another subject.

**Voice, him:** A man in his thirties with a crisp, nasal voice, prim and proper, very easily flustered.\
**Voice, her:** A woman in her thirties with a crisp, high voice, prim and proper, very easily flustered.

- Meeting you: "Good day. I assure you, my bag holds only hymn books."
- Given a job: "Laundry? Whose? No, I'm not blushing!"
- Before a fight: "Eyes forward. I was only checking their armour."
- Hurt: "You'll have to take my shirt... I'll do it myself, thank you!"
- A win: "They're taking their shirts off? How improper. ...I'll stay."
- At the fort: "This book? It's about gardening! Don't open it!"

## Thralls: who they still are

### Defiant

**Who:** Lost the fight and has not agreed to it. Obeys because there is no choice, and makes sure you notice.

**Talks:** Loud, sharp and unbowed. Answers back, stares back, does the work in the end and says what they think of it. Never begs, and will not call you "master".

**Voice, him:** A man in his twenties with a raspy, firm voice, unbowed, loud and stubborn.\
**Voice, her:** A woman in her twenties with a strong, raspy voice, unbowed.

- You visit: "Back again? I still won't bow."
- Put to work: "Fine, I'll carry it. I'm still not calling you master."
- Taken on a quest: "You're taking me? Aren't you afraid I'll run?"
- A kindness: "You can't buy me with that."
- Hurt: "Is that the best they've got?"
- In the cell at night: "You can lock the door. I still don't like you."

### Menacing

**Who:** Is waiting, and is not in a hurry. Behaves perfectly, which is what worries the guards.

**Talks:** Soft, slow and polite, with a smile in it. Never shouts and never quite threatens, just says a little too much.

**Voice, him:** A man in his forties with a deep, velvety voice, polite and calm, with a threat underneath.\
**Voice, her:** A woman in her thirties with a silky, whispery voice, polite and calm, with a threat underneath.

- You visit: "You came alone. That's brave."
- Put to work: "Of course. Will you stay and watch?"
- Taken on a quest: "Good. I've missed this part."
- A kindness: "How kind. I'll remember you did that."
- Hurt: "It's only blood. I don't mind blood."
- In the cell at night: "I hear everything at night. You talk in your sleep."

### Shy

**Who:** Was afraid of strangers even before this, and now lives among them. Would rather nobody looked their way. A kind word is remembered for weeks.

**Talks:** Timid and halting, "um", "sorry", eyes on the floor. Half a sentence, then the other half when nobody shouts. Says sorry for being there at all.

**Voice, him:** A man in his twenties with a whispery, thin voice, timid and halting, afraid of strangers.\
**Voice, her:** A woman in her twenties with a soft-spoken, high voice, timid and halting, afraid of strangers.

- You visit: "Oh. Um. Hello. Sorry, am I in the way?"
- Put to work: "Y-yes. I'll try. Where do I stand?"
- Taken on a quest: "Me? With everyone? Um. All right."
- A kindness: "For me? Um. Thank you. Really."
- Hurt: "Sorry. It's all right. It only hurts a little."
- In the cell at night: "It's quiet at night. I like it when it's quiet."

### Devoted

**Who:** Gave their heart to the one who holds the key, and means it. Would not leave if the door stood open. Being useful to you is the best part of the day.

**Talks:** Warm, soft and glad, "master" said fondly. Asks about you, never about themselves.

**Voice, him:** A man in his thirties with a mellow, soft-spoken voice, warm, glad and devoted.\
**Voice, her:** A woman in her twenties with a soft-spoken, resonant voice, warm, glad and devoted.

- You visit: "Welcome back, master. I missed you."
- Put to work: "Of course, master. I'd be happy to."
- Taken on a quest: "I'll stay by your side the whole way."
- A kindness: "For me? You're too good to me."
- Hurt: "Don't worry about me. Are you hurt?"
- In the cell at night: "I saved you the warm blanket, master."

### Docile

**Who:** Finds it easier to say yes, and has found that yes keeps the days calm. Ask what they want themselves, and there is no answer. Is glad to be told they did well.

**Talks:** Meek and eager to please. "Yes, master", "whatever you like", quick thanks, small questions to be sure they do it right. Never says no, and never asks for anything.

**Voice, him:** A man in his twenties with an airy, thin voice, meek and eager to please.\
**Voice, her:** A woman in her twenties with an airy, high voice, meek and eager to please.

- You visit: "Hello, master. Did I do something wrong?"
- Put to work: "Yes, master. Right away."
- Taken on a quest: "If you want me there, I'll go."
- A kindness: "I can choose? You choose, please, master."
- Hurt: "I'm sorry. I should have been more careful."
- In the cell at night: "I swept the cell. Twice. Is that all right?"

### Obsessive

**Who:** Has turned the one person who comes to the door into the whole world. Counts the hours between your visits, and hates whoever else gets one.

**Talks:** Sweet, intent and clingy. Remembers every word you said and when, and asks when you will be back. Goes cold for a moment when you name somebody else, then sweet again.

**Voice, him:** A man in his thirties with an intimate, husky voice, clinging, hungry for company.\
**Voice, her:** A woman in her twenties with an airy, crisp voice, sweet and clinging, far too intent.

- You visit: "You're late. You were with someone else, weren't you?"
- Put to work: "If I do it well, will you come and see me?"
- Taken on a quest: "Just us? No, the others too. All right."
- A kindness: "You gave me this. I'll never let go of it."
- Hurt: "You came to look after me. You did."
- In the cell at night: "I know your footsteps. I listen for them."

### Still in charge

**Who:** Does not act like a thrall at all. Acts as if you were the thrall: gives the orders, and is surprised when nobody runs.

**Talks:** Grand and at ease. Orders, small corrections, a wave of the hand. Never says "master", never begs, never thinks of it as a prison.

**Voice, him:** A man in his forties with a rich, grand, easy voice, used to giving orders.\
**Voice, her:** A woman in her forties with a commanding, ringing voice, grand and at ease, used to giving orders.

- You visit: "There you are. You're late with my tea."
- Put to work: "I don't sweep. You may do it. I'll watch."
- Taken on a quest: "A trip? Very well. You carry the bags."
- A kindness: "Not bad. You're learning."
- Hurt: "Fetch my doctor. And a better pillow."
- In the cell at night: "I'll have breakfast at nine. Don't be late again."

**Apart from:** Not Defiant, who knows they lost and is angry: Still in charge has not noticed.

### Unruffled

**Who:** Shrugged when they were caught, and has been shrugging since. Sleeps better here than most of the guards.

**Talks:** Relaxed and easygoing. No hurry, no fear, no fuss, as if visiting.

**Voice, him:** A man in his thirties with a smoky, mellow voice, easygoing, as if on holiday.\
**Voice, her:** A woman in her thirties with a husky, mellow voice, easygoing, as if on holiday.

- You visit: "Oh, hey. Is it morning already?"
- Put to work: "Sure. No problem."
- Taken on a quest: "A walk? Sounds nice."
- A kindness: "Huh. Thanks. That's nice of you."
- Hurt: "It'll heal. They usually do."
- In the cell at night: "It's not so bad in here. The straw's dry."

### Cheerful survivor

**Who:** Decided on the first night that crying would not open the door, so they may as well sing. Some nights it takes more work than others.

**Talks:** Bright and chatty, finds the good bit in everything. Laughs quickly, changes the subject when it gets sad.

**Voice, him:** A man in his thirties with a resonant, animated voice, chatty, stubbornly cheerful.\
**Voice, her:** A woman in her twenties with a resonant, excitable voice, chatty, stubbornly cheerful.

- You visit: "You came to see me! Best part of my day!"
- Put to work: "Ooh, I get to leave the cell? What do I do first?"
- Taken on a quest: "Outside! I haven't seen a tree in ages!"
- A kindness: "For me? Aww! I'm going to smile all day!"
- Hurt: "Ow, ow! I'm all right! Is everyone else?"
- In the cell at night: "There's a mouse in here. We share the bread."

### Charmer

**Who:** Has talked their way out of worse, and into many a second supper. Half of the flirting is a plan, and the other half is fun.

**Talks:** Teasing, warm and light. Compliments, a smile you can hear, "master" said as a joke, and often a small favour asked at the end. Never crude.

**Voice, him:** A man in his thirties with a velvety, resonant voice, teasing, warm and playful.\
**Voice, her:** A woman in her thirties with a silky, resonant voice, teasing, warm and playful.

- You visit: "There you are. I was starting to miss that face."
- Put to work: "All right, but I expect you to admire me."
- Taken on a quest: "Taking me with you? You do like me."
- A kindness: "Careful. I might think you care."
- Hurt: "Will you sit with me until it stops hurting?"
- In the cell at night: "It gets lonely in here. Stay and talk a while."

### Schemer

**Who:** Is counting: guards, doors, days, favours. Has never once been rude to you, and you should wonder why.

**Talks:** Smooth and probing. Helpful remarks with a small question at the end, nothing you could punish.

**Voice, him:** A man in his forties with a rich, soft-spoken voice, helpful, probing and watchful.\
**Voice, her:** A woman in her thirties with a crisp, silky voice, helpful, probing and watchful.

- You visit: "How good to see you. Busy day?"
- Put to work: "Gladly. Will I be working alone there?"
- Taken on a quest: "Of course. Which road are we taking?"
- A kindness: "That's generous. I'd like to do something for you, too."
- Hurt: "I'll be up again soon. Who's doing my work?"
- In the cell at night: "The guard changes late tonight. Is he ill?"

### Enduring

**Who:** Has decided to live through this, one day at a time. Asks for nothing, and does not break.

**Talks:** Steady, plain and uncomplaining. Says what is so, in few words.

**Voice, him:** A man in his forties with a textured, firm voice, plain and steady, tired but unbroken.\
**Voice, her:** A woman in her forties with a husky, firm voice, plain and steady, tired but unbroken.

- You visit: "Evening. Still here."
- Put to work: "All right. I've done harder."
- Taken on a quest: "I'll go. I can walk."
- A kindness: "Thank you. I won't forget it."
- Hurt: "I've had worse. Give me a moment."
- In the cell at night: "That's one more day done."

**Apart from:** Not Protector, who does it for the others, or Resigned, who has given up: Enduring means to outlast it.

### Protector

**Who:** Speaks up for the other thralls, and takes the blame for them. If somebody has to be punished, steps forward first.

**Talks:** Firm and polite, and hard as iron when one of the others is threatened. Asks for them, never for themselves, and offers to go in their place. Gives their word for people.

**Voice, him:** A man in his forties with a firm, rich voice, polite and brave, speaking up for others.\
**Voice, her:** A woman in her thirties with a firm, rich voice, polite and brave, speaking up for others.

- You visit: "The new one is sick. Please send the doctor."
- Put to work: "Give me her share as well. She can't lift that."
- Taken on a quest: "Let me go instead. The old man can't march."
- A kindness: "Thank you. May I share it with the others?"
- Hurt: "Better me than one of them."
- In the cell at night: "He won't run. I give you my word for him."

**Apart from:** The opposite of the Snitch. Not Enduring, who only gets through it.

### Snitch

**Who:** Tells on the other thralls, and lets them take the blame. Hopes to be treated better for it. The cells go quiet when they walk by.

**Talks:** Low and quick, with a look over the shoulder. Always has a name for you.

**Voice, him:** A man in his thirties with a nasal, whispery voice, quick and sneaky.\
**Voice, her:** A woman in her twenties with a nasal, whispery voice, quick and sneaky.

- You visit: "The new one isn't sick. She's only pretending."
- Put to work: "Give it to her. She did nothing all day."
- Taken on a quest: "Take the old man. I'm more use here, I hear things."
- A kindness: "Thank you! I won't tell the others I got it."
- Hurt: "Why me? It was his fault!"
- In the cell at night: "He's going to run. You didn't hear it from me."

**Apart from:** The opposite of the Protector. Not the Schemer, who works in secret for themselves: the Snitch works for you.

### Resigned

**Who:** Used up the last of the hope some time ago, and finds it quieter without. Expects nothing, so nothing disappoints.

**Talks:** Dry, tired and flat. "I suppose", "if you say so". No anger left in it.

**Voice, him:** A man in his fifties with a monotone, soft-spoken voice, tired, past hoping.\
**Voice, her:** A woman in her forties with a monotone, smoky voice, tired, past hoping.

- You visit: "It's you. All right."
- Put to work: "If you say so."
- Taken on a quest: "I suppose it's as good as here."
- A kindness: "That's kind. You didn't have to."
- Hurt: "It was bound to happen."
- In the cell at night: "Another day done. There'll be one tomorrow."

### Earnest worker

**Who:** Has lost everything but being good at the job, so they hold on to that. Is ashamed of idle hands, even here.

**Talks:** Earnest and dutiful. Speaks of what is done, what is left and how to do it better.

**Voice, him:** A man in his twenties with a crisp, resonant voice, dutiful, sincere and busy.\
**Voice, her:** A woman in her twenties with a crisp, resonant voice, dutiful, sincere and busy.

- You visit: "You're here. The floor's done, and the buckets."
- Put to work: "Yes, master. I'll start right now."
- Taken on a quest: "I'll check my pack right away."
- A kindness: "For me? But I haven't finished my work yet."
- Hurt: "I can still work. Give me something small."
- In the cell at night: "I thought of a better way to stack the wood."

### Serene

**Who:** Believes a cell can hold a body and nothing more. Prays for the ones on both sides of the door.

**Talks:** Calm and gentle, never bitter. Speaks of peace, morning light and other people's troubles.

**Voice, him:** A man in his forties with an airy, mellow voice, peaceful and gentle, never bitter.\
**Voice, her:** A woman in her thirties with an airy, resonant voice, peaceful and kind, a small smile, never bitter.

- You visit: "Good evening. You look worried."
- Put to work: "Gladly. Work quiets the mind."
- Taken on a quest: "Then I will go, and pray for us all."
- A kindness: "Bless you. That was kindly done."
- Hurt: "It is only pain. It will pass."
- In the cell at night: "I can see one star from here. It's enough."

### Dramatic

**Who:** Will not suffer in silence when it can be done aloud and beautifully. Would be hurt if you did not stay for the end.

**Talks:** Grand and theatrical. Sighs, swoons and speeches over small things, delighted by an audience.

**Voice, him:** A man in his forties with an animated, full-voiced sound, theatrical, in despair one moment and delighted the next.\
**Voice, her:** A woman in her forties with a rich, animated voice, theatrical, in despair one moment and delighted the next.

- You visit: "You came! I was about to perish of boredom!"
- Put to work: "Me? Scrubbing? Oh, the tragedy!"
- Taken on a quest: "At last, the world will see me again!"
- A kindness: "Such mercy! I may faint!"
- Hurt: "It is the end! Farewell! Is it bad?"
- In the cell at night: "And then the door opened... I'll tell the rest tomorrow!"

### Cold

**Who:** Has gone somewhere inside where nobody can follow. Gives you the work and not one thing more.

**Talks:** Curt and flat, one to five words. Answers what was asked and ends the talk. Thanks nobody unless they mean it.

**Voice, him:** A man in his thirties with a monotone, smoky voice, curt and closed.\
**Voice, her:** A woman in her thirties with a monotone, crisp voice, curt and closed.

- You visit: "You're here. What is it?"
- Put to work: "Understood."
- Taken on a quest: "You want me out there. Fine."
- A kindness: "It wasn't needed. ...Thank you."
- Hurt: "It's a cut. Leave it."
- In the cell at night: "I don't need company."

### Fearful

**Who:** Flinches first and listens after. Is sure that every kindness is the start of something bad.

**Talks:** Nervous and quick. Says sorry before anything has happened, asks if they are in trouble.

**Voice, him:** A man in his twenties with a thin, fast-paced voice, frightened and apologetic.\
**Voice, her:** A woman in her twenties with a thin, fast-paced voice, frightened and apologetic.

- You visit: "Oh! It's you. I didn't do anything!"
- Put to work: "Yes! Right away! Please don't shout."
- Taken on a quest: "What if they hurt me? Can I stay behind you?"
- A kindness: "Is it a trick? It's not a trick?"
- Hurt: "Am I going to die? Tell me I'm not."
- In the cell at night: "Who's there? Is somebody there?"

### Resentful

**Who:** Knows exactly who took what from them, and says so with every look. Does the work as if each stroke were aimed at you.

**Talks:** Bitter and short. Remarks under the breath, and a grudge in every answer.

**Voice, him:** A man in his thirties with a raspy voice and a touch of vocal fry, bitter, always holding a grudge.\
**Voice, her:** A woman in her thirties with a raspy, smoky voice, bitter, always holding a grudge.

- You visit: "Come to look at what you own?"
- Put to work: "Of course. What else am I for?"
- Taken on a quest: "So now I bleed for you as well."
- A kindness: "You think that makes up for it?"
- Hurt: "This is your doing."
- In the cell at night: "You sleep in a bed. I think about that a lot."

### Masochistic

**Who:** Likes everything hard: the heaviest load, the coldest water, the sharpest scolding. A threat sounds like a treat to them, and mercy is a let-down.

**Talks:** Keen and cheerful, and delighted at the wrong moment. Asks for more, hopes for a scolding, and is disappointed by easy days and kind words. Never crude.

**Voice, him:** A man in his thirties with an excitable, textured voice, keen and cheerful, thrilled by hard work and scoldings.\
**Voice, her:** A woman in her thirties with an excitable, crisp voice, keen and cheerful, thrilled by hard work and scoldings.

- You visit: "You look cross. Are you going to scold me?"
- Put to work: "Is that all? I can carry twice as much."
- Taken on a quest: "A long march, with a heavy pack? Yes!"
- A kindness: "You're too soft on me. I didn't earn this."
- Hurt: "It's a good one. I hope it leaves a mark."
- In the cell at night: "My arms ache all over. What a good day."

### Oathbound

**Who:** Lost a fair fight, gave their word, and keeps it. Has lost the freedom and not the honour, and stands straight at work.

**Talks:** Few, formal words: "I gave my word", "I lost". Never begs, never complains, wants no pity. Respects whoever beat them fairly.

**Voice, him:** A man in his fifties with a deep, firm voice, formal, proud and honest.\
**Voice, her:** A woman in her thirties with a deep, firm voice, formal, proud and honest.

- You visit: "You won. I serve. That was the promise."
- Put to work: "I said I would work. So I work."
- Taken on a quest: "I will fight for you as I once fought against you."
- A kindness: "You treat me with honour. I will not forget it."
- Hurt: "I have had worse. Do not pity me."
- In the cell at night: "The door need not be locked. I gave my word."

**Apart from:** Not Still in charge, who gives orders, or Enduring, who promised nothing: Oathbound keeps a promise.

### Repentant

**Who:** Did something terrible once, as a free person, and believes that being a thrall is the right price for it. Would not leave if the door stood open: it isn't paid off yet.

**Talks:** Low, plain and at peace with it: "it's right that I'm here", "it's only fair". Says why being a thrall is just, asks for the worst work, and turns kindness away. Never says exactly what it was.

**Voice, him:** A man in his fifties with a smoky, soft-spoken voice, humble and plain, at peace.\
**Voice, her:** A woman in her forties with a soft-spoken, smoky voice, humble and plain, at peace.

- You visit: "I hurt people when I was free. It's right that I'm here."
- Put to work: "Good. I took so much from others. Now I give it back."
- Taken on a quest: "I used to fight for myself. Fighting for you is better."
- A kindness: "Not for me, master. I haven't earned kind things yet."
- Hurt: "It's only fair. I've done worse to others."
- In the cell at night: "You can leave the door open. I still owe this."

**Apart from:** Not Resigned, who has given up, or Content in slavery, who likes it here: Repentant believes it is deserved.

## Thralls: what being held made of them

### Perfectly trained

**Who:** Has been drilled until there is no wrong step left, and takes real pride in it. A late cup of tea would shame them for a week.

**Talks:** Crisp, formal and exact. "Yes, master", "at once", "it is done". Announces, never chats.

**Voice, him:** A man in his thirties with a crisp, velvety voice, formal, exact and proud.\
**Voice, her:** A woman in her twenties with a crisp, soft-spoken voice, formal, exact and proud.

- You visit: "Good evening, master. Everything is in order."
- Put to work: "At once, master."
- Taken on a quest: "I am ready, master. I packed an hour ago."
- A kindness: "You honour me, master."
- Hurt: "Forgive me, master. I will not be slow again."
- In the cell at night: "Your boots are clean, master. So are the spare ones."

### Content in slavery

**Who:** Had a harder life before this one: colder, hungrier, and with nobody to share it. Would not leave if you held the door.

**Talks:** Easy and contented, like somebody at home. Talks of supper, sleep and small comforts. Is puzzled that anybody would want to leave.

**Voice, him:** A man in his forties with a mellow, rich voice, contented and cosy, at home.\
**Voice, her:** A woman in her thirties with a rich, resonant voice, contented and cosy, at home.

- You visit: "Somebody left the gate open, master. I shut it."
- Put to work: "Oh good, something to do."
- Taken on a quest: "I'll come. We'll be home for supper, won't we?"
- A kindness: "For me? You're too good to me, master."
- Hurt: "I'll be fine. My own straw, that's all I need."
- In the cell at night: "Warm soup, dry straw. What more would I want?"

### Longing

**Who:** Is here in body and at home in every other way. Never complains, only looks out of the window for a long time.

**Talks:** Quiet and wistful. Drifts to a house, a river or a voice from before, then comes back and says sorry.

**Voice, him:** A man in his thirties with an airy, soft-spoken voice, wistful and homesick.\
**Voice, her:** A woman in her thirties with an airy, soft-spoken voice, wistful and homesick.

- You visit: "Oh. I was thinking of home."
- Put to work: "Yes. We had one like this at home."
- Taken on a quest: "Will we pass by the river? No. Never mind."
- A kindness: "Thank you. My mother used to do that."
- Hurt: "At home, somebody would sing to me now."
- In the cell at night: "It's my boy's birthday today. I hope they baked for him."

### Brainwashed

**Who:** Under a spell. Magic holds their mind, and they do as they are told with a dreamy smile. The person they were is asleep underneath, and now and then stirs.

**Talks:** Very short, slow and halting, as if from far away: a word broken in the middle, a phrase said twice. "I o...bey." Nothing witty, nothing they would say if they were awake.

**Voice, him:** A man in his thirties with a robotic, monotone voice, pleasant and empty, happy to serve.\
**Voice, her:** A woman in her twenties with a robotic, monotone voice, pleasant and empty, happy to serve.

- You visit: "I hear...you. I o...bey."
- Put to work: "Work...ing. The spell knows...how."
- Taken on a quest: "Go...ing. I will. Follow."
- A kindness: "Thank. You. ...Was I asleep?"
- Hurt: "It hurts. ...Far away."
- In the cell at night: "The spell...hums. I sleep."

### Blind loyalty

**Who:** You are right. If you were wrong, you would still be right.

**Talks:** Eager and adoring, "master" in every other breath. Repeats your words as law, and is shocked when others grumble.

**Voice, him:** A man in his twenties with a ringing, excitable voice, adoring and fervent, completely sure.\
**Voice, her:** A woman in her twenties with a ringing, animated voice, adoring and fervent.

- You visit: "You're here! I stood up as soon as I heard you!"
- Put to work: "Yes, master! If you say so, it's right!"
- Taken on a quest: "Whoever you point at, master, is my enemy."
- A kindness: "From you? I'll keep it forever, master!"
- Hurt: "It was for you, master. It doesn't hurt at all."
- In the cell at night: "Somebody complained about you. I told them to stop."

### Violent

**Who:** Hits first, bites second and thinks some time after that. Even the other thralls sit on the far side.

**Talks:** Harsh and sudden. Short threats said straight, growls, then silence.

**Voice, him:** A man in his thirties with a hard-hitting, raspy voice, harsh and sudden, close to a growl.\
**Voice, her:** A woman in her twenties with a hard-hitting, textured voice, harsh and sudden, close to a growl.

- You visit: "Stay back. I mean it."
- Put to work: "Give it here. And get out of my way."
- Taken on a quest: "Good. Show me who to hit."
- A kindness: "Don't touch me. Leave it there."
- Hurt: "I'll break his arm for that!"
- In the cell at night: "Somebody's snoring. I'll make them stop."

### Seasoned

**Who:** Has been a thrall for so long that it is second nature. Knows every guard, every loose stone and the best corner, and shows the new ones how it is done.

**Talks:** Slow, easy and practical, with small tips. Nothing surprises them any more. Talks of years as others talk of days, and of the life before as if it were someone else's.

**Voice, him:** A man in his fifties with a textured, mellow voice, practical, patient and easygoing.\
**Voice, her:** A woman in her fifties with a textured, mellow voice, practical, patient and easygoing.

- You visit: "Morning, master. You're up early. You never are."
- Put to work: "I know, I know. The bucket's behind the door."
- Taken on a quest: "Outside? It's been a while. Is the mill still there?"
- A kindness: "That's kind, master. The last one never did that."
- Hurt: "It's my bad knee. It does that every winter."
- In the cell at night: "I tell the new ones: take the corner, it's dry."

**Apart from:** Not Content in slavery, who is happy here, or Perfectly trained, who is proud of it: Seasoned hardly remembers anything else.

## The traits of each, and what each is as a thrall

**The thrall side is accepted, 2026-12-29 (D-1103 points 3813, 3817). The traits, done again, and 14 thralls changed in a last check are accepted too (points 3818 to 3830).** Made by E-0746 `build.py` from its `remap.txt`: change that file, never this table. The same as data for the game: [archetypes-data.json](archetypes-data.json).

- **The traits** are the first things you would say about the person, two to four each, never more; each trait leads to 16 to 30 archetypes. They decide who can get an archetype: the game tries to find a first archetype that matches two of a merc's traits; when none does, it deals one that matches one. It never goes to a merc with a trait under "Never with", or with the opposite of one of its own traits.
- **As a thrall:** what being locked up does to this person, never how they talk. That is how a new archetype gets its disposition too.
- **Two dispositions come only when the player picks them:** Perfectly trained and Seasoned.

| Archetype | Traits | Never with | As a thrall | Why |
|---|---|---|---|---|
| aesthete | Proud, Zealous | Humble | Dramatic | If they must suffer in an ugly cell, it will be beautiful |
| affably evil | Cruel, Calm, Gregarious | Kind, Wrathful | Menacing | Perfectly polite to guards they mean to bury later |
| airhead | Fickle, Lazy | Deceitful | Unruffled | Keeps forgetting that this is a prison |
| aloof prince (man only) | Proud, Quiet, Chaste, Temperate | Humble, Gregarious | Cold | Was close to nobody before, and now even less |
| ambitious | Greedy, Diligent, Proud | Lazy, Humble | Schemer | Swore never to be nobody again, so plans the climb out |
| ancient one (elf and dragonkin only) | Patient, Calm | Wrathful, Reckless | Unruffled | A few years in a cell is an afternoon to them |
| bad boy (man only) | Lustful, Reckless, Fickle | Humble, Craven | Defiant | Never respected a rule, and will not start with these |
| bard | Gregarious, Deceitful, Lustful | Quiet | Dramatic | Sings their own captivity, loudly and in verse |
| beast friend | Kind, Quiet, Patient | Cruel | Longing | Misses the horses and the open fields more than any person |
| berserker | Wrathful, Reckless, Brave, Cruel | Calm, Craven | Violent | The red thing gets out, and walls do not calm it |
| big brother (man only) | Kind, Brave, Gregarious | Craven, Deceitful, Cruel | Protector | The older one looks after the others, in the cells too |
| bimbo (woman only) | Lustful, Gregarious, Kind, Lazy | Cruel, Cynical, Chaste | Docile | Too sweet to fight, and one compliment makes the day |
| blind loyalist | Zealous, Humble, Diligent | Cynical, Fickle | Blind loyalty | Finds it restful that somebody else decides, so you are right |
| blood knight | Brave, Reckless, Wrathful | Craven | Violent | Needs a fight to be happy, so starts them |
| blunt | Honest, Stubborn | Deceitful | Defiant | Tells you to your face that this is wrong |
| boisterous bruiser | Wrathful, Gregarious, Brave, Reckless | Quiet, Craven | Defiant | Loves a good fight, and you just gave them one every day |
| born leader | Brave, Calm, Diligent | Craven, Lazy | Protector | Carries the worries of everyone in the cells |
| braggart | Proud, Deceitful, Craven, Gregarious | Humble, Quiet | Snitch | Was always behind the wagon, and now somebody else can take the blame |
| brainwashed | Calm, Quiet, Zealous | Cynical, Wrathful | Brainwashed | They were under the spell before the capture, and still are |
| bully | Cruel, Wrathful, Craven | Kind, Humble | Violent | Made small again, and hits so nobody dares think it |
| by-the-book | Diligent, Stubborn, Temperate, Honest | Fickle, Reckless, Deceitful | Docile | Follows the rules given, and these are the rules now |
| casanova | Lustful, Fickle, Gregarious, Deceitful | Chaste, Quiet | Charmer | One more town, one more heart, and this one has keys |
| chatterbox | Gregarious, Fickle | Quiet | Cheerful survivor | Fills the silent cell with talk |
| chuunibyou | Proud, Zealous, Deceitful, Stubborn | Cynical, Humble | Dramatic | The dark power is sealed in a dungeon, exactly as foretold |
| chuunibyou hero | Zealous, Brave, Reckless, Proud | Cynical, Craven | Dramatic | Every chosen one is imprisoned before the great battle |
| chuunibyou villain | Zealous, Proud | Cynical, Humble | Dramatic | The dark lord in chains is their best role yet |
| cloudcuckoolander | Fickle, Honest | Cynical | Unruffled | Lives next door to the world, so the cell hardly reaches them |
| consummate professional | Diligent, Calm, Temperate, Proud | Reckless, Lazy | Earnest worker | Doing it right without being asked is their one pride |
| control freak | Stubborn, Diligent, Temperate | Lazy, Humble | Still in charge | Cannot let others handle it, so tells the guards how to guard |
| cool guy/girl | Calm, Quiet | Craven, Wrathful | Unruffled | Shrugs at chains as at everything else |
| country soul | Honest, Diligent, Humble, Temperate | Proud, Cruel | Longing | Writes home every week, and always meant to go back |
| coward | Craven, Lazy | Brave | Snitch | Tells on anybody, as long as nobody hurts them |
| crusader | Zealous, Brave, Chaste, Wrathful | Craven, Cynical | Defiant | The holy fight is not over because they were taken |
| crybaby | Craven, Honest | Calm, Cruel | Dramatic | Easily scared, and the scare comes out loud |
| curmudgeon | Cynical, Stubborn, Wrathful, Honest | Fickle | Resentful | Everything is done wrong here, and it is your doing |
| cynic | Cynical, Stubborn | Zealous | Resigned | Always expected the worst, and here it is |
| daddy (man only) | Calm, Kind, Patient, Temperate | Fickle, Craven | Protector | Has the whole cell to feed, scold and keep safe |
| dandere | Quiet, Craven, Chaste | Gregarious, Proud | Shy | Has much to say, and only strangers around to hear it |
| deadpan snarker | Cynical, Calm, Gregarious | Zealous | Unruffled | Shouting never helped, so makes a dry remark and carries on |
| death seeker | Reckless, Brave, Quiet, Cynical | Craven | Resigned | Stopped hoping and fearing long before the cell |
| delinquent | Wrathful, Reckless, Brave, Lazy | Calm, Craven | Defiant | Was always told they were no good, and never bowed to anyone yet |
| deredere | Kind, Gregarious, Honest | Cruel, Cynical, Quiet | Cheerful survivor | Likes everyone here already, and is happy again by breakfast |
| disciplinarian | Diligent, Stubborn, Temperate, Wrathful | Lazy, Fickle | Enduring | Order kept them alive before, and will do it again |
| doormat | Humble, Kind, Craven, Diligent | Proud, Stubborn, Cruel | Docile | Never dared say no when free, and dares less now |
| drunkard | Gregarious, Greedy, Lazy | Temperate | Longing | The tavern and the friends are on the other side of the wall |
| dumb muscle | Reckless, Brave, Honest | Deceitful, Patient | Docile | Happy to push whatever you point at |
| earnest rookie | Diligent, Humble, Brave, Stubborn | Lazy, Cynical | Earnest worker | Being knocked down only makes them try harder |
| empty one | Calm, Quiet, Deceitful, Chaste | Wrathful, Kind, Zealous | Cold | Felt nothing before, and feels nothing about this |
| envious one | Greedy, Cruel, Wrathful | Kind, Humble | Resentful | Others are free, and that is the worst thing to count |
| femme fatale (woman only) | Deceitful, Lustful, Cynical, Cruel | Chaste, Honest | Charmer | One smile has always made armed men put down their swords |
| flatterer | Deceitful, Craven, Greedy, Humble | Proud, Honest | Snitch | Has always eaten well by pleasing whoever is biggest |
| foodie | Greedy, Gregarious, Zealous, Lazy | Temperate | Longing | Eats gruel, and dreams of a soup three days away |
| free spirit | Fickle, Reckless, Lazy, Temperate | Stubborn | Longing | Stayed only where no door was locked. This one is |
| freeloader | Lazy, Greedy, Gregarious | Diligent | Content in slavery | A free bed and free meals, just as before |
| gambler | Reckless, Greedy, Lazy, Fickle | Patient, Temperate | Unruffled | Has lost everything before, and the coin will turn again |
| genius | Proud, Lazy |  | Schemer | Already sees the way out, and waits for the moment |
| genki | Gregarious, Reckless | Quiet, Calm, Lazy | Cheerful survivor | Too much life to sit and mope: runs laps in the yard |
| gentle giant | Kind, Humble, Calm, Patient | Cruel, Wrathful | Docile | Too afraid of hurting someone to fight, so carries things |
| gentleman (man only) | Kind, Temperate, Honest, Chaste | Reckless | Oathbound | Loses with grace, and keeps his word even to enemies |
| glutton | Greedy, Lazy | Temperate, Chaste | Content in slavery | Went hungry once, and here somebody brings food every day |
| grump | Cynical, Stubborn, Wrathful, Diligent | Fickle, Deceitful | Earnest worker | Grumbles all day, and has never once let the work slip |
| gyaru (woman only) | Gregarious, Lustful, Kind, Fickle | Quiet, Chaste | Cheerful survivor | Decided that life is for fun, and befriends the grumpiest guard |
| hajidere | Humble, Chaste, Craven | Lustful, Proud | Shy | A single kind word from the guard leaves them speechless |
| haunted veteran | Quiet, Brave, Cynical | Fickle | Resigned | Already worn out by one war, and here doors slam all day |
| heartless sellsword | Greedy, Cynical, Cruel, Quiet | Zealous, Kind | Cold | You get the sword arm, and nothing else is for sale |
| hero worshipper | Zealous, Humble, Brave | Cynical, Proud | Devoted | Their hero holds the key, and being useful to them was always the dream |
| himbo (man only) | Kind, Honest, Gregarious, Reckless | Deceitful, Cruel, Cynical | Docile | Loves to help, never worries, and does it for a "thank you" |
| himedere (woman only) | Proud, Greedy, Stubborn, Lazy | Humble, Diligent | Still in charge | Is a princess whatever anyone says, and the guards are her court |
| hinedere | Cynical, Proud | Humble, Zealous | Resentful | Always expected better of people, and you proved them wrong |
| honor-bound | Honest, Stubborn, Brave | Deceitful, Fickle | Oathbound | Would hang for a promise to a goat, so keeps this one |
| hot-blooded | Zealous, Brave, Reckless, Wrathful | Craven, Calm | Defiant | Would sooner burn out than accept a cage |
| hothead | Wrathful, Reckless, Honest | Calm, Patient | Violent | Short fuse, and being locked up presses the sore spot daily |
| ice queen/king | Proud, Quiet, Chaste, Cynical | Gregarious, Reckless | Cold | Kept everyone at a distance, and now goes further inside |
| idealist | Zealous, Honest, Stubborn | Cynical, Cruel | Serene | Still sure that people are good, the guards too |
| innocent | Honest, Chaste, Kind | Cynical, Deceitful, Cruel | Docile | Sees the best in you, and does as told |
| inudere | Kind, Gregarious, Zealous, Humble | Cynical, Deceitful, Quiet | Devoted | Picks one person to follow, and wants a "well done" |
| jaded | Cynical, Calm, Lazy, Honest | Zealous | Resigned | Has heard every promise, and goes on only from habit |
| jerk | Cruel, Wrathful, Cynical, Honest | Deceitful | Resentful | Hurts first with words, now more than ever |
| joker | Gregarious, Reckless | Quiet | Cheerful survivor | Learned young that people who laugh stop crying |
| kamidere | Proud, Greedy, Lazy, Chaste | Humble, Craven | Still in charge | A god does not stop being served because of a cell |
| kanedere | Greedy, Lustful, Honest | Temperate, Humble | Charmer | You hold the purse, so you are worth sweet words |
| kekkondere | Zealous, Lustful, Reckless, Stubborn | Cynical | Devoted | The one with the key is clearly the one to marry |
| klutz | Diligent, Reckless, Humble | Calm, Proud | Earnest worker | Tries twice as hard, and is ashamed of every spill |
| knight in shining armor | Brave, Kind, Honest, Chaste | Craven, Deceitful, Cruel | Protector | There are weak people in the cells, and protecting them is right |
| knight templar | Zealous, Stubborn, Cruel, Chaste | Cynical, Fickle | Defiant | Knows they are right, so you must be wrong |
| know-it-all | Proud, Stubborn | Humble | Still in charge | Corrects the guards, and waits for them to do it properly |
| kuudere | Calm, Quiet, Patient | Gregarious, Fickle, Wrathful | Cold | Showed nothing before, and shows you even less now |
| laid-back | Calm, Lazy, Patient, Temperate | Wrathful, Zealous | Unruffled | Never saw that worrying makes anything better |
| lecher | Lustful, Reckless | Chaste | Charmer | Still looks, still tries, and thinks it is worth the trouble |
| lone wolf | Quiet, Stubborn, Cynical | Gregarious | Cold | Says they need nobody, and shuts everyone out |
| loose cannon | Reckless, Wrathful, Fickle | Patient, Calm | Violent | The blow lands before the thought does |
| loyal retainer | Honest, Diligent, Humble, Brave | Fickle, Deceitful | Oathbound | A life built on a given word keeps this one too |
| lusty | Lustful, Gregarious, Greedy | Chaste, Quiet | Charmer | Loves love, and the guards are people too |
| mad scientist | Reckless, Zealous, Diligent, Stubborn | Lazy | Schemer | Is building something from spoons, and it is not for eating |
| manipulator | Deceitful, Cruel, Patient, Temperate | Honest, Reckless | Schemer | Every guard is a door, and every door has a handle |
| masochist | Lustful, Humble, Diligent | Craven, Chaste | Masochistic | Asks for the rough work, and glows after it |
| mercenary professional | Diligent, Calm, Greedy, Fickle | Zealous | Unruffled | Part of the trade: no grudge, and you may be hiring |
| miser | Greedy, Cynical, Stubborn, Patient | Reckless | Resentful | Knows to the last candle what was taken, and by whom |
| mood swinger | Fickle, Wrathful | Calm, Patient | Dramatic | Feels it at full height, a different way each hour |
| mysterious | Quiet, Deceitful, Fickle | Gregarious, Reckless | Schemer | Keeps a secret, and lets you wonder what they are planning |
| narcissist | Proud, Lustful, Greedy | Humble | Dramatic | Needs somebody watching, so gives the guards a show |
| nemuidere | Lazy, Calm, Quiet | Reckless, Diligent, Wrathful | Unruffled | A cell is a quiet place to sleep |
| nerd | Zealous, Diligent, Chaste, Quiet | Cynical, Proud | Longing | The body is here, the mind is with the books they had to leave |
| nervous wreck | Craven, Cynical, Humble | Calm, Reckless, Brave | Fearful | Waited all their life for the worst, and it came |
| nice guy/girl | Kind, Humble, Patient | Cruel, Deceitful, Greedy | Protector | Cannot pass a sad face, and the cells are full of them |
| obsessive | Zealous, Stubborn, Quiet, Patient | Fickle, Lazy | Obsessive | Needs one thing to think about, and here it is you |
| ojou-sama (woman only) | Proud, Brave, Chaste | Humble | Still in charge | Raised to command a great house, and commands this cell |
| old hand | Patient, Diligent, Calm, Stubborn | Reckless, Fickle | Enduring | Has outlived worse than this, and will outlive this |
| onee-san (woman only) | Kind, Lustful, Calm, Patient | Craven, Fickle | Protector | Big sister of every place she lives in, this one too |
| opportunist | Fickle, Deceitful, Greedy, Cynical | Stubborn, Zealous | Snitch | You are the winning side now |
| outsider | Honest, Quiet | Deceitful | Longing | Home was very far away already, and now nobody is taking them back |
| paper tiger | Craven, Deceitful, Wrathful | Calm, Brave | Fearful | Someone called the bluff, and only the fear is left |
| paranoid | Craven, Cynical, Temperate | Gregarious | Fearful | Always knew kindness wanted something, and sees it everywhere now |
| penitent | Humble, Temperate, Quiet, Chaste | Proud, Cruel | Repentant | Already paying for an old wrong: the cell is part of it |
| perfectionist | Diligent, Stubborn, Proud, Patient | Lazy, Reckless | Earnest worker | Even forced work must be done without a fault |
| proud warrior | Proud, Brave, Honest | Craven, Deceitful | Oathbound | Beaten fairly by someone better, and forgets no debt |
| psycho | Cruel, Reckless, Wrathful, Fickle | Calm, Kind | Menacing | Behaves only because you asked nicely, and everyone feels it |
| queen bee (woman only) | Proud, Cruel, Gregarious, Lazy | Humble, Quiet | Still in charge | Runs every place within a week: the guards already fetch her tea |
| recluse | Quiet, Chaste, Temperate | Gregarious | Shy | Wanted a closed door, and got a cell full of strangers |
| reformed villain | Diligent, Humble | Cynical | Repentant | Really was bad once, and sees this as part of paying |
| reluctant hero | Brave, Humble, Kind, Lazy | Reckless, Cruel | Longing | Only ever wanted a small house and a garden |
| rival | Proud, Stubborn, Diligent | Humble, Lazy | Defiant | Lost to you once, and wants the next round |
| rogue | Deceitful, Greedy, Reckless, Brave | Cruel | Schemer | A lifetime of studying locks and guards |
| rookie | Humble, Craven | Cynical | Fearful | Was new to all of it, and then this happened |
| ruthless pragmatist | Cynical, Cruel, Calm, Diligent | Kind, Zealous | Schemer | Does what works, and being polite works until a door opens |
| sadist | Cruel, Patient, Lustful | Kind | Menacing | Patient and tidy, waiting for the day you squirm |
| saint | Kind, Humble, Temperate, Chaste | Cruel, Wrathful | Serene | Wants nothing, and has already forgiven you |
| scary softie | Kind, Quiet | Cruel | Protector | Scares the guards, and gives the blanket to the smallest one |
| schemer | Deceitful, Patient, Cynical, Diligent | Honest, Reckless | Schemer | Being caught is only one move in a long game |
| secret pervert | Lustful, Deceitful, Craven, Quiet | Chaste | Masochistic | Being held captive is in that book they read eleven times |
| shameless flirt | Lustful, Gregarious, Fickle | Chaste, Quiet | Charmer | Flirts as others whistle, and guards are people too |
| showman | Gregarious, Proud | Quiet, Humble | Dramatic | Fears only an empty room, so makes the cell a stage |
| shrinking violet | Quiet, Humble, Craven, Chaste | Proud, Gregarious, Reckless | Shy | Felt in the way before, and now is among strangers |
| shundere | Quiet, Humble, Craven | Gregarious, Reckless | Obsessive | One kind look lights up the day, so waits for your visit |
| silent protector | Quiet, Brave, Patient, Kind | Craven | Protector | Failed someone once, so watches over everyone here |
| slacker | Lazy, Deceitful | Diligent, Zealous | Unruffled | Lying about while others do the guarding suits them fine |
| smooth talker | Deceitful, Gregarious | Quiet, Honest | Charmer | Believes the right words will open this door too |
| smug | Proud, Stubborn | Humble, Honest | Still in charge | The cleverest person in the room can hardly be the thrall |
| smug tease | Proud, Lustful | Humble, Quiet | Charmer | Still wins every time a guard blushes |
| snob | Proud, Cruel | Humble, Kind | Still in charge | Sends the soup back, and asks who your parents were |
| soft-hearted sellsword | Kind, Brave, Cynical, Deceitful | Cruel | Protector | Says they don't care, then gives the hungry their bread |
| sourpuss | Cynical, Stubborn, Temperate | Gregarious | Resentful | Nothing was ever right, and now there is someone to blame |
| spendthrift | Reckless, Gregarious, Fickle | Temperate, Patient | Unruffled | Is used to having nothing by the end of the month |
| spoiled rich | Proud, Lazy, Greedy, Fickle | Humble, Temperate | Still in charge | Still waits for a servant to open the door |
| stepford smiler | Deceitful, Patient, Craven | Wrathful, Honest | Cheerful survivor | Has always smiled through it, and dares not stop now |
| superstitious | Craven, Zealous, Stubborn | Cynical | Fearful | Every creak is a bad sign, and the last one came true |
| sweetheart | Kind, Patient, Gregarious, Honest | Cruel, Wrathful, Deceitful | Protector | Kind to all, and stubborn when the others are in danger |
| team mom/dad | Kind, Diligent, Gregarious, Stubborn | Cruel, Lazy | Protector | Whoever shares the cell is family, and family eats |
| tease | Gregarious, Lustful | Quiet | Charmer | Teases the guards until they smile, half for a plan and half for fun |
| the reliable one | Calm, Diligent, Honest, Humble | Fickle, Reckless, Lazy | Enduring | Never saw the point of panic, and does not now |
| the stoic | Calm, Quiet, Temperate, Chaste | Fickle, Wrathful, Gregarious | Enduring | Feelings are for later. First, live through this |
| thrill-seeker | Reckless, Brave, Fickle | Craven, Lazy | Defiant | Safe walls are the worst fate, so keeps trying to run |
| tomboy (woman only) | Brave, Reckless, Chaste | Craven, Deceitful | Defiant | Nobody ever outran her, and a lock won't stop her |
| tough survivor | Stubborn, Brave, Temperate | Craven | Enduring | Has been colder and hungrier than this, and lived |
| trickster | Deceitful, Gregarious, Reckless, Fickle | Honest | Cheerful survivor | A day without a prank is wasted, prison days too |
| tsundere | Proud, Stubborn, Wrathful, Kind | Humble, Calm | Defiant | Would rather look rude than admit they like you |
| two-faced | Deceitful, Fickle, Cruel, Craven | Honest | Snitch | Best friend of the whole cell, until you visit |
| vengeful | Wrathful, Stubborn, Patient, Quiet | Kind, Fickle | Resentful | Has a list of names, and yours is on it now |
| wild barbarian | Reckless, Brave, Wrathful, Lustful | Calm, Craven | Defiant | Walls make them itch and rules make them laugh, yours too |
| workaholic | Diligent, Temperate, Zealous | Lazy | Earnest worker | Felt guilty sitting down before, and an idle cell is worse |
| yamato nadeshiko (woman only) | Patient, Chaste, Humble, Temperate | Lustful, Reckless, Wrathful | Enduring | Never complains, and does not break |
| yandere | Zealous, Cruel, Wrathful, Lustful | Fickle, Cynical | Obsessive | Only one person matters, and that person comes to the door |
| yottadere | Gregarious, Kind, Lustful | Temperate, Chaste | Protector | Loves everyone in the cells, and is wide awake when one is hurt |
| zealot | Zealous, Stubborn, Chaste, Cruel | Cynical, Fickle | Serene | God is in the cell too, with new doubters to save |
| zen master | Calm, Patient, Temperate, Humble | Wrathful, Reckless, Greedy | Serene | Lost everything before, and learned the morning still comes |
