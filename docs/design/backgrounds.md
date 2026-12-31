# The backgrounds: what each person was in life

**The core document for the 38 backgrounds (D-1103 point 3364). FINAL: settled by the designer on 2026-12-28 (point 3381).** One entry for each: who they are, what the background covers, and the skills it suits. To read on a page, with everybody's name: https://claude.ai/artifact/YB4bAEhGisE3Ur1vnQgucD, tab "Backgrounds".

**What it is for.** A background is one word for what a person was in life. Every merc and thrall has exactly one. It has no effect in a fight, and gives +10% work in one building that fits it (D-1103 point 4102; which: [Units.md](v6-modules/Units.md), "Where a trait helps"); the card can show the person's exact trade in its place (a Fighter reads "Gladiator"). Events, epithets and captive requests ask for it, so a player must be able to guess it from the person's look and title.

**How to choose one**

- Go by who the person is, not by the weapon they hold or their best skill.
- A trade named under **Covers** decides. If a trade stands nowhere, take the background whose first sentence fits, and add the trade here.
- **Apprentice** only when learning is what they are; a young smith who works for himself is a Smith.
- **Freed Thrall** only when their own story says they were freed or escaped. A thrall has the background of the life before.
- A god known for a trade takes the trade: a forge god is a Smith. Other gods are Nobles.
- **A new background needs its stories:** two old jobs and two stories for each archetype, gender, and merc or captive, 1,260 in all, in the style of [prompts.md](prompts.md) 4d (E-0761 README, "Adding"). A new person in the unit table needs none: the stories go by archetype and background, and the picture gives only its own line.
- **No new background for a trade that one of these covers** (the designer, points 3361, 3364): guards are Soldiers, gladiators Fighters, miners Laborers, fishers and monster hunters Hunters, innkeepers Cooks, alchemists Scientists.

**Who has which.** All 6,192 mercs and thralls are sorted by these rules: 5,774 are right at once, 417 pass, 1 fit none well. Everybody added later (39 by 30 December 2026) is in the list too. The list, by id: E-0710 `backgrounds/map.json`. New people get theirs from this page.

**Changed from v5:** Beast Handler is new, and Thug and Bandit are one, Outlaw (point 3372). Wanderer is called Traveler (point 3377). So v6 has 38 too, though not the same 38.

## How many backgrounds suit each skill

All 21 skills are covered, each by at least 4. A background is counted under each skill it suits.

| Skill | Backgrounds | Which |
|---|---|---|
| Melee | 8 | Soldier, Officer, Knight, Mercenary, Fighter, Outlaw, Monk, Noble |
| Lore | 7 | Traveler, Scholar, Scientist, Apprentice, Wizard, Priest, Official |
| Alchemy | 6 | Assassin, Cook, Scholar, Scientist, Healer, Witch |
| Animal Handling | 6 | Knight, Farmer, Hunter, Beast Handler, Nomad, Entertainer |
| Athletics | 6 | Fighter, Thief, Sailor, Laborer, Freed Thrall, Entertainer |
| Ranged | 6 | Soldier, Mercenary, Fighter, Outlaw, Assassin, Hunter |
| Spirit | 6 | Healer, Apprentice, Witch, Priest, Monk, Shaman |
| Leadership | 5 | Officer, Knight, Jailer, Noble, Official |
| Negotiation | 5 | Attendant, Merchant, Noble, Official, Courtier |
| Survival | 5 | Hunter, Beast Handler, Nomad, Traveler, Sailor |
| Tailoring | 5 | Craftsman, Engineer, Tailor, Attendant, Artist |
| Artistry | 4 | Tailor, Courtier, Entertainer, Artist |
| Cooking | 4 | Farmer, Freed Thrall, Cook, Attendant |
| Crafting | 4 | Craftsman, Engineer, Scientist, Artist |
| Doctor | 4 | Scientist, Healer, Priest, Shaman |
| Intimidation | 4 | Officer, Mercenary, Outlaw, Jailer |
| Magic | 4 | Apprentice, Wizard, Witch, Shaman |
| Mining | 4 | Laborer, Freed Thrall, Smith, Engineer |
| Nature | 4 | Farmer, Beast Handler, Nomad, Shaman |
| Roguery | 4 | Thief, Assassin, Merchant, Courtier |
| Smithing | 4 | Smith, Craftsman, Engineer, Scientist |

## Fighting

