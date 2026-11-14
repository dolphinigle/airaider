# E-0215 Persona round 3 (3c) (Sonnet stand-in, D-0622)

Thirty recruits (mercs, no captives): 8 of one personality trait, 12 of two, 10 of three, both genders, all 24 traits. Summary table first, then each recruit in full: the engine's inputs (the six dealt archetypes with the trait that dealt each) and every field the call wrote, as the game's check kept it. Fallback: the Persona with the AI off.

| id | traits | gender | took | Persona | ok (arch / persona) | fallback |
|---|---|---|---|---|---|---|
| p01 | Brave | man | tough survivor + knight in shining armor | Wry survivor knight | yes / yes | Boisterous bruiser |
| p02 | Craven | woman | opportunist | Hardy opportunist | yes / yes | Smug |
| p03 | Calm | man | kuudere | Warm kuudere | yes / yes | Manipulator |
| p04 | Wrathful | woman | loose cannon | Gorgeous loose cannon | yes / yes | Jerk |
| p05 | Humble | man | shrinking violet | Handsome shrinking violet | yes / yes | Shundere |
| p06 | Lustful | woman | lecher | Gloomy lecher | yes / yes | Lecher |
| p07 | Zealous | man | nerd | Cheerful nerd | yes / yes | Knight templar |
| p08 | Lazy | woman | freeloader + nemuidere | Drowsy freeloader | yes / yes | Spoiled rich |
| p09 | Proud, Kind | woman | genius + team mom | Genius team mom | yes / yes | Smug tease |
| p10 | Patient, Cruel | man | sadist | Cruel sadist | yes / yes | Sadist |
| p11 | Reckless, Gregarious | woman | blood knight + tease | Teasing blood knight | yes / yes | Blood knight |
| p12 | Quiet, Honest | man | mercenary professional | Quiet mercenary | yes / yes | Cloudcuckoolander |
| p13 | Stubborn, Greedy | woman | miser | Greedy miser | yes / yes | Tomboy |
| p14 | Fickle, Lustful | man | casanova | Lustful casanova | yes / yes | Mood swinger |
| p15 | Cynical, Diligent | woman | disciplinarian | Cynical disciplinarian | yes / yes | Miser |
| p16 | Chaste, Temperate | man | saint | Temperate saint | yes / yes | Gentleman |
| p17 | Deceitful, Brave | woman | femme fatale + blood knight | Femme fatale blood knight | yes / yes | Queen bee |
| p18 | Kind, Lazy | man | glutton | Kind glutton | yes / yes | Deredere |
| p19 | Wrathful, Zealous | woman | crusader | Wrathful crusader | yes / yes | Bully |
| p20 | Gregarious, Deceitful | man | braggart | Friendly braggart | yes / yes | Stepford smiler |
| p21 | Proud, Cruel, Greedy | man | kamidere | Greedy kamidere | yes / yes | Showman |
| p22 | Humble, Kind, Diligent | woman | shundere + workaholic | Gloomy workaholic | yes / yes | By-the-book |
| p23 | Brave, Reckless, Lustful | man | knight in shining armor + bad boy | Bad boy knight | yes / yes | Tough survivor |
| p24 | Craven, Quiet, Honest | woman | dandere | Honest dandere | yes / yes | Rookie |
| p25 | Calm, Patient, Cynical | man | cynic | Calm cynic | yes / yes | Kuudere |
| p26 | Stubborn, Zealous, Chaste | woman | honor-bound | Zealous honor-bound | yes / yes | Honor-bound |
| p27 | Fickle, Gregarious, Temperate | man | trickster + gentleman | Gentleman trickster | yes / yes | Cloudcuckoolander |
| p28 | Wrathful, Deceitful, Lazy | woman | delinquent | Lazy delinquent | yes / yes | Tsundere |
| p29 | Kind, Cynical, Fickle | man | saint + cynic | Saintly cynic | yes / yes | Saint |
| p30 | Proud, Quiet, Diligent | woman | workaholic | Proud workaholic | yes / yes | Ice queen |

