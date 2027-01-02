# The rules of v6: what changes from v5 (the core document for the implementor)

Every rule in which v6 differs from the v5 prototype, read and approved by the designer (2026-12-29, D-1103 points 3724, 3748). Where another page still says v5's rule, this page wins for v6.

- **What stands here:** how the game works. How a screen looks and what a press does stands with its accepted picture in [concept-art.md](concept-art.md). What is not here works as in v5. **When two sources disagree** *(Claude’s)*: this page first, then a newer ruling of the designer, then v5’s code as it stood at the end (tag `v5-final`), then the other pages of this folder, some of which are older than the code.
- **Reading a line:** the rule in bold; then what belongs to it; what v5 does today; the points of D-1103 (a bare number) or the notes of [future-todo.md](../future-todo.md) (FT) it comes from. The designer's own words are there.
- **What is still to build:** [v6-todo.md](../v6-todo.md), part C. **No number here is balanced for v6 yet** (its row C25).
- **A new rule from the designer is written in here,** in its group, in the same commit as its point.

## The year and the week

- **A season lasts 4 weeks, so a year has 16.** *v5: 3 weeks and 12.* (2001)
- **The Farm makes no food in winter, so for all 4 weeks of it.** *v5: The same, for 3 weeks.* (3736)
- **The first week of the year has no events. Its newspaper is a special edition about the year before.** Only what can’t wait still comes then, such as a raid. Everything else waits a week. *v5: A week like any other.* (3419)
- **Each week shows one kind of event, in this order: first what must happen now (a raid, a debt collector, an escape), else the next one waiting in line, else a random one.** *v5: A raid waits for a free week.* (3433)
- **Raiders come about every 24 weeks (21 to 27).** *v5: About every 18 (15 to 21).* (4235)
- **Debt collectors come about every 24 weeks from each faction we owe that much.** *v5: About every 18.* (4237)
- **v6 has its own list of more than 6,000 events. None of v5’s come along.** *v5: About 2,200 others.* (2308)
- **What a waiting event brings comes with it, never before: the recruit, the relic, the war.** (3435)
- **Dismissing a merc or letting a captive go happens at End week.** Until then the player can take it back, and they keep their bed or cell, their job and their relic. *v5: They are gone at once.* (2197)
- **Selling a captive, handing over a captive for a request and delivering goods happen at End week.** The goods are set aside at once, the gold comes at End week, and the player can take it back until then. *v5: Paid at once.* (2221)
- **The “End the week?” page can buy all missing production tiles in one press.** *v5: Tiles are bought one by one.* (2165)
- **Which events can come also depends on where the fort stands: the land, and whose country it is.** (2908, 3187)

## Mercs, thralls and captives

