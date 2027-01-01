# The tropes behind ideas2.txt

A link is a page that was read and names the trope or something close to it. Without a link, the source is general knowledge, not a page read. The number after each regex is how many of our events match it (`rpg_find.py`); where it is not zero, the first examples were read (2 to 14 of them, not every one) and they tell another story; the closest are in the list of near ones.

## Hot

- **Down to His Underpants**: Comedic underwear exposure, clothing damage. Known from Ghosts 'n Goblins, fighting anime. `armou?r (fell|came) (off|apart)` 0; `straps? (broke|snapped)` 0; `underwear|underclothes|underpants` 6
- **She Flirted with the Dragon**: Seducing the dragon. Known from the best-known D&D joke, dragons in human form ([Romantasy tropes](https://www.jonesnovelediting.com/blog/romantasy-tropes)). `flirt.{0,40}dragon|dragon.{0,40}(flirt|charm|kiss)` 4; `(flatter|compliment).{0,60}dragon` 1; `turned into a (handsome )?(man|woman|human)` 0
- **The Orc in the Wedding Dress**: Disguised as the bride. Known from Thor's wedding in the old Norse tale, the dress in Final Fantasy VII. `(troll|ogre|monster|chief|demon) .{0,40}bride` 1; `(tusks|beard).{0,30}(veil|dress|bonnet)` 0; `wedding dress` 14
- **Hired for the Hen Night**: Mistaken for the stripper. Known from comedy films, fan-service comedy. `hen night|stag night|before the wedding` 12; `hired .{0,40}danc|danc.{0,30}for (gold|money|coins)` 0
- **Kiss Me, They're Looking**: Fake-out make-out. Known from spy stories, romance ([Romance tropes](https://kindlepreneur.com/list-of-romance-tropes/)). `kiss.{0,60}(hide|hid|guards|patrol|pretend)` 2; `pretend.{0,40}(lovers|couple)` 0
- **Nobody Remembers Last Night**: What did I do last night?. Known from Skyrim's drinking contest, The Witcher 3's stolen clothes ([TheGamer, Skyrim](https://www.thegamer.com/skyrim-the-elder-scrolls-5-funniest-quests/), [TheGamer, side quests](https://www.thegamer.com/hilarious-side-quests-in-games/)). `hangover|remember(s|ed)? (nothing|last night)` 1; `woke up (in|next|beside|on) .{0,40}(goat|haystack|stranger)` 0; `(each other.s|the wrong) (trousers|shirts?)` 1
- **The Slime Ate Only His Clothes**: Slime that dissolves clothes. Known from fantasy anime. `\bslimes?\b` 24; `slime.{0,60}(naked|shirt|clothes)` 0
- **White Paint and One Leaf**: Living statue disguise. Known from stealth comedy, cartoons. `(stood|stand|stands|pose).{0,20}(still )?(like|as) (a )?statues?` 0; `painted (white|them(selves)? )|white paint` 7
- **The Potion Wore Off**: Invisible only without clothes. Known from The Invisible Man, D&D tables ([Wild magic table](https://www.nerdsandscoundrels.com/wild-magic-table/)). `invisib` 6; `potion.{0,40}(wore off|wears off)` 1
- **A Vampire at the Window**: The charming vampire asks to bite. Known from Baldur's Gate 3, every vampire romance ([BG3 camp events](https://bg3.wiki/wiki/Act_One/Camp_Events), [Romance tropes](https://kindlepreneur.com/list-of-romance-tropes/)). `vampire` 32; `wanted (her|his) (blood|neck)|bit(ten|e)? .{0,20}neck` 1; `drink(s)? (his|her|our) blood` 0
- **One Kiss to Breathe**: Kiss of breath from a merman or mermaid. Known from fairy tales, sea adventures. `merm(a|e)n.{0,60}(kiss|breath)` 1; `breathe under ?water` 0; `mermaid|merman|siren` 20
- **The Steam Cleared**: Hot spring episode. Known from nearly every anime, Persona ([Anime clichés](https://skdesu.com/en/anime-cliches-complete-list/)). `hot spring` 11; `(steam|fog|mist) (cleared|lifted|blew)` 2
- **Every Button He Had**: Undressed by the sword. Known from Zorro and other swashbucklers. `(cut|slic).{0,40}buttons?|buttons?.{0,30}(sword|cut off|one by one)` 1; `belt.{0,40}(cut|trousers)|trousers (fell|slid|dropped|came) down` 3
- **Maids for an Evening**: The maid outfit, lost bet. Known from anime, the cross-dressing contest of Persona 4 ([Anime clichés](https://skdesu.com/en/anime-cliches-complete-list/)). `(dressed|served|serve).{0,40}(maid|apron|dress)` 6; `lost (the|a|his|her) bet|loser (had|has|must)` 49
- **The God on the Temple Ceiling**: Posing for the painter. Known from The Witcher 3's portrait quest ([WhatCulture, Witcher 3](https://whatculture.com/gaming/10-hilarious-witcher-3-quests-you-totally-missed)). `temple ceiling|fresco|mural` 0; `pos(e|ed|es|ing) (for|as|naked|nude)` 11; `model for` 1
- **Who Is the Hottest of Them All?**: Magic mirror. Known from Snow White. `magic mirror|mirror.{0,30}(said|says|spoke|talk)` 4; `(hottest|fairest|handsomest) (of|in)` 2
- **The Sorceress Sends Him Roses**: The villain has a crush on the hero. Known from Baldur's Gate, comics, romantasy's love for villains ([Romantasy tropes](https://www.jonesnovelediting.com/blog/romantasy-tropes)). `black roses` 0; `(enemy|bandit|pirate|witch) .{0,30}(fell in love|in love with)` 0; `(necromancer|sorcer|witch|villain|warlock).{0,60}(flowers|love|crush|fancies|likes)` 8
- **Everybody Was Suddenly Ill**: The hot doctor. Known from romance, comedy ([Romance tropes](https://kindlepreneur.com/list-of-romance-tropes/)). `handsome (healer|doctor|physician)|(healer|doctor|physician).{0,20}handsome` 0; `suddenly (ill|sick)|nothing wrong with` 10
- **Straight into the Baron's Bath**: Teleport goes wrong, walked in on the bath. Known from D&D scroll mishaps, anime ([Wild magic table](https://www.nerdsandscoundrels.com/wild-magic-table/)). `teleport|portal` 1; `landed in|fell (through|into).{0,30}(bath|tub|bed)` 53; `(tub|bath).{0,60}(guest|lord|baron|walked in|burst in)` 3
- **The Squat Contest**: The gym contest. Known from Final Fantasy VII's squats. `squat|push-?ups` 1; `biceps|muscles` 15
- **Cat Ears for Everybody**: Cat ears by magic. Known from anime ([Anime clichés](https://skdesu.com/en/anime-cliches-complete-list/), [Wild magic table](https://www.nerdsandscoundrels.com/wild-magic-table/)). `cat ears` 2; `tails? .{0,40}(spell|magic|mage|potion)` 0; `(grew|has|had|got) .{0,20}(tail|ears|whiskers)\b.{0,30}(spell|magic|potion)` 1
- **The Village without Men**: The amazon village. Known from old legends, fantasy of every kind. `(no|not one) (man|woman|men|women) (lives?|had|has|in)` 1; `village.{0,40}(only women|without men|no men|of women|only men)|amazon` 0
- **The Spring Turned Him into a Woman**: Gender change by magic. Known from Ranma ½, D&D's cursed belt. `turned (him |her )?into a (wo)?man\b|as a woman|as a man` 3; `magic (spring|pool|fountain|well)|enchanted (spring|pool|fountain)` 1
- **The Hero with the Broad Chest**: The steamy novel about a friend. Known from Dragon Age's romance books. `(novel|book|romance).{0,50}about (our|a merc|him|her)|steamy|racy` 3; `read (it )?aloud.{0,40}(hall|evening|night)|novel` 2
- **He Dived for Her Ring**: The wet shirt scene. Known from the lake scene of Pride and Prejudice. `dripping|wet shirt` 29; `lake.{0,40}(shirt|wet|naked)|walked out of the (sea|lake|water)` 1; `lost (her|his) ring|ring.{0,30}(lake|river|pond|well)` 27
- **A Day at the Beach**: Beach episode. Known from anime, Final Fantasy, Persona ([All the Tropes, beach episode](https://AllTheTropes.org/wiki/Pool_Episode), [Anime clichés](https://skdesu.com/en/anime-cliches-complete-list/)). `\bbeach|seaside` 52; `swim.{0,60}(watch|stare|sand|shirt)|(sand|beach).{0,40}(played|play)` 2
- **The Prince's Double**: Royal double. Known from The Prince and the Pauper, The Prisoner of Zenda. `looks? (exactly|just) like (the|a) (prince|duke|king|princess|queen)` 0; `looks? (so )?(much )?(like|alike).{0,30}(prince|lord|duke|king)|took (his|her) place` 6
- **The Witches Need One More Dancer**: Witches dancing under the moon. Known from folk tales, The Witcher. `danc.{0,40}(field|crops|harvest|seeds)|witches.{0,30}danc` 2; `moonlight.{0,40}danc|danc.{0,60}moon` 3; `nothing but (leaves|flowers)` 0
- **She Stitched Him Up**: Tending the wounds. Known from romance, every RPG camp scene ([Romance tropes](https://kindlepreneur.com/list-of-romance-tropes/)). `(sew|stitch).{0,30}(wound|cut\b|gash)|(wound|gash).{0,30}(sew|stitch)` 10; `hands (shook|trembl|were shaking)` 17
- **Bitten Where He Sits**: Sucking out the poison. Known from westerns, adventure comedy. `snake.{0,40}(bit|bite)` 6; `poison.{0,40}(suck|bite)|suck` 3; `backside` 1

## Classic

- **Three Goblins in One Coat**: Three small people in a long coat. Known from the best-known goblin joke of D&D tables, cartoons. `goblins.{0,40}(coat|hire|ask|want)` 1; `long coat` 1; `on (each other.s|his|her) shoulders` 21
- **The Villain Talked Too Long**: The villain's speech. Known from every RPG, James Bond. `villain|evil plan` 6; `talked (so|too) long|speech.{0,40}(rope|escap|free)` 2; `(untie|untied|knot|ropes?).{0,60}(talk|speech|boast|listen)` 7
- **The Stranger in the Dark Corner**: The hooded stranger in the tavern. Known from the start of countless D&D games ([Rand Roll tavern details](https://www.randroll.com/table/fantasy-tavern-encs-details)). `hooded|stranger in the corner|dark corner` 10; `(hooded|stranger).{0,40}(corner|cloak)` 3; `hood\b|mysterious stranger` 22
- **The Terrible Little Dragon**: The terrible monster is tiny. Known from cartoons, family fantasy, comic side quests. `(shadow|roar).{0,60}(small|tiny|cat|little)` 3; `dragon.{0,40}(size of|no bigger|small)` 8; `village.{0,60}(afraid|terrified|scared) of` 12
- **Too Good to Use**: Too awesome to use. Known from every player of every RPG. `too good to use|sav(ed|ing) (it|them) for` 2; `potion.{0,40}(kept|hoard|saved|old|sour|expired)` 22
- **She Takes Everything**: Carrying too much. Known from Skyrim, Fallout. `too (heavy|much) to carry|could(n.t| not) carry` 14; `pick(s|ed) up everything` 2; `could (not|no longer) (move|get up|stand).{0,40}(pack|bag|weight|loot)` 0
- **The Door Was Never Locked**: The key hunt for nothing. Known from dungeon crawls of every kind. `never (been )?locked` 1; `not (even )?locked|unlocked|door was open|searched .{0,40}for the key` 11
- **The Innkeeper Was a Hero Once**: Retired badass innkeeper. Known from fantasy and westerns everywhere. `innkeeper.{0,80}(sword|once|used to|old soldier|threw)` 32; `old (hero|adventurer|champion)|retired (hero|adventurer|champion)` 22
- **The Bard Won't Stop Singing**: The bard who follows the heroes. Known from Monty Python's brave knight, D&D bards ([D&D d100 table](https://www.dndbeyond.com/forums/dungeons-dragons-discussion/dungeon-masters-only/26392-a-d100-non-combat-random-encounter-table)). `(bard|minstrel).{0,40}(follow|everywhere)` 0; `sang.{0,60}(ambush|sneak|crept|hid)` 0; `(minstrel|singer|bard).{0,60}(squad|quest|sneak|enemy)` 3
- **He Looked at the Basilisk**: Turned to stone. Known from D&D, Final Fantasy, the Medusa legend. `turned to stone|petrif|stone statue` 16; `(basilisk|medusa|gorgon|cockatrice)` 6; `coat ?(stand|rack|hook)` 2
- **The Walls Came Closer**: The crushing room. Known from dungeon traps, adventure films. `walls (close|closing|began)|ceiling (came|comes|sink)` 1; `(walls?|ceiling|room).{0,40}(closer|crush|squeeze|narrower)` 2; `trap.{0,40}(floor|stepped|dart|spike|arrow)` 4
- **There Were Two of Her**: Evil twin, doppelganger. Known from D&D, The Witcher, folk tales ([EN World, 101 encounters](https://www.enworld.org/threads/101-random-encounter-inspirations.457740/latest), [Rand Roll tavern tables](https://www.randroll.com/table/fantasy-tavern-encs)). `doppelg|two of (him|her)\b|exact copy` 7; `same face|changeling|shape.?shift|took the (face|shape)` 7
- **She Didn't Want to Be Rescued**: The princess who doesn't want saving. Known from Dragon Quest parodies, Shrek, modern fantasy ([Romantasy tropes](https://www.jonesnovelediting.com/blog/romantasy-tropes)). `princess` 18; `rescue.{0,60}(tower|dragon)|tower.{0,60}(rescue|locked up|free her|free him)` 1; `did not want to be (rescued|saved|freed)|refused to (leave|be rescued)` 6
- **The Three-Headed Dog**: The guard dog Cerberus is a good dog. Known from Greek legend, many RPGs. `three.headed|three heads` 1; `dog.{0,40}(stick|bone|guard).{0,40}(tower|treasure|gate|vault)|threw (it|him) a (bone|stick|sausage)` 1
- **The Skeletons Bring In the Harvest**: The friendly necromancer, undead workers. Known from fantasy comedy, anime. `necromancer` 15; `harvest.{0,60}(skeleton|dead|bones)|necromancer.{0,40}(farm|field|help)` 2; `skeleton` 23
- **The Horse on the Roof**: The horse on the roof. Known from Roach in The Witcher 3. `horse.{0,20}roof|(cow|goat).{0,20}roof` 3; `(horse|mule|donkey|goat).{0,40}(roof|tower|tree|balcony)` 6
- **Everything He Said Rhymed**: Speaking in rhyme by a curse. Known from fairy tales, D&D curses. `rhym` 5; `could only (speak|talk|say)|only speaks? in` 0
- **One More Game of Cards**: The card game matters more than the quest. Known from The Witcher 3, Final Fantasy VIII. `card game|playing cards` 30; `(quest|squad|client).{0,60}(cards|dice|game)` 19
- **The Labels Fell Off**: Unknown potions, wild magic. Known from roguelikes, D&D's wild magic ([Wild magic table](https://www.nerdsandscoundrels.com/wild-magic-table/)). `labels?|wrong (bottle|potion|flask)|mixed up .{0,30}(bottles|potions)` 36; `(skin|face|hair|beard).{0,20}(blue|green|purple)` 4
- **No Bigger than a Mouse**: Shrinking. Known from Thumbelina, Baldur's Gate, Zelda's Minish people ([Wild magic table](https://www.nerdsandscoundrels.com/wild-magic-table/)). `shrunk|shrank|(small|tiny) as a|no bigger than` 24; `(size of|small as|big as) a (mouse|thumb|cat|doll)|rode (on )?(the|a) cat` 0
- **At Her Own Funeral**: Attending your own funeral. Known from Tom Sawyer, many games. `funeral|thought (he|she) was dead|dead on paper|declared dead|believed dead` 13; `late.{0,40}(grave|funeral|mourn)|(mourn|buried|grave).{0,60}(alive|walked in|came home|came back)` 6
- **They Looked Just Like Us**: The mirror party. Known from Baldur's Gate, D&D encounter lists ([EN World, 101 encounters](https://www.enworld.org/threads/101-random-encounter-inspirations.457740/latest), [D&D d100 table](https://www.dndbeyond.com/forums/dungeons-dragons-discussion/dungeon-masters-only/26392-a-d100-non-combat-random-encounter-table)). `(another|other) (squad|company).{0,60}(like us|just like|same)` 1; `look(s|ed) exactly like (him|her|us|our)` 0; `rival (company|squad|band)` 18
- **The Bear Took Off His Fur**: The animal was a person all along. Known from Baldur's Gate 3's druid in bear shape, fairy tales ([BG3 camp events](https://bg3.wiki/wiki/Act_One/Camp_Events)). `bear.{0,80}(was a man|into a man|druid|took off)|(man|druid).{0,40}into a bear` 2; `took off (his|her|its) (fur|skin)` 1; `shape.?shift` 2
- **The House Walked Away**: Baba Yaga's hut. Known from Slavic tales, D&D, The Witcher. `(house|hut|cottage).{0,20}(walk|legs|feet)` 9; `witch.s (house|hut)` 3; `house (got up|walked|ran|moved)` 0
- **The Thousandth Guest**: The thousandth customer. Known from D&D encounter lists ([EN World, 101 encounters](https://www.enworld.org/threads/101-random-encounter-inspirations.457740/latest)). `thousandth|hundredth` 1; `lucky guest|guest.{0,30}for free` 1
- **Grandmother's Frying Pan**: The tiny fetch quest. Known from The Witcher 3's frying pan, Stardew Valley's lost things ([WhatCulture, Witcher 3](https://whatculture.com/gaming/10-hilarious-witcher-3-quests-you-totally-missed)). `frying pan` 6; `\bpans?\b.{0,40}(stolen|bandit|old woman|grandmother)` 0; `pancake` 7
- **He Forgot That He Was Lazy**: Amnesia. Known from nearly every JRPG ([Romance tropes](https://kindlepreneur.com/list-of-romance-tropes/)). `lost (his|her) memory|forgot (his|her|who)|knows nobody` 29; `(hit|blow|knock|fell).{0,40}(forgot|remember|memory)` 3; `lazy.{0,80}(believed|told (him|her) that|thinks)` 5
- **Her Biggest Fan**: The adoring fan. Known from Oblivion's arena fan. `(follow|walk)s? (her|him) everywhere|biggest admirer|\bfans?\b|hero.worship` 17; `followed (him|her) (home|everywhere|around)` 22
- **Nobody Has Told Him**: The ghost who doesn't know that he is dead. Known from ghost stories, Dragon Quest. `did(n.t| not) know (that )?(he|she|it) (was|is) dead` 1; `(dead|ghost).{0,60}(guard|watch|duty)` 27
- **The Smallest Demon in Hell**: Summoned by accident. Known from anime, D&D. `summon` 5; `imp\b|little demon|small demon` 18; `scroll.{0,60}aloud|read.{0,20}aloud` 73

## Near ones, kept: compare before writing

- The Slime Ate Only His Clothes: e2655 (slime wears out the squad's boots and trousers), e2929. Ours is one naked merc.
- Down to His Underpants: e3157 (the squad walks home in underwear after losing), e0966 (a boaster's trousers fall).
- The God on the Temple Ceiling: e1688 (a chaste merc won't pose as the goddess of love), e2692, e3787.
- The Orc in the Wedding Dress: e3706 (a merc takes a rich lady's place in her coach), e2749 and e4129 (an orc plays the princess on stage).
- A Vampire at the Window: e3275, e3743 (bitten in a fight).
- There Were Two of Her: e0240 (spirits take our squad's faces), e2990 (a false king).
- He Looked at the Basilisk: e2236, e6458 (curses of stone on strangers).
- No Bigger than a Mouse, The Three-Headed Dog: the words occur, never this story (e4767 is hounds of the underworld over the whole land, 5★).
- Her Biggest Fan: admirers of our famous mercs exist as a crowd (e0488, e8202, e8203), not one follower.
- The Smallest Demon in Hell: e0395 (a scroll read aloud lets out a storm), e4851 (a summoned helper brings a hundred friends).
- A Day at the Beach: e4048 (a fire on the beach), e6514 (learning to float), e0726 (ball in the mud).

## Dropped: we already have them

- Sword in the stone: e1171, e0888, e6824, e6858
- Skeleton looking for its lost bone: e2339
- Genie in a bottle, three wishes: e0629, e2875, e6580, e2314
- Time loop, the same day again: e3918
- Poisoned cups swapped: e3991
- Bitten by a werewolf: e6702, e6608, e6658
- Stealing one cup from the sleeping dragon: e1086, e0751, e0372
- The dragon egg that hatches: e0023, e4902, e7073
- Sphinx and riddles at the road: e0892, e1212, e5270, e7103
- Sirens, wax in the ears: e0856, e5119, e4020
- Only the pure may touch the unicorn: e4020
- Turned into a frog or a toad: e4851, e6841
- Everything he touches turns to gold: e3067, e6721
- From a button to a treasure, by swapping: e4408
- Stopped to fish and forgot the errand: e0344
- Chopping wood without a shirt: e0579, e0924, e1573, e3519, e8202
- Only a towel, and a crowd outside: e8203
- Distracting robbers with muscles: e1413
- Only one bed at the inn: e5227
- Carried off to be a bride or groom: e0603
- Contest for the most handsome man: e1573
- Wrestling in the mud: e0650, e2908
- Cards with a ghost, a last dance with ghosts: e0567, e0963, e0735
- Fairy queen's ball and market: e2465, e4408
- Breaking through the wall or lifting out the door instead of solving the lock: e2074, e1153, e2408
- Goblins who turn on their cruel masters: e3928
- Old champion who beats everybody: e0741
- Treasure map, real and false: e1155, e1883, e2589
- Rope bridge cut behind them: e1002, e1641, e0595
- Night in the haunted house: e0289
- Flying carpet: e2314
- Swallowed by a whale: e6694, and e1711 (camp inside a monster)
- A scent that nobody can resist: e3625
- Giant rats in the cellar: the agreed event "Rats in the Cellar"
- Tavern brawl, arm wrestling, tug of war, drinking contest: dozens each (e0940, e0003, e0015, e0027)

## Sources

- Gave most: the Skyrim, Witcher 3 and side-quest lists, the D&D encounter tables and wild magic table, the anime cliché list, the romance trope lists.
- Read, used less: Darkest Dungeon's town events, [RimWorld's events](https://rimworldwiki.com/wiki/Events), [Kingmaker's kingdom events](https://2e.aonprd.com/KMEvents.aspx), [Stardew Valley's funny moments](https://www.denofgeek.com/games/stardew-valley-the-funniest-moments/), [Wikipedia on Dragon Quest's gag](https://en.wikipedia.org/wiki/Puff-puff_(onomatopoeia)), [Glorantha's random events](https://wellofdaliath.chaosium.com/rq-campaign-random-events), the world of King of Dragon Pass.
- Not readable (the sites refuse or cut the page): TV Tropes, the Battle Brothers event list, the Grand List of RPG clichés, Xanathar's carousing tables, PC Gamer's quest lists, Fallout 2's encounter list. Searches on Crusader Kings, Wildermyth, Divinity, Persona, Fable and Dragon Age gave only summaries.