| id | stance | named | greeting | card line |
|---|---|---|---|---|
| p01 | heard you're hiring | yes | “Hm. Kyren. I track, and I read weather. Think we'll have rain before the fight?” | “Mending this boot. Want something?” |
| p02 | trial run | yes | “Oh. Hanne. I do smithing. Are the beds dry? I'll stay a while and see.” | “Just fixing this hinge. Who's winning, anyway?” |
| p03 | heard you're hiring | no | “Heard you need people. I cook, and I run well. Is the bed warm?” | “Stew's nearly done. Want some?” |
| p04 | you need me | yes | “Hm. I'm Verena. I sew. I scare people too. Who are we hitting first? Pick someone good.” | “Mending this. Who ripped it? I'll hit them.” |
| p05 | trial run | no | “Um, hey. I mend tools. I'm good with plants. Is this garden patch yours?” | “Just patching this strap. Need anything?” |
| p06 | nowhere better to be | yes | “Oh. Olgra. I climb and I mend things. Nice arms. Will we even get beds?” | “Mending this. It'll tear again. Join me?” |
| p07 | sizing you up | no | “Well. I make and mend things. Blades, mostly. Is the pay fair? Is there a forge?” | “Look at this grain! Isn't it beautiful?” |
| p08 | owes you | yes | “Hey. I'm Iska. I cook. Thanks for the wagon. Is that stew for me?” | “Mm? Oh, I'm stirring. Slowly.” |
| p09 | sizing you up | no | “Hello. I shoot a bow. I can scare people too. Will this pay, or go wrong?” | “Check your boots. Wet feet will kill you.” |
| p10 | nowhere better to be | yes | “Well. Falk. I make tools and I'm good at scaring folk. Is the pay slow, or just late?” | “Take your time. I'm in no hurry.” |
| p11 | strictly business | no | “Hey! I run fast and climb anything. Pay's good, right? Where's the fight?” | “Just stretching. Wanna spar? I'll go easy.” |
| p12 | sizing you up | no | “Hm. I calm horses. Do you pay before the fight or after?” | “Hold still, girl. Nearly done.” |
| p13 | strictly business | yes | “Hm. Noressa. I track, and I know plants. Is the pay before the fight or after?” | “Counting coin. Mine, not yours.” |
| p14 | heard you're hiring | no | “Hey, you. I do smithing and bargaining. Is that fire yours? Looks cozy.” | “Just warming the forge. Join me?” |
| p15 | nowhere better to be | yes | “Well. I'm Sarel. I scare people and cast spells. Does the pay come on time?” | “Eyes on your work, not mine.” |
| p16 | sizing you up | no | “Um, hello. I know herbs and mend wounds. Is that stew for everyone, or just you?” | “Just boiling clean cloth. Care to hold this?” |
| p17 | heard you're hiring | yes | “Hello. Dahlia. I work a forge and I'm good at scaring folks. Does the pay come on time here?” | “Oh, just counting. Care to guess how much?” |
| p18 | sizing you up | no | “Hello. I mend things and I haggle. You look like trouble, though. Is there supper?” | “Still mending. It'll probably break again.” |
| p19 | nowhere better to be | yes | “Isryn. I read weather and tracks. Nothing better to do. Is that lot always this slow?” | “Who moved my rope? Speak up.” |
| p20 | you need me | no | “Hey, friend. I haggle better than anyone. You need me. Is that stew all you've got?” | “Don't worry, I've got this. Mostly.” |
| p21 | strictly business | yes | “Briggan. I negotiate. Is the pay good? These others look poor. Tell me terms.” | “Checking on me? Make it quick.” |
| p22 | heard you're hiring | yes | “Hello. I'm Golwen. I work with plants and weather. Is there enough food? Probably not.” | “Oh, it's you. Is something wrong?” |
| p23 | nowhere better to be | no | “Hey there. I track and I cook. Nothing better to do. Got any wine?” | “Just burning the onions. On purpose, mostly.” |
| p24 | eager | yes | “Well... I'm Wirka. I mend things. Is the pay weekly? I hope you'll take me.” | “Just mending this strap. Want it tighter?” |
| p25 | heard you're hiring | no | “Heard you need people. I cook, I mend things. Stew's probably cold, right?” | “Checking the snares. They'll be empty.” |
| p26 | you need me | yes | “Selka. I read old writing and I lead. That tent will leak. You need me.” | “Checking the watch list. It's wrong.” |
| p27 | you need me | no | “Well, well. The boss. I shoot and I read weather. You need me, so pay well?” | “Watching the clouds. Rain by dusk, I'd say.” |
| p28 | owes you | yes | “Well. I'm Darga. I know plants. I scare people too. I owe you, so... is the bed soft?” | “Watching the garden? Rain does the work.” |
| p29 | trial run | no | “Um, I track. I patch wounds. That stew smells fine. Probably. I'll stay and see.” | “Oh, it's you. Checking up on me?” |
| p30 | heard you're hiring | yes | “Hello. Sarka. I dig. I heard you need hands. Where's the rock?” | “Stand back. Rock won't move itself.” |

## p01 Kyren: Brave (man)

- **Inputs:** elf man, once a wizard; met as a drifter at the back table. Traits shown: Brave. Top skill: Survival; fighting style: none; knows Intimidation; fights with -; work deal Leadership, Survival, Cooking, Animal Handling, Nature, Mining (pick 3); battle deal - (pick 0).
- **Dealt:** boisterous bruiser (Brave), tough survivor (Brave), big brother (Brave), knight in shining armor (Brave), crusader (Brave), cool guy (Brave) · **Stance:** heard you're hiring · **Named:** yes
- **Took:** tough survivor + knight in shining armor · **Persona:** “Wry survivor knight”
- **Trade:** Storm wizard · **Picks:** work ["Survival","Nature","Animal Handling"], battle null, room Elven · **Speech:** dry, calm, few words
- **Greeting:** “Hm. Kyren. I track, and I read weather. Think we'll have rain before the fight?”
- **Card line:** “Mending this boot. Want something?” · **Remark:** “Rain by dusk. Can you smell it?”
- **Bio:** A storm wizard who lost his tower and drifted the roads for years.

## p02 Hanne: Craven (woman)

- **Inputs:** wolfkin woman, once a artisan; met as a sellsword counting coins by the fire. Traits shown: Tough, Craven. Quirk: gives everyone a nickname. Top skill: Animal Handling; fighting style: Holy; knows Athletics; fights with -; work deal Animal Handling, Smithing, Survival, Intimidation (pick 2); battle deal Spirit, Ranged (pick 1).
- **Dealt:** smug (Craven), recluse (Craven), dandere (Craven), flatterer (Craven), superstitious (Craven), opportunist (Craven) · **Stance:** trial run · **Named:** yes
- **Took:** opportunist · **Persona:** “Hardy opportunist”
- **Trade:** Bladesmith · **Picks:** work ["Smithing","Survival"], battle ["Ranged"], room Tribal · **Speech:** gruff, sly, quick
- **Greeting:** “Oh. Hanne. I do smithing. Are the beds dry? I'll stay a while and see.”
- **Card line:** “Just fixing this hinge. Who's winning, anyway?” · **Remark:** “Nice stew, Chief. Keep it coming.”
- **Bio:** A wolfkin bladesmith who forged steel for any lord who paid, then ran when the town fell.

