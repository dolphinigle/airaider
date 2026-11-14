# E-0215 Persona round 6 (Sonnet stand-in, D-0622)

Thirty recruits (mercs, no captives): 8 of one personality trait, 12 of two, 10 of three, both genders, all 24 traits. Summary table first, then each recruit in full: the engine's inputs (the six dealt archetypes with the trait that dealt each) and every field the call wrote, as the game's check kept it. Fallback: the Persona with the AI off.

| id | traits | gender | took | Persona | ok (arch / persona) | fallback |
|---|---|---|---|---|---|---|
| p01 | Brave | man | tough survivor + knight in shining armor | Unbothered noble | yes / yes | Boisterous bruiser |
| p02 | Craven | woman | opportunist + superstitious | Superstitious opportunist | yes / yes | Smug |
| p03 | Calm | man | saint + jaded | Weary shepherd | yes / yes | Manipulator |
| p04 | Wrathful | woman | bully + mood swinger | Pushy mood swinger | yes / yes | Jerk |
| p05 | Humble | man | dandere | Dandere | yes / yes | Shundere |
| p06 | Lustful | woman | lecher + masochist | Gloomy lecherous masochist | yes / yes | Lecher |
| p07 | Zealous | man | knight templar + nerd | Righteous nerd | yes / yes | Knight templar |
| p08 | Lazy | woman | freeloader + coward | Skittish freeloader | yes / yes | Spoiled rich |
| p09 | Proud, Kind | woman | team mom + chuunibyou | Grand mother hen | yes / yes | Smug tease |
| p10 | Patient, Cruel | man | sadist | Sadist | yes / yes | Sadist |
| p11 | Reckless, Gregarious | woman | blood knight + tease | Teasing blood knight | yes / yes | Blood knight |
| p12 | Quiet, Honest | man | the stoic + mercenary professional | Stoic professional | yes / yes | Cloudcuckoolander |
| p13 | Stubborn, Greedy | woman | miser + ojou-sama | Haughty miser | yes / yes | Tomboy |
| p14 | Fickle, Lustful | man | kanedere + lecher | Greedy lecher | yes / yes | Mood swinger |
| p15 | Cynical, Diligent | woman | miser + disciplinarian | Stingy taskmaster | yes / yes | Miser |
| p16 | Chaste, Temperate | man | gentleman + zen master | Courteous zen | yes / yes | Gentleman |
| p17 | Deceitful, Brave | woman | femme fatale + blood knight | Smooth brawler | yes / yes | Queen bee |
| p18 | Kind, Lazy | man | saint + glutton | Gloomy saint | yes / yes | Deredere |
| p19 | Wrathful, Zealous | woman | vengeful + crusader | Vengeful crusader | yes / yes | Bully |
| p20 | Gregarious, Deceitful | man | stepford smiler + braggart | Bright braggart | yes / yes | Stepford smiler |
| p21 | Proud, Cruel, Greedy | man | hinedere + sadist | Haughty sadist | yes / yes | Showman |
| p22 | Humble, Kind, Diligent | woman | shundere + workaholic | Weary hard worker | yes / yes | By-the-book |
| p23 | Brave, Reckless, Lustful | man | bad boy + knight in shining armor | Cocky knight | yes / yes | Tough survivor |
| p24 | Craven, Quiet, Honest | woman | dandere | Dandere | yes / yes | Rookie |
| p25 | Calm, Patient, Cynical | man | cynic | Cynic | yes / yes | Kuudere |
| p26 | Stubborn, Zealous, Chaste | woman | zealot + sourpuss | Sour zealot | yes / yes | Honor-bound |
| p27 | Fickle, Gregarious, Temperate | man | smooth talker + cloudcuckoolander | Dreamy dealer | yes / yes | Cloudcuckoolander |
| p28 | Wrathful, Deceitful, Lazy | woman | delinquent + femme fatale | Idle charmer | yes / yes | Tsundere |
| p29 | Kind, Cynical, Fickle | man | gentle giant + cynic | Soft cynic | yes / yes | Saint |
| p30 | Proud, Quiet, Diligent | woman | kuudere + workaholic | Aloof workaholic | yes / yes | Ice queen |

