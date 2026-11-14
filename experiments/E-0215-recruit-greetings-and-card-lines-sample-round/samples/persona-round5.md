# E-0215 Persona round 5 (Sonnet stand-in, D-0622)

Thirty recruits (mercs, no captives): 8 of one personality trait, 12 of two, 10 of three, both genders, all 24 traits. Summary table first, then each recruit in full: the engine's inputs (the six dealt archetypes with the trait that dealt each) and every field the call wrote, as the game's check kept it. Fallback: the Persona with the AI off.

| id | traits | gender | took | Persona | ok (arch / persona) | fallback |
|---|---|---|---|---|---|---|
| p01 | Brave | man | tough survivor + big brother | Wry big brother | yes / yes | Boisterous bruiser |
| p02 | Craven | woman | superstitious + opportunist | Superstitious opportunist | yes / yes | Smug |
| p03 | Calm | man | jaded + sweetheart | Jaded sweetheart | yes / yes | Manipulator |
| p04 | Wrathful | woman | loose cannon + grump | Grumpy loose cannon | yes / yes | Jerk |
| p05 | Humble | man | dandere | Dandere | yes / yes | Shundere |
| p06 | Lustful | woman | lecher + masochist | Gloomy lecher | yes / yes | Lecher |
| p07 | Zealous | man | knight templar + nerd | Righteous nerd | yes / yes | Knight templar |
| p08 | Lazy | woman | freeloader + nemuidere | Drowsy freeloader | yes / yes | Spoiled rich |
| p09 | Proud, Kind | woman | smug tease + team mom | Smug team mom | yes / yes | Smug tease |
| p10 | Patient, Cruel | man | sadist + heartless sellsword | Sadistic sellsword | yes / yes | Sadist |
| p11 | Reckless, Gregarious | woman | blood knight + tease | Teasing blood knight | yes / yes | Blood knight |
| p12 | Quiet, Honest | man | aloof prince + himbo | Aloof himbo | yes / yes | Cloudcuckoolander |
| p13 | Stubborn, Greedy | woman | miser | Greedy miser | yes / yes | Tomboy |
| p14 | Fickle, Lustful | man | mood swinger + kanedere | Moody kanedere | yes / yes | Mood swinger |
| p15 | Cynical, Diligent | woman | miser + team mom | Miserly team mom | yes / yes | Miser |
| p16 | Chaste, Temperate | man | saint + workaholic | Saintly workaholic | yes / yes | Gentleman |
| p17 | Deceitful, Brave | woman | femme fatale + blood knight | Bloody femme fatale | yes / yes | Queen bee |
| p18 | Kind, Lazy | man | nemuidere + saint | Sleepy saint | yes / yes | Deredere |
| p19 | Wrathful, Zealous | woman | vengeful + crusader | Vengeful crusader | yes / yes | Bully |
| p20 | Gregarious, Deceitful | man | shameless flirt + braggart | Flirty braggart | yes / yes | Stepford smiler |
| p21 | Proud, Cruel, Greedy | man | kamidere | Greedy kamidere | yes / yes | Showman |
| p22 | Humble, Kind, Diligent | woman | shundere + workaholic | Gloomy workaholic | yes / yes | By-the-book |
| p23 | Brave, Reckless, Lustful | man | tough survivor + bad boy | Tough bad boy | yes / yes | Tough survivor |
| p24 | Craven, Quiet, Honest | woman | dandere + workaholic | Shy workaholic | yes / yes | Rookie |
| p25 | Calm, Patient, Cynical | man | cynic | Patient cynic | yes / yes | Kuudere |
| p26 | Stubborn, Zealous, Chaste | woman | crusader + sourpuss | Crusading sourpuss | yes / yes | Honor-bound |
| p27 | Fickle, Gregarious, Temperate | man | trickster + gentleman | Tricksy gentleman | yes / yes | Cloudcuckoolander |
| p28 | Wrathful, Deceitful, Lazy | woman | delinquent + mysterious | Mysterious delinquent | yes / yes | Tsundere |
| p29 | Kind, Cynical, Fickle | man | gentle giant + cynic | Gentle cynic | yes / yes | Saint |
| p30 | Proud, Quiet, Diligent | woman | ice queen + workaholic | Frosty workaholic | yes / yes | Ice queen |