- **There is no Power number anywhere.** Where fighters need an order, they stand by the level of the skill they fight with. *v5: Shown on cards, in lists and in sorting.* (2414)
- **Each background and each personality trait gives +10% work in one building that fits it: a Quiet merc in the Reading Room, a Cook in the Cookhouse.** Moods, marks, body, race and fighting style give none. *v5: Only Diligent and Lazy, everywhere.* (4090 to 4102)
- **Every trait, attribute and person can be clicked and opens a popup, as a good does; the whole list is in [popups.md](popups.md).** *v5: Goods only.* (4104, 4121) **A press goes straight to the page where the player wants to go there (a room, a menu, a warning); the popup is for things only mentioned.** (4137)
- **Every icon says its name when the pointer rests on it.** (4121)
- **A unit can have up to three body traits.** Chances for 0, 1, 2 or 3: 70, 25, 4 and 1%. *v5: Two.* (2914)
- **A lesson is one pupil and one teacher. Two lessons run at once in the Training Hall and two in the Exercise Yard, so four at most.** All four places are open from the start, at no tier. *v5: One pupil with two teachers.* (3420, 3423)
- **A merc with no fighting skill loses a third of the damage, no longer half. The bonus of the odd quest mods comes down to match.** *v5: Half.* (3334)
- **There are 107 epithets, each earned by one rare deed. They replace v5’s.** *v5: 43 simple ones: level 20 in a skill, a 5★ skill, twenty years.* (3371, 3376)
- **Epithets are checked once a week, when the week ends, and at no other time.** A deed of a moment, such as passing a 1% check, is marked when it happens. A relic or a skill level counts as it stands when the week ends. (3731)
- **The first epithet of each kind in a game brings an event, with no reward. Later ones of that kind are small news.** (2989, 3322)
- **A unit shows its newest epithet, and the player can pick another.** *v5: Shows the first.* (3304)
- **There are 38 backgrounds: Beast Handler is new, Outlaw replaces Thug and Bandit, and Wanderer is now Traveler.** *v5: 38, with the old ones.* (3361, 3372, 3378)
- **There are 165 archetypes for mercs (13 new) and 31 dispositions for thralls.** Each archetype has two to four traits: the table at the end of [archetypes.md](archetypes.md). *v5: 152 and 30; many archetypes had one trait.* (2774, 3813, 3817, 4044)
- **The game tries to find a first archetype that matches two of the merc’s traits. When none does, it deals one that matches one.** The traits are never rolled again for it. An archetype has two to four traits, and each trait leads to 16 to 30 archetypes. *v5: One is always enough.* (3817, 3823, 3827, 3830)
- **An archetype never goes to a merc with the opposite of one of its traits** *(Claude’s)*. A Lazy merc is never a workaholic. *v5: Only the few clashes written for each.* (3817)
- **A thrall’s first archetype decides its disposition: what being locked up does to that person.** The player can still change it. Perfectly trained and Seasoned come only that way. *v5: Another table; all ten dispositions made by captivity, but Brainwashed, came only by the player.* (3813, 3817)
- **New dispositions: Protector (speaks up for the other thralls, takes the blame), Snitch (tells on them), Oathbound, Repentant, Seasoned. Captured noble is now Still in charge: acts as if you were the thrall. Willing is out.** (2776, 2777, 3813)
- **Broken will, Gagged defiant and Gagged obedient are out of the game, with every picture drawn as Broken will. Brainwashed is a spell, for mercs and thralls alike: magic holds the mind. A thrall is asleep underneath; on a merc the old spell is wearing thin.** Nothing says how a mind was broken or trained to it. (4044, 4047)
- **A setting chooses how common each sexual orientation is, in plain steps such as Default, More and Lots. The player never types a percentage.** The steps, for each orientation: Almost none, Far fewer, Fewer, Default, More, Lots, Extreme (a hundredth, a tenth, a third, as usual, 3, 10 and 100 times as common). *v5: Fixed.* (436, 3739, 4077) A change counts only for people who come later. (3847)
- **The player can see who likes whom, on the unit’s page or in a popup of it: friends, rivals, lovers, family, and how they feel about each other: one opinion, the same both ways (3863). The model is RimWorld’s social list.** Read only. *v5: Nowhere in one place.* (3845, 4035)
- **A captive says one line when revealed, by the personality they would have as a thrall, their main skill or fighting style, and their gender.** *v5: Captives are silent.* (3847, 3899, 3902)
- **A merc has one or two archetypes, and their order matters: the first one is the dominant one.** So A × B is another person than B × A, with another name. The first gives the voice and the lines *(Claude’s reading)*. *v5: The AI picks the one that leads the voice; the order means nothing.* (3793)
- **An event makes two people friends, rivals or lovers only when they are at least halfway there; then they are it at once.** *v5: Any two.* (3863)
- **Love may begin between friends.** *v5: Only between good friends.* (4001)
- **Thralls are completely optional: the whole game can be played with only mercs.** The goal “Introduction to thralls” says so in its first line. (4083)
- **A captive becomes a merc or a thrall in one week.** To a merc in the Training Hall by a merc with Leadership, to a thrall in the Exercise Yard by a merc with Intimidation, one at a time in each, and only with a free bed or cell. *v5: Winning somebody over took weeks and could be refused.* (4088, 4091)
- **Then they need time to recover: at first half of their work is lost, and half of the Morale or Terror they need. Both wear off evenly.** 8 weeks for a 1★ to 128 for a 5★ with the worst teacher, an eighth of that with the best. Some traits make it longer, shorter, heavier or lighter, and not the same ones for mercs and thralls. The table: [Captives.md](v6-modules/Captives.md) part 10. *v5: No.* (4089, 4091, 4093, 4099)
- **Everybody has a date: a merc when they joined or were converted, a thrall when they were enthralled, a captive when they became one.** It stands on their page. (4127)
- **Lists of captives open with the newest first.** *v5: The newest last.* (4127)
- **Texts about thralls say plainly what happens, as RimWorld does.** (4094)
- **Only two mercs can marry. A merc and a thrall can be lovers, two thralls never.** *v5: A merc and a thrall could marry.* (4007, 4008)
- **Nobody is ever a couple with their own family, step-family, or a child they knew as a baby.** One check for everything: the week, the events, the buttons, the AI. (3998, 4001)
- **The player’s own character is never in a romance the player did not choose.** The player names a merc as Love Interest, and once they are friends proposes: straight to the wedding, the same gender too, no lovers, no break-up, no divorce. *v5: The avatar fell in love like anybody.* (4001, 4006)
- **A married couple, of any sex, can have a child, who is sent away at one and comes home at 20 as a merc of level 1:** pregnancy (for two of one sex a magic ritual in its place; 4257, 4259), birth, first birthday, return, each an event of the queue. One couple of mercs at a time, and the player’s own beside it, only while “Try for a child” is on. Two men always have a son, two women a daughter (4270). A setting switches children off for everybody (4272). If a parent leaves before the first birthday, the birth or birthday is cancelled. *v5: No children.* (3997 to 4013, 4064) All of it: [family.md](family.md).