| id | Persona | speech | named | greeting | card line | copy run |
|---|---|---|---|---|---|---|
| p01 | Unbothered noble | dry, steady, plain | yes | “I'm Kyren. I track and I read weather. Who needs protecting around here? Not me.” | “Who needs protecting today? Not me.” | 2 |
| p02 | Superstitious opportunist | gruff, jumpy | yes | “I'm Harka. I mend blades. Who's winning this war, Sparrow? Say it's us.” | “Tell me we're winning. Knock wood.” | 1 |
| p03 | Weary shepherd | calm, quiet, tired | no | “I fight up close, and I cook. You pulled me out of that fire. Are you hurt?” | “Leader. Sit if you like. How are you?” | 1 |
| p04 | Pushy mood swinger | loud, pushy, quick to sulk | yes | “Vesna. I sew and dye. You look soft. Want me or what?” | “You want me or what, boss?” | 1 |
| p05 | Dandere | quiet, gentle, humble | no | “... Rovak. I tend crops and sheep. Do you have any animals here?” | “... Oh. Leader. Everything's fine here.” | 1 |
| p06 | Gloomy lecherous masochist | gloomy, flirty, rough | yes | “Olgra. I mend rope and sail. You've got good arms. Shame it'll end badly.” | “Oh, it's you. Nice arms. Won't last.” | 1 |
| p07 | Righteous nerd | earnest, fast, firm | no | “I make blades and mend armor. Tell me, friend, do you fight on the right side?” | “Good, you're here! Is our cause still just?” | 1 |
| p08 | Skittish freeloader | lazy, nervous, mumbling | yes | “Isra. I cook. Is it dangerous out there, or can I sit?” | “Oh, it's you. Is there lunch?” | 1 |
| p09 | Grand mother hen | grand, fussy, gloomy | no | “I'm Umara, Queen of the Road. I track. Have you eaten? This will go badly.” | “Sit up, Chief. Have you eaten today?” | 1 |
| p10 | Sadist | calm, soft, amused | yes | “I'm Faren. I hunt. Careful on that path, friend. It's very slick today.” | “Oh, it's you. Watch the loose stones.” | 1 |
| p11 | Teasing blood knight | loud, cheerful, teasing | no | “I'm Tola. I fight with my fists. Is that your hair, or a nest?” | “Boss! Got a fight for me yet?” | 1 |
| p12 | Stoic professional | quiet, flat, honest | no | “I shoe horses. I fight for pay. I won't lie to you. What's the job?” | “Horses are fed. Nothing else to report.” | 1 |
| p13 | Haughty miser | curt, haughty, haggling | yes | “I'm Noira. I brew potions. Ohoho, you pulled me out, so what will you pay me?” | “Mind the rug. It cost plenty.” | 1 |
| p14 | Greedy lecher | warm, cheeky, flirty | no | “I work the forge. Tell me, friend, is that purse as heavy as your arms look?” | “Well, look who came by. Strong as ever.” | 1 |
| p15 | Stingy taskmaster | curt, dry, grumbling | yes | “Sable. I brew potions. Wipe your boots. What does it pay?” | “Mud on your boots. Wipe them.” | 2 |
| p16 | Courteous zen | calm, warm, unhurried | no | “I stitch wounds and mend cloth. Good day. How are you keeping?” | “Good day. Sit a moment and breathe.” | 1 |
| p17 | Smooth brawler | smooth, sly, teasing | yes | “I'm Dasha. I fix things. Darling, you look like you pay well.” | “Darling, what can I do for you?” | 1 |
| p18 | Gloomy saint | soft, gloomy, sighing | no | “I mend glass and pots. Bless you. Is there food before this all falls apart?” | “Bless you. Sit, rest. It won't last.” | 1 |
| p19 | Vengeful crusader | low, fierce, devout | yes | “Isaviel. I track. Tell me who wronged you, and I'll remember it too.” | “Leader. Good. I was about to pray.” | 1 |
| p20 | Bright braggart | bright, fast, boastful | no | “I strike deals. Don't worry, I never lie. Nice cloak, by the way.” | “Chief! Everything's fine, you're lucky I'm here!” | 1 |
| p21 | Haughty sadist | cold, calm, scornful | yes | “Brigan. I bargain. Hm. You look like you pay full price for everything.” | “Hm. It's you. Try not to trip.” | 1 |
| p22 | Weary hard worker | soft, tired, earnest | yes | “I'm Golwen. I tend the sick. Someone here will get hurt, I'm sure.” | “Something will go wrong, but I'm ready.” | 1 |
| p23 | Cocky knight | cocky, warm, teasing | no | “I cook and I forge. Are you the rules type? I hope not.” | “Come to watch me burn something?” | 1 |
| p24 | Dandere | soft, hesitant, honest | yes | “... Wilga. I calm animals. Please don't shout near the horses. They notice everything.” | “... Oh. It's you. Is something wrong?” | 1 |
| p25 | Cynic | dry, calm, doubtful | no | “I set traps. Name's Tavik. So what's the catch with this place?” | “Leader. Something wrong, or just checking?” | 1 |
| p26 | Sour zealot | grim, stubborn, devout | yes | “Selka. I hold a line. Do you pray? It will end badly anyway.” | “Come to pray, or to bring bad news?” | 1 |
| p27 | Dreamy dealer | friendly, easygoing, wandering | no | “Stogar. I shoot a bow. Friend, that's a fine coat. Where did you get it?” | “Friend, sit down. I've got a deal for you.” | 1 |
| p28 | Idle charmer | slow, sly, bored | yes | “Dagra. I scare folks. Thanks for the pull, darling. What can you do for me?” | “Yeah, darling. What do you want now?” | 2 |
| p29 | Soft cynic | soft, dry, hesitant | no | “I track game. Sorry, did I step on you? What's the catch here?” | “Oh, it's you. Mind the rug.” | 1 |
| p30 | Aloof workaholic | flat, brief, steady | yes | “Sabra. I cook. You eat enough, or should I make more?” | “Leader. Got work for me?” | 1 |

## p01 Kyren: Brave (man)

- **Inputs:** elf man, once a wizard; met as a drifter at the back table. Traits shown: Brave. Top skill: Survival; fighting style: none; knows Intimidation; fights with -; work deal Leadership, Survival, Cooking, Animal Handling, Nature, Mining (pick 3); battle deal - (pick 0).
- **Dealt:** boisterous bruiser (Brave), tough survivor (Brave), big brother (Brave), knight in shining armor (Brave), crusader (Brave), cool guy (Brave) · **Named:** yes
- **Examples dealt:** Gyaru blood knight: “Heyyy, I'm Tora! I do holy magic. Like, the hitting kind. We fighting soon?” · Sadistic heartless sellsword: “I'm strong and I don't mind hurting people. Day rate, up front.” · Diligent ice queen: “Hold still. Don't thank me.”
- **Took:** tough survivor + knight in shining armor · **Persona:** “Unbothered noble”
- **Trade:** Storm wizard · **Picks:** work ["Survival","Nature","Animal Handling"], battle null, room Elven · **Speech:** dry, steady, plain
- **Greeting:** “I'm Kyren. I track and I read weather. Who needs protecting around here? Not me.”
- **Card line:** “Who needs protecting today? Not me.” · **Remark:** “Rain by dusk. I can smell it.”
- **Bio:** A storm wizard who called down lightning for a lord, then drifted from tavern to tavern.

## p02 Harka: Craven (woman)

- **Inputs:** wolfkin woman, once a artisan; met as a sellsword counting coins by the fire. Traits shown: Tough, Craven. Quirk: gives everyone a nickname. Top skill: Animal Handling; fighting style: Holy; knows Athletics; fights with -; work deal Animal Handling, Smithing, Survival, Intimidation (pick 2); battle deal Spirit, Ranged (pick 1).
- **Dealt:** smug (Craven), recluse (Craven), dandere (Craven), flatterer (Craven), superstitious (Craven), opportunist (Craven) · **Named:** yes
- **Examples dealt:** Deredere glutton: “You saved me! Thank you! I'm Nello. I mix potions. Are you hungry? I'm starving.” · Vengeful crusader: “I was a ship's lookout. I've got good eyes. So who do you lot fight?” · Diligent ice queen: “Hold still. Don't thank me.”
- **Took:** opportunist + superstitious · **Persona:** “Superstitious opportunist”
- **Trade:** Blacksmith · **Picks:** work ["Smithing","Survival"], battle ["Ranged"], room Tribal · **Speech:** gruff, jumpy
- **Greeting:** “I'm Harka. I mend blades. Who's winning this war, Sparrow? Say it's us.”
- **Card line:** “Tell me we're winning. Knock wood.” · **Remark:** “Easy on the whetstone, Sparks. Bad luck, that.”
- **Bio:** A blacksmith from a hill clan who ran when the forges burned and now sells her strength.

## p03 Lucan: Calm (man)