| Background | Who they are | Covers | Suits | Mercs | Thralls |
|---|---|---|---|---|---|
| **Soldier** | Someone who served in the ranks, or stood guard. | foot soldiers, guards, bodyguards, gatekeepers, watchmen, bouncers, army archers, scouts, gunners, deserters, beacon keepers | Melee, Ranged | 256 | 155 |
| **Officer** | Someone who led troops. | captains, sergeants, generals, centurions, warlords, drill masters, camp marshals, recruiters, quartermasters | Leadership, Melee, Intimidation | 150 | 46 |
| **Knight** | A sworn warrior with an oath and a code, kept or broken. | knights, paladins, death knights, fallen paladins, samurai, temple knights, squires, valkyries, dragon knights, chosen heroes | Melee, Leadership, Animal Handling | 113 | 18 |
| **Mercenary** | Someone who fought for whoever paid. | sellswords, bounty hunters, hired guards of caravans, ronin | Melee, Ranged, Intimidation | 57 | 28 |
| **Fighter** | Someone who fought for sport, fame or the art of it. | gladiators, pit fighters, arena champions, boxers, wrestlers, duelists, martial artists, fencing teachers, berserkers, knife and axe throwers | Melee, Athletics, Ranged | 250 | 96 |

## Outlaws

| Background | Who they are | Covers | Suits | Mercs | Thralls |
|---|---|---|---|---|---|
| **Outlaw** | Someone who lived by force, outside the law, on the road or in town. | highwaymen, bandits, raiders, rebels, cattle rustlers, gang bosses and enforcers, street brawlers, debt collectors, kidnappers | Intimidation, Melee, Ranged | 64 | 58 |
| **Thief** | Someone who lived by quick fingers and tricks. | burglars, pickpockets, phantom thieves, smugglers, forgers, swindlers, card sharps, gamblers | Roguery, Athletics | 37 | 52 |
| **Assassin** | Someone who killed or spied in secret. | hired killers, ninja, poisoners, spies | Roguery, Alchemy, Ranged | 34 | 8 |
| **Jailer** | Someone who took, kept, broke or punished captives. | prison wardens, dungeon keepers, thrall masters, thrall takers, interrogators, torturers, executioners | Intimidation, Leadership | 87 | 34 |

## Land and sea

| Background | Who they are | Covers | Suits | Mercs | Thralls |
|---|---|---|---|---|---|
| **Farmer** | Someone who grew or gathered things from the land. | field hands, fruit and rice growers, gardeners, beekeepers, millers, gatherers of herbs, honey and mushrooms | Nature, Animal Handling, Cooking | 133 | 135 |
| **Hunter** | Someone who caught prey, on land, in the water or worse. | huntsmen, trappers, fishers, gamekeepers, rangers, poachers, monster hunters, witch hunters, demon hunters | Ranged, Survival, Animal Handling | 130 | 103 |
| **Beast Handler** | Someone who lived with animals and beasts. New in v6. | shepherds, herders, breeders, stable hands, falconers, hound masters, tamers, keepers of griffins and dragons, milkers | Animal Handling, Nature, Survival | 128 | 125 |
| **Nomad** | Someone from a people that is always on the move, or lives far from towns. | steppe and desert folk, jungle and island tribespeople, tribal warriors, caravan folk, barbarians | Animal Handling, Survival, Nature | 36 | 25 |
| **Traveler** | Someone who spent their life on the road. | explorers, wandering swordsmen, drifters, treasure hunters, guides, messengers, pilgrims, castaways | Survival, Lore | 78 | 33 |
| **Sailor** | Someone who lived on the water. | deckhands, helmsmen, ship captains, pirates, ferrymen, whalers, divers, lighthouse keepers, surfers | Athletics, Survival | 54 | 60 |

## Work