| id | Persona | speech | named | greeting | card line | copy run |
|---|---|---|---|---|---|---|
| p01 | Wry big brother | dry, easy, short | yes | “I'm Kyren. I was a battle wizard. You hiring, buddy? I need little looking after.” | “Sharpening my knife. Need something, buddy?” | 1 |
| p02 | Superstitious opportunist | gruff, wary, sly | yes | “I'm Harga. I make bows. Is this company winning, Chief? Touch wood, I hope so.” | “Waxing strings, Chief. Are we winning yet?” | 1 |
| p03 | Jaded sweetheart | tired, flat, soft | no | “I guard wagons. I fight up close. Seen it all. Are you hurt? You look cold.” | “Just mending my boot. Are you cold?” | 2 |
| p04 | Grumpy loose cannon | gruff, blunt, quick-tempered | yes | “Veyra. I sew. Bah, it's cold here. Can we start right now?” | “Mending this coat. Why are you staring?” | 1 |
| p05 | Dandere | quiet, shy, gentle | no | “...I raised pigs. I mend things too. Are there animals here? Is it quiet?” | “...Mending a strap. Need something?” | 2 |
| p06 | Gloomy lecher | flirty, gloomy, blunt | yes | “Olgra. I climb rigging. Nice arms. This company won't last, will it?” | “Mending this rope. It'll snap anyway.” | 1 |
| p07 | Righteous nerd | stern, eager, fast-talking | no | “I'm a smith. I make blades. Are you lot on the right side?” | “Folding this steel again. Want to see?” | 1 |
| p08 | Drowsy freeloader | slow, sleepy, easygoing | yes | “Isleth... I use a sling. Is lunch free here? Or a bed?” | “Hm? Just resting my eyes. You got snacks?” | 1 |
| p09 | Smug team mom | sassy, fussing, gloomy | no | “I robbed roads. I shoot straight. Have you eaten? You look thin. Mad I said so?” | “Mending your cloak, Chief. Have you eaten?” | 1 |
| p10 | Sadistic sellsword | calm, pleasant, dry | yes | “I'm Falric. I dig stone. What's the pay? Up front, please. I'm patient, but I don't work free.” | “Sharpening this slowly. Want to watch?” | 3 |
| p11 | Teasing blood knight | cheerful, teasing, fast | no | “I'm a monk. I fight with prayer. Nice hat. When's the next fight?” | “Just stretching. Got a fight for me yet?” | 1 |
| p12 | Aloof himbo | polite, simple, few words | no | “I shoe horses. Good evening. The fire is warm, isn't it? I hope your road was easy.” | “I'm checking the hooves. Do you need anything?” | 1 |
| p13 | Greedy miser | sharp, clipped, stingy | yes | “I'm Nolwen. I do curses. What does this job pay? Don't waste my time.” | “Counting what we spent. It's too much.” | 2 |
| p14 | Moody kanedere | warm, moody, money-minded | no | “I traded spices. I know a good bargain. So, how rich is this company?” | “Counting coin. Want to see how much?” | 1 |
| p15 | Miserly team mom | sharp, fussing, dry | yes | “Saskia. I was a hedge witch. What's the pay? You look hungry.” | “Sorting herbs. Have you eaten yet?” | 1 |
| p16 | Saintly workaholic | gentle, brisk, cheerful | no | “I mend wounds. Bless you. How are you keeping? Does your company get hurt often?” | “Boiling bandages. Anything else need doing?” | 1 |
| p17 | Bloody femme fatale | slow, smooth, teasing | yes | “I'm Dalla. I swing a sword. Darling, what can you do for me?” | “Counting coins, darling. Want to help?” | 1 |
| p18 | Sleepy saint | slow, gentle, gloomy | no | “I bake bread. Bless you for the rescue. Where can I nap? Nowhere quiet, I bet.” | “Just resting my eyes. How are you?” | 1 |
| p19 | Vengeful crusader | quiet, hard, devout | yes | “Isyra. I was a lookout. Who are your enemies? When do we march?” | “Mending canvas. Say when we march.” | 3 |
| p20 | Flirty braggart | playful, boastful, chatty | no | “I make deals. Cutie, you're lucky I'm here. Is your pay any good?” | “Just resting my mighty arms, cutie. Need something?” | 1 |
| p21 | Greedy kamidere | slow, certain, cold | yes | “Brindar. I was a salt merchant. You should thank me for coming. What do you pay?” | “I'm counting what this place owes me.” | 3 |
| p22 | Gloomy workaholic | low, weary, earnest | yes | “Goleth. I sat with the dying. Is there any work? Something will go wrong, I expect.” | “Mending these sacks. What needs doing next?” | 1 |
| p23 | Tough bad boy | dry, cocky, grinning | no | “I threw fire once. Don't need looking after. You the rules type?” | “Sharpening my knife. Why, miss me?” | 1 |
| p24 | Shy workaholic | quiet, timid, earnest | yes | “... I'm Wirga. I calm animals. Is it safe where you camp?” | “Mending this strap. Should I start another?” | 1 |
| p25 | Patient cynic | dry, doubtful, slow | no | “I set traps. Nobody hires a hunter for fun. What's the catch?” | “Checking the knots. They'll fray soon enough.” | 2 |
| p26 | Crusading sourpuss | stern, sour, devout | yes | “Selka. I'm good with a sword. This company looks poor. When do we march?” | “Blessing my sword. Why, you expect it to fail?” | 4 |
| p27 | Tricksy gentleman | courteous, playful, sly | no | “I'm good with a bow. Good day to you! Funny, your coin pouch looks lighter than before. Hee.” | “Counting my coin again. How are you keeping?” | 3 |
| p28 | Mysterious delinquent | soft, slouching, few words | yes | “Yeah. Dagra. I raise pigs. Why'd you pick me?” | “Resting. Why, is there work?” | 1 |
| p29 | Gentle cynic | slow, soft, dry | no | “I track game. Sorry, was that your foot? So what's the catch with this company?” | “Just mending a snare. Mind your step.” | 1 |
| p30 | Frosty workaholic | cold, clipped, earnest | yes | “Sakara. I collect debts. I see you're hiring. What's the first job?” | “Floor's swept. What's next?” | 1 |

## p01 Kyren: Brave (man)

- **Inputs:** elf man, once a wizard; met as a drifter at the back table. Traits shown: Brave. Top skill: Survival; fighting style: none; knows Intimidation; fights with -; work deal Leadership, Survival, Cooking, Animal Handling, Nature, Mining (pick 3); battle deal - (pick 0).
- **Dealt:** boisterous bruiser (Brave), tough survivor (Brave), big brother (Brave), knight in shining armor (Brave), crusader (Brave), cool guy (Brave) · **Named:** yes
- **Examples dealt:** Gyaru blood knight: “Heyyy, I'm Tora! I do holy magic. Like, the hitting kind. We fighting soon?” · Sadistic heartless sellsword: “I'm strong and I don't mind hurting people. Day rate, up front.” · Sharp-eyed miser: “I'm Nolwen. I cook. What's the pay? No, tell me now.” · Diligent ice queen: “Hold still. Don't thank me.” · Masochist bad boy: “Look, new scar. Pretty good, right?”
- **Took:** tough survivor + big brother · **Persona:** “Wry big brother”
- **Trade:** Battle wizard · **Picks:** work ["Survival","Nature","Leadership"], battle null, room Elven · **Speech:** dry, easy, short
- **Greeting:** “I'm Kyren. I was a battle wizard. You hiring, buddy? I need little looking after.”
- **Card line:** “Sharpening my knife. Need something, buddy?” · **Remark:** “Rain's coming by dusk. Keep dry.”
- **Bio:** A battle wizard who lost his order and his tower, then drifted the roads alone.

## p02 Harga: Craven (woman)

- **Inputs:** wolfkin woman, once a artisan; met as a sellsword counting coins by the fire. Traits shown: Tough, Craven. Quirk: gives everyone a nickname. Top skill: Animal Handling; fighting style: Holy; knows Athletics; fights with -; work deal Animal Handling, Smithing, Survival, Intimidation (pick 2); battle deal Spirit, Ranged (pick 1).
- **Dealt:** smug (Craven), recluse (Craven), dandere (Craven), flatterer (Craven), superstitious (Craven), opportunist (Craven) · **Named:** yes
- **Examples dealt:** Deredere glutton: “You saved me! Thank you! I'm Nello. I mix potions. Are you hungry? I'm starving.” · Vengeful crusader: “I was a ship's lookout. I've got good eyes. So who do you lot fight?” · Kanedere casanova: “Hello, gorgeous. I sell wine, and I'm good at haggling. So, are you rich?” · Diligent ice queen: “Hold still. Don't thank me.” · Gloomy onee-san: “Sweetie, you've got a button loose.”
- **Took:** superstitious + opportunist · **Persona:** “Superstitious opportunist”
- **Trade:** Bowyer · **Picks:** work ["Survival","Animal Handling"], battle ["Ranged"], room Tribal · **Speech:** gruff, wary, sly
- **Greeting:** “I'm Harga. I make bows. Is this company winning, Chief? Touch wood, I hope so.”
- **Card line:** “Waxing strings, Chief. Are we winning yet?” · **Remark:** “Sparrow, don't whistle indoors. Bad luck.”
- **Bio:** A wolfkin bowyer who carved bows for hunters until the work dried up.

## p03 Lucan: Calm (man)