- **Inputs:** wolfkin man, once a mercenary; met as a fighter pulled from a burning wagon. Traits shown: Calm. Top skill: Smithing; fighting style: Crossbow; knows Nature; fights with -; work deal Athletics, Smithing, Intimidation, Mining, Cooking, Tailoring (pick 3); battle deal Melee, Ranged (pick 1).
- **Dealt:** manipulator (Calm), deadpan snarker (Calm), saint (Calm), sweetheart (Calm), kuudere (Calm), jaded (Calm) · **Named:** no
- **Examples dealt:** Honest dandere: “...Hi. Wirka. I'm good with animals. I don't talk much.” · Gentleman trickster: “Good day! I hear you're hiring. I'm Stovar. Archer, and a bit of a doctor.” · Diligent ice queen: “Hold still. Don't thank me.”
- **Took:** saint + jaded · **Persona:** “Weary shepherd”
- **Trade:** Sellsword Vanguard · **Picks:** work ["Athletics","Intimidation","Cooking"], battle ["Melee"], room Tribal · **Speech:** calm, quiet, tired
- **Greeting:** “I fight up close, and I cook. You pulled me out of that fire. Are you hurt?”
- **Card line:** “Leader. Sit if you like. How are you?” · **Remark:** “Seen worse storms. This one will pass.”
- **Bio:** A wolfkin sellsword who held the front line for coin, then walked away from the wars.

## p04 Vesna: Wrathful (woman)

- **Inputs:** human woman, once a apprentice; met as a wanderer who bought the whole room a round. Traits shown: Dim, Very Beautiful, Wrathful. Top skill: Alchemy; fighting style: none; knows Alchemy; fights with -; work deal Tailoring, Intimidation, Mining, Negotiation (pick 2); battle deal - (pick 0).
- **Dealt:** jerk (Wrathful), bully (Wrathful), grump (Wrathful), paper tiger (Wrathful), mood swinger (Wrathful), loose cannon (Wrathful) · **Named:** yes
- **Examples dealt:** Friendly farmer: “Name's Erik. Hear ya looking for someone good with plants?” · Braggart tease: “Tobin! I'm kind of a big deal in spices. I read a lot, too. You're lucky I'm here.” · Tough survivor: “Rain's coming. I'd bring the washing in.”
- **Took:** bully + mood swinger · **Persona:** “Pushy mood swinger”
- **Trade:** Dyer's apprentice · **Picks:** work ["Tailoring","Intimidation"], battle null, room Classical · **Speech:** loud, pushy, quick to sulk
- **Greeting:** “Vesna. I sew and dye. You look soft. Want me or what?”
- **Card line:** “You want me or what, boss?” · **Remark:** “Best weather ever! No, worst. Too wet.”
- **Bio:** A dyer's apprentice who stirred vats by day and fled the shop after a bitter row.

## p05 Rovak: Humble (man)

- **Inputs:** orc man, once a farmer; met as a hunter who barely looked up. Traits shown: Very Handsome, Scarred, Humble. Top skill: Mining; fighting style: Frost; knows Crafting; fights with -; work deal Mining, Nature (pick 1); battle deal Spirit, Magic (pick 1).
- **Dealt:** shundere (Humble), flatterer (Humble), dandere (Humble), by-the-book (Humble), shrinking violet (Humble), innocent (Humble) · **Named:** no
- **Examples dealt:** Diligent ice queen: “Sarveth. I set bones. I don't do small talk. What's the rate?” · Stoic himbo: “Uh, hi. Torren. I'm good with a shield. That's about it.” · Sleepy freeloader: “Mm... is it lunch yet?”
- **Took:** dandere · **Persona:** “Dandere”
- **Trade:** Sheep farmer · **Picks:** work ["Nature"], battle ["Spirit"], room Medieval · **Speech:** quiet, gentle, humble
- **Greeting:** “... Rovak. I tend crops and sheep. Do you have any animals here?”
- **Card line:** “... Oh. Leader. Everything's fine here.” · **Remark:** “... Rain's coming. Smells like wet earth.”
- **Bio:** A sheep farmer who kept his flock through hard winters and wolves, and has the scars to show it.

## p06 Olgra: Lustful (woman)

- **Inputs:** orc woman, once a sailor; met as a drifter at the back table. Traits shown: Lustful, Pessimist. Top skill: Crafting; fighting style: Dark; knows Smithing; fights with -; work deal Athletics, Animal Handling, Mining, Crafting (pick 2); battle deal Magic, Melee (pick 1).
- **Dealt:** lecher (Lustful), onee-san (Lustful), casanova (Lustful), masochist (Lustful), yandere (Lustful), kanedere (Lustful) · **Named:** yes
- **Examples dealt:** Friendly farmer: “Name's Erik. Hear ya looking for someone good with plants?” · Diligent ice queen: “Sarveth. I set bones. I don't do small talk. What's the rate?” · Diligent ice queen: “Hold still. Don't thank me.”
- **Took:** lecher + masochist · **Persona:** “Gloomy lecherous masochist”
- **Trade:** Ship's rigger · **Picks:** work ["Athletics","Crafting"], battle ["Melee"], room Martial · **Speech:** gloomy, flirty, rough
- **Greeting:** “Olgra. I mend rope and sail. You've got good arms. Shame it'll end badly.”
- **Card line:** “Oh, it's you. Nice arms. Won't last.” · **Remark:** “Rain's coming. It always is.”
- **Bio:** A former ship's rigger who climbed storm masts for years and still expects the worst.

## p07 Yavor: Zealous (man)

- **Inputs:** dragonkin man, once a artisan; met as a sellsword counting coins by the fire. Traits shown: Zealous, Optimist. Top skill: Mining; fighting style: none; knows Mining; fights with -; work deal Leadership, Cooking, Survival, Crafting (pick 2); battle deal - (pick 0).
- **Dealt:** knight templar (Zealous), kamidere (Zealous), chuunibyou (Zealous), nerd (Zealous), yandere (Zealous), mad scientist (Zealous) · **Named:** no
- **Examples dealt:** Lazy delinquent: “Yeah, I raised hogs. I can boss people around. I'm not lifting stuff, though.” · Cynical saint: “I look after animals, and people. Your lot look like they need it.” · Gentleman trickster: “Good morning, captain! Don't look in your hat.”
- **Took:** knight templar + nerd · **Persona:** “Righteous nerd”
- **Trade:** Bladesmith · **Picks:** work ["Crafting","Leadership"], battle null, room Rustic · **Speech:** earnest, fast, firm
- **Greeting:** “I make blades and mend armor. Tell me, friend, do you fight on the right side?”
- **Card line:** “Good, you're here! Is our cause still just?” · **Remark:** “This steel takes a fine edge, you know.”
- **Bio:** A bladesmith who forged swords for a temple guard and swore every blade would serve a just cause.