## p03 Lucan: Calm (man)

- **Inputs:** wolfkin man, once a mercenary; met as a fighter pulled from a burning wagon. Traits shown: Calm. Top skill: Smithing; fighting style: Crossbow; knows Nature; fights with -; work deal Athletics, Smithing, Intimidation, Mining, Cooking, Tailoring (pick 3); battle deal Melee, Ranged (pick 1).
- **Dealt:** manipulator (Calm), deadpan snarker (Calm), saint (Calm), sweetheart (Calm), kuudere (Calm), jaded (Calm) · **Stance:** heard you're hiring · **Named:** no
- **Took:** kuudere · **Persona:** “Warm kuudere”
- **Trade:** Caravan guard · **Picks:** work ["Cooking","Athletics","Intimidation"], battle ["Melee"], room Tribal · **Speech:** calm, blunt, quiet
- **Greeting:** “Heard you need people. I cook, and I run well. Is the bed warm?”
- **Card line:** “Stew's nearly done. Want some?” · **Remark:** “Cold tonight. Good for sleeping.”
- **Bio:** A caravan guard who held the wagon roads for coin until his last wagon burned.

## p04 Verena: Wrathful (woman)

- **Inputs:** human woman, once a apprentice; met as a wanderer who bought the whole room a round. Traits shown: Dim, Very Beautiful, Wrathful. Top skill: Alchemy; fighting style: none; knows Alchemy; fights with -; work deal Tailoring, Intimidation, Mining, Negotiation (pick 2); battle deal - (pick 0).
- **Dealt:** jerk (Wrathful), bully (Wrathful), grump (Wrathful), paper tiger (Wrathful), mood swinger (Wrathful), loose cannon (Wrathful) · **Stance:** you need me · **Named:** yes
- **Took:** loose cannon · **Persona:** “Gorgeous loose cannon”
- **Trade:** Dyer's apprentice · **Picks:** work ["Tailoring","Intimidation"], battle null, room Rustic · **Speech:** loud, hot-tempered, simple
- **Greeting:** “Hm. I'm Verena. I sew. I scare people too. Who are we hitting first? Pick someone good.”
- **Card line:** “Mending this. Who ripped it? I'll hit them.” · **Remark:** “Why is the soup always cold?”
- **Bio:** A dyer's apprentice who stirred vats and mordants until her temper wrecked the shop.

## p05 Rogash: Humble (man)

- **Inputs:** orc man, once a farmer; met as a hunter who barely looked up. Traits shown: Very Handsome, Scarred, Humble. Top skill: Mining; fighting style: Frost; knows Crafting; fights with -; work deal Mining, Nature (pick 1); battle deal Spirit, Magic (pick 1).
- **Dealt:** shundere (Humble), flatterer (Humble), dandere (Humble), by-the-book (Humble), shrinking violet (Humble), innocent (Humble) · **Stance:** trial run · **Named:** no
- **Took:** shrinking violet · **Persona:** “Handsome shrinking violet”
- **Trade:** Turnip farmer · **Picks:** work ["Nature"], battle ["Spirit"], room Medieval · **Speech:** soft, hesitant
- **Greeting:** “Um, hey. I mend tools. I'm good with plants. Is this garden patch yours?”
- **Card line:** “Just patching this strap. Need anything?” · **Remark:** “Nice weather for turnips, I think.”
- **Bio:** A turnip farmer who kept his head down and his hands busy, scars and all.

## p06 Olgra: Lustful (woman)

- **Inputs:** orc woman, once a sailor; met as a drifter at the back table. Traits shown: Lustful, Pessimist. Top skill: Crafting; fighting style: Dark; knows Smithing; fights with -; work deal Athletics, Animal Handling, Mining, Crafting (pick 2); battle deal Magic, Melee (pick 1).
- **Dealt:** lecher (Lustful), onee-san (Lustful), casanova (Lustful), masochist (Lustful), yandere (Lustful), kanedere (Lustful) · **Stance:** nowhere better to be · **Named:** yes
- **Took:** lecher · **Persona:** “Gloomy lecher”
- **Trade:** Whaling harpooner · **Picks:** work ["Athletics","Crafting"], battle ["Melee"], room Martial · **Speech:** dry, flirty, gloomy
- **Greeting:** “Oh. Olgra. I climb and I mend things. Nice arms. Will we even get beds?”
- **Card line:** “Mending this. It'll tear again. Join me?” · **Remark:** “Soup again? Fine. Warm, at least.”
- **Bio:** A whaling harpooner who spent years at sea and expects the worst from every shore.

## p07 Yarrik: Zealous (man)