- **Inputs:** wolfkin man, once a mercenary; met as a fighter pulled from a burning wagon. Traits shown: Calm. Top skill: Smithing; fighting style: Crossbow; knows Nature; fights with -; work deal Athletics, Smithing, Intimidation, Mining, Cooking, Tailoring (pick 3); battle deal Melee, Ranged (pick 1).
- **Dealt:** manipulator (Calm), deadpan snarker (Calm), saint (Calm), sweetheart (Calm), kuudere (Calm), jaded (Calm) · **Named:** no
- **Examples dealt:** Honest dandere: “...Hi. Wirka. I'm good with animals. I don't talk much.” · Gentleman trickster: “Good day! I hear you're hiring. I'm Stovar. Archer, and a bit of a doctor.” · Honor-bound sourpuss: “I ran a garrison. I lead and I fight. Do you keep your word? Most don't.” · Diligent ice queen: “Hold still. Don't thank me.” · Gloomy onee-san: “Sweetie, you've got a button loose.”
- **Took:** jaded + sweetheart · **Persona:** “Jaded sweetheart”
- **Trade:** Caravan guard · **Picks:** work ["Athletics","Cooking","Intimidation"], battle ["Melee"], room Tribal · **Speech:** tired, flat, soft
- **Greeting:** “I guard wagons. I fight up close. Seen it all. Are you hurt? You look cold.”
- **Card line:** “Just mending my boot. Are you cold?” · **Remark:** “Seen worse roads than this one.”
- **Bio:** A caravan guard who held wagons on bad roads until one burned under him.

## p04 Veyra: Wrathful (woman)

- **Inputs:** human woman, once a apprentice; met as a wanderer who bought the whole room a round. Traits shown: Dim, Very Beautiful, Wrathful. Top skill: Alchemy; fighting style: none; knows Alchemy; fights with -; work deal Tailoring, Intimidation, Mining, Negotiation (pick 2); battle deal - (pick 0).
- **Dealt:** jerk (Wrathful), bully (Wrathful), grump (Wrathful), paper tiger (Wrathful), mood swinger (Wrathful), loose cannon (Wrathful) · **Named:** yes
- **Examples dealt:** Friendly farmer: “Name's Erik. Hear ya looking for someone good with plants?” · Braggart tease: “Tobin! I'm kind of a big deal in spices. I read a lot, too. You're lucky I'm here.” · Hinedere foodie: “Hm. So you're the boss. I shoot, and I cook better than whoever feeds you now.” · Tough survivor: “Rain's coming. I'd bring the washing in.” · Deadpan sweetheart: “Made too much stew. You want some?”
- **Took:** loose cannon + grump · **Persona:** “Grumpy loose cannon”
- **Trade:** Dyer's apprentice · **Picks:** work ["Tailoring","Intimidation"], battle null, room Classical · **Speech:** gruff, blunt, quick-tempered
- **Greeting:** “Veyra. I sew. Bah, it's cold here. Can we start right now?”
- **Card line:** “Mending this coat. Why are you staring?” · **Remark:** “Bah, it's too loud in here.”
- **Bio:** A dyer's apprentice who stirred vats and kept a short temper in a cloth town.

## p05 Rorgan: Humble (man)

- **Inputs:** orc man, once a farmer; met as a hunter who barely looked up. Traits shown: Very Handsome, Scarred, Humble. Top skill: Mining; fighting style: Frost; knows Crafting; fights with -; work deal Mining, Nature (pick 1); battle deal Spirit, Magic (pick 1).
- **Dealt:** shundere (Humble), flatterer (Humble), dandere (Humble), by-the-book (Humble), shrinking violet (Humble), innocent (Humble) · **Named:** no
- **Examples dealt:** Diligent ice queen: “Sarveth. I set bones. I don't do small talk. What's the rate?” · Stoic himbo: “Uh, hi. Torren. I'm good with a shield. That's about it.” · Sharp-eyed miser: “I'm Nolwen. I cook. What's the pay? No, tell me now.” · Sleepy freeloader: “Mm... is it lunch yet?” · Chuunibyou team mom: “Fear me! ...Also, your soup's getting cold.”
- **Took:** dandere · **Persona:** “Dandere”
- **Trade:** Pig farmer · **Picks:** work ["Nature"], battle ["Spirit"], room Tropical · **Speech:** quiet, shy, gentle
- **Greeting:** “...I raised pigs. I mend things too. Are there animals here? Is it quiet?”
- **Card line:** “...Mending a strap. Need something?” · **Remark:** “...Pigs are easier to read than people.”
- **Bio:** A pig farmer with boar scars, a handsome face, and a very quiet way.

## p06 Olgra: Lustful (woman)

- **Inputs:** orc woman, once a sailor; met as a drifter at the back table. Traits shown: Lustful, Pessimist. Top skill: Crafting; fighting style: Dark; knows Smithing; fights with -; work deal Athletics, Animal Handling, Mining, Crafting (pick 2); battle deal Magic, Melee (pick 1).
- **Dealt:** lecher (Lustful), onee-san (Lustful), casanova (Lustful), masochist (Lustful), yandere (Lustful), kanedere (Lustful) · **Named:** yes
- **Examples dealt:** Friendly farmer: “Name's Erik. Hear ya looking for someone good with plants?” · Diligent ice queen: “Sarveth. I set bones. I don't do small talk. What's the rate?” · Deredere glutton: “You saved me! Thank you! I'm Nello. I mix potions. Are you hungry? I'm starving.” · Diligent ice queen: “Hold still. Don't thank me.” · Sunny chuunibyou: “Behold! A shiny rock! ...Want it?”
- **Took:** lecher + masochist · **Persona:** “Gloomy lecher”
- **Trade:** Ship's rigger · **Picks:** work ["Athletics","Crafting"], battle ["Melee"], room Martial · **Speech:** flirty, gloomy, blunt
- **Greeting:** “Olgra. I climb rigging. Nice arms. This company won't last, will it?”
- **Card line:** “Mending this rope. It'll snap anyway.” · **Remark:** “Fine arms you've got. Shame we'll all drown.”
- **Bio:** A ship's rigger who spent years aloft in storms and still expects the worst.

## p07 Yarveth: Zealous (man)

- **Inputs:** dragonkin man, once a artisan; met as a sellsword counting coins by the fire. Traits shown: Zealous, Optimist. Top skill: Mining; fighting style: none; knows Mining; fights with -; work deal Leadership, Cooking, Survival, Crafting (pick 2); battle deal - (pick 0).
- **Dealt:** knight templar (Zealous), kamidere (Zealous), chuunibyou (Zealous), nerd (Zealous), yandere (Zealous), mad scientist (Zealous) · **Named:** no
- **Examples dealt:** Lazy delinquent: “Yeah, I raised hogs. I can boss people around. I'm not lifting stuff, though.” · Cynical saint: “I look after animals, and people. Your lot look like they need it.” · Honest dandere: “...Hi. Wirka. I'm good with animals. I don't talk much.” · Gentleman trickster: “Good morning, captain! Don't look in your hat.” · Diligent ice queen: “Hold still. Don't thank me.”
- **Took:** knight templar + nerd · **Persona:** “Righteous nerd”
- **Trade:** Blacksmith · **Picks:** work ["Crafting","Leadership"], battle null, room Ancient · **Speech:** stern, eager, fast-talking
- **Greeting:** “I'm a smith. I make blades. Are you lot on the right side?”
- **Card line:** “Folding this steel again. Want to see?” · **Remark:** “Good iron makes a good day.”
- **Bio:** A dragonkin blacksmith who forged blades for temple guards and still believes steel should serve justice.

## p08 Isleth: Lazy (woman)