## p08 Isra: Lazy (woman)

- **Inputs:** dragonkin woman, once a laborer; met as a fighter pulled from a burning wagon. Traits shown: Lazy. Top skill: Artistry; fighting style: Crossbow; knows Artistry; fights with -; work deal Nature, Cooking (pick 1); battle deal Spirit, Ranged (pick 1).
- **Dealt:** spoiled rich (Lazy), laid-back (Lazy), coward (Lazy), freeloader (Lazy), himedere (Lazy), nemuidere (Lazy) · **Named:** yes
- **Examples dealt:** Friendly farmer: “Name's Erik. Hear ya looking for someone good with plants?” · Diligent ice queen: “Sarveth. I set bones. I don't do small talk. What's the rate?” · Tough survivor: “Rain's coming. I'd bring the washing in.”
- **Took:** freeloader + coward · **Persona:** “Skittish freeloader”
- **Trade:** Brick hauler · **Picks:** work ["Cooking"], battle ["Ranged"], room Rustic · **Speech:** lazy, nervous, mumbling
- **Greeting:** “Isra. I cook. Is it dangerous out there, or can I sit?”
- **Card line:** “Oh, it's you. Is there lunch?” · **Remark:** “That cart looks heavy. Glad it's not mine.”
- **Bio:** A dragonkin brick hauler who carried loads for coin and slipped off whenever the foreman looked away.

## p09 Umara: Proud, Kind (woman)

- **Inputs:** dragonkin woman, once a bandit; met as a wanderer who bought the whole room a round. Traits shown: Proud, Kind, Pessimist. Top skill: Mining; fighting style: Fire; knows Survival; fights with -; work deal Crafting, Intimidation, Mining, Athletics (pick 2); battle deal Magic, Ranged (pick 1).
- **Dealt:** smug tease (Proud), genius (Proud), chuunibyou (Proud), team mom (Kind), sweetheart (Kind), gentle giant (Kind) · **Named:** no
- **Examples dealt:** Deredere glutton: “You saved me! Thank you! I'm Nello. I mix potions. Are you hungry? I'm starving.” · Vengeful crusader: “I was a ship's lookout. I've got good eyes. So who do you lot fight?” · Smug opportunist: “Hey, Chief. Anyone paying more than you?”
- **Took:** team mom + chuunibyou · **Persona:** “Grand mother hen”
- **Trade:** Highway robber · **Picks:** work ["Intimidation","Athletics"], battle ["Ranged"], room Rustic · **Speech:** grand, fussy, gloomy
- **Greeting:** “I'm Umara, Queen of the Road. I track. Have you eaten? This will go badly.”
- **Card line:** “Sit up, Chief. Have you eaten today?” · **Remark:** “Rain's coming. It always ruins everything.”
- **Bio:** A dragonkin highway robber who ruled the old trade road until her crew scattered.

## p10 Faren: Patient, Cruel (man)

- **Inputs:** human man, once a laborer; met as a hunter who barely looked up. Traits shown: Patient, Cruel. Top skill: Athletics; fighting style: none; knows Mining; fights with -; work deal Athletics, Crafting, Intimidation, Cooking, Survival, Tailoring (pick 3); battle deal - (pick 0).
- **Dealt:** sadist (Patient), paranoid (Patient), daddy (Patient), heartless sellsword (Cruel), bully (Cruel), two-faced (Cruel) · **Named:** yes
- **Examples dealt:** Handsome shrinking violet: “Oh! Um, hi. I'm Rolgar. I'm okay at digging. Is... is that useful?” · Gyaru blood knight: “Heyyy, I'm Tora! I do holy magic. Like, the hitting kind. We fighting soon?” · Stoic himbo: “Fed the horses. Should I feed them again?”
- **Took:** sadist · **Persona:** “Sadist”
- **Trade:** Quarryman · **Picks:** work ["Survival","Intimidation","Crafting"], battle null, room Ancient · **Speech:** calm, soft, amused
- **Greeting:** “I'm Faren. I hunt. Careful on that path, friend. It's very slick today.”
- **Card line:** “Oh, it's you. Watch the loose stones.” · **Remark:** “Rain's coming. Someone will slip. Lovely.”
- **Bio:** A quarryman who spent years cutting stone and quietly watching other men slip.

## p11 Tola: Reckless, Gregarious (woman)

- **Inputs:** human woman, once a monk; met as a drifter at the back table. Traits shown: Reckless, Gregarious. Top skill: Animal Handling; fighting style: Holy; knows Animal Handling; fights with -; work deal Athletics, Nature (pick 1); battle deal Spirit, Magic (pick 1).
- **Dealt:** blood knight (Reckless), smug tease (Reckless), loose cannon (Reckless), tease (Gregarious), gyaru (Gregarious), queen bee (Gregarious) · **Named:** no
- **Examples dealt:** Stoic himbo: “Uh, hi. Torren. I'm good with a shield. That's about it.” · Sharp-eyed miser: “I'm Nolwen. I cook. What's the pay? No, tell me now.” · Diligent ice queen: “Hold still. Don't thank me.”
- **Took:** blood knight + tease · **Persona:** “Teasing blood knight”
- **Trade:** Mountain monk · **Picks:** work ["Athletics"], battle ["Spirit"], room Martial · **Speech:** loud, cheerful, teasing
- **Greeting:** “I'm Tola. I fight with my fists. Is that your hair, or a nest?”
- **Card line:** “Boss! Got a fight for me yet?” · **Remark:** “That soup smells great. Save me some.”
- **Bio:** A mountain monk who left the temple after too many quiet years and too few fights.

## p12 Torvin: Quiet, Honest (man)