## Buildings and Prestige

- **No building costs Prestige to build. That Prestige moves into its upgrades.** (2793)
- **A company starts alone at Prestige tier 0, and buildings open by Prestige:** first the War Room, at 10 Farm, Work Yard and Prestige buildings, at 15 the Morale buildings, and on to tier 8 ([prestige-gates.md](prestige-gates.md)). The Contracts Office needs the Map Room; the Warehouse no longer needs the Relic Room. *v5: Some of them wait for another building first, and all others for the first Prestige building.* (4403 to 4418; replaces 2798)
- **The Infirmary heals as soon as it is built, for its fee. The Patient Beds upgrade is gone.** *v5: An upgrade opens the beds.* (3845)
- **A toggle bought with Prestige can be undone. The Prestige comes back, the gold and goods don’t, and buying it again is free. Nothing else can be undone.** So these stay for good: tiers, goods, battle item supplies and the gold levels that cost Prestige. *v5: Nothing can be undone.* (2533, 3738)
- **Only a Dormitory or a Prison can be demolished, and only while another one of the same kind stands. Nothing comes back. It is there so that nobody gets stuck.** *v5: The same, but the last Prison can go too.* (2841, 3737)
- **An empty foundation and an empty dug room can be removed.** Nothing comes back here either. *v5: No.* (2721)
- **The game warns before a building is built that nobody in the company can work in. It doesn’t forbid it.** *v5: No warning.* (2963)
- **When a good runs short, building toggles take it before people’s needs.** Food is no exception, and recipes don’t change: buildings work one after another, as now. *v5: Already so.* (2866)
- **Buildings have six tiers. What tiers 5 and 6 do is designed later.** *v5: Four.* (2303, 981)
- **Every room has one slot for a decoration. It is only for looks. Every completed goal and achievement gives one decoration.** *v5: Decorations stand on the walkways and come from Prestige prizes.* (2894, 3736, 3769, 3770) All of them, sizes and effects: [decorations.md](decorations.md)
- **Every wall between two rooms has a decoration slot too. The decoration stands right in front of the wall and people walk in front of it. The wall behind it turns into the tier’s plain wall.** *v5: No.* (3785)
- **Some decorations have unlimited copies.** *v5: No.* (3785)
- **Decorations won in earlier games are there from the start in every new company.** *v5: No.* (3797)
- **A decoration can be flipped left/right when it is placed.** *v5: No.* (3794)
- **The first Fortune ticket or treasure chest opens the Fortune menu.** (3717)
- **An unopened recruit, captive or relic says where it comes from.** *v5: Only on the shelf.* (2685)