- **Inputs:** dragonkin woman, once a laborer; met as a fighter pulled from a burning wagon. Traits shown: Lazy. Top skill: Artistry; fighting style: Crossbow; knows Artistry; fights with -; work deal Nature, Cooking (pick 1); battle deal Spirit, Ranged (pick 1).
- **Dealt:** spoiled rich (Lazy), laid-back (Lazy), coward (Lazy), freeloader (Lazy), himedere (Lazy), nemuidere (Lazy) · **Named:** yes
- **Examples dealt:** Friendly farmer: “Name's Erik. Hear ya looking for someone good with plants?” · Diligent ice queen: “Sarveth. I set bones. I don't do small talk. What's the rate?” · Gentleman trickster: “Good day! I hear you're hiring. I'm Stovar. Archer, and a bit of a doctor.” · Tough survivor: “Rain's coming. I'd bring the washing in.” · Smug opportunist: “Hey, Chief. Anyone paying more than you?”
- **Took:** freeloader + nemuidere · **Persona:** “Drowsy freeloader”
- **Trade:** Quarry hauler · **Picks:** work ["Cooking"], battle ["Ranged"], room Rustic · **Speech:** slow, sleepy, easygoing
- **Greeting:** “Isleth... I use a sling. Is lunch free here? Or a bed?”
- **Card line:** “Hm? Just resting my eyes. You got snacks?” · **Remark:** “Hauling stone was easier than all this walking.”
- **Bio:** A former quarry hauler who dozes anywhere and eats at someone else's table.

## p09 Umara: Proud, Kind (woman)

- **Inputs:** dragonkin woman, once a bandit; met as a wanderer who bought the whole room a round. Traits shown: Proud, Kind, Pessimist. Top skill: Mining; fighting style: Fire; knows Survival; fights with -; work deal Crafting, Intimidation, Mining, Athletics (pick 2); battle deal Magic, Ranged (pick 1).
- **Dealt:** smug tease (Proud), genius (Proud), chuunibyou (Proud), team mom (Kind), sweetheart (Kind), gentle giant (Kind) · **Named:** no
- **Examples dealt:** Deredere glutton: “You saved me! Thank you! I'm Nello. I mix potions. Are you hungry? I'm starving.” · Vengeful crusader: “I was a ship's lookout. I've got good eyes. So who do you lot fight?” · Sadistic heartless sellsword: “I'm strong and I don't mind hurting people. Day rate, up front.” · Smug opportunist: “Hey, Chief. Anyone paying more than you?” · Tough survivor: “Rain's coming. I'd bring the washing in.”
- **Took:** smug tease + team mom · **Persona:** “Smug team mom”
- **Trade:** Highway bandit · **Picks:** work ["Intimidation","Athletics"], battle ["Ranged"], room Rustic · **Speech:** sassy, fussing, gloomy
- **Greeting:** “I robbed roads. I shoot straight. Have you eaten? You look thin. Mad I said so?”
- **Card line:** “Mending your cloak, Chief. Have you eaten?” · **Remark:** “Rain by dusk. Bring a coat, mad or not.”
- **Bio:** A dragonkin highway bandit who hit merchant carts from the ridges until the work dried up.

## p10 Falric: Patient, Cruel (man)

- **Inputs:** human man, once a laborer; met as a hunter who barely looked up. Traits shown: Patient, Cruel. Top skill: Athletics; fighting style: none; knows Mining; fights with -; work deal Athletics, Crafting, Intimidation, Cooking, Survival, Tailoring (pick 3); battle deal - (pick 0).
- **Dealt:** sadist (Patient), paranoid (Patient), daddy (Patient), heartless sellsword (Cruel), bully (Cruel), two-faced (Cruel) · **Named:** yes
- **Examples dealt:** Handsome shrinking violet: “Oh! Um, hi. I'm Rolgar. I'm okay at digging. Is... is that useful?” · Gyaru blood knight: “Heyyy, I'm Tora! I do holy magic. Like, the hitting kind. We fighting soon?” · Sharp-eyed miser: “I'm Nolwen. I cook. What's the pay? No, tell me now.” · Stoic himbo: “Fed the horses. Should I feed them again?” · Sharp-eyed miser: “Who left the lamp on? That's oil.”
- **Took:** sadist + heartless sellsword · **Persona:** “Sadistic sellsword”
- **Trade:** Quarryman · **Picks:** work ["Intimidation","Athletics","Crafting"], battle null, room Martial · **Speech:** calm, pleasant, dry
- **Greeting:** “I'm Falric. I dig stone. What's the pay? Up front, please. I'm patient, but I don't work free.”
- **Card line:** “Sharpening this slowly. Want to watch?” · **Remark:** “Ice on the steps. Someone will slip.”
- **Bio:** A quarryman who cut stone for wages and enjoyed watching others struggle.

## p11 Tosca: Reckless, Gregarious (woman)

- **Inputs:** human woman, once a monk; met as a drifter at the back table. Traits shown: Reckless, Gregarious. Top skill: Animal Handling; fighting style: Holy; knows Animal Handling; fights with -; work deal Athletics, Nature (pick 1); battle deal Spirit, Magic (pick 1).
- **Dealt:** blood knight (Reckless), smug tease (Reckless), loose cannon (Reckless), tease (Gregarious), gyaru (Gregarious), queen bee (Gregarious) · **Named:** no
- **Examples dealt:** Stoic himbo: “Uh, hi. Torren. I'm good with a shield. That's about it.” · Sharp-eyed miser: “I'm Nolwen. I cook. What's the pay? No, tell me now.” · Sadistic heartless sellsword: “I'm strong and I don't mind hurting people. Day rate, up front.” · Diligent ice queen: “Hold still. Don't thank me.” · Vengeful crusader: “Did someone wrong you today? Tell me.”
- **Took:** blood knight + tease · **Persona:** “Teasing blood knight”
- **Trade:** Mountain monk · **Picks:** work ["Athletics"], battle ["Spirit"], room Martial · **Speech:** cheerful, teasing, fast
- **Greeting:** “I'm a monk. I fight with prayer. Nice hat. When's the next fight?”
- **Card line:** “Just stretching. Got a fight for me yet?” · **Remark:** “Your hair's a mess. I like it.”
- **Bio:** A mountain monk who calmed goats and wolves, then left the temple for brawls.

## p12 Toren: Quiet, Honest (man)

- **Inputs:** catfolk man, once a apprentice; met as a sellsword counting coins by the fire. Traits shown: Scarred, Quiet, Honest. Top skill: Athletics; fighting style: Weapon and shield; knows Athletics; fights with -; work deal Animal Handling, Nature (pick 1); battle deal Melee, Magic (pick 1).
- **Dealt:** cloudcuckoolander (Quiet), the stoic (Quiet), aloof prince (Quiet), himbo (Honest), mercenary professional (Honest), the reliable one (Honest) · **Named:** no
- **Examples dealt:** Hinedere foodie: “Hm. So you're the boss. I shoot, and I cook better than whoever feeds you now.” · Shundere rogue: “Hello... I heard you need people. I was a priest. I know herbs, and I can sew.” · Masochist bad boy: “Thanks for getting me out. I do fire magic. Got any fights? I don't mind getting hit.” · Diligent ice queen: “Hold still. Don't thank me.” · Masochist bad boy: “Look, new scar. Pretty good, right?”
- **Took:** aloof prince + himbo · **Persona:** “Aloof himbo”
- **Trade:** Farrier apprentice · **Picks:** work ["Animal Handling"], battle ["Melee"], room Medieval · **Speech:** polite, simple, few words
- **Greeting:** “I shoe horses. Good evening. The fire is warm, isn't it? I hope your road was easy.”
- **Card line:** “I'm checking the hooves. Do you need anything?” · **Remark:** “The horses look well fed today.”
- **Bio:** A scarred farrier's apprentice who shod war horses until his master died.