- **Inputs:** catfolk man, once a apprentice; met as a sellsword counting coins by the fire. Traits shown: Scarred, Quiet, Honest. Top skill: Athletics; fighting style: Weapon and shield; knows Athletics; fights with -; work deal Animal Handling, Nature (pick 1); battle deal Melee, Magic (pick 1).
- **Dealt:** cloudcuckoolander (Quiet), the stoic (Quiet), aloof prince (Quiet), himbo (Honest), mercenary professional (Honest), the reliable one (Honest) · **Named:** no
- **Examples dealt:** Hinedere foodie: “Hm. So you're the boss. I shoot, and I cook better than whoever feeds you now.” · Shundere rogue: “Hello... I heard you need people. I was a priest. I know herbs, and I can sew.” · Diligent ice queen: “Hold still. Don't thank me.”
- **Took:** the stoic + mercenary professional · **Persona:** “Stoic professional”
- **Trade:** Farrier · **Picks:** work ["Animal Handling"], battle ["Melee"], room Medieval · **Speech:** quiet, flat, honest
- **Greeting:** “I shoe horses. I fight for pay. I won't lie to you. What's the job?”
- **Card line:** “Horses are fed. Nothing else to report.” · **Remark:** “Rain by dusk. The air smells it.”
- **Bio:** A farrier's apprentice who shod horses until the forge burned, then took up a sword for pay.

## p13 Noira: Stubborn, Greedy (woman)

- **Inputs:** catfolk woman, once a witch; met as a fighter pulled from a burning wagon. Traits shown: Sharp-eyed, Stubborn, Greedy. Top skill: Cooking; fighting style: none; knows Intimidation; fights with -; work deal Negotiation, Crafting, Nature, Survival, Athletics, Cooking (pick 3); battle deal - (pick 0).
- **Dealt:** tomboy (Stubborn), miser (Stubborn), disciplinarian (Stubborn), ojou-sama (Greedy), rogue (Greedy), spoiled rich (Greedy) · **Named:** yes
- **Examples dealt:** Gyaru blood knight: “Heyyy, I'm Tora! I do holy magic. Like, the hitting kind. We fighting soon?” · Sadistic heartless sellsword: “I'm strong and I don't mind hurting people. Day rate, up front.” · Chuunibyou team mom: “Fear me! ...Also, your soup's getting cold.”
- **Took:** miser + ojou-sama · **Persona:** “Haughty miser”
- **Trade:** Hex witch · **Picks:** work ["Crafting","Nature","Negotiation"], battle null, room Arabesque · **Speech:** curt, haughty, haggling
- **Greeting:** “I'm Noira. I brew potions. Ohoho, you pulled me out, so what will you pay me?”
- **Card line:** “Mind the rug. It cost plenty.” · **Remark:** “Rain tonight. Good for herbs, bad for travel.”
- **Bio:** A hex witch who sold curses and cures by the coin, until a fire took her wagon and her stock.

## p14 Ruvio: Fickle, Lustful (man)

- **Inputs:** catfolk man, once a merchant; met as a wanderer who bought the whole room a round. Traits shown: Scarred, Fickle, Lustful, Sanguine. Top skill: Smithing; fighting style: Draconic; knows Smithing; fights with -; work deal Negotiation, Intimidation (pick 1); battle deal Melee, Spirit (pick 1).
- **Dealt:** mood swinger (Fickle), doormat (Fickle), casanova (Fickle), narcissist (Lustful), kanedere (Lustful), lecher (Lustful) · **Named:** no
- **Examples dealt:** Cynical saint: “I look after animals, and people. Your lot look like they need it.” · Lazy delinquent: “Yeah, I raised hogs. I can boss people around. I'm not lifting stuff, though.” · Shundere rogue: “Sorry... was this yours? It was in my bag.”
- **Took:** kanedere + lecher · **Persona:** “Greedy lecher”
- **Trade:** Spice trader · **Picks:** work ["Negotiation"], battle ["Melee"], room Arabesque · **Speech:** warm, cheeky, flirty
- **Greeting:** “I work the forge. Tell me, friend, is that purse as heavy as your arms look?”
- **Card line:** “Well, look who came by. Strong as ever.” · **Remark:** “Saffron prices are a crime this year.”
- **Bio:** A spice trader who haggled across the desert roads and kept a scar from every bad deal.

## p15 Sable: Cynical, Diligent (woman)

- **Inputs:** catfolk woman, once a witch; met as a hunter who barely looked up. Traits shown: Scarred, Cynical, Diligent. Top skill: Nature; fighting style: Dark; knows Nature; fights with -; work deal Negotiation, Intimidation (pick 1); battle deal Magic, Melee (pick 1).
- **Dealt:** miser (Cynical), genius (Cynical), heartless sellsword (Cynical), by-the-book (Diligent), disciplinarian (Diligent), team mom (Diligent) · **Named:** yes
- **Examples dealt:** Friendly farmer: “Name's Erik. Hear ya looking for someone good with plants?” · Smug opportunist: “Hey, Chief. I make bows. I shoot 'em better than anyone here. What's it pay?” · Gentleman trickster: “Good morning, captain! Don't look in your hat.”
- **Took:** miser + disciplinarian · **Persona:** “Stingy taskmaster”
- **Trade:** Bog witch · **Picks:** work ["Intimidation"], battle ["Magic"], room Ancient · **Speech:** curt, dry, grumbling
- **Greeting:** “Sable. I brew potions. Wipe your boots. What does it pay?”
- **Card line:** “Mud on your boots. Wipe them.” · **Remark:** “Rain by dusk. Bring the herbs in.”
- **Bio:** A bog witch who brewed cures and curses for marsh villages, and kept every scar.

## p16 Bodhi: Chaste, Temperate (man)

- **Inputs:** human man, once a physician; met as a drifter at the back table. Traits shown: Scarred, Chaste, Temperate, Sanguine. Top skill: Nature; fighting style: none; knows Tailoring; fights with -; work deal Lore, Survival, Crafting, Mining, Athletics, Nature (pick 3); battle deal - (pick 0).
- **Dealt:** gentleman (Chaste), saint (Chaste), zealot (Chaste), daddy (Temperate), workaholic (Temperate), zen master (Temperate) · **Named:** no
- **Examples dealt:** Friendly farmer: “Name's Erik. Hear ya looking for someone good with plants?” · Tough survivor: “You the one hiring? I can live off the land. Don't need much looking after.” · Kanedere casanova: “Back again, love? Did you bring coin?”
- **Took:** gentleman + zen master · **Persona:** “Courteous zen”
- **Trade:** Field surgeon · **Picks:** work ["Nature","Lore","Survival"], battle null, room Medieval · **Speech:** calm, warm, unhurried
- **Greeting:** “I stitch wounds and mend cloth. Good day. How are you keeping?”
- **Card line:** “Good day. Sit a moment and breathe.” · **Remark:** “The rain should clear by evening.”
- **Bio:** A field surgeon who stitched soldiers on the road and kept a steady hand, though the work left scars on his own.

## p17 Dasha: Deceitful, Brave (woman)