- **Inputs:** dragonkin man, once a artisan; met as a sellsword counting coins by the fire. Traits shown: Zealous, Optimist. Top skill: Mining; fighting style: none; knows Mining; fights with -; work deal Leadership, Cooking, Survival, Crafting (pick 2); battle deal - (pick 0).
- **Dealt:** knight templar (Zealous), kamidere (Zealous), chuunibyou (Zealous), nerd (Zealous), yandere (Zealous), mad scientist (Zealous) · **Stance:** sizing you up · **Named:** no
- **Took:** nerd · **Persona:** “Cheerful nerd”
- **Trade:** Bladesmith · **Picks:** work ["Crafting","Cooking"], battle null, room Ancient · **Speech:** eager, bright, rambling
- **Greeting:** “Well. I make and mend things. Blades, mostly. Is the pay fair? Is there a forge?”
- **Card line:** “Look at this grain! Isn't it beautiful?” · **Remark:** “Fine weather for a forge fire, eh?”
- **Bio:** A dragonkin bladesmith who spent years at the forge and still counts every hammer stroke.

## p08 Iska: Lazy (woman)

- **Inputs:** dragonkin woman, once a laborer; met as a fighter pulled from a burning wagon. Traits shown: Lazy. Top skill: Artistry; fighting style: Crossbow; knows Artistry; fights with -; work deal Nature, Cooking (pick 1); battle deal Spirit, Ranged (pick 1).
- **Dealt:** spoiled rich (Lazy), laid-back (Lazy), coward (Lazy), freeloader (Lazy), himedere (Lazy), nemuidere (Lazy) · **Stance:** owes you · **Named:** yes
- **Took:** freeloader + nemuidere · **Persona:** “Drowsy freeloader”
- **Trade:** Quarry hauler · **Picks:** work ["Cooking"], battle ["Ranged"], room Rustic · **Speech:** slow, yawning, cheerful
- **Greeting:** “Hey. I'm Iska. I cook. Thanks for the wagon. Is that stew for me?”
- **Card line:** “Mm? Oh, I'm stirring. Slowly.” · **Remark:** “Is there more bread? Asking for me.”
- **Bio:** A quarry hauler who carried stone for years and now naps between jobs.

## p09 Umara: Proud, Kind (woman)

- **Inputs:** dragonkin woman, once a bandit; met as a wanderer who bought the whole room a round. Traits shown: Proud, Kind, Pessimist. Top skill: Mining; fighting style: Fire; knows Survival; fights with -; work deal Crafting, Intimidation, Mining, Athletics (pick 2); battle deal Magic, Ranged (pick 1).
- **Dealt:** smug tease (Proud), genius (Proud), chuunibyou (Proud), team mom (Kind), sweetheart (Kind), gentle giant (Kind) · **Stance:** sizing you up · **Named:** no
- **Took:** genius + team mom · **Persona:** “Genius team mom”
- **Trade:** Highway robber · **Picks:** work ["Intimidation","Athletics"], battle ["Ranged"], room Gothic · **Speech:** dry, gloomy, fussing
- **Greeting:** “Hello. I shoot a bow. I can scare people too. Will this pay, or go wrong?”
- **Card line:** “Check your boots. Wet feet will kill you.” · **Remark:** “Oh, it's raining. Of course it is.”
- **Bio:** A highway robber who fed her whole crew and always expected the worst.

## p10 Falk: Patient, Cruel (man)

- **Inputs:** human man, once a laborer; met as a hunter who barely looked up. Traits shown: Patient, Cruel. Top skill: Athletics; fighting style: none; knows Mining; fights with -; work deal Athletics, Crafting, Intimidation, Cooking, Survival, Tailoring (pick 3); battle deal - (pick 0).
- **Dealt:** sadist (Patient), paranoid (Patient), daddy (Patient), heartless sellsword (Cruel), bully (Cruel), two-faced (Cruel) · **Stance:** nowhere better to be · **Named:** yes
- **Took:** sadist · **Persona:** “Cruel sadist”
- **Trade:** Quarryman · **Picks:** work ["Crafting","Intimidation","Athletics"], battle null, room Ancient · **Speech:** slow, soft, mocking
- **Greeting:** “Well. Falk. I make tools and I'm good at scaring folk. Is the pay slow, or just late?”
- **Card line:** “Take your time. I'm in no hurry.” · **Remark:** “Rain again. Good. Nobody runs far.”
- **Bio:** A quarryman who spent years splitting stone and watching others struggle under the load.

## p11 Tova: Reckless, Gregarious (woman)

- **Inputs:** human woman, once a monk; met as a drifter at the back table. Traits shown: Reckless, Gregarious. Top skill: Animal Handling; fighting style: Holy; knows Animal Handling; fights with -; work deal Athletics, Nature (pick 1); battle deal Spirit, Magic (pick 1).
- **Dealt:** blood knight (Reckless), smug tease (Reckless), loose cannon (Reckless), tease (Gregarious), gyaru (Gregarious), queen bee (Gregarious) · **Stance:** strictly business · **Named:** no
- **Took:** blood knight + tease · **Persona:** “Teasing blood knight”
- **Trade:** Warrior monk · **Picks:** work ["Athletics"], battle ["Spirit"], room Martial · **Speech:** loud, teasing, eager
- **Greeting:** “Hey! I run fast and climb anything. Pay's good, right? Where's the fight?”
- **Card line:** “Just stretching. Wanna spar? I'll go easy.” · **Remark:** “Oh, stew again? Fine, I'm starving!”
- **Bio:** A warrior monk who left her quiet temple for louder, bloodier company.

## p12 Torrin: Quiet, Honest (man)