## p13 Nolwen: Stubborn, Greedy (woman)

- **Inputs:** catfolk woman, once a witch; met as a fighter pulled from a burning wagon. Traits shown: Sharp-eyed, Stubborn, Greedy. Top skill: Cooking; fighting style: none; knows Intimidation; fights with -; work deal Negotiation, Crafting, Nature, Survival, Athletics, Cooking (pick 3); battle deal - (pick 0).
- **Dealt:** tomboy (Stubborn), miser (Stubborn), disciplinarian (Stubborn), ojou-sama (Greedy), rogue (Greedy), spoiled rich (Greedy) · **Named:** yes
- **Examples dealt:** Gyaru blood knight: “Heyyy, I'm Tora! I do holy magic. Like, the hitting kind. We fighting soon?” · Sadistic heartless sellsword: “I'm strong and I don't mind hurting people. Day rate, up front.” · Stoic himbo: “Uh, hi. Torren. I'm good with a shield. That's about it.” · Chuunibyou team mom: “Fear me! ...Also, your soup's getting cold.” · Sleepy freeloader: “Mm... is it lunch yet?”
- **Took:** miser · **Persona:** “Greedy miser”
- **Trade:** Curse witch · **Picks:** work ["Negotiation","Crafting","Nature"], battle null, room Arabesque · **Speech:** sharp, clipped, stingy
- **Greeting:** “I'm Nolwen. I do curses. What does this job pay? Don't waste my time.”
- **Card line:** “Counting what we spent. It's too much.” · **Remark:** “Lamp oil costs too much. Use less.”
- **Bio:** A curse witch who sold hexes by the copper and never forgot a debt.

## p14 Rufus: Fickle, Lustful (man)

- **Inputs:** catfolk man, once a merchant; met as a wanderer who bought the whole room a round. Traits shown: Scarred, Fickle, Lustful, Sanguine. Top skill: Smithing; fighting style: Draconic; knows Smithing; fights with -; work deal Negotiation, Intimidation (pick 1); battle deal Melee, Spirit (pick 1).
- **Dealt:** mood swinger (Fickle), doormat (Fickle), casanova (Fickle), narcissist (Lustful), kanedere (Lustful), lecher (Lustful) · **Named:** no
- **Examples dealt:** Cynical saint: “I look after animals, and people. Your lot look like they need it.” · Lazy delinquent: “Yeah, I raised hogs. I can boss people around. I'm not lifting stuff, though.” · Gentleman trickster: “Good day! I hear you're hiring. I'm Stovar. Archer, and a bit of a doctor.” · Shundere rogue: “Sorry... was this yours? It was in my bag.” · Masochist bad boy: “Look, new scar. Pretty good, right?”
- **Took:** mood swinger + kanedere · **Persona:** “Moody kanedere”
- **Trade:** Spice trader · **Picks:** work ["Negotiation"], battle ["Melee"], room Arabesque · **Speech:** warm, moody, money-minded
- **Greeting:** “I traded spices. I know a good bargain. So, how rich is this company?”
- **Card line:** “Counting coin. Want to see how much?” · **Remark:** “This weather is the worst thing ever.”
- **Bio:** A scarred catfolk spice trader who lost his caravan to bandits and kept his charm.

## p15 Saskia: Cynical, Diligent (woman)

- **Inputs:** catfolk woman, once a witch; met as a hunter who barely looked up. Traits shown: Scarred, Cynical, Diligent. Top skill: Nature; fighting style: Dark; knows Nature; fights with -; work deal Negotiation, Intimidation (pick 1); battle deal Magic, Melee (pick 1).
- **Dealt:** miser (Cynical), genius (Cynical), heartless sellsword (Cynical), by-the-book (Diligent), disciplinarian (Diligent), team mom (Diligent) · **Named:** yes
- **Examples dealt:** Friendly farmer: “Name's Erik. Hear ya looking for someone good with plants?” · Smug opportunist: “Hey, Chief. I make bows. I shoot 'em better than anyone here. What's it pay?” · Deadpan sweetheart: “Thanks for pulling me out. I guard wagons. I can cook, too.” · Gentleman trickster: “Good morning, captain! Don't look in your hat.” · Diligent ice queen: “Hold still. Don't thank me.”
- **Took:** miser + team mom · **Persona:** “Miserly team mom”
- **Trade:** Hedge witch · **Picks:** work ["Negotiation"], battle ["Magic"], room Ancient · **Speech:** sharp, fussing, dry
- **Greeting:** “Saskia. I was a hedge witch. What's the pay? You look hungry.”
- **Card line:** “Sorting herbs. Have you eaten yet?” · **Remark:** “Rain by dusk. Wear a coat.”
- **Bio:** A hedge witch who sold herbs and charms to farmers, and counted every coin.

## p16 Bohdan: Chaste, Temperate (man)

- **Inputs:** human man, once a physician; met as a drifter at the back table. Traits shown: Scarred, Chaste, Temperate, Sanguine. Top skill: Nature; fighting style: none; knows Tailoring; fights with -; work deal Lore, Survival, Crafting, Mining, Athletics, Nature (pick 3); battle deal - (pick 0).
- **Dealt:** gentleman (Chaste), saint (Chaste), zealot (Chaste), daddy (Temperate), workaholic (Temperate), zen master (Temperate) · **Named:** no
- **Examples dealt:** Friendly farmer: “Name's Erik. Hear ya looking for someone good with plants?” · Tough survivor: “You the one hiring? I can live off the land. Don't need much looking after.” · Smug opportunist: “Hey, Chief. I make bows. I shoot 'em better than anyone here. What's it pay?” · Kanedere casanova: “Back again, love? Did you bring coin?” · Cynical disciplinarian: “You're late. Again.”
- **Took:** saint + workaholic · **Persona:** “Saintly workaholic”
- **Trade:** Field surgeon · **Picks:** work ["Nature","Lore","Crafting"], battle null, room Medieval · **Speech:** gentle, brisk, cheerful
- **Greeting:** “I mend wounds. Bless you. How are you keeping? Does your company get hurt often?”
- **Card line:** “Boiling bandages. Anything else need doing?” · **Remark:** “Bless you. Clean water saves more than prayer.”
- **Bio:** A field surgeon who stitched soldiers through many wars and carries the scars to show it.

## p17 Dalla: Deceitful, Brave (woman)