- **Inputs:** catfolk woman, once a mercenary; met as a sellsword counting coins by the fire. Traits shown: Fat, Deceitful, Brave. Top skill: Smithing; fighting style: Two-handed graceful; knows Doctor; fights with -; work deal Smithing, Crafting, Mining, Intimidation (pick 2); battle deal Melee, Ranged (pick 1).
- **Dealt:** queen bee (Deceitful), stepford smiler (Deceitful), femme fatale (Deceitful), crusader (Brave), hot-blooded (Brave), blood knight (Brave) · **Named:** yes
- **Examples dealt:** Deredere glutton: “You saved me! Thank you! I'm Nello. I mix potions. Are you hungry? I'm starving.” · Chuunibyou team mom: “I am Umbriel, the Dread Arrow! ...I shoot a bow. Have you eaten today?” · Cynical disciplinarian: “You're late. Again.”
- **Took:** femme fatale + blood knight · **Persona:** “Smooth brawler”
- **Trade:** Shield Sellsword · **Picks:** work ["Crafting","Intimidation"], battle ["Melee"], room Arabesque · **Speech:** smooth, sly, teasing
- **Greeting:** “I'm Dasha. I fix things. Darling, you look like you pay well.”
- **Card line:** “Darling, what can I do for you?” · **Remark:** “Cheese tastes better when someone else pays.”
- **Bio:** A shield sellsword who fought for any purse and won at dice by cheating.

## p18 Nello: Kind, Lazy (man)

- **Inputs:** dragonkin man, once a apprentice; met as a fighter pulled from a burning wagon. Traits shown: Fat, Kind, Lazy, Pessimist. Top skill: Roguery; fighting style: Firearm; knows Crafting; fights with -; work deal Athletics, Roguery, Negotiation, Survival (pick 2); battle deal Ranged, Magic (pick 1).
- **Dealt:** deredere (Kind), delinquent (Kind), saint (Kind), nemuidere (Lazy), glutton (Lazy), lecher (Lazy) · **Named:** no
- **Examples dealt:** Hinedere foodie: “Hm. So you're the boss. I shoot, and I cook better than whoever feeds you now.” · Braggart tease: “Tobin! I'm kind of a big deal in spices. I read a lot, too. You're lucky I'm here.” · Honest dandere: “...Your horse likes me.”
- **Took:** saint + glutton · **Persona:** “Gloomy saint”
- **Trade:** Glassblower apprentice · **Picks:** work ["Negotiation","Survival"], battle ["Magic"], room Ancient · **Speech:** soft, gloomy, sighing
- **Greeting:** “I mend glass and pots. Bless you. Is there food before this all falls apart?”
- **Card line:** “Bless you. Sit, rest. It won't last.” · **Remark:** “Rain's coming. The bread will go stale.”
- **Bio:** A glassblower's apprentice who kept the furnace hot and the master fed, until the shop burned.

## p19 Isaviel: Wrathful, Zealous (woman)

- **Inputs:** elf woman, once a sailor; met as a wanderer who bought the whole room a round. Traits shown: Sharp-eyed, Wrathful, Zealous. Top skill: Nature; fighting style: none; knows Athletics; fights with -; work deal Survival, Tailoring, Negotiation, Nature, Mining, Cooking (pick 3); battle deal - (pick 0).
- **Dealt:** bully (Wrathful), vengeful (Wrathful), delinquent (Wrathful), yandere (Zealous), loyal retainer (Zealous), crusader (Zealous) · **Named:** yes
- **Examples dealt:** Diligent ice queen: “Sarveth. I set bones. I don't do small talk. What's the rate?” · Masochist bad boy: “Thanks for getting me out. I do fire magic. Got any fights? I don't mind getting hit.” · Shundere rogue: “Sorry... was this yours? It was in my bag.”
- **Took:** vengeful + crusader · **Persona:** “Vengeful crusader”
- **Trade:** Ship's lookout · **Picks:** work ["Survival","Nature","Tailoring"], battle null, room Elven · **Speech:** low, fierce, devout
- **Greeting:** “Isaviel. I track. Tell me who wronged you, and I'll remember it too.”
- **Card line:** “Leader. Good. I was about to pray.” · **Remark:** “Storm's coming by dusk. I can smell it.”
- **Bio:** A ship's lookout who watched from the high mast for years and never forgave a wrong.

## p20 Tolliver: Gregarious, Deceitful (man)

- **Inputs:** catfolk man, once a noble; met as a hunter who barely looked up. Traits shown: Weak, Gregarious, Deceitful. Top skill: Lore; fighting style: Single weapon; knows Lore; fights with -; work deal Nature, Negotiation (pick 1); battle deal Melee, Spirit (pick 1).
- **Dealt:** stepford smiler (Gregarious), tease (Gregarious), shameless flirt (Gregarious), secret pervert (Deceitful), braggart (Deceitful), casanova (Deceitful) · **Named:** no
- **Examples dealt:** Friendly farmer: “Name's Erik. Hear ya looking for someone good with plants?” · Cynical saint: “I look after animals, and people. Your lot look like they need it.” · Sleepy freeloader: “Mm... is it lunch yet?”
- **Took:** stepford smiler + braggart · **Persona:** “Bright braggart”
- **Trade:** Landless Count · **Picks:** work ["Negotiation"], battle ["Spirit"], room Arabesque · **Speech:** bright, fast, boastful
- **Greeting:** “I strike deals. Don't worry, I never lie. Nice cloak, by the way.”
- **Card line:** “Chief! Everything's fine, you're lucky I'm here!” · **Remark:** “Lovely weather, isn't it? Never better, truly.”
- **Bio:** A landless count who talked his way through court banquets until the debts and the lies caught up.

## p21 Brigan: Proud, Cruel, Greedy (man)

- **Inputs:** wolfkin man, once a merchant; met as a drifter at the back table. Traits shown: Proud, Cruel, Greedy. Top skill: Cooking; fighting style: Unorthodox; knows Mining; fights with -; work deal Negotiation, Intimidation, Leadership, Cooking (pick 2); battle deal Magic, Ranged (pick 1).
- **Dealt:** showman (Proud), hinedere (Proud), sadist (Cruel), kamidere (Cruel), foodie (Greedy), spoiled rich (Greedy) · **Named:** yes
- **Examples dealt:** Diligent ice queen: “Sarveth. I set bones. I don't do small talk. What's the rate?” · Masochist bad boy: “Thanks for getting me out. I do fire magic. Got any fights? I don't mind getting hit.” · Sleepy freeloader: “Mm... is it lunch yet?”
- **Took:** hinedere + sadist · **Persona:** “Haughty sadist”
- **Trade:** Salt merchant · **Picks:** work ["Negotiation","Intimidation"], battle ["Ranged"], room Rustic · **Speech:** cold, calm, scornful
- **Greeting:** “Brigan. I bargain. Hm. You look like you pay full price for everything.”
- **Card line:** “Hm. It's you. Try not to trip.” · **Remark:** “That stew cost coin. Pity it's bad.”
- **Bio:** A salt merchant who squeezed every debtor dry, then lost his whole caravan to bandits.