## What each Prestige building’s own bonus counts

- **Guild Hall: the different epithets earned in this game.** The bonus is full at 10 of the 107, since most games will see only a few. *v5: Something else, as in every row here.* (2988)
- **Colosseum: the kinds of enemy beaten.** (2973)
- **Tournament Grounds: the different places where a quest was completed.** (2973)
- **Museum: the different curios met.** (2977)
- **Garden: the kinds of goods ever made.** *v5: The kinds made this week.* (2979)
- **Salon: the blueprints received from factions.** *v5: Favour.* (2994)
- **Armory: the different traits met on your own mercs and thralls.** *v5: Skills with a 5★ holder.* (2994)
- **Port: the different items gained, each rarity counted by itself.** *v5: Gold earned.* (2995)
- **Library and Zoo stay as they are. Every bonus still ends at +30%.** (2979, 2994)
- **Each of these ten opens a chapter of the Journal: buildings, enemies, places, curios and relics, goods, people, traits, items, events, the map. What the Journal collects is kept across all games; the bonuses start again in each.** *v5: No Journal.* (2973 to 2979, 3224)

## Contracts and trade

- **The Contracts Office gives out every request, those for captives too. None for captives comes before the Obedience Classroom stands.** *v5: Captive requests come from the Broker’s Hall.* (2437)
- **Once the office has two requests, one is always for goods and one is always for a loan.** *v5: Each is random.* (3274)
- **Only real quests have texts. A request shows only who asks and what.** *v5: Requests have a sentence too.* (2598)
- **Every step of favour has a name: Acknowledged at 10, Trusted at 20; from 40 on each faction has its own names** *v5: Only the number.* (3863, 3865, 3869)
- **On a faction’s page its envoy greets you, with a line picked at random from about 100 for that faction and step of favour.** (3865, 3869) This greeting is heard, in a voice of the envoy's own: one of five clips while favour is under 10, one of five others from 10 on. (3881) At a quest’s start each of their lines opens with a short noise in that voice, as a merc’s does. (FT-178)
- **Each faction has one envoy for the whole game, in the Embassy and at its quests. “Dismiss” changes them for another for 1 favour, while you have any; nothing else changes.** *v5: No envoys.* (4492)
- **When you open a faction, its home shows first, then the envoy comes in, then the words pop out.** (3872)
- **The name of your standing ("Shipmate") stands big on the sheet, on the faction's own coloured woodcut.** (3873, 3875, 3878)

## Quests and fights

- **There are 360 places, each with its own rooms, curios and one kind of enemy.** *v5: Also 360, about half of them other places, with several kinds of enemy each.* (2703)
- **There are 36 kinds of enemy. The Fae take the place of Unknown: they resist Spirit and are weak to Physical. Elven Woods resist Frost and are weak to Fire. Greenskins have no weakness, and raid the fort.** *v5: Unknown is a kind, and five kinds raid.* (2697, 2701)
- **Enemies have 20 classes: Berserker, Artillerist, Summoner and Monk are new, the Witch is the Witch / Shaman. Each kind has 16 of them, and its common classes come twice as often as its rare ones.** *v5: 16 classes, every kind has all, common ones three times as often.* (2262, 4060; [enemy-types.md](enemy-types.md))
- **The success chance shown before a quest is worked out for the squad that fits that quest, and it counts the skill checks. It must be cheap to work out and never cause lag.** An estimate is enough: neither the squad nor the number has to be the best possible. “Auto” sends that same squad, so the card and the button agree. *v5: The strongest squad by Power, all checks passed. It lags.* (3125, 3740, 3749)
- **A weapon’s sweep goes the way marked in the picture’s data, usually over the head, never simply the shorter way round.** (3954; [particles.md](particles.md), “Which way a swing goes”)
- **A quest’s checks are dealt without looking at who could pass them.** Which skill is asked hangs on the curio, the faction and chance only. *v5: Leans to skills the squad can pass, and deals a Gate again that it would likely fail.* (4074, replaces 1064)
- **There are two buttons: “Skip battle” skips the battle being watched, “Skip quest” goes to the end of the quest.** *v5: Only the second.* (3507, 3740)
- **A faction’s envoy speaks to the squad when its quest starts, and one merc answers.** The quests that ordinary people give have no envoy, so they start without this. (3712, 3722)