- **Inputs:** catfolk man, once a apprentice; met as a sellsword counting coins by the fire. Traits shown: Scarred, Quiet, Honest. Top skill: Athletics; fighting style: Weapon and shield; knows Athletics; fights with -; work deal Animal Handling, Nature (pick 1); battle deal Melee, Magic (pick 1).
- **Dealt:** cloudcuckoolander (Quiet), the stoic (Quiet), aloof prince (Quiet), himbo (Honest), mercenary professional (Honest), the reliable one (Honest) · **Stance:** sizing you up · **Named:** no
- **Took:** mercenary professional · **Persona:** “Quiet mercenary”
- **Trade:** Farrier's apprentice · **Picks:** work ["Animal Handling"], battle ["Melee"], room Medieval · **Speech:** quiet, blunt
- **Greeting:** “Hm. I calm horses. Do you pay before the fight or after?”
- **Card line:** “Hold still, girl. Nearly done.” · **Remark:** “Coin's coin. Soup's fine too.”
- **Bio:** A farrier's apprentice turned sellsword, scarred by a hard kick and a few bad contracts.

## p13 Noressa: Stubborn, Greedy (woman)

- **Inputs:** catfolk woman, once a witch; met as a fighter pulled from a burning wagon. Traits shown: Sharp-eyed, Stubborn, Greedy. Top skill: Cooking; fighting style: none; knows Intimidation; fights with -; work deal Negotiation, Crafting, Nature, Survival, Athletics, Cooking (pick 3); battle deal - (pick 0).
- **Dealt:** tomboy (Stubborn), miser (Stubborn), disciplinarian (Stubborn), ojou-sama (Greedy), rogue (Greedy), spoiled rich (Greedy) · **Stance:** strictly business · **Named:** yes
- **Took:** miser · **Persona:** “Greedy miser”
- **Trade:** Hedge witch · **Picks:** work ["Survival","Nature","Negotiation"], battle null, room Arabesque · **Speech:** blunt, stingy
- **Greeting:** “Hm. Noressa. I track, and I know plants. Is the pay before the fight or after?”
- **Card line:** “Counting coin. Mine, not yours.” · **Remark:** “Is that soup free?”
- **Bio:** A hedge witch who sold charms and curses by the coin.

## p14 Rufino: Fickle, Lustful (man)

- **Inputs:** catfolk man, once a merchant; met as a wanderer who bought the whole room a round. Traits shown: Scarred, Fickle, Lustful, Sanguine. Top skill: Smithing; fighting style: Draconic; knows Smithing; fights with -; work deal Negotiation, Intimidation (pick 1); battle deal Melee, Spirit (pick 1).
- **Dealt:** mood swinger (Fickle), doormat (Fickle), casanova (Fickle), narcissist (Lustful), kanedere (Lustful), lecher (Lustful) · **Stance:** heard you're hiring · **Named:** no
- **Took:** casanova · **Persona:** “Lustful casanova”
- **Trade:** Silk merchant · **Picks:** work ["Negotiation"], battle ["Melee"], room Arabesque · **Speech:** smooth, warm, teasing
- **Greeting:** “Hey, you. I do smithing and bargaining. Is that fire yours? Looks cozy.”
- **Card line:** “Just warming the forge. Join me?” · **Remark:** “Lovely evening for trouble, isn't it?”
- **Bio:** A silk merchant who sold cloth across three kingdoms and left behind a scar and a few broken hearts.

## p15 Sarel: Cynical, Diligent (woman)

- **Inputs:** catfolk woman, once a witch; met as a hunter who barely looked up. Traits shown: Scarred, Cynical, Diligent. Top skill: Nature; fighting style: Dark; knows Nature; fights with -; work deal Negotiation, Intimidation (pick 1); battle deal Magic, Melee (pick 1).
- **Dealt:** miser (Cynical), genius (Cynical), heartless sellsword (Cynical), by-the-book (Diligent), disciplinarian (Diligent), team mom (Diligent) · **Stance:** nowhere better to be · **Named:** yes
- **Took:** disciplinarian · **Persona:** “Cynical disciplinarian”
- **Trade:** Hedge witch · **Picks:** work ["Intimidation"], battle ["Magic"], room Ancient · **Speech:** stern, dry
- **Greeting:** “Well. I'm Sarel. I scare people and cast spells. Does the pay come on time?”
- **Card line:** “Eyes on your work, not mine.” · **Remark:** “Boots by the door. Every night.”
- **Bio:** A hedge witch who sold cures and curses to farm villages until the pyres came.

## p16 Bohdan: Chaste, Temperate (man)

- **Inputs:** human man, once a physician; met as a drifter at the back table. Traits shown: Scarred, Chaste, Temperate, Sanguine. Top skill: Nature; fighting style: none; knows Tailoring; fights with -; work deal Lore, Survival, Crafting, Mining, Athletics, Nature (pick 3); battle deal - (pick 0).
- **Dealt:** gentleman (Chaste), saint (Chaste), zealot (Chaste), daddy (Temperate), workaholic (Temperate), zen master (Temperate) · **Stance:** sizing you up · **Named:** no
- **Took:** saint · **Persona:** “Temperate saint”
- **Trade:** Field surgeon · **Picks:** work ["Nature","Lore","Crafting"], battle null, room Medieval · **Speech:** gentle, warm, dry humor
- **Greeting:** “Um, hello. I know herbs and mend wounds. Is that stew for everyone, or just you?”
- **Card line:** “Just boiling clean cloth. Care to hold this?” · **Remark:** “Ah, good bread. Better than camp porridge.”
- **Bio:** A scarred field surgeon who stitched soldiers through hard wars and kept his good cheer.