## p22 Golwen: Humble, Kind, Diligent (woman)

- **Inputs:** elf woman, once a priest; met as a sellsword counting coins by the fire. Traits shown: Humble, Kind, Diligent, Pessimist. Top skill: Roguery; fighting style: none; knows Survival; fights with -; work deal Roguery, Nature, Mining, Tailoring, Negotiation, Intimidation (pick 3); battle deal - (pick 0).
- **Dealt:** by-the-book (Humble), shundere (Humble), deredere (Kind), rogue (Kind), disciplinarian (Diligent), workaholic (Diligent) · **Named:** yes
- **Examples dealt:** Cynical saint: “I look after animals, and people. Your lot look like they need it.” · Lazy delinquent: “Yeah, I raised hogs. I can boss people around. I'm not lifting stuff, though.” · Sleepy freeloader: “Mm... is it lunch yet?”
- **Took:** shundere + workaholic · **Persona:** “Weary hard worker”
- **Trade:** Hospice priest · **Picks:** work ["Nature","Tailoring","Negotiation"], battle null, room Elven · **Speech:** soft, tired, earnest
- **Greeting:** “I'm Golwen. I tend the sick. Someone here will get hurt, I'm sure.”
- **Card line:** “Something will go wrong, but I'm ready.” · **Remark:** “Rain tonight, I think. The roof will leak.”
- **Bio:** A hospice priest who sat with the dying and buried them.

## p23 Kaelen: Brave, Reckless, Lustful (man)

- **Inputs:** elf man, once a wizard; met as a fighter pulled from a burning wagon. Traits shown: Skinny, Scarred, Brave, Reckless, Lustful. Top skill: Athletics; fighting style: Beast form; knows Athletics; fights with -; work deal Smithing, Cooking, Survival, Tailoring (pick 2); battle deal Melee, Magic (pick 1).
- **Dealt:** tough survivor (Brave), knight in shining armor (Brave), klutz (Reckless), masochist (Reckless), bad boy (Lustful), narcissist (Lustful) · **Named:** no
- **Examples dealt:** Lazy delinquent: “Yeah, I raised hogs. I can boss people around. I'm not lifting stuff, though.” · Cynical saint: “I look after animals, and people. Your lot look like they need it.” · Kanedere casanova: “Back again, love? Did you bring coin?”
- **Took:** bad boy + knight in shining armor · **Persona:** “Cocky knight”
- **Trade:** Pyromancer · **Picks:** work ["Smithing","Cooking"], battle ["Magic"], room Elven · **Speech:** cocky, warm, teasing
- **Greeting:** “I cook and I forge. Are you the rules type? I hope not.”
- **Card line:** “Come to watch me burn something?” · **Remark:** “Storm's coming. Good night for a fire.”
- **Bio:** A pyromancer who burned down his own tower and kept the scars.

## p24 Wilga: Craven, Quiet, Honest (woman)

- **Inputs:** orc woman, once a monk; met as a wanderer who bought the whole room a round. Traits shown: Sharp-eyed, Craven, Quiet, Honest. Top skill: Animal Handling; fighting style: Unarmed; knows Animal Handling; fights with -; work deal Negotiation, Crafting (pick 1); battle deal Ranged, Melee (pick 1).
- **Dealt:** rookie (Craven), dandere (Craven), shundere (Quiet), kuudere (Quiet), workaholic (Honest), innocent (Honest) · **Named:** yes
- **Examples dealt:** Lazy delinquent: “Yeah, I raised hogs. I can boss people around. I'm not lifting stuff, though.” · Cynical saint: “I look after animals, and people. Your lot look like they need it.” · Gentleman trickster: “Good morning, captain! Don't look in your hat.”
- **Took:** dandere · **Persona:** “Dandere”
- **Trade:** Mendicant monk · **Picks:** work ["Crafting"], battle ["Ranged"], room Japanese · **Speech:** soft, hesitant, honest
- **Greeting:** “... Wilga. I calm animals. Please don't shout near the horses. They notice everything.”
- **Card line:** “... Oh. It's you. Is something wrong?” · **Remark:** “... That dog is limping. Back left paw.”
- **Bio:** A mendicant monk who lived on temple alms and tended its beasts, until she left the cloister.

## p25 Tavik: Calm, Patient, Cynical (man)

- **Inputs:** wolfkin man, once a hunter; met as a hunter who barely looked up. Traits shown: Skinny, Calm, Patient, Cynical, Pessimist. Top skill: Athletics; fighting style: none; knows Survival; fights with -; work deal Mining, Negotiation, Intimidation, Cooking, Crafting, Athletics (pick 3); battle deal - (pick 0).
- **Dealt:** kuudere (Calm), manipulator (Calm), gentle giant (Patient), vengeful (Patient), cynic (Cynical), deadpan snarker (Cynical) · **Named:** no
- **Examples dealt:** Chuunibyou team mom: “I am Umbriel, the Dread Arrow! ...I shoot a bow. Have you eaten today?” · Friendly farmer: “Name's Erik. Hear ya looking for someone good with plants?” · Kanedere casanova: “Back again, love? Did you bring coin?”
- **Took:** cynic · **Persona:** “Cynic”
- **Trade:** Snare trapper · **Picks:** work ["Crafting","Athletics","Cooking"], battle null, room Rustic · **Speech:** dry, calm, doubtful
- **Greeting:** “I set traps. Name's Tavik. So what's the catch with this place?”
- **Card line:** “Leader. Something wrong, or just checking?” · **Remark:** “Rain's coming. It always does, eventually.”
- **Bio:** A lean snare trapper who spent years waiting in cold woods for game that rarely came.

## p26 Selka: Stubborn, Zealous, Chaste (woman)