| Background | Who they are | Covers | Suits | Mercs | Thralls |
|---|---|---|---|---|---|
| **Laborer** | Someone who worked with their back. | miners, quarrymen, dockers, porters, woodcutters, builders, road menders, water carriers, gravediggers, undertakers, prospectors | Athletics, Mining | 179 | 197 |
| **Freed Thrall** | Someone who was owned, and is free now. | freed or escaped thralls of any trade | Athletics, Mining, Cooking | 4 | 0 |
| **Smith** | Someone who worked metal. | blacksmiths, weaponsmiths, armourers, goldsmiths, locksmiths, farriers, tinkers | Smithing, Mining | 94 | 93 |
| **Craftsman** | Someone who made things by hand, from anything but metal or cloth. | carpenters, potters, shoemakers, glassblowers, bowyers, stonemasons, basket makers, candle and soap makers, perfumers, saddlers, furriers | Crafting, Smithing, Tailoring | 159 | 155 |
| **Engineer** | Someone who built what moves or stands by clever planning. | inventors, clockmakers, siege builders, architects, bridge builders, mine surveyors, sappers, trap builders, rocket makers | Crafting, Smithing, Mining, Tailoring | 33 | 25 |
| **Tailor** | Someone who worked cloth. | tailors, dressmakers, weavers, embroiderers, spinners, dyers, hatters | Tailoring, Artistry | 66 | 76 |
| **Cook** | Someone who fed people. | cooks, bakers, butchers, brewers, innkeepers, barkeeps, tea masters, sweet makers | Cooking, Alchemy | 135 | 126 |
| **Attendant** | Someone who looked after a house or a person. | maids, butlers, stewards, housekeepers, bath keepers, barbers, launderers, cup-bearers, caretakers, models | Cooking, Tailoring, Negotiation | 80 | 87 |
| **Merchant** | Someone who bought and sold. | shopkeepers, traders, pedlars, brokers, auctioneers, moneylenders, caravan masters, matchmakers | Negotiation, Roguery | 97 | 115 |

## Learning and magic

| Background | Who they are | Covers | Suits | Mercs | Thralls |
|---|---|---|---|---|---|
| **Scholar** | Someone who lived among books. | librarians, historians, scribes, teachers, interpreters, mapmakers, strategists, curators, collectors | Lore, Alchemy | 81 | 56 |
| **Scientist** | Someone who tried things out to see what happens. | alchemists, potion makers, anatomists, botanists, astronomers, powder makers, mad scientists | Alchemy, Lore, Doctor, Crafting, Smithing | 27 | 24 |
| **Healer** | Someone who mended the sick and hurt. | physicians, surgeons, nurses, apothecaries, herbalists, bonesetters, healing mages | Doctor, Alchemy, Spirit | 128 | 92 |
| **Apprentice** | Someone who was still learning. | apprentices of any trade, novice mages, students, trainees | Magic, Lore, Spirit | 32 | 12 |
| **Wizard** | Someone who studied or mastered magic. | fire, frost and storm mages, summoners, enchanters, rune mages, illusionists, court wizards, blood mages | Magic, Lore | 160 | 65 |
| **Witch** | Someone whose magic is dark, or comes from a bargain. | witches, warlocks, necromancers, hexers, curse makers, hypnotists | Magic, Alchemy, Spirit | 31 | 15 |

## Faith and spirits

| Background | Who they are | Covers | Suits | Mercs | Thralls |
|---|---|---|---|---|---|
| **Priest** | Someone who served a god or a cult. | temple priests, shrine keepers, preachers, exorcists, oracles, cultists, reapers | Spirit, Doctor, Lore | 91 | 42 |
| **Monk** | Someone who left the world to train body and soul. | monks, ascetics, hermits, warrior monks, sword immortals | Spirit, Melee | 34 | 14 |
| **Shaman** | Someone who spoke with spirits and nature. | spirit callers, druids, mediums, fortune tellers, tribal elders, shapeshifters with a beast spirit | Spirit, Nature, Doctor, Magic | 104 | 28 |

## Court and town

| Background | Who they are | Covers | Suits | Mercs | Thralls |
|---|---|---|---|---|---|
| **Noble** | Someone born to rule, or who took a throne. | kings and queens, princes, lords, chieftains, heiresses, dark lords, gods who walk among people | Leadership, Negotiation, Melee | 98 | 98 |
| **Official** | Someone who worked for the law or the crown. | judges, mayors, tax collectors, clerks, envoys, paymasters, sheriffs | Leadership, Negotiation, Lore | 41 | 48 |
| **Courtier** | Someone who lived by charm at court. | courtesans, favourites, advisers, ladies-in-waiting, socialites, hosts | Negotiation, Roguery, Artistry | 88 | 27 |
| **Entertainer** | Someone who performed for a crowd. | musicians, singers, dancers, actors, jesters, acrobats, athletes, strongmen, storytellers | Artistry, Athletics, Animal Handling | 219 | 182 |
| **Artist** | Someone who made beautiful things to look at or read. | painters, sculptors, calligraphers, poets, tattooists, flower arrangers | Artistry, Crafting, Tailoring | 21 | 30 |
