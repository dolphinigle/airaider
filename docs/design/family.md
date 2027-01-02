# Family (v6): the core document

**Couples, pregnancy, birth, the children who come home, and the player's own marriage.** Settled with the designer on 2026-12-30 (D-1103 points 3997, 3998, 4001; FT-181, FT-182). **The engine must support all of it:** the list is in "What the engine must do". How two mercs become friends, lovers and a married couple, and how the family tree works, is v5's and stays ([D-1123](../decisions/D-1123-relationships-and-the-morale-moodlets-built-chemistry-opinio.md)), with one change below; v6 builds it with Relations ([v6-build.md](v6-build.md)). What is *Claude's* is marked, and may be changed.

## Two rules that never bend

1. **No incest, in anything** (the designer: "per steam guidelines no incest"). Two people who are kin of any degree on the family tree (parent, child, sibling, half-sibling, grandparent, uncle, aunt, nephew, niece, cousin and further) never have romance, a wedding or a pregnancy. *Claude's reading:* the same for step-family, **and a child who came home never pairs with anybody who was in the company when they were a baby,** the avatar included. It holds everywhere: the roll for romance; **every event that makes two people lovers or needs a couple (the game never casts kin in it; 72 such events now)**; the Love Interest button; what the AI writes and says (kin are told to it as family, and never flirt); written texts and pictures.
2. **Everybody who is a unit is an adult.** A child is never a unit, a sprite, a face or a name on a list while growing up. **The family events are the one exception to the rule that no event has a child in it** (the designer, 4017: "this kind of events is the EXCEPTION to the no children rule"): in the texts and the pictures of the birth and the first birthday it is a baby, wrapped up in somebody's arms, and nothing more. The child comes home at 20 years of age, years that were really lived.

## The steps

**These times are in weeks.** **A year is 16 weeks** (the designer, 4030), so the first birthday comes 16 weeks after the birth and a mood "for a year" lasts 16. *Claude's:* the pregnancy stays 9 weeks and the return 60 to 120, since time runs differently there.

| Step | When | What comes |
|---|---|---|
| **Pregnancy** | a married man and woman of ours; the chance is below | An event, QUEUED |
| **Birth** | exactly 9 weeks later | An event, QUEUED |
| **First birthday** | exactly 16 weeks after the birth | An event, QUEUED. A mercenary fort is no place for a child, so they are sent to the land of their own people, where it is safe. The story says plainly that time runs much faster in the place where they will live |
| **Return** | 60 to 120 weeks after the birthday, rolled then | An event, QUEUED. The child stands at the gate, 20 years old, and joins as a merc |