## p17 Dahlia: Deceitful, Brave (woman)

- **Inputs:** catfolk woman, once a mercenary; met as a sellsword counting coins by the fire. Traits shown: Fat, Deceitful, Brave. Top skill: Smithing; fighting style: Two-handed graceful; knows Doctor; fights with -; work deal Smithing, Crafting, Mining, Intimidation (pick 2); battle deal Melee, Ranged (pick 1).
- **Dealt:** queen bee (Deceitful), stepford smiler (Deceitful), femme fatale (Deceitful), crusader (Brave), hot-blooded (Brave), blood knight (Brave) · **Stance:** heard you're hiring · **Named:** yes
- **Took:** femme fatale + blood knight · **Persona:** “Femme fatale blood knight”
- **Trade:** Sellsword · **Picks:** work ["Smithing","Intimidation"], battle ["Melee"], room Arabesque · **Speech:** purring, sly, smooth
- **Greeting:** “Hello. Dahlia. I work a forge and I'm good at scaring folks. Does the pay come on time here?”
- **Card line:** “Oh, just counting. Care to guess how much?” · **Remark:** “Mm, more stew? Don't mind if I do.”
- **Bio:** A sellsword who fought for whoever paid best and counted every coin twice.

## p18 Nello: Kind, Lazy (man)

- **Inputs:** dragonkin man, once a apprentice; met as a fighter pulled from a burning wagon. Traits shown: Fat, Kind, Lazy, Pessimist. Top skill: Roguery; fighting style: Firearm; knows Crafting; fights with -; work deal Athletics, Roguery, Negotiation, Survival (pick 2); battle deal Ranged, Magic (pick 1).
- **Dealt:** deredere (Kind), delinquent (Kind), saint (Kind), nemuidere (Lazy), glutton (Lazy), lecher (Lazy) · **Stance:** sizing you up · **Named:** no
- **Took:** glutton · **Persona:** “Kind glutton”
- **Trade:** Alchemist apprentice · **Picks:** work ["Negotiation","Survival"], battle ["Magic"], room Ancient · **Speech:** slow, gloomy, gentle
- **Greeting:** “Hello. I mend things and I haggle. You look like trouble, though. Is there supper?”
- **Card line:** “Still mending. It'll probably break again.” · **Remark:** “Oh, good, bread. Is there more?”
- **Bio:** An alchemist's apprentice who mixed salves and tonics until his master's wagon burned.

## p19 Isryn: Wrathful, Zealous (woman)

- **Inputs:** elf woman, once a sailor; met as a wanderer who bought the whole room a round. Traits shown: Sharp-eyed, Wrathful, Zealous. Top skill: Nature; fighting style: none; knows Athletics; fights with -; work deal Survival, Tailoring, Negotiation, Nature, Mining, Cooking (pick 3); battle deal - (pick 0).
- **Dealt:** bully (Wrathful), vengeful (Wrathful), delinquent (Wrathful), yandere (Zealous), loyal retainer (Zealous), crusader (Zealous) · **Stance:** nowhere better to be · **Named:** yes
- **Took:** crusader · **Persona:** “Wrathful crusader”
- **Trade:** Masthead lookout · **Picks:** work ["Survival","Nature","Cooking"], battle null, room Elven · **Speech:** blunt, fierce, scornful
- **Greeting:** “Isryn. I read weather and tracks. Nothing better to do. Is that lot always this slow?”
- **Card line:** “Who moved my rope? Speak up.” · **Remark:** “Fish stew again? Fine. Pass it.”
- **Bio:** A masthead lookout who called reefs and raiders from the crow's nest.

## p20 Tomaris: Gregarious, Deceitful (man)

- **Inputs:** catfolk man, once a noble; met as a hunter who barely looked up. Traits shown: Weak, Gregarious, Deceitful. Top skill: Lore; fighting style: Single weapon; knows Lore; fights with -; work deal Nature, Negotiation (pick 1); battle deal Melee, Spirit (pick 1).
- **Dealt:** stepford smiler (Gregarious), tease (Gregarious), shameless flirt (Gregarious), secret pervert (Deceitful), braggart (Deceitful), casanova (Deceitful) · **Stance:** you need me · **Named:** no
- **Took:** braggart · **Persona:** “Friendly braggart”
- **Trade:** Viscount · **Picks:** work ["Negotiation"], battle ["Spirit"], room Arabesque · **Speech:** chatty, boastful, slick
- **Greeting:** “Hey, friend. I haggle better than anyone. You need me. Is that stew all you've got?”
- **Card line:** “Don't worry, I've got this. Mostly.” · **Remark:** “Oh, lovely, a fire! Finally, some civilization.”
- **Bio:** A viscount's son who talked his way through court until his debts and lies caught up with him.

## p21 Briggan: Proud, Cruel, Greedy (man)

- **Inputs:** wolfkin man, once a merchant; met as a drifter at the back table. Traits shown: Proud, Cruel, Greedy. Top skill: Cooking; fighting style: Unorthodox; knows Mining; fights with -; work deal Negotiation, Intimidation, Leadership, Cooking (pick 2); battle deal Magic, Ranged (pick 1).
- **Dealt:** showman (Proud), hinedere (Proud), sadist (Cruel), kamidere (Cruel), foodie (Greedy), spoiled rich (Greedy) · **Stance:** strictly business · **Named:** yes
- **Took:** kamidere · **Persona:** “Greedy kamidere”
- **Trade:** Salt merchant · **Picks:** work ["Negotiation","Intimidation"], battle ["Ranged"], room Rustic · **Speech:** cold, haughty, clipped
- **Greeting:** “Briggan. I negotiate. Is the pay good? These others look poor. Tell me terms.”
- **Card line:** “Checking on me? Make it quick.” · **Remark:** “Is this all the coin you have?”
- **Bio:** A salt merchant who grew rich selling to the desperate.