- **Inputs:** catfolk woman, once a mercenary; met as a sellsword counting coins by the fire. Traits shown: Fat, Deceitful, Brave. Top skill: Smithing; fighting style: Two-handed graceful; knows Doctor; fights with -; work deal Smithing, Crafting, Mining, Intimidation (pick 2); battle deal Melee, Ranged (pick 1).
- **Dealt:** queen bee (Deceitful), stepford smiler (Deceitful), femme fatale (Deceitful), crusader (Brave), hot-blooded (Brave), blood knight (Brave) · **Named:** yes
- **Examples dealt:** Deredere glutton: “You saved me! Thank you! I'm Nello. I mix potions. Are you hungry? I'm starving.” · Chuunibyou team mom: “I am Umbriel, the Dread Arrow! ...I shoot a bow. Have you eaten today?” · Sleepy freeloader: “Oh, hey... I'm Isra. I shoot a crossbow. Do you guys do lunch?” · Cynical disciplinarian: “You're late. Again.” · Kanedere casanova: “Back again, love? Did you bring coin?”
- **Took:** femme fatale + blood knight · **Persona:** “Bloody femme fatale”
- **Trade:** Caravan guard · **Picks:** work ["Intimidation","Smithing"], battle ["Melee"], room Arabesque · **Speech:** slow, smooth, teasing
- **Greeting:** “I'm Dalla. I swing a sword. Darling, what can you do for me?”
- **Card line:** “Counting coins, darling. Want to help?” · **Remark:** “So when's the next fight, then?”
- **Bio:** A plump catfolk caravan guard who fought bandits by day and fleeced her own employers by night.

## p18 Nerrod: Kind, Lazy (man)

- **Inputs:** dragonkin man, once a apprentice; met as a fighter pulled from a burning wagon. Traits shown: Fat, Kind, Lazy, Pessimist. Top skill: Roguery; fighting style: Firearm; knows Crafting; fights with -; work deal Athletics, Roguery, Negotiation, Survival (pick 2); battle deal Ranged, Magic (pick 1).
- **Dealt:** deredere (Kind), delinquent (Kind), saint (Kind), nemuidere (Lazy), glutton (Lazy), lecher (Lazy) · **Named:** no
- **Examples dealt:** Hinedere foodie: “Hm. So you're the boss. I shoot, and I cook better than whoever feeds you now.” · Braggart tease: “Tobin! I'm kind of a big deal in spices. I read a lot, too. You're lucky I'm here.” · Masochist bad boy: “Thanks for getting me out. I do fire magic. Got any fights? I don't mind getting hit.” · Honest dandere: “...Your horse likes me.” · Cynical kuudere: “Fine. Same as yesterday.”
- **Took:** nemuidere + saint · **Persona:** “Sleepy saint”
- **Trade:** Baker's apprentice · **Picks:** work ["Negotiation","Survival"], battle ["Magic"], room Ancient · **Speech:** slow, gentle, gloomy
- **Greeting:** “I bake bread. Bless you for the rescue. Where can I nap? Nowhere quiet, I bet.”
- **Card line:** “Just resting my eyes. How are you?” · **Remark:** “It'll probably rain by evening.”
- **Bio:** A baker's apprentice who left the ovens behind after the shop was lost.

## p19 Isyra: Wrathful, Zealous (woman)

- **Inputs:** elf woman, once a sailor; met as a wanderer who bought the whole room a round. Traits shown: Sharp-eyed, Wrathful, Zealous. Top skill: Nature; fighting style: none; knows Athletics; fights with -; work deal Survival, Tailoring, Negotiation, Nature, Mining, Cooking (pick 3); battle deal - (pick 0).
- **Dealt:** bully (Wrathful), vengeful (Wrathful), delinquent (Wrathful), yandere (Zealous), loyal retainer (Zealous), crusader (Zealous) · **Named:** yes
- **Examples dealt:** Diligent ice queen: “Sarveth. I set bones. I don't do small talk. What's the rate?” · Masochist bad boy: “Thanks for getting me out. I do fire magic. Got any fights? I don't mind getting hit.” · Shundere rogue: “Hello... I heard you need people. I was a priest. I know herbs, and I can sew.” · Shundere rogue: “Sorry... was this yours? It was in my bag.” · Masochist bad boy: “Look, new scar. Pretty good, right?”
- **Took:** vengeful + crusader · **Persona:** “Vengeful crusader”
- **Trade:** Lookout · **Picks:** work ["Nature","Survival","Tailoring"], battle null, room Elven · **Speech:** quiet, hard, devout
- **Greeting:** “Isyra. I was a lookout. Who are your enemies? When do we march?”
- **Card line:** “Mending canvas. Say when we march.” · **Remark:** “Wind's turning. Rain by dusk.”
- **Bio:** A sea lookout who spent years on a mast, watching for sails and keeping score of every wrong.

## p20 Tomis: Gregarious, Deceitful (man)

- **Inputs:** catfolk man, once a noble; met as a hunter who barely looked up. Traits shown: Weak, Gregarious, Deceitful. Top skill: Lore; fighting style: Single weapon; knows Lore; fights with -; work deal Nature, Negotiation (pick 1); battle deal Melee, Spirit (pick 1).
- **Dealt:** stepford smiler (Gregarious), tease (Gregarious), shameless flirt (Gregarious), secret pervert (Deceitful), braggart (Deceitful), casanova (Deceitful) · **Named:** no
- **Examples dealt:** Friendly farmer: “Name's Erik. Hear ya looking for someone good with plants?” · Cynical saint: “I look after animals, and people. Your lot look like they need it.” · Lazy delinquent: “Yeah, I raised hogs. I can boss people around. I'm not lifting stuff, though.” · Sleepy freeloader: “Mm... is it lunch yet?” · Chuunibyou team mom: “Fear me! ...Also, your soup's getting cold.”
- **Took:** shameless flirt + braggart · **Persona:** “Flirty braggart”
- **Trade:** Salt baron · **Picks:** work ["Negotiation"], battle ["Spirit"], room Arabesque · **Speech:** playful, boastful, chatty
- **Greeting:** “I make deals. Cutie, you're lucky I'm here. Is your pay any good?”
- **Card line:** “Just resting my mighty arms, cutie. Need something?” · **Remark:** “Lucky you, I once beat three bandits.”
- **Bio:** A salt baron's heir who talked his way through court until the money ran dry.

## p21 Brindar: Proud, Cruel, Greedy (man)

- **Inputs:** wolfkin man, once a merchant; met as a drifter at the back table. Traits shown: Proud, Cruel, Greedy. Top skill: Cooking; fighting style: Unorthodox; knows Mining; fights with -; work deal Negotiation, Intimidation, Leadership, Cooking (pick 2); battle deal Magic, Ranged (pick 1).
- **Dealt:** showman (Proud), hinedere (Proud), sadist (Cruel), kamidere (Cruel), foodie (Greedy), spoiled rich (Greedy) · **Named:** yes
- **Examples dealt:** Diligent ice queen: “Sarveth. I set bones. I don't do small talk. What's the rate?” · Masochist bad boy: “Thanks for getting me out. I do fire magic. Got any fights? I don't mind getting hit.” · Shundere rogue: “Hello... I heard you need people. I was a priest. I know herbs, and I can sew.” · Sleepy freeloader: “Mm... is it lunch yet?” · Chuunibyou team mom: “Fear me! ...Also, your soup's getting cold.”
- **Took:** kamidere · **Persona:** “Greedy kamidere”
- **Trade:** Salt merchant · **Picks:** work ["Negotiation","Intimidation"], battle ["Ranged"], room Rustic · **Speech:** slow, certain, cold
- **Greeting:** “Brindar. I was a salt merchant. You should thank me for coming. What do you pay?”
- **Card line:** “I'm counting what this place owes me.” · **Remark:** “Be grateful I chose your company.”
- **Bio:** A salt merchant who squeezed every debtor dry and never gave a coin back.