## Relics, chests and items

- **Relics have 66 possible effects.** *v5: Another list.* (2573)
- **A relic can help a building only if that building has toggles, and not the Exercise Yard.** *v5: Any of 42 buildings.* (2562, 2564)
- **Damage, HP, Morale and Thrifty are as likely on a relic as its other strong effects.** *v5: They are rarer.* (2561)
- **Every relic is written beforehand, never by the AI. A rerolled relic turns into a different thing.** *v5: The AI writes them.* (2595)
- **At most five unopened recruits, captives, relics or treasure chests are opened at once.** *v5: Ten.* (2356, 2956)
- **A won treasure chest waits in Fortune until the player opens it, alone or with others.** *v5: Opens at once.* (2356, 2956) It needs no building; the Inventory needs the Warehouse. (3845)
- **“Forget a skill” works only on somebody with three skills of 1½★ or more. Nature and Athletics, the two everybody has, can never be forgotten.** *v5: On anybody.* (3262, 3847, 3903)
- **The relic “Prodigy fighter” gives +10% damage a star to those without a fighting skill, so a 5★ one makes them as good as a real fighter.** (2573, 3863)

## Starting a new game

- **The player picks a difficulty, makes their own merc, rolls two companions, picks the fort’s place, a name and a flag.** *v5: The player picks the difficulty; the starters and the land are dealt.* (2925)
- **Your own merc is either rolled as often as you like, or made from scratch with points. Never both.** (2902)
- **You start with 40 points. Each of the 56 goals adds 3 and each of the 107 achievements adds 1, for every later game. The most is 315.** The target of 100 stays. (2920, 2998, 3723, 3741)
- **An achievement is “have a mercenary or thrall with this epithet”, and it counts once for good.** It doesn’t matter whether a merc or a thrall earned it. (3723)
- **The Achievements stay hidden until the first one is earned, in any game.** (3729)
- **The goals teach the game. There is no other tutorial, and no tutorial events.** *v5: A short strip of hints.* (2566, 3186)
- **The fort can’t stand inside a city. There is a 14th land, the Wasteland: Mine +10%, Farm −10%.** *v5: 13 lands.* (3180, 3181)

## The AI