- **None of them is random:** they come by the count of weeks, never from the week's roll ("these should NOT be ranodm events, instead they are triggered by math"). They wait their turn in the queue as every queued event does, and what an event brings comes with it.
- **Always 20 at the return,** however long it took: time in that place runs as fast as the story needs (*Claude's reading* of "5-10 years (random) with magical time skip"; at a fixed 4x they would be 21 to 41).
- **Limits.** A couple has no new pregnancy until its child has returned and joined; then it may ("once the kid returna nd recruited they can get pernant again"). **At most one couple of mercs has a child on the way or growing up, and beside it the player's own couple one** (the designer, 4013: "at most ONE couple hav a chile, in addition to player. the "two" is one player one non player"). So the next couple of mercs waits until that child is home. A couple that the limit holds back simply does not roll.
- **Only two mercs can marry** (4008, the designer: "marriage is mercs only, cannot merc x thrall or thrall x thrall"). A merc and a thrall may be lovers and no more; two thralls have no romance.
- **A setting switches pregnancy off, the rituals of same-sex couples too** (the designer, 4272). *Claude's reading:* one switch for all couples, on at the start; off, none begins, and a child already on the way still comes.
- **Same-sex couples have children too, by a magic ritual in the pregnancy's place** (the designer, 4257, 4259; before: none). The couple does one ritual, which the writer picks from either people's or from the exotic ones (4264), and gives some of its life force; 9 weeks later comes the birth, which goes on with that same story; first birthday and return as for everybody. *Claude's:* the child takes after both as any child does; nobody is pregnant, two women neither (the designer, 4266); the baby is never in the ritual's words or picture. **The child is of either parent's people, rolled as for all; the birth and the first birthday never say or show which: the baby is a wrapped-up bundle** (the designer, 4279). **The stories (270: 90 rituals, 90 births, 90 first birthdays) are in the list with their pictures (E-0553 `table/family/same-*.txt`, `same_in.py`: e8296 to e8430). The rules of v6 support them already** (the designer, 1 January, to folder 1: "u just make the system support it"): [Relations.md](v6-modules/Relations.md) "Children", a child has two parents of any sex. Thralls and captives have none (*Claude's*).
- **An expecting merc works and goes on quests as always, to the week of the birth** (the designer, 4283: staying off quests "would be too punishign").
- **Heavily pregnant: in the last 3 weeks before the birth her work (WP) is 25% less,** under that name (the designer, 4284). Only the woman of a man and a woman; after a ritual nobody is pregnant and nobody works less. *Claude's:* it is a times 0.75 after everything else, holds until the birth is shown, and touches work only, not fights.
- **If a parent leaves the company before the first birthday, the birth or the birthday is cancelled** (the designer, point 4064: "if parent gone the birth/birthday is cancelled"), and with it the child (*Claude's reading*): nobody returns later. *Claude's:* a child who was sent away already still comes home to the parent who is here, divorced or not; with both gone, nobody comes.

### The rituals of same-sex couples (points 4257 to 4272; the words are *Claude's*)

Two of one people do the ritual of their people; for two peoples the writer picks one of their two, or one of those for any couple. **Which of the 45 pairs does which:** E-0553 `table/family/ritual-pairs.json` (accepted, 4280; **the more popular the pair, the hotter its ritual**, 4278). The list with births and pictures: `table/family/rituals.json` there; the page: https://claude.ai/artifact/83GSAzHygErpP61Ao748vc. Naked people are seen from behind, or something in front hides them; no sex act; the baby is only in the birth. **A ritual's picture is made to be HOT first of all** (the designer, 4273: "theyre pregnancy ritual after all between willing married couple"): the art concept starts from the two bodies and how they hold each other, then the place. Whole bodies, a sexy pose and light, in at least half the couples one body type for both (4300). **The two have the most popular bodies** (the designer, 4276, 4277): men Muscular (bara) 40%, Hunk 30%, Burly (bear) 15%, Beefy (musclegut) 15%, never Lean or Slender (but the dancing competition, fully dressed, is two Slender men, 4300); women by the usual shares but only the popular ones, *in Claude's numbers* Curvy 44%, Slender 32%, Toned 12%, Voluptuous 7%, Thick 5% ([body-types.md](body-types.md) has the words).

#### How a ritual's picture is made (4300, 4301; learned on the eight accepted samples)

**Full body, sexy, still SFW** (the designer: "ing eneral full body, sexy but still SFW"). They are the hottest pictures of the game.

1. **The pose carries it.** Both whole from head to feet, lying or leaning, stretched out across the width or diagonally from corner to corner, in one long flowing line. Not two people standing or kneeling side by side, and nothing cut off at the waist. A dance stands, close and calm; a deep dip was too much.
2. **Bodies:** the shares above; in at least half the couples both have the same body type. The dancing competition is two Slender men.
3. **Faces say what the body feels:** pleasure with a little pain in it, exhausted and panting, laughing breathlessly, spellbound. Name the eyes, the mouth and the breath.
4. **Atmosphere: sexy and artistic.** Low warm light on the skin, a bright rim along the bodies, deep shadows, haze; a dark, empty, intimate place. The shared style's words on small props and lived-in surfaces are left out: they bring banners, maps and helmets.
5. **The magic may be the picture:** the dream's two spirits are large and full length, the sleepers small below.
6. **Say what is covered.** Loincloths, silk trousers, long slit gowns, opaque wet tunics, a sheet from chest to knees.
7. **What OpenAI refuses** as "sexual": bare bodies, spirits of light too; one lying full length on the other; a leg over the other's hip; licking skin; two under one cloth on a table. **What passes:** holding from behind with the other leaning back (bite, wrestling); side by side, tied together; dropped crosswise over the other; lips just above the skin. Refused: change what is shown, never only the words.
8. **Arms and legs go wrong** where two bodies tangle. Say "each with exactly two arms and two legs", let cloth hide what is not needed, and have every limb counted and traced to its body before the designer sees it.
9. **A small fault is mended in the same picture** (E-0553 `ritual_edit.sh`, one thing at a time; a small spot enlarged first, set back with `ritual_paste.py`). A bite has no teeth: a long muzzle sunk into the shoulder.
10. **The god of war is no orc** (4303): a colossal, human-looking war god in bronze, crested helmet, burning eyes, torn red cloak.
11. **Gods are not attached to babies** (4307): grand and distant, they bring what was promised and go; only the parents are moved. It holds for the stories too.
12. **Nobody cries at a birth or a first birthday** (4309): pride, a grin, wonder, a firm hug, a hopeful wave, another one each time.
13. **The wives wear something alluring** (4311), another thing in each picture: a silk slip with a deep neckline, a laced bodice, a backless gown, a lace-trimmed nightdress; breasts and hips covered by opaque cloth.
14. **In the hot spring they are in the water** (4311), close together, bare-shouldered; milky glowing water and steam hide the rest.
15. **Poses that can be drawn** (4311): one arm round the other at most, every other hand in a place of its own, no neck turned further than a real one. Three looks at every picture (`three_looks.sh`).
16. **A child of two parents of one people is seen** (4311, *Claude's reading*), as it is a child of that people; of two peoples it stays hidden.

| People | Ritual | How the baby comes |
|---|---|---|
| Elf | **The sacred tree:** They sleep in each other's arms inside the sacred tree, in only their underwear. It takes a little of their life force, and in the morning it has a new bud. | the bud opens, and the baby is inside. |
| Northerner | **The hot spring in the snow:** They sit in the old gods' steaming spring all night, almost naked, and hold each other close. | the baby lies beside the spring on a white fur. |
| Westerner | **The bed of roses:** They spend the night in an enchanted castle, on a bed covered with rose petals. | in their own room stands a cradle with a curtain of roses. They draw it aside, and there is the baby. |
| Easterner | **The shining bamboo:** The moon only blesses lovers. So they undress each other in the bamboo forest and make love under the full moon. In the morning one bamboo shines. | they cut the shining bamboo open, and the baby is inside. |
| Southerner | **The statue on the beach:** They make love on the beach at night, under the moon, in front of the old statue of the sea goddess. The waves carry their clothes away, and the statue smiles. | the tide leaves a big clam at the statue's feet. It opens, and the baby is inside. |
| Wolfkin | **The love bite:** Wolfkin choose their mate with a bite. They chase each other naked through the forest under the full moon, and whoever is caught gets a love bite on the neck. | a great white wolf carries a basket with the baby to our gate. |
| Catfolk | **The temple of the goddess of love:** They make love all night in the temple of the goddess of love, as an offering to her. In the morning they lie naked on top of each other, too tired to get up. | the priestess of the temple comes to our gate with the baby. |
| Dragonkin | **The tribute to the dragon god:** The dragon god wants a tribute of gold. They come to his altar with nothing on but gold jewels, and he makes them lay down every single piece. | the dragon god flies down to our fort and lays the baby in their arms. |
| Orc | **The wrestling match:** The god of war only gives a child to strong parents. So they wrestle naked, shining with oil, until neither can stand. By then it is no longer wrestling. | the god of war walks through our gate, with his great axe on one arm and the baby on the other. |
| *any couple* | **The mirror that goes on:** They undress and kiss in front of a magic mirror. When they stop, the two in the mirror go on. | the two in the mirror, dressed again, hand the baby out. |
| *any couple* | **The shared dream:** They drink dream tea and lie down skin to skin, and spend the night in the same hot dream. | both dream of a crying baby. They wake up, and it is real. |
| *any couple* | **The phoenix fire:** They dance half naked around the fire of a phoenix, and jump through the flames hand in hand. | the phoenix rises, and the baby lies in its warm feathers. |
| *any couple* | **The crane:** They make love in the reeds by the river, and a white crane steals their clothes. They have to walk home naked. | the crane lands in our yard with the baby, wrapped in the clothes that it stole. |
| *any couple* | **The alchemist's flask:** An alchemist gives them an empty magic flask to put beside their bed. Only love fills it, and the wilder they are, the faster it fills with light. It takes them three nights. | the full flask shakes and bursts in a pink cloud, and there lies the baby. |
| *any couple* | **The dancing competition:** The fairy queen holds a dancing competition. They come in their finest clothes, buttoned up to the chin, and dance so close that all the other couples stop to watch. They win. | the fairy queen brings the first prize to our gate herself: the baby. |
| *any couple* | **The feast of the god of debauchery:** The god of debauchery only blesses those who hold nothing back. At his feast they pour wine over each other's bare skin, eat grapes from each other's lips, and dance on the table. At sunrise they lie naked among the empty jugs. | the god comes through our gate with vine leaves in his hair and the baby in his arms. For once he is sober. |
| *any couple* | **The red rope of fate:** The goddess of fate ties lovers together with a red silk rope. They wind it around their naked bodies, chest to chest, and over their eyes and mouths too, so that they can only feel each other. It stays on until morning. | the red rope leads out of their door again. They follow it to the end, and there is the baby. |
| *any couple* | **The deal with the demon:** At midnight they call a demon of desire and sign his contract. The price for a child is some of their life force. They make love in the middle of his glowing circle, and he drinks it from them until sunrise. They can hardly stand afterwards. | the circle burns on our floor again, and the demon steps out with the baby. He asks them to sign for it. |

### Where each people sends its children (*Claude's proposal*)

One place for each people, in the region of its faction, with its own kind of magic. It belongs to the people, not to their ruler, so it takes the child whatever the faction thinks of us.

| People | Region | The place where time runs fast |
|---|---|---|
| Northerner | Northern Jarldom | the hall of the old gods above the clouds, where one feast lasts a year |
| Westerner | Western Kingdom | an enchanted castle behind a hedge of roses |
| Easterner | Eastern Empire | a school of the immortals on a mountain in the mist |
| Southerner | Southern Isles | an island that rises from the sea only at high tide, kept by the sea witches |
| Wolfkin | Wolfkin Tribes | the forest of the ancestors, which only the bone witches can enter |
| Catfolk | Catfolk Bazaar | a palace inside a djinn's lamp |
| Elf | Elven Woods | a grove at the heart of the oldest tree |
| Dragonkin | Dragon Throne | a valley inside the mountain, where the oldest dragon sleeps and dreams |
| Orc | Orc Horde | the war camp of the ancestors, which the blood-shamans open with drums |

## The chance of a pregnancy

**By how much they love each other** (the designer: "the chance: by how much they love ofc"). *The numbers are Claude's:* from 4 weeks after the wedding, each week **a tenth of the lower of their two opinions of each other, in percent**: a happy couple at 80 has 8% a week (about 12 weeks to wait), a cool one at 30 has 3%. Lustful doubles it, Chaste halves it, once for each of the two.

**Romance starts from Friend (opinion 20), no longer from Good friend (40)** (the designer: "yes romance allow from friend sure, ill leave that mathing to you"). The other numbers of D-1123 stay. On a rough model of the relationship rules ([E-0765](../../experiments/E-0765-how-often-a-company-sees-a-wedding-and-a-child-come-home/README.md)): a wedding of a man and a woman in 97 to 100% of the games, the first about week 55 to 60 (from Good friend: 88 to 91%, about week 65 to 70); the first child home about week 180, in 96% of the games; just under two children of mercs home in a game of 350 weeks (1.8, with one couple at a time). The avatar is not counted.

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
| **Man or woman** | even chance, or by the player's own setting for gender where there is one; **two men always have a son, two women a daughter** (the designer, 4270) |
| **People** | a coin flip between the father's and the mother's |
| **Attributes** | a coin flip between the father's and the mother's, for each one |
| **Skills** | every skill of both parents is a lean of 50%. A lean that applies gives the skill at that parent's star or better, as on a recruit's ticket ([mercs.md](mercs.md), "Rolling a merc's skills"). *Claude's:* a skill that both have gets two tries, the higher star first; two parents have about seven skills together, so about three and a half are passed on, as many as a usual merc has. Whatever is left is rolled as for anybody |
| **Traits** | every trait of both parents is a lean of 50%. *Claude's:* of two that exclude each other (Brave and Craven) a coin picks one; never more than a merc may have |
| **Background** | a trade that suits their best skill: they learned it where they grew up |
| **Level** | 1, as every recruit |
| **Name, family** | the family name of one parent; son or daughter of both on the family tree, and kin to all their kin |
| **Face** | one of the cast, of that people and gender, not in the company already |

## The player's own marriage (the avatar; FT-182)

The designer: "player (avatar) can also get married and player can choose their partner"; "that player (avatar) character should NEVER be participating in a random lover or marriage event".

1. **Never without the player's word.** The avatar becomes somebody's lover or spouse in one way only: the player presses Propose. *How it is kept (Claude's):*
   - **The week's rolls pass the avatar by:** love after a good meeting, making up, engagement, wedding. Friends and rivals come as for anybody.
   - **No event casts the avatar in a romance:** none about a couple, none that makes lovers, and none whose story shows the person in love, flirting or with a sweetheart. 230 of the 7,635 events, marked by role ([E-0767](../../experiments/E-0767-which-event-roles-are-romantic-so-that-the-player-s-own-char/README.md) `roles.json`); new events are read the same way. An epithet's own event takes another of its stories.
   - **The Love Interest and the spouse are kept out of them too,** so nobody else takes them away and no story has them unfaithful.
   - **What the AI writes** is told that the avatar has no romance, or only the one with their spouse.
   - **One place in the code sets a romance,** and it refuses the avatar unless it comes from Propose. *Test:* long games played without Propose: the avatar is single in every week.
2. **Love Interest.** It opens at Prestige tier 10, "Popular", 271 Prestige; once opened, every later game has it from the first day (point 4711). Until then its button isn't shown. **This holds for the player's own character only:** love, weddings and children among mercs never wait for it (the designer, 4711). Its goals are "Avatar Romance" (declare someone your Love Interest, marry someone) and then "A Family of Your Own" (try for a baby, recruit your grown-up child into your company). On a merc's card the player names one merc as the avatar's Love Interest. It raises their chemistry and makes the two meet more at the end of the week. *Claude's numbers:* chemistry +5, and one sure meeting every week; an ordinary match is then friends in about 8 weeks, while two people who really clash may never be. One at a time; it can be moved or taken back at any time, at no cost.
3. **Propose.** Once they are Friends (opinion 20), the button becomes Propose, and it skips straight to the wedding: no lovers, no engagement. *Claude's:* the answer is always yes, and the wedding is the next event in the queue.
4. **No divorce for the player's couple, for now** ("Lets not implement divorce for now too complicated"; *Claude's reading:* the mercs' own divorce, built in v5, stays). The player's couple is never lovers, so there is no break-up either (the designer, 2026-12-30: "player skip the lover stage and just go to marraige. otherwise will have to do breakups etc which is anoying"): no trouble, no news of it, whatever their opinion. *Claude's:* only if the spouse leaves the company does the marriage end, and the avatar is single again.
5. **Children only when the player wants them: the switch "Try for a child" on the Character screen** (the designer, 4009). Off: no chance of a pregnancy. On: the same chance as for the mercs, whether or not a couple of mercs has a child. *Claude's:* off at the start; shown once the avatar is married, to somebody of either gender (4257); switching it off changes nothing about a child already on the way.
- **Marriage is for mercs only** (the designer, 4007: "marriage is mercs only, you cant marry thralls"): no thrall or captive can be the Love Interest, and none marries anybody.
- *Claude's:* only a single merc can be chosen, never kin (rule 1); while chosen, that merc has no other romance.
- **The same gender too** (the designer, 4006: "yes player can marry samge gender"). *Claude's:* the merc's orientation has to fit (straight, gay, bisexual; an asexual merc can be chosen by nobody), and the card says why when it does not; the wedding events have a story for two men and one for two women (4011).

## The events

| Event | Stars | One for each | How many |
|---|---|---|---|
| Pregnancy | 3★ | people of the father × people of the mother; two stories each (point 4022) | 81 |
| **Ritual,** in the pregnancy's place for two husbands or two wives | 3★ | pair of peoples, in either order; one story for two men, one for two women | 45 |
| **Birth, two husbands or two wives:** goes on with their ritual | 4★ | the same; never the child's people (4279) | 45 |
| **First birthday, two husbands or two wives** | 3★ | the same | 45 |
| Birth | 4★ | people of the father × of the mother × of the child, who has the people of one of them (point 4027) | 153 |
| **Your child:** the birth when one parent is the avatar, in place of the one above, **for two of one sex too** (4285); the player names the child in it (point 4034) | 4★ | husband or wife × people of the spouse × people of the child; the avatar is not in the picture | 162 |
| First birthday, the child is sent away | 3★ | people of the father × of the mother × of the child (point 4028) | 153 |
| Return | 5★ | people of the mother × people of the child, and people of the father × people of the child: one of the two at random while both parents are with us; with one parent gone the other's; with both gone it does not come (point 4025). Two stories each: a daughter, a son | 162 |
| Wedding | 4★ | pair of peoples, in either order; the usual four stories (man and man, woman and woman, man and woman, woman and man); the same for mercs and the player (point 4011); n0134, the older one, stays in the list and no longer fires | 45 |

**In work (E-0553 `table/family/`): every story gets its own picture (points 4020, 4022, 4025); the ten of the pilot are accepted (4017).** They are written as every event is ([prompts.md](prompts.md), [events.md](events.md)), with a pilot first. A return holds only that one parent and the child, so the picture fits every couple; the older 36 returns with both parents come only where the whole couple fits. No story of a birth or a birthday says whether the baby is a girl or a boy.

The stars are the designer's (point 4031).

**What they give (point 4029; the numbers are *Claude's*):** a mood for a whole year, 16 weeks (4030).

| Event | The parents who are with us | All other mercs |
|---|---|---|
| **Pregnancy** (the designer, 4284; not for a year) | she: **"Pregnant"** +10; he: **"My wife is pregnant"** +3; both until the birth, without fading | nothing |
| **Ritual** (the designer, 4284) | both: **"Trying for a baby"** +3, until the birth, without fading | nothing |
| Birth | +10, 16 weeks | +3, 4 weeks |
| First birthday | +10, 16 weeks | nothing |
| Return | +10, 16 weeks | +3, 4 weeks |
| Wedding (as it was) | the couple: +20, 24 weeks | +3, 4 weeks |

## The baby from birth to the return (for the implementor)

The designer (4032, 4033): "the baby is ROLLED on birth and has to be stored somewhere"; "the baby ticket later when they come back is 100% leans for the corresponding things"; "they must have the relationship mapped properly and named properly"; "for player's kids player gets to name them". How each step works is *Claude's*:

| When | What happens | What is stored, and where |
|---|---|---|
| **Birth** | **The one roll:** gender, people, every attribute's coin, every 50% lean of a skill or trait, the name. What came through goes on **the child's ticket**. Both parents are here, or there is no birth | `Ticket` in the same row. In `Kin`, the family tree: a person with name, gender, people, mother and father, and so brother, half-sister, grandchild, niece, cousin of everybody it follows for |
| **First birthday, the years away** | Nothing is rolled again. No unit exists: no bed, no wage, in no list or count | the same row, the next week |
| **Return** | Units makes the merc as from a recruit's ticket, **each thing on it at 100%:** that gender, people, attributes, skills at those stars, traits. Only what the ticket leaves open is rolled as for anybody: the other skills and traits, background, archetypes, look, voice, life story | a unit; their person in `Kin` gets the unit's id, so every tie of the tree holds from the first day. The row in `Children` goes |

- **Loading a save never changes the child:** after the birth there is nothing left to roll but the open rest, and its dice hang on the child's number.
- **The name:** a given name of the child's own people and gender, the family name of the father or the mother by a coin, no name already used in this company. The same name stands in the birth, the birthday, the return, on the parents' cards, in the family tree and on the merc.
- **The player names their own children:** at the birth event, two boxes, given name and family name, already filled with the rolled name, and a die for another. Leaving them alone keeps that name. It can be changed on the avatar's card until the child is home, then as any merc's. Children of two mercs get theirs from the game; the player can rename them once they are home.
- **When the parents have gone,** the tree keeps them: the merc is still the daughter of the father who left.

## What the engine must do

**For the implementor: this page is the why, the module pages are the how.** Tables, commands, facts and tests: [Relations.md](v6-modules/Relations.md) (nearly all of it), [Units.md](v6-modules/Units.md) "A child of two mercs", [Events.md](v6-modules/Events.md) parts 5 and 10, [Views.md](v6-modules/Views.md) (the buttons and the switch).

1. **Kin check** in one place, asked by romance, weddings, pregnancy, the Love Interest button, the casting of every event, and the facts the AI is given. A test tries every tie of the tree, step-family and those who knew the child as a baby included, and must find none that can pair up.
2. **Pregnancy as a state of a couple:** mother, father, the week it began; the weekly chance; for two of one sex the ritual in its place; the setting that switches all of it off; the limit: one couple of mercs and the avatar's own.
3. **The count of weeks:** birth at +9, first birthday at +16 more, return at +60 to 120 more, kept in the save, each put into the event queue on its week, and counted from the week the event before was shown.
4. **The bonus** to chemistry and opinion while pregnant, and the smaller one that stays.
5. **The baby is rolled at the birth and kept in the save as a ticket** (the designer, 4032, 4033): gender, people, attributes, skills, traits, name. "The baby from birth to the return", below.
6. **The return makes the merc from that ticket** by the same code that makes a recruit, with everything on it at 100%.
7. **The parents' cards** say that a child is growing up, and with whom.
8. **What happens when a parent leaves,** as above.
9. **The avatar:** out of every random romance and couple event; Love Interest, Propose, the wedding, the switch "Try for a child".