- **Inputs:** wolfkin woman, once a officer; met as a drifter at the back table. Traits shown: Stubborn, Zealous, Chaste, Pessimist. Top skill: Leadership; fighting style: Single weapon; knows Leadership; fights with -; work deal Lore, Nature (pick 1); battle deal Melee, Magic (pick 1).
- **Dealt:** honor-bound (Stubborn), sourpuss (Stubborn), crusader (Zealous), knight templar (Zealous), zen master (Chaste), zealot (Chaste) · **Named:** yes
- **Examples dealt:** Stoic himbo: “Uh, hi. Torren. I'm good with a shield. That's about it.” · Sharp-eyed miser: “I'm Nolwen. I cook. What's the pay? No, tell me now.” · Diligent ice queen: “Hold still. Don't thank me.”
- **Took:** zealot + sourpuss · **Persona:** “Sour zealot”
- **Trade:** Pike captain · **Picks:** work ["Lore"], battle ["Melee"], room Gothic · **Speech:** grim, stubborn, devout
- **Greeting:** “Selka. I hold a line. Do you pray? It will end badly anyway.”
- **Card line:** “Come to pray, or to bring bad news?” · **Remark:** “Rain again. The roof will fail by winter.”
- **Bio:** A wolfkin pike captain who held a lost line and kept her faith.

## p27 Stogar: Fickle, Gregarious, Temperate (man)

- **Inputs:** orc man, once a knight; met as a sellsword counting coins by the fire. Traits shown: Sharp-eyed, Fickle, Gregarious, Temperate. Top skill: Doctor; fighting style: Holy; knows Doctor; fights with -; work deal Tailoring, Nature (pick 1); battle deal Spirit, Ranged (pick 1).
- **Dealt:** cloudcuckoolander (Fickle), trickster (Fickle), nerd (Gregarious), smooth talker (Gregarious), consummate professional (Temperate), gentleman (Temperate) · **Named:** no
- **Examples dealt:** Honest dandere: “...Hi. Wirka. I'm good with animals. I don't talk much.” · Cynical kuudere: “Tarn. I set traps. Is this going to take long?” · Cynical saint: “Bless you. You still look awful.”
- **Took:** smooth talker + cloudcuckoolander · **Persona:** “Dreamy dealer”
- **Trade:** Knight Errant · **Picks:** work ["Tailoring"], battle ["Ranged"], room Martial · **Speech:** friendly, easygoing, wandering
- **Greeting:** “Stogar. I shoot a bow. Friend, that's a fine coat. Where did you get it?”
- **Card line:** “Friend, sit down. I've got a deal for you.” · **Remark:** “That cloud looks like a sleeping goat.”
- **Bio:** A knight errant who rode for one lord after another, then sold his bow for coin.

## p28 Dagra: Wrathful, Deceitful, Lazy (woman)

- **Inputs:** orc woman, once a farmer; met as a fighter pulled from a burning wagon. Traits shown: Tall, Sharp-eyed, Wrathful, Deceitful, Lazy. Top skill: Leadership; fighting style: none; knows Leadership; fights with -; work deal Crafting, Cooking, Intimidation, Nature (pick 2); battle deal - (pick 0).
- **Dealt:** tsundere (Wrathful), delinquent (Wrathful), mysterious (Deceitful), femme fatale (Deceitful), yottadere (Lazy), coward (Lazy) · **Named:** yes
- **Examples dealt:** Smug opportunist: “Hey, Chief. I make bows. I shoot 'em better than anyone here. What's it pay?” · Deadpan sweetheart: “Thanks for pulling me out. I guard wagons. I can cook, too.” · Gentleman trickster: “Good morning, captain! Don't look in your hat.”
- **Took:** delinquent + femme fatale · **Persona:** “Idle charmer”
- **Trade:** Pig farmer · **Picks:** work ["Intimidation","Nature"], battle null, room Martial · **Speech:** slow, sly, bored
- **Greeting:** “Dagra. I scare folks. Thanks for the pull, darling. What can you do for me?”
- **Card line:** “Yeah, darling. What do you want now?” · **Remark:** “Rain's coming by dusk. I can smell it.”
- **Bio:** A tall pig farmer who short-weighed buyers at market until her farm burned.

## p29 Yaren: Kind, Cynical, Fickle (man)

- **Inputs:** elf man, once a hunter; met as a wanderer who bought the whole room a round. Traits shown: Clumsy, Kind, Cynical, Fickle. Top skill: Animal Handling; fighting style: Unarmed; knows Animal Handling; fights with -; work deal Intimidation, Doctor, Negotiation, Survival (pick 2); battle deal Spirit, Melee (pick 1).
- **Dealt:** saint (Kind), gentle giant (Kind), hinedere (Cynical), cynic (Cynical), nervous wreck (Fickle), casanova (Fickle) · **Named:** no
- **Examples dealt:** Friendly farmer: “Name's Erik. Hear ya looking for someone good with plants?” · Tough survivor: “You the one hiring? I can live off the land. Don't need much looking after.” · Cynical disciplinarian: “You're late. Again.”
- **Took:** gentle giant + cynic · **Persona:** “Soft cynic”
- **Trade:** Deer hunter · **Picks:** work ["Survival","Doctor"], battle ["Spirit"], room Elven · **Speech:** soft, dry, hesitant
- **Greeting:** “I track game. Sorry, did I step on you? What's the catch here?”
- **Card line:** “Oh, it's you. Mind the rug.” · **Remark:** “That stew smells good. What's the catch?”
- **Bio:** A deer hunter from the old woods who tracked game for years and now doubts every kind word.

## p30 Sabra: Proud, Quiet, Diligent (woman)

- **Inputs:** dragonkin woman, once a thug; met as a hunter who barely looked up. Traits shown: Fat, Scarred, Proud, Quiet, Diligent. Top skill: Doctor; fighting style: Dark; knows Doctor; fights with -; work deal Cooking, Mining (pick 1); battle deal Ranged, Magic (pick 1).
- **Dealt:** ice queen (Proud), ojou-sama (Proud), kuudere (Quiet), cloudcuckoolander (Quiet), obsessive (Diligent), workaholic (Diligent) · **Named:** yes
- **Examples dealt:** Friendly farmer: “Name's Erik. Hear ya looking for someone good with plants?” · Sadistic heartless sellsword: “I'm strong and I don't mind hurting people. Day rate, up front.” · Honest dandere: “...Your horse likes me.”
- **Took:** kuudere + workaholic · **Persona:** “Aloof workaholic”
- **Trade:** Debt collector · **Picks:** work ["Cooking"], battle ["Ranged"], room Rustic · **Speech:** flat, brief, steady
- **Greeting:** “Sabra. I cook. You eat enough, or should I make more?”
- **Card line:** “Leader. Got work for me?” · **Remark:** “Rain's coming. The bread will keep.”
- **Bio:** A scarred dragonkin debt collector who broke doors and fingers for a dockside gang.