## p22 Golwen: Humble, Kind, Diligent (woman)

- **Inputs:** elf woman, once a priest; met as a sellsword counting coins by the fire. Traits shown: Humble, Kind, Diligent, Pessimist. Top skill: Roguery; fighting style: none; knows Survival; fights with -; work deal Roguery, Nature, Mining, Tailoring, Negotiation, Intimidation (pick 3); battle deal - (pick 0).
- **Dealt:** by-the-book (Humble), shundere (Humble), deredere (Kind), rogue (Kind), disciplinarian (Diligent), workaholic (Diligent) · **Stance:** heard you're hiring · **Named:** yes
- **Took:** shundere + workaholic · **Persona:** “Gloomy workaholic”
- **Trade:** Grove priest · **Picks:** work ["Nature","Tailoring","Negotiation"], battle null, room Elven · **Speech:** quiet, gentle, gloomy
- **Greeting:** “Hello. I'm Golwen. I work with plants and weather. Is there enough food? Probably not.”
- **Card line:** “Oh, it's you. Is something wrong?” · **Remark:** “Rain again. Well, it was bound to.”
- **Bio:** A grove priest who tended a forest shrine until it fell silent.

## p23 Kaelis: Brave, Reckless, Lustful (man)

- **Inputs:** elf man, once a wizard; met as a fighter pulled from a burning wagon. Traits shown: Skinny, Scarred, Brave, Reckless, Lustful. Top skill: Athletics; fighting style: Beast form; knows Athletics; fights with -; work deal Smithing, Cooking, Survival, Tailoring (pick 2); battle deal Melee, Magic (pick 1).
- **Dealt:** tough survivor (Brave), knight in shining armor (Brave), klutz (Reckless), masochist (Reckless), bad boy (Lustful), narcissist (Lustful) · **Stance:** nowhere better to be · **Named:** no
- **Took:** knight in shining armor + bad boy · **Persona:** “Bad boy knight”
- **Trade:** Fire wizard · **Picks:** work ["Survival","Cooking"], battle ["Magic"], room Elven · **Speech:** cocky, teasing, bold
- **Greeting:** “Hey there. I track and I cook. Nothing better to do. Got any wine?”
- **Card line:** “Just burning the onions. On purpose, mostly.” · **Remark:** “Is there wine, or just water?”
- **Bio:** A fire wizard turned wanderer, scarred by his own flames and still running toward every blaze.

## p24 Wirka: Craven, Quiet, Honest (woman)

- **Inputs:** orc woman, once a monk; met as a wanderer who bought the whole room a round. Traits shown: Sharp-eyed, Craven, Quiet, Honest. Top skill: Animal Handling; fighting style: Unarmed; knows Animal Handling; fights with -; work deal Negotiation, Crafting (pick 1); battle deal Ranged, Melee (pick 1).
- **Dealt:** rookie (Craven), dandere (Craven), shundere (Quiet), kuudere (Quiet), workaholic (Honest), innocent (Honest) · **Stance:** eager · **Named:** yes
- **Took:** dandere · **Persona:** “Honest dandere”
- **Trade:** Shepherd monk · **Picks:** work ["Crafting"], battle ["Melee"], room Japanese · **Speech:** soft, few words, honest
- **Greeting:** “Well... I'm Wirka. I mend things. Is the pay weekly? I hope you'll take me.”
- **Card line:** “Just mending this strap. Want it tighter?” · **Remark:** “Bread's fresh. I checked twice.”
- **Bio:** A shepherd monk who calmed temple beasts on high slopes until she left the cloister.

## p25 Tavik: Calm, Patient, Cynical (man)

- **Inputs:** wolfkin man, once a hunter; met as a hunter who barely looked up. Traits shown: Skinny, Calm, Patient, Cynical, Pessimist. Top skill: Athletics; fighting style: none; knows Survival; fights with -; work deal Mining, Negotiation, Intimidation, Cooking, Crafting, Athletics (pick 3); battle deal - (pick 0).
- **Dealt:** kuudere (Calm), manipulator (Calm), gentle giant (Patient), vengeful (Patient), cynic (Cynical), deadpan snarker (Cynical) · **Stance:** heard you're hiring · **Named:** no
- **Took:** cynic · **Persona:** “Calm cynic”
- **Trade:** Trapper · **Picks:** work ["Crafting","Cooking","Athletics"], battle null, room Rustic · **Speech:** dry, flat, quiet
- **Greeting:** “Heard you need people. I cook, I mend things. Stew's probably cold, right?”
- **Card line:** “Checking the snares. They'll be empty.” · **Remark:** “Stew again. Fine. Could be worse.”
- **Bio:** A lean wolfkin trapper who waited out cold woods for thin catches.

## p26 Selka: Stubborn, Zealous, Chaste (woman)