## p22 Goleth: Humble, Kind, Diligent (woman)

- **Inputs:** elf woman, once a priest; met as a sellsword counting coins by the fire. Traits shown: Humble, Kind, Diligent, Pessimist. Top skill: Roguery; fighting style: none; knows Survival; fights with -; work deal Roguery, Nature, Mining, Tailoring, Negotiation, Intimidation (pick 3); battle deal - (pick 0).
- **Dealt:** by-the-book (Humble), shundere (Humble), deredere (Kind), rogue (Kind), disciplinarian (Diligent), workaholic (Diligent) · **Named:** yes
- **Examples dealt:** Cynical saint: “I look after animals, and people. Your lot look like they need it.” · Lazy delinquent: “Yeah, I raised hogs. I can boss people around. I'm not lifting stuff, though.” · Diligent ice queen: “Sarveth. I set bones. I don't do small talk. What's the rate?” · Sleepy freeloader: “Mm... is it lunch yet?” · Chuunibyou team mom: “Fear me! ...Also, your soup's getting cold.”
- **Took:** shundere + workaholic · **Persona:** “Gloomy workaholic”
- **Trade:** Funeral priest · **Picks:** work ["Nature","Tailoring","Negotiation"], battle null, room Elven · **Speech:** low, weary, earnest
- **Greeting:** “Goleth. I sat with the dying. Is there any work? Something will go wrong, I expect.”
- **Card line:** “Mending these sacks. What needs doing next?” · **Remark:** “Rain by evening. It usually is.”
- **Bio:** A funeral priest who sat with the dying and buried the dead.

## p23 Kaelen: Brave, Reckless, Lustful (man)

- **Inputs:** elf man, once a wizard; met as a fighter pulled from a burning wagon. Traits shown: Skinny, Scarred, Brave, Reckless, Lustful. Top skill: Athletics; fighting style: Beast form; knows Athletics; fights with -; work deal Smithing, Cooking, Survival, Tailoring (pick 2); battle deal Melee, Magic (pick 1).
- **Dealt:** tough survivor (Brave), knight in shining armor (Brave), klutz (Reckless), masochist (Reckless), bad boy (Lustful), narcissist (Lustful) · **Named:** no
- **Examples dealt:** Lazy delinquent: “Yeah, I raised hogs. I can boss people around. I'm not lifting stuff, though.” · Cynical saint: “I look after animals, and people. Your lot look like they need it.” · Friendly farmer: “Name's Erik. Hear ya looking for someone good with plants?” · Kanedere casanova: “Back again, love? Did you bring coin?” · Cynical disciplinarian: “You're late. Again.”
- **Took:** tough survivor + bad boy · **Persona:** “Tough bad boy”
- **Trade:** Fire mage · **Picks:** work ["Survival","Cooking"], battle ["Melee"], room Elven · **Speech:** dry, cocky, grinning
- **Greeting:** “I threw fire once. Don't need looking after. You the rules type?”
- **Card line:** “Sharpening my knife. Why, miss me?” · **Remark:** “Rules just get people burned.”
- **Bio:** A scarred fire mage who lost his spells in a blaze and kept his nerve.

## p24 Wirga: Craven, Quiet, Honest (woman)

- **Inputs:** orc woman, once a monk; met as a wanderer who bought the whole room a round. Traits shown: Sharp-eyed, Craven, Quiet, Honest. Top skill: Animal Handling; fighting style: Unarmed; knows Animal Handling; fights with -; work deal Negotiation, Crafting (pick 1); battle deal Ranged, Melee (pick 1).
- **Dealt:** rookie (Craven), dandere (Craven), shundere (Quiet), kuudere (Quiet), workaholic (Honest), innocent (Honest) · **Named:** yes
- **Examples dealt:** Lazy delinquent: “Yeah, I raised hogs. I can boss people around. I'm not lifting stuff, though.” · Cynical saint: “I look after animals, and people. Your lot look like they need it.” · Honor-bound sourpuss: “I ran a garrison. I lead and I fight. Do you keep your word? Most don't.” · Gentleman trickster: “Good morning, captain! Don't look in your hat.” · Diligent ice queen: “Hold still. Don't thank me.”
- **Took:** dandere + workaholic · **Persona:** “Shy workaholic”
- **Trade:** Stable monk · **Picks:** work ["Crafting"], battle ["Ranged"], room Japanese · **Speech:** quiet, timid, earnest
- **Greeting:** “... I'm Wirga. I calm animals. Is it safe where you camp?”
- **Card line:** “Mending this strap. Should I start another?” · **Remark:** “The mule's limping. Left hind foot.”
- **Bio:** A stable monk who kept the temple's mules and goats calm.

## p25 Tarrow: Calm, Patient, Cynical (man)

- **Inputs:** wolfkin man, once a hunter; met as a hunter who barely looked up. Traits shown: Skinny, Calm, Patient, Cynical, Pessimist. Top skill: Athletics; fighting style: none; knows Survival; fights with -; work deal Mining, Negotiation, Intimidation, Cooking, Crafting, Athletics (pick 3); battle deal - (pick 0).
- **Dealt:** kuudere (Calm), manipulator (Calm), gentle giant (Patient), vengeful (Patient), cynic (Cynical), deadpan snarker (Cynical) · **Named:** no
- **Examples dealt:** Chuunibyou team mom: “I am Umbriel, the Dread Arrow! ...I shoot a bow. Have you eaten today?” · Friendly farmer: “Name's Erik. Hear ya looking for someone good with plants?” · Sharp-eyed miser: “I'm Nolwen. I cook. What's the pay? No, tell me now.” · Kanedere casanova: “Back again, love? Did you bring coin?” · Cynical disciplinarian: “You're late. Again.”
- **Took:** cynic · **Persona:** “Patient cynic”
- **Trade:** Fur trapper · **Picks:** work ["Crafting","Athletics","Cooking"], battle null, room Rustic · **Speech:** dry, doubtful, slow
- **Greeting:** “I set traps. Nobody hires a hunter for fun. What's the catch?”
- **Card line:** “Checking the knots. They'll fray soon enough.” · **Remark:** “Rain by dusk. Always is.”
- **Bio:** A wolfkin fur trapper who set snares in lean forests until the game ran thin.

## p26 Selka: Stubborn, Zealous, Chaste (woman)

