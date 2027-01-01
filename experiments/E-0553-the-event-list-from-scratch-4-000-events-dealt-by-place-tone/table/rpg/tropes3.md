# The tropes behind ideas3.txt

50 hot, 50 classic. "General knowledge" means no page was read for it. Where a page is linked, it was read (through a page reader that summarises) and names the trope or something close to it. The number after each regex is how many of our 9557 events match it, with the same search as `rpg_find.py`. Of the matches, the first 5 to 30 were read, not every one of a long list; none tells the same story, and the closest are in the list of near ones.

## Hot

- **He Wants His Coat Back**: the selkie's stolen skin. Source: legends of the sea wife, [Folktexts A to M](https://sites.pitt.edu/~dash/folktexts.html). `sealskin|selkie` 1; `seal (women|woman|man|people)` 1
- **One Word and It Falls Off**: magic armour with a catch, the armour that falls off. Source: general knowledge. `secret word|magic word` 3; `armou?r.{0,60}(magic|enchanted|spell)` 3
- **They Threw Their Stockings**: the crowd throws its underwear at the star. Source: general knowledge. `(arena|crowd).{0,60}(flowers|stocking|roses|shirts)` 3; `stockings|garter` 5
- **The Queue at the Horse Wash**: the charity car wash. Source: general knowledge. `wash.{0,40}horses|horse.?wash` 3; `(market|square).{0,60}(shirtless|bare.chested|without (a )?shirt)` 0
- **Asleep in the Cake**: the dancer in the cake. Source: general knowledge. `cake.{0,60}(jump|hid|inside|burst)` 2; `jumped out of (a|the) cake` 0
- **Three Men in One Wardrobe**: the lover in the wardrobe. Source: hidden lovers in the [Decameron tales](https://en.wikipedia.org/wiki/Summary_of_Decameron_tales). `(hid|hide|hiding).{0,30}wardrobe` 4; `(husband|wife).{0,40}(came home|cupboard|under the bed)` 3
- **The Man on the Poster Was Hotter**: the wanted poster that doesn't look like him. Source: general knowledge. `poster` 10; `bounty hunter` 3
- **Supper with the Gorgon**: a date with Medusa. Source: general knowledge. `gorgon|medusa` 2; `blindfold` 17
- **They Unrolled the Mummy**: the mummy wakes, unrolled by a loose end. Source: general knowledge. `mummy` 2; `ancient king` 11
- **The Succubus Was Shy**: the succubus who is no good at it. Source: known from anime, general knowledge. `succubus|incubus` 1
- **Only the Most Beautiful**: a beauty for the volcano. Source: general knowledge. `volcano` 28; `which of (them|us) .{0,30}(handsom|beautiful|hottest)` 0
- **Hold On Tight**: riding a centaur, two on one horse. Source: general knowledge. `centaur|half horse` 0
- **They Only Rehearsed the Kiss**: the stage kiss. Source: general knowledge. `kiss.{0,40}(stage|play\b|theatre|actor)|(stage|play\b|theatre|actor).{0,60}kiss` 2; `rehears` 5
- **A Cure for the Hiccups**: hiccups need a surprise. Source: general knowledge. `hiccup` 7
- **The Voice in the Rosebush**: Cyrano de Bergerac. Source: general knowledge. `balcony|serenad` 7; `(under|below) (her|his|the) window` 20
- **What the Parrot Learned**: the bird that repeats everything. Source: parrots that talk too much, [Folktexts N to Z](https://sites.pitt.edu/~dash/folktexts2.html). `parrot` 14
- **A Tall, Dark Stranger**: the fortune teller's stranger. Source: general knowledge. `fortune.?teller|palm` 19; `(tall|dark|handsome) stranger` 2
- **Two Suppers at Once**: two dates at the same time. Source: known from every sitcom, general knowledge. `two (suppers|dates|dinners)|both (suitors|admirers)` 3
- **The Finest Suit in the World**: the emperor's new clothes. Source: [Folktexts A to M](https://sites.pitt.edu/~dash/folktexts.html). `only (clever|wise|stupid) people|naked emperor` 0; `invisible (suit|cloth|coat)` 0
- **The Uniform Was Two Sizes Too Small**: stolen uniforms never fit. Source: general knowledge. `uniform.{0,60}(small|tight)` 1; `dressed as (a |the )?(enemy )?guard` 1
- **It Wasn't That Kind of Inn**: the innocent in the house of pleasure. Source: general knowledge. `brothel|red lamp|house of pleasure` 1; `hot brick|bed warmer` 4
- **Married to All Eight**: married by accident. Source: the Vegas marriage, [Romance tropes A to Z](https://www.panmacmillan.com/blogs/fiction/romance-tropes-a-to-z). `married.{0,40}(mistake|without knowing|by accident)|custom.{0,60}marr` 0; `(tribe|clan|village).{0,80}(married|husband|wife|wedding)` 37
- **Nobody Could Hold Him**: oil wrestling. Source: general knowledge. `wrestl.{0,80}(oil|grease)|(oil|grease).{0,60}wrestl` 1
- **The Dragon Wants a Virgin**: the virgin for the dragon. Source: general knowledge. `virgin` 0; `dragon.{0,60}(supper|bride|maiden)` 12
- **The Bottle Always Stops at Him**: spin the bottle. Source: general knowledge. `spin the bottle|bottle.{0,40}(kiss|spin)|kissing game` 0
- **Formal Dress in the North**: the barbarian's loincloth. Source: general knowledge. `loincloth|only a fur|bearskin` 2
- **The Wrong Bed in the Dark**: the wrong bed. Source: only one bed in [Romance tropes A to Z](https://www.panmacmillan.com/blogs/fiction/romance-tropes-a-to-z), a stranger's bed in the [Carousing tables](https://zarban.com/2022/07/01/carousing-rules-for-dungeons-dragons). `wrong (bed|room|door)` 7
- **The Ghost in the Bathhouse**: the ghost who likes to look. Source: general knowledge. `ghost.{0,60}(bath|tub|naked)` 1; `haunted` 35
- **He Sat Down on an Anthill**: ants in his trousers. Source: general knowledge. `anthill|\bants\b` 12
- **Underpants on Her Head**: the abbess with the breeches on her head. Source: Decameron, ninth day, second story (only a search summary of it was read). `on (his|her) head.{0,60}(trousers|stockings|underwear|underpants)|(trousers|stockings|underwear|underpants).{0,40}on (his|her) head` 0
- **The Net above the Bed**: the net over the lovers. Source: Hephaestus, Ares and Aphrodite (only a search summary of it was read). `\bnet\b.{0,60}(bed|lovers)|(bed|lovers).{0,60}\bnet\b` 2; `hang(s|ing)? from the ceiling` 1
- **It Wasn't the Priest**: the wrong ears in the confessional. Source: general knowledge. `confess` 30
- **Oysters for Everybody**: food that makes people amorous. Source: general knowledge. `oyster` 6
- **You Never Wrote to Me**: the enemy is an old flame. Source: the ex-partner reunion, [Romance tropes A to Z](https://www.panmacmillan.com/blogs/fiction/romance-tropes-a-to-z). `(enemy|bandit|pirate).{0,60}(sweetheart|lover)|(sweetheart|lover).{0,60}(enemy|bandit|pirate)` 2
- **The Longest Duel**: the duel that is really a flirt. Source: rivals to lovers and the knife at the throat, [Romance tropes A to Z](https://www.panmacmillan.com/blogs/fiction/romance-tropes-a-to-z). `pirate captain.{0,60}(duel|fought|kiss|handsome)` 0; `duel.{0,80}(hours|all night|charm|smil)` 4
- **They Fought in Their Towels**: attacked in the bath. Source: general knowledge. `(bath|towel|tub|sauna).{0,80}(robber|attack|alarm|thieves|bandit)` 6; `towel` 29
- **The Guard Who Never Moves**: the palace guard who mustn't laugh. Source: general knowledge. `guard.{0,60}(move|blink|smile|laugh).{0,60}(bet|statue|face)` 4; `wink(ed|s)?\b` 12
- **The Client Got the Love Letter**: the letters are mixed up. Source: general knowledge. `letters?.{0,40}(wrong|mixed up|swapped)` 4; `(the|our) client.{0,60}(love letter|fell in love)` 0
- **The Forty-First Husband**: hiding in the harem. Source: general knowledge. `harem|sultan` 4; `(many|forty|several) (wives|husbands)` 0
- **Both Were Told to Flirt**: two spies seduce each other. Source: general knowledge. `(seduce|flirt|charm).{0,60}(spy|secrets|key|map)` 0
- **Forty Love Letters**: Valentine's Day, counting the letters. Source: known from anime, general knowledge. `handwriting` 15; `forty.{0,20}letters|letters.{0,40}(himself|herself)` 1
- **The Cook Turned Around**: only an apron. Source: known from anime, general knowledge. `(only|nothing but) (an|his|her) apron` 0; `(apron|kitchen).{0,50}(bare|nothing on|naked|shirt)` 2
- **The Wrong Shirt at Breakfast**: wearing the other one's shirt. Source: general knowledge. `(wearing|put on|wore) (his|her|the wrong|somebody else.s) (shirt|trousers)` 0; `breakfast.{0,60}(shirt|collar)` 1
- **The River Kept His Trousers**: the hero loses his trousers in the water. Source: general knowledge. `(river|lake).{0,40}trousers|trousers.{0,40}(river|lake)` 0; `(blew|blown|wind).{0,30}\bhat\b` 5
- **The Mermaid Wants to See Feet**: the mermaid and the legs. Source: general knowledge. `mermaid.{0,60}(feet|toes|legs|boots)` 0; `mermaid` 9
- **Somebody Moves the Mistletoe**: under the mistletoe. Source: general knowledge. `mistletoe` 0
- **The Tailor Measured Him Again**: measuring as an excuse. Source: general knowledge. `tailor.{0,60}measur|measur.{0,60}(chest|coat|waist)` 6
- **The Bed Came through the Ceiling**: the bed breaks. Source: general knowledge. `\bbeds?\b.{0,40}(collapsed|fell through|ceiling)` 0; `ceiling.{0,40}(fell|broke|came down)` 3
- **Whose Are These?**: underwear on show. Source: general knowledge. `wind.{0,60}(washing|laundry|shirts|underwear)` 6; `underwear|underclothes|underpants` 6
- **He Walks in His Sleep**: the sleepwalker. Source: general knowledge. `sleepwalk|walk(s|ed|ing)? in (his|her) sleep` 4

## Classic

- **Nobody Took the Wooden Horse**: the Trojan horse. Source: general knowledge. `wooden horse|trojan` 8
- **It Was Only a Cat**: the guard who believes the meow. Source: known from every stealth game, general knowledge. `meow` 1; `only (a|the) cat` 5
- **Who Speaks First?**: the silence wager. Source: [Folktexts N to Z](https://sites.pitt.edu/~dash/folktexts2.html). `first (one )?to speak|who spoke first|silence.{0,40}\bbet\b|\bbet\b.{0,60}(silent|not speak)` 1
- **They Ate the Witch's House**: the gingerbread house. Source: Hansel and Gretel, general knowledge. `gingerbread|house (made )?of (cake|bread|sugar)` 3
- **Soup from a Stone**: stone soup. Source: [Folktexts N to Z](https://sites.pitt.edu/~dash/folktexts2.html). `stone soup|soup.{0,30}stone` 1; `soup.{0,60}(nothing|everybody (brought|put|threw))` 8
- **Guard of the Month**: the spy who gets promoted. Source: general knowledge. `promot` 2; `(pretend|dressed).{0,20}as (a|one of the|an enemy) guards?` 1
- **Say Something Nice to the Door**: the magic door with a condition. Source: general knowledge. `magic door|door (that|which) (only )?open` 1; `door.{0,40}(speak|talk|spoke|voice|riddle)` 10
- **He Only Wanted His Fence Painted**: the master's chores are secret training. Source: general knowledge. `fence.{0,40}paint|paint.{0,40}fence` 4; `old master` 43
- **She Sneezed at the Wedding**: speak now or forever hold your peace. Source: the runaway bride, [101 romance tropes](https://www.writerswrite.co.za/?p=1239247). `objection|objects|speak now` 5; `wedding.{0,80}(sneez|interrupt|ran away)|runaway bride|bride.{0,20}ran` 7
- **Eleven Brothers, Eleven Inns**: the same shopkeeper in every town. Source: known from Pokémon and many RPGs, general knowledge. `innkeeper.{0,60}(brother|cousin|sister)` 2; `same (innkeeper|face)` 4
- **One Night at the Inn**: a night at the inn heals everything. Source: "a good night's sleep cures everything", [The Grand List of RPG clichés](https://www.talisman.org/~erlkonig/humour/rpg.html). `(slept|sleep|night).{0,60}(healed|wounds? (was|were) gone|healthy)` 7
- **Tickets for the Dungeon**: the dungeon as a tourist sight. Source: the tour of Durlag's Tower, named in [Baldur's Gate's funny moments](https://forums.beamdog.com/discussion/comment/1043596). `museum|entrance fee|guided tour` 5; `ticket|sightsee|tourist` 9
- **Two Robberies at Once**: two gangs, one victim. Source: general knowledge. `two (gangs|bands) of (robbers|bandits)` 0; `(robbers|bandits|gangs?).{0,80}(each other|other gang|other band|quarrel|argued)` 2
- **The Lady Clears Out Her Lake**: the Lady of the Lake. Source: general knowledge. `hand.{0,30}(out of|from|in) the (lake|water)|lady of the lake` 2
- **Six Days under Her Bed**: the assassin under the bed. Source: general knowledge. `under (the|his|her) bed` 17; `assassin.{0,80}(wrong|bed|room|waited|window)` 14
- **The Dead Said Good Morning**: so tired that zombies take her for one of them. Source: the zombies who welcome [Hildibrand](https://en.wikipedia.org/wiki/Hildibrand_Manderville) as one of them. `undead|zombie` 14; `walking dead|living dead` 1
- **The Sorcerer Stood Up Again**: the last boss has another form. Source: the false ending, [The Grand List of RPG clichés](https://www.talisman.org/~erlkonig/humour/rpg.html). `(got up|stood up|rose|rises).{0,20}again` 32; `sorcerer` 38
- **Come Back in Ten Years**: the far too strong enemy at the start. Source: known from every open-world RPG, general knowledge. `come back when|too strong for` 11; `too (weak|strong|dangerous).{0,60}(come back|another day|ten years|turned (back|round))` 0
- **The Dragon Needed a Babysitter**: babysitting the monster's little ones. Source: general knowledge. `babysit|nanny` 0; `dragon.{0,60}(babies|little ones|hatchling|her young)` 3
- **The Medal Went to the Horse**: the wrong hero gets the medal. Source: general knowledge. `medal` 10; `to (the|his|her|our) (horse|mule|donkey|dog).{0,10}instead` 1
- **The Dragon in the Cave Was Him**: mistaken for the monster. Source: general knowledge. `snor.{0,80}(dragon|monster|bear|cave|thunder)` 5; `(hired|sent|paid).{0,40}(dragon.?slayer|slay)` 0
- **The Cat Calls Him Count**: Puss in Boots. Source: [Folktexts N to Z](https://sites.pitt.edu/~dash/folktexts2.html). `cat in boots|boots.{0,20}\bcat\b` 0; `\b(count|marquis|nobleman|lord)\b.{0,40}(pretend|mistaken|believed|thought)` 3
- **The Broom Wouldn't Stop**: the sorcerer's apprentice. Source: [Folktexts N to Z](https://sites.pitt.edu/~dash/folktexts2.html). `broom.{0,60}(magic|spell|by itself|alone)|spell.{0,60}(sweep|broom|water|clean)` 5
- **His Mother Thinks He Is the Captain**: the lie in the letters home. Source: general knowledge. `captain.{0,60}mother|mother.{0,60}captain` 3; `mother.{0,60}(visit|proud|thinks|believes)` 26
- **The Cult in the Cellar**: the secret cult is harmless. Source: general knowledge. `cellar.{0,60}(hood|candle|chant|sing)` 11; `choir` 5; `secret (society|club|meeting|circle)|hooded (men|people|figures)` 1
- **He Played Dead**: playing dead for the bear. Source: general knowledge. `played dead|play dead|pretend.{0,20}dead` 1; `bear.{0,80}(lay|sleep|slept|dead|pretend)` 26
- **Seven at One Blow**: the brave little tailor. Source: general knowledge. `seven (at|in|with) one` 0; `(pan|flies|fly)\b.{0,50}(belt|boast|blow)` 0
- **The Shoe Fitted the Cook**: Cinderella's slipper. Source: general knowledge. `slipper|glass shoe|shoe fit|boot fit` 15; `\bball\b.{0,60}(shoe|slipper|boot)` 1
- **Just One Small Favour**: the endless chain of errands. Source: [RuneScape, One Small Favour](https://oldschool.runescape.wiki/w/One_Small_Favour). `small favour|one favour` 0; `in return.{0,60}(first|wanted)` 0
- **Nobody Home at the Top**: the long way up for nothing. Source: general knowledge. `thousand steps|top of the tower` 4; `parcel.{0,60}(door|stairs|tower)` 0
- **Let Down Your Beard**: Rapunzel's tower. Source: Rapunzel, [Folktexts N to Z](https://sites.pitt.edu/~dash/folktexts2.html). `tower.{0,60}(hair|beard)` 1; `rapunzel|(beard|hair).{0,40}(rope|climb)` 5
- **Lessons in Evil Laughter**: the villain's laugh. Source: general knowledge. `(evil|terrible|wicked|cruel).{0,20}laugh|laugh(ter|ed|ing|s)?\b.{0,40}(evil|terrible|wicked)` 6; `retired.{0,40}(villain|robber|pirate)` 0
- **The Black Armour Squeaks**: the scary armour that isn't. Source: magic items with a silly fault, close to [D&D's hilarious magic items](https://www.thegamer.com/dungeons-dragons-hilarious-magic-items/). `squeak` 15
- **The Minotaur Was Lost Too**: the minotaur in the labyrinth. Source: general knowledge. `minotaur|labyrinth|\bmaze` 6
- **The Password Was Please**: the password at the gate. Source: the door of Moria, general knowledge. `password` 13
- **Nobody Asked Him In**: the vampire must be invited. Source: general knowledge. `vampire.{0,60}(door|invite|threshold|rain)` 6; `invited (him|her|them|it) in` 2
- **His Tongue Stuck to the Sword**: the tongue on the frozen pole. Source: known from the film A Christmas Story, general knowledge. `(lick|tongue).{0,30}(ice|frozen|sword|iron)|froze to` 1
- **Worn-Out Boots Every Morning**: the shoes that were danced to pieces. Source: [Folktexts N to Z](https://sites.pitt.edu/~dash/folktexts2.html). `worn.?out boots|boots.{0,40}every (morning|night)|danced.{0,30}(holes|boots)` 7
- **They Snored at the Monster's Door**: the long rest in the middle of the dungeon. Source: the sleep that cures everything, [The Grand List of RPG clichés](https://www.talisman.org/~erlkonig/humour/rpg.html). `slept.{0,60}(dungeon|cave|lair|crypt|tomb)` 2; `snor.{0,60}(woke|door|quiet)` 6
- **That Was Your Question**: the wasted question. Source: general knowledge. `oracle|prophetess` 3; `one question` 5
- **Not Enough Salt**: cooked by ogres. Source: general knowledge. `(ogre|troll|witch).{0,60}\bpot\b|cooked alive` 9; `\bogre` 14
- **Who Ate the Breadcrumbs?**: the trail of breadcrumbs. Source: Hansel and Gretel, general knowledge. `crumbs` 18; `(bread|trail|thread|string).{0,60}(way (back|out)|find their way)` 0
- **The Skull Knows the Way**: the talking skull as a guide. Source: general knowledge. `skull.{0,60}(talk|said|spoke|way|guide)` 1; `(tomb|skull|guide).{0,60}(way out|knows the way|lost)` 6
- **They Sold It Eleven Times**: the cursed item you can't get rid of. Source: known from every RPG, general knowledge. `cursed (ring|vase|doll|sword|necklace|item)` 3; `(ugly|hideous) (vase|painting|statue|jug)` 3
- **Trousers for the Little Tailors**: the shoemaker and the elves. Source: [Folktexts N to Z](https://sites.pitt.edu/~dash/folktexts2.html). `(little|small|tiny) (people|folk|men|elves|gnomes).{0,60}(night|mend|sew)|brownie` 0
- **The Troll Wants to Know How It Ends**: keep the troll talking until sunrise. Source: The Hobbit, general knowledge. `troll.{0,80}(sunrise|dawn|sun\b)` 0; `turn(ed|s)? to stone` 15
- **She Fell into the Painting**: inside the painted world. Source: Oblivion's A Brush with Death, [25 best Elder Scrolls quests](https://www.denofgeek.com/games/25-best-elder-scrolls-quests-skyrim/). `(fell|climbed|stepped|pulled) (in|into) (the|a) (painting|picture)` 0; `painting.{0,60}(alive|moved|moves|eyes)` 1
- **He Gave the Sermon**: the merc has to preach. Source: Kingdom Come's Mysterious Ways, [funniest side quests](https://earlygame.com/guides/gaming/top-10-funniest-side-quests-in-video-games). `sermon|preach` 20
- **A Goose with One Leg**: the crane with one leg. Source: Chichibio, sixth day of the [Decameron tales](https://en.wikipedia.org/wiki/Summary_of_Decameron_tales). `(one|left|second|missing) leg.{0,60}(goose|duck|chicken|crane|roast)|(goose|duck|chicken|roast).{0,60}one leg` 0
- **He Fell in Love with the Scarecrow**: Cupid's arrow, the first one he sees. Source: general knowledge. `cupid|arrow.{0,30}love` 0; `scarecrow` 20

## Near ones, kept: compare before writing

- Three Men in One Wardrobe: e1891 and e4794 (a seducer flees from a husband who came home, into a well and through a rose hedge), e0963 and e6266 (wardrobes, other reasons). Ours is the company he finds inside.
- They Threw Their Stockings: e1978, e5368 (the arena crowd throws flowers), e4951.
- The Man on the Poster Was Hotter: e2069, e2809, e5977 (posters and bounty hunters, no vain joke).
- One Word and It Falls Off: e4851 (a mage forgets his own magic word).
- The Queue at the Horse Wash: e4157 (washing the horses, a water fight), e0579, e8202 (people come to stare).
- The Ghost in the Bathhouse: e7061 (a ghost keeps a town out of its bathhouse).
- Nobody Could Hold Him: n0222 (two oiled mercs can't get hold of each other).
- A Cure for the Hiccups: e7244, n0239t3b (hiccups stopped by a fright). Ours is a kiss, and then everybody has them.
- The Client Got the Love Letter: e6691 (two noble ladies get each other's letters), e6794, e6937. The closest of all to what we have.
- Supper with the Gorgon: e6738 (a blindfolded painter makes a gorgon's portrait by touch). Ours is a supper for two.
- The Mermaid Wants to See Feet: mermaids occur, never this story.
- He Only Wanted His Fence Painted: e0283 (a humble pupil only asks the old master if he may sweep).
- Only the Most Beautiful: e2417 (a lullaby for the mountain spirit).
- He Sat Down on an Anthill: e4598 (the squad sleeps on an ant nest and loses its cloaks).
- It Wasn't the Priest: e0632, e1273 (confessions to a former priest).
- Both Were Told to Flirt: round one's The Spy Fell in Love, not picked.
- They Fought in Their Towels: e0812 (out of the bath in slippers), e5328 (armour stolen while bathing), e7065.
- Whose Are These?: e1066 (the wind takes the washing for good), e8202, e8203, n0322.
- The Bed Came through the Ceiling: e2134 (five on one bed, the legs break).
- He Walks in His Sleep: e5783, e6079, e6357, e6447 (kind stories about sleepwalkers, all dressed).
- Oysters for Everybody: e2830, e4605 (bad oysters, everybody ill).
- She Sneezed at the Wedding: e7258 (an orc looks at the guests until nobody objects), e1831, e2628, e6935 (bride or groom runs away).
- Who Speaks First?: e2429 (who can go longest without chewing toffee).
- Say Something Nice to the Door: e0481 (a marble hero who likes praise).
- The Lady Clears Out Her Lake: e3617 (the hand in the lake pulls four knights in), e6876.
- The Sorcerer Stood Up Again: e1366, e2613 (skeletons and devils that keep getting up).
- The Dead Said Good Morning: e2856 (disguised with grave dirt among the dead).
- The Broom Wouldn't Stop: e0212, e2582, e7073 (brooms that sweep alone, and do it well).
- Nobody Home at the Top: e1623 (a thousand steps back up from a waterfall).
- The Minotaur Was Lost Too: e6741 (a minotaur as a nuisance), e1923, e2820, e3881 (lost in mazes).
- The Password Was Please: e0240, e1508.
- Nobody Asked Him In: e6988, p0034 (the rule of the invitation, as a danger).
- The Troll Wants to Know How It Ends: e0595 (gargoyles turn to stone at sunrise), e2021 and e4300 (a story that stops at the best moment), e3447 (Death kept talking until sunrise).
- They Sold It Eleven Times: e8047, n0309, n0340t4 (ugly vases without a curse), e2714.
- He Gave the Sermon: e0592, e1039 (pious mercs preach).
- His Mother Thinks He Is the Captain: e0998, e2268 (a mother and a lie, taken for the captain).
- She Fell into the Painting: e4153 (painted eyes that follow people; also pays by visitors), e6713 (a mage falls into another world).
- He Fell in Love with the Scarecrow: e0272 (a scarecrow in a helmet).
- The Shoe Fitted the Cook: e4318 (boots shown off at a ball).
- Of the picked ones of rounds one and two: The Wrong Bed in the Dark is close to One Bedroll in the Snow, Forty Love Letters and The Man on the Poster Was Hotter share a joke about vanity, and They Fought in Their Towels is a cousin of Down to His Underpants.

## Dropped

We already have them:

- The hottest peppers, both too stubborn to stop: e0129
- Asleep in the sun, sunburned: e0422
- The washing shrinks every shirt: e0144
- Foam up to the ceiling: e0419, e0183, e3930
- She fell asleep on his shoulder: e5998, n0869
- He shaved off his beard and nobody knew him: e3644
- Stuck in the window: e3547
- Chained to a prisoner, and the key is gone: e2880, e5372
- Both sides oversleep the duel at dawn: e5309, n0102
- The enemy's guards haven't been paid for months: e0378, e6815
- Death knocks, and is beaten at a game or kept talking: e0305, e2894, e3215, e3447, e4369, e4991
- The ferryman of the dead: e4354, e6758, e6876
- A ghost who never finished his book: e2507
- The overdue library book: e4250, e4717, e8122
- He sold his soul and the contract has a catch: e2591, e2747, e3409
- Nobody wanted the boring post until the handsome one worked there: e0924
- The seams burst at the duke's table: e4036
- The king's taster eats it all: e1131, e4436
- The statue has our merc's body: e1573, e2317, e2692, and the picked God on the Temple Ceiling
- Secret dancing lessons: e0346, e0707, e1457
- Disguised as nuns: e7093
- The dragon with toothache or a cold: the words occur often, and the idea gave nothing new

Left out because it was weaker than the rest or too close to a picked one:

- The handsome tax collector (the same joke as Everybody Was Suddenly Ill), hiding among the villain's dancers, the lifeguard everybody drowns for
- The princess and the pea, the golden goose, the three bears: well known, but nothing in them became ours
- The shopkeeper who wants the full price while the town falls, wolves every ten steps, the lion that barked, the little chest with teeth, the magic spring that makes only the feet young: kept in mind, one turn too thin
- Donkey's ears, clones, time loops, talking horses: too close to cat ears, doubles and what rounds one and two used or dropped
- The naked man on the milestone who blames a witch (Morrowind): his side of the story is not a nice one

## Sources

- Gave most: the two Folktexts lists (wagers, soups, brooms, shoes), the romance trope lists, the Decameron, the Grand List of RPG clichés, RuneScape's One Small Favour.
- Read, used less: [Yakuza's substories](https://www.rpgsite.net/feature/10478-yakuza-like-a-dragon-substories-guide-substory-walkthroughs-how-to-start-every-quest-and-missables) and [the best of them](https://cultureslate.com/lists/the-best-substories-in-like-a-dragon), [the Elder Scrolls' funniest quests](https://gurugamer.com/pc-console/7-funniest-quests-in-the-elder-scrolls-series-22990/amp), [Oblivion's side quests](https://www.thegamer.com/oblivion-best-sidequests/), [ridiculous RPG side quests](https://www.grunge.com/16613/ridiculous-side-quests-rpg-history), [Delicious in Dungeon's episodes](https://en.wikipedia.org/wiki/List_of_Delicious_in_Dungeon_episodes), [Gintama's funniest episodes](https://www.epicdope.com/best-and-funniest-gintama-episodes-of-all-time/), [overused anime moments](https://myanimelist.net/featured/2027), [city encounters](https://chartopia.d12dev.com/chart/32875), [urban encounters](https://litrpgreads.com/blog/rpg/100-dnd-5e-urban-encounters-table), [city streets](https://RandRoll.com/table/fantasy-streets-encs/), [inn events](https://www.enworld.org/threads/lets-have-some-inn-fun.494238/), [the clowns' lazzi](https://en.wikipedia.org/wiki/Lazzi), [party banter in RPGs](https://fictionhorizon.com/best-party-banter-moments-in-rpgs/).
- Not readable (refused, empty or cut): the Stardew Valley wiki's event list, the Dragon Quest XI quest list, a curse table, PC Gamer's low-stakes quests, the AV Club's strangest Fallout quests, a Crusader Kings thread, the Aarne-Thompson-Uther register. Searches on Dragon Age, Mass Effect, Divinity, Pathfinder, Fire Emblem, Persona, Final Fantasy and Monster Hunter gave only summaries, with no usable scene.