- **Inputs:** wolfkin woman, once a officer; met as a drifter at the back table. Traits shown: Stubborn, Zealous, Chaste, Pessimist. Top skill: Leadership; fighting style: Single weapon; knows Leadership; fights with -; work deal Lore, Nature (pick 1); battle deal Melee, Magic (pick 1).
- **Dealt:** honor-bound (Stubborn), sourpuss (Stubborn), crusader (Zealous), knight templar (Zealous), zen master (Chaste), zealot (Chaste) · **Stance:** you need me · **Named:** yes
- **Took:** honor-bound · **Persona:** “Zealous honor-bound”
- **Trade:** Garrison captain · **Picks:** work ["Lore"], battle ["Melee"], room Gothic · **Speech:** blunt, grim, stern
- **Greeting:** “Selka. I read old writing and I lead. That tent will leak. You need me.”
- **Card line:** “Checking the watch list. It's wrong.” · **Remark:** “Rain by dusk. It always is.”
- **Bio:** A garrison captain who held a lost fort and kept her oath.

## p27 Stovik: Fickle, Gregarious, Temperate (man)

- **Inputs:** orc man, once a knight; met as a sellsword counting coins by the fire. Traits shown: Sharp-eyed, Fickle, Gregarious, Temperate. Top skill: Doctor; fighting style: Holy; knows Doctor; fights with -; work deal Tailoring, Nature (pick 1); battle deal Spirit, Ranged (pick 1).
- **Dealt:** cloudcuckoolander (Fickle), trickster (Fickle), nerd (Gregarious), smooth talker (Gregarious), consummate professional (Temperate), gentleman (Temperate) · **Stance:** you need me · **Named:** no
- **Took:** trickster + gentleman · **Persona:** “Gentleman trickster”
- **Trade:** Knight Errant · **Picks:** work ["Nature"], battle ["Ranged"], room Martial · **Speech:** polite, teasing, chatty
- **Greeting:** “Well, well. The boss. I shoot and I read weather. You need me, so pay well?”
- **Card line:** “Watching the clouds. Rain by dusk, I'd say.” · **Remark:** “Pardon me, is that stew for sharing?”
- **Bio:** A former knight errant who rode the roads for lords and now sells his bow.

## p28 Darga: Wrathful, Deceitful, Lazy (woman)

- **Inputs:** orc woman, once a farmer; met as a fighter pulled from a burning wagon. Traits shown: Tall, Sharp-eyed, Wrathful, Deceitful, Lazy. Top skill: Leadership; fighting style: none; knows Leadership; fights with -; work deal Crafting, Cooking, Intimidation, Nature (pick 2); battle deal - (pick 0).
- **Dealt:** tsundere (Wrathful), delinquent (Wrathful), mysterious (Deceitful), femme fatale (Deceitful), yottadere (Lazy), coward (Lazy) · **Stance:** owes you · **Named:** yes
- **Took:** delinquent · **Persona:** “Lazy delinquent”
- **Trade:** Wheat farmer · **Picks:** work ["Nature","Intimidation"], battle null, room Medieval · **Speech:** gruff, sly, drawling
- **Greeting:** “Well. I'm Darga. I know plants. I scare people too. I owe you, so... is the bed soft?”
- **Card line:** “Watching the garden? Rain does the work.” · **Remark:** “Fine bread. Bit burnt, though.”
- **Bio:** A tall wheat farmer who kept her fields by scaring off thieves, until the fire.

## p29 Yarrow: Kind, Cynical, Fickle (man)

- **Inputs:** elf man, once a hunter; met as a wanderer who bought the whole room a round. Traits shown: Clumsy, Kind, Cynical, Fickle. Top skill: Animal Handling; fighting style: Unarmed; knows Animal Handling; fights with -; work deal Intimidation, Doctor, Negotiation, Survival (pick 2); battle deal Spirit, Melee (pick 1).
- **Dealt:** saint (Kind), gentle giant (Kind), hinedere (Cynical), cynic (Cynical), nervous wreck (Fickle), casanova (Fickle) · **Stance:** trial run · **Named:** no
- **Took:** saint + cynic · **Persona:** “Saintly cynic”
- **Trade:** Stag hunter · **Picks:** work ["Survival","Doctor"], battle ["Spirit"], room Elven · **Speech:** dry, gentle, wavering
- **Greeting:** “Um, I track. I patch wounds. That stew smells fine. Probably. I'll stay and see.”
- **Card line:** “Oh, it's you. Checking up on me?” · **Remark:** “Soup again. Well, it's warm, at least.”
- **Bio:** An elf stag hunter who tracked deer for years and still trips over roots.

## p30 Sarka: Proud, Quiet, Diligent (woman)

- **Inputs:** dragonkin woman, once a thug; met as a hunter who barely looked up. Traits shown: Fat, Scarred, Proud, Quiet, Diligent. Top skill: Doctor; fighting style: Dark; knows Doctor; fights with -; work deal Cooking, Mining (pick 1); battle deal Ranged, Magic (pick 1).
- **Dealt:** ice queen (Proud), ojou-sama (Proud), kuudere (Quiet), cloudcuckoolander (Quiet), obsessive (Diligent), workaholic (Diligent) · **Stance:** heard you're hiring · **Named:** yes
- **Took:** workaholic · **Persona:** “Proud workaholic”
- **Trade:** Debt collector · **Picks:** work ["Mining"], battle ["Ranged"], room Medieval · **Speech:** quiet, proud, steady
- **Greeting:** “Hello. Sarka. I dig. I heard you need hands. Where's the rock?”
- **Card line:** “Stand back. Rock won't move itself.” · **Remark:** “Good rock today. Hard and honest.”
- **Bio:** A debt collector who leaned on late payers.