- **Inputs:** wolfkin woman, once a officer; met as a drifter at the back table. Traits shown: Stubborn, Zealous, Chaste, Pessimist. Top skill: Leadership; fighting style: Single weapon; knows Leadership; fights with -; work deal Lore, Nature (pick 1); battle deal Melee, Magic (pick 1).
- **Dealt:** honor-bound (Stubborn), sourpuss (Stubborn), crusader (Zealous), knight templar (Zealous), zen master (Chaste), zealot (Chaste) · **Named:** yes
- **Examples dealt:** Stoic himbo: “Uh, hi. Torren. I'm good with a shield. That's about it.” · Sharp-eyed miser: “I'm Nolwen. I cook. What's the pay? No, tell me now.” · Sadistic heartless sellsword: “I'm strong and I don't mind hurting people. Day rate, up front.” · Diligent ice queen: “Hold still. Don't thank me.” · Lazy delinquent: “What? I'm resting my eyes.”
- **Took:** crusader + sourpuss · **Persona:** “Crusading sourpuss”
- **Trade:** Cavalry captain · **Picks:** work ["Lore"], battle ["Melee"], room Gothic · **Speech:** stern, sour, devout
- **Greeting:** “Selka. I'm good with a sword. This company looks poor. When do we march?”
- **Card line:** “Blessing my sword. Why, you expect it to fail?” · **Remark:** “Rain's coming. It always comes on march days.”
- **Bio:** A cavalry captain who lost her troop in a lost war and kept her creed.

## p27 Stograk: Fickle, Gregarious, Temperate (man)

- **Inputs:** orc man, once a knight; met as a sellsword counting coins by the fire. Traits shown: Sharp-eyed, Fickle, Gregarious, Temperate. Top skill: Doctor; fighting style: Holy; knows Doctor; fights with -; work deal Tailoring, Nature (pick 1); battle deal Spirit, Ranged (pick 1).
- **Dealt:** cloudcuckoolander (Fickle), trickster (Fickle), nerd (Gregarious), smooth talker (Gregarious), consummate professional (Temperate), gentleman (Temperate) · **Named:** no
- **Examples dealt:** Honest dandere: “...Hi. Wirka. I'm good with animals. I don't talk much.” · Cynical kuudere: “Tarn. I set traps. Is this going to take long?” · Honor-bound sourpuss: “I ran a garrison. I lead and I fight. Do you keep your word? Most don't.” · Cynical saint: “Bless you. You still look awful.” · Lazy delinquent: “What? I'm resting my eyes.”
- **Took:** trickster + gentleman · **Persona:** “Tricksy gentleman”
- **Trade:** Hedge knight · **Picks:** work ["Nature"], battle ["Ranged"], room Martial · **Speech:** courteous, playful, sly
- **Greeting:** “I'm good with a bow. Good day to you! Funny, your coin pouch looks lighter than before. Hee.”
- **Card line:** “Counting my coin again. How are you keeping?” · **Remark:** “Lovely weather for a small bit of mischief.”
- **Bio:** A hedge knight who lost his lord and lands, and now sells his bow by the season.

## p28 Dagra: Wrathful, Deceitful, Lazy (woman)

- **Inputs:** orc woman, once a farmer; met as a fighter pulled from a burning wagon. Traits shown: Tall, Sharp-eyed, Wrathful, Deceitful, Lazy. Top skill: Leadership; fighting style: none; knows Leadership; fights with -; work deal Crafting, Cooking, Intimidation, Nature (pick 2); battle deal - (pick 0).
- **Dealt:** tsundere (Wrathful), delinquent (Wrathful), mysterious (Deceitful), femme fatale (Deceitful), yottadere (Lazy), coward (Lazy) · **Named:** yes
- **Examples dealt:** Smug opportunist: “Hey, Chief. I make bows. I shoot 'em better than anyone here. What's it pay?” · Deadpan sweetheart: “Thanks for pulling me out. I guard wagons. I can cook, too.” · Tough survivor: “You the one hiring? I can live off the land. Don't need much looking after.” · Gentleman trickster: “Good morning, captain! Don't look in your hat.” · Diligent ice queen: “Hold still. Don't thank me.”
- **Took:** delinquent + mysterious · **Persona:** “Mysterious delinquent”
- **Trade:** Pig farmer · **Picks:** work ["Nature","Intimidation"], battle null, room Martial · **Speech:** soft, slouching, few words
- **Greeting:** “Yeah. Dagra. I raise pigs. Why'd you pick me?”
- **Card line:** “Resting. Why, is there work?” · **Remark:** “Rain's coming. Smell it.”
- **Bio:** A tall pig farmer who sold light sows at full price, until her wagon burned.

## p29 Yaren: Kind, Cynical, Fickle (man)

- **Inputs:** elf man, once a hunter; met as a wanderer who bought the whole room a round. Traits shown: Clumsy, Kind, Cynical, Fickle. Top skill: Animal Handling; fighting style: Unarmed; knows Animal Handling; fights with -; work deal Intimidation, Doctor, Negotiation, Survival (pick 2); battle deal Spirit, Melee (pick 1).
- **Dealt:** saint (Kind), gentle giant (Kind), hinedere (Cynical), cynic (Cynical), nervous wreck (Fickle), casanova (Fickle) · **Named:** no
- **Examples dealt:** Friendly farmer: “Name's Erik. Hear ya looking for someone good with plants?” · Tough survivor: “You the one hiring? I can live off the land. Don't need much looking after.” · Smug opportunist: “Hey, Chief. I make bows. I shoot 'em better than anyone here. What's it pay?” · Cynical disciplinarian: “You're late. Again.” · Cheerful daddy: “Hey, kiddo. Where's it hurt?”
- **Took:** gentle giant + cynic · **Persona:** “Gentle cynic”
- **Trade:** Stag hunter · **Picks:** work ["Survival","Doctor"], battle ["Melee"], room Elven · **Speech:** slow, soft, dry
- **Greeting:** “I track game. Sorry, was that your foot? So what's the catch with this company?”
- **Card line:** “Just mending a snare. Mind your step.” · **Remark:** “Rain's coming. Nothing good ever lasts.”
- **Bio:** A stag hunter who tracked the high forests for years and grew weary of the killing.

## p30 Sakara: Proud, Quiet, Diligent (woman)

- **Inputs:** dragonkin woman, once a thug; met as a hunter who barely looked up. Traits shown: Fat, Scarred, Proud, Quiet, Diligent. Top skill: Doctor; fighting style: Dark; knows Doctor; fights with -; work deal Cooking, Mining (pick 1); battle deal Ranged, Magic (pick 1).
- **Dealt:** ice queen (Proud), ojou-sama (Proud), kuudere (Quiet), cloudcuckoolander (Quiet), obsessive (Diligent), workaholic (Diligent) · **Named:** yes
- **Examples dealt:** Friendly farmer: “Name's Erik. Hear ya looking for someone good with plants?” · Sadistic heartless sellsword: “I'm strong and I don't mind hurting people. Day rate, up front.” · Gyaru blood knight: “Heyyy, I'm Tora! I do holy magic. Like, the hitting kind. We fighting soon?” · Honest dandere: “...Your horse likes me.” · Honor-bound sourpuss: “Your guards were asleep again.”
- **Took:** ice queen + workaholic · **Persona:** “Frosty workaholic”
- **Trade:** Debt collector · **Picks:** work ["Mining"], battle ["Ranged"], room Rustic · **Speech:** cold, clipped, earnest
- **Greeting:** “Sakara. I collect debts. I see you're hiring. What's the first job?”
- **Card line:** “Floor's swept. What's next?” · **Remark:** “Don't stand so close.”
- **Bio:** A dragonkin debt collector who broke doors and bones for a loan shark.