- **The game is whole without the AI: everything the AI would write also exists written beforehand.** *v5: It plays without the AI, on short stock lines.* (893, 2769)
- **The AI is paid with AI credit, bought in packs of $5, $10, $20, $40 and $100. The player can’t use a key of their own.** (3479)
- **One call writes everything that belongs together, as in v5:** a quest's whole talk, before and after each room; all comments of a week, the report's and the newspaper's small news'. An event's title, text and comment are one call, a person's whole card another. What has nothing to do with each other gets its own call (an epithet). (4218; 765, 1889)
- **Every spoken line has an expression, which picks the short sound the speaker makes (and the face and the pose, *Claude's*). Lines written beforehand got theirs from Haiku; when the AI writes a line in the game, it gives the expression with it.** *v5: The face picks the sound.* (3879)
- **Where several people comment (the paper, the week's report), every comment shows from the start, and each time you open it one of them at random speaks: their face moves while their sound plays.** (3890, 3894) **In quests and other conversations one speaks at a time, seen large, their bubble popping out.** (3891)
- **The AI's uses have three switches in the settings: quest stories, what your people say, names and descriptions.** What the player asks for by a button (a look, a voice) needs none. (3476; FT-086)
- **After Early Access: a player can let others use the pictures they had made. It is off until they turn it on.** (FT-095, 3742)
- **After Early Access: the AI can paint your fort for a Prestige tier. Until then a screenshot hangs there.** (2394, 3742)
- **The AI never makes anything explicit. Sexy, hot and suggestive are fine. For pictures we trust OpenAI’s own filter and add no check of ours.** For texts, the AI’s instructions say it, as in v5. (1332, 1346, 3743)
- **Whenever something the AI makes in the game is designed, look first at how we make that thing ourselves, and copy those rules as closely as possible. For example, the AI’s poses follow our own rules for poses.** (3746)
- **When the AI writes new poses for somebody, it picks their sounds in the same answer, from the finished list. The game turns every name into a listed one; what it cannot place becomes a plain sound that suits the weapon, or silence.** *v5: Two words, for the weapon and the armour.* (3920, 3934)
- **The player can change the sounds of a merc’s or thrall’s pictures: attack, work and leisure, picked from the game’s own sounds, sorted into categories.** (3939)
- **What a blow meets (bone, wood, metal) is heard on enemies only. A merc or thrall who is hit gives no sound of their own body, only their voice.** (3947)

## Words, numbers and settings

- **Most screens show rounded numbers: 9.2 bread reads 9. The details show the exact number, for example when wood is pressed. The game still counts in tenths.** An amount above zero that would round to 0 reads “<1”, so it doesn’t look like nothing. *v5: Decimals everywhere.* (3744)
- **Inside, every number is stored times 10 or times 100, so the game only ever adds and multiplies whole numbers.** Shares and rates are stored finer *(Claude’s, [v6-build.md](v6-build.md) section 3)*. *v5: Decimals.* (1112, 3744)
- **A lootbox is called a treasure chest. Manpower keeps its name.** (FT-081, 3745)
- **Fan words such as “bara” or “tsundere” get ordinary names on the screen only. What we send to the AI can still use them.** *v5: Done for personalities and bodies.* (1108, 3745)
- **Buildings use the new names, one for each tier.** *v5: Old names.* (2431)
- **A setting turns men or women off in the game’s pictures.** It covers enemies and curios. Your own mercs stay as they are. (273) Every recruit and captive curio has a man’s and a woman’s version. Other curios with a person of the switched-off sex don’t come up *(Claude’s)*. (3845)
- **The game is ready for translation. No text is part of a picture.** (1106, 2804)
- **Nothing the player does may lag. This is one of v6’s main principles.** *v5: Buying tiles and placing workers lag.* (1326, 2209, 3740)
- **Pictures that look drawn on paper never have effects: the world map, the title screen, woodcuts.** (3822)
- **Hanging cloth sways: flags, sails, washing. Curtains and chains never do. The wind indoors is faint at most; light outdoors, breeze where it is windy, strong in a windstorm. On people only what is big and hangs free: a tail, a cape, long loose hair.** (3901, 3906, 3921)
- **The Gate has no painted flags: the player's flag hangs there.** (3908)
- **Through the Gate and the Port the player sees the real weather, hour and season.** (3916, 3927)
- **The game can be saved only on the fort’s own screen,** not while a quest or the end of a week is playing. (4074)

## Vacation and retirement

The whole of it: [holiday-room.md](holiday-room.md), [mail-room.md](mail-room.md), [epilogue.md](epilogue.md). *v5: none of it.*

- **People without a job can go on vacation in the Holiday Room. They use 90% less of every need;** a merc still gets a wage, a thrall's Defiance isn't counted. (4154, 4156)
- **Tiers 1 to 5 give one place each: one merc or two thralls. Thralls may come only after the upgrade "Thralls Welcome". At tier 6 everybody else who is idle uses 25% less.** (4195, 4230)
- **On vacation nobody learns or levels up. Morale moves as anybody's.** (4167, 4192)
- **Whoever has been idle longest goes first; the player can swap.** (4154)
- **A merc who has been one of our mercs for 16 weeks can retire once the Mail Room stands: it keeps 10, 20, 30 and 100 retired at tiers 1 to 4.** Thralls and your own merc never retire. (4156, 4190)
- **One merc retires a week at most, and one comes back a week at most.** They leave at End week, and arrive the week after the call. (4157, 4215, 4228)
- **Coming back is free but needs a bed. They keep everything but their relic, and are never treated as new.** Their Morale is that of their old level, less a mood of 50 points that fades over 16 weeks. (4157, 4159)
- **When the Mail Room is full, the player dismisses the merc for good or cuts contact with one of the retired.** (4156)
- **Each has an epilogue: a new job, a new home and a letter, made once and kept for good.** With the AI on it writes it, else it is put together from what is written. (4171, 4209, 4223)
- **Put together, a letter is a greeting, what they do now, 3 to 5 memories and a farewell. The farewell is always the one written for that very life; the greeting is that life's own or one of 30 common ones, by a coin.** (4246)
- **The memories in a letter are the Epic and rarer ones, and best friends, somebody close sold or retired, love, sworn enemies, level 20 and up, every ten years and awards; the rarest first: at least three, at most five. Of more than five the rarest, by chance among equals; to reach three first other Rare ones, then at most one of a raid, a Nightmare quest won or lost. With the AI off none is about an event.** (4251, 4252, 4261, 4262, 4263)
- **A letter may mention young people. Pictures, quests and everything else may not, except the pregnancy events.** (4232)
- **Comments on somebody retiring or coming back are said by somebody close to them or a comrade who gets on with them, never by an enemy; the merc has words of their own too.** (4222, 4245)
- **Retiring and coming back are the week's event, 3★. The queue waits; only a raid, debt collectors or an escape stand beside them.** (4214)
- **Nobody is deleted while a family tree, a memory or an old paper still leads to them. Who was dismissed, sold or escaped keeps name, face, traits and skills in the game's memory; who retired keeps everything.** *v5: The person was deleted.* (4233, 4239)

## Memories

The whole of it: [memories.md](memories.md).

- **Every merc and thrall has a page of memories, from the first week on. It is there to be read; no number depends on it.** *v5: A plain list.* (336, 4149, 4166)
- **A memory’s rarity says how often such a thing happens to somebody,** and each person in it has their own: joining is Legendary for the newcomer, Common for the Recruiter. *v5: By stars.* (4153, 4155)
- **Of the skill levels only 5, 10, 15, 20 and every one after are memories.** Reaching 20 or more is Rare. The company’s first merc in a skill has a Rare one at 10 and an Epic one at 20. (4163, 4254, 4256)
- **Gaining a star and learning a new skill are Epic memories.** (4260)
- **Every ten years with us is a Rare memory, only the 20th year an Epic one.** (4162, 4255)
- **The line is made from the facts, without AI,** and says who somebody close was: “Silvan, her husband, came back from retirement”. (4163, 4166)
- **A memory that always comes with an event shows the event’s picture.** (4160)

## Already in v5, and staying

- **A production building’s gold levels cost a little Prestige from the fifth on, 30 levels at most. The first four cost 300, 600, 900 and 1,200 gold, the fifth 2,000, then double each time.** *v5: Prestige from the sixth on; 200, 400, 600, 800, 1,000, 2,000 gold.* (3061, 4109)
- **A Nightmare quest is never under level 20.** *v5: The same.* (3339)
- **The Market is shut in winter, unless its Winter Stall is bought.** *v5: The same.* (1497)
- **A quest has one piece of music from start to end.** *v5: The same.* (1837)
- **After a lesson, pupil and teacher go back to the job they had.** *v5: The same.* (3428)

**Ten small things the designer asked for while playing v5, all to be in v6** (4149, 4151; where each stands on its screen: [v6-screens.md](v6-screens.md) section 2; the places and looks are *Claude’s*). *v5: The same.*

- **A building’s page has a button to the building before and one to the next.** (1445)
- **A building on Auto says so on the Jobs layer** by a small sign, no word. (1221)
- **A battle item that lacks goods can have them bought on the squad screen, in one press, and is packed at once.** Only what the Market sells, and while it is open. (1315, 1322, 1479)
- **A quest’s notice shows the level it is made for,** as on `screens/quest-1-selection`. (1233)
- **A side quest that came this week is marked NEW,** as on `screens/quest-1-selection`. (1179)
- **A skill check shows the XP it gives, if any.** (1516)
- **In a fight, a thin bar under each fighter’s health fills until their next attack.** As on `screens/midquest-16-attack-bars`. (787, 4152)
- **A shield is a blue part of the health bar.** (780)
- **The starts of the last three weeks are kept as automatic saves,** beside the player’s own. (1288)
- **The name of the music playing is on the screen,** so the designer can name a bad track. On the fort above the unit cards at the right end, on a quest at the top left; white letters with a black edge, no box (`screens/fort-10-music-name`). (1004, 4151, 4152)
