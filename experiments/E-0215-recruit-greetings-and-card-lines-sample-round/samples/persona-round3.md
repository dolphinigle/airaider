# E-0215 Persona round 3 (3b) (Sonnet stand-in, D-0622)

Thirty recruits (mercs, no captives): 8 of one personality trait, 12 of two, 10 of three, both genders, all 24 traits. Summary table first, then each recruit in full: the engine's inputs (the six dealt archetypes with the trait that dealt each) and every field the call wrote, as the game's check kept it. Fallback: the Persona with the AI off.

| id | traits | gender | took | Persona | ok (arch / persona) | fallback |
|---|---|---|---|---|---|---|
| p01 | Brave | man | tough survivor | Weary tough survivor | yes / yes | Boisterous bruiser |
| p02 | Craven | woman | opportunist | Tough opportunist | yes / yes | Smug |
| p03 | Calm | man | saint + jaded | Jaded saint | yes / yes | Manipulator |
| p04 | Wrathful | woman | loose cannon | Gorgeous loose cannon | yes / yes | Jerk |
| p05 | Humble | man | shrinking violet | Scarred shrinking violet | yes / yes | Shundere |
| p06 | Lustful | woman | lecher | Gloomy lecher | yes / yes | Lecher |
| p07 | Zealous | man | chuunibyou | Cheerful chuunibyou | yes / yes | Knight templar |
| p08 | Lazy | woman | nemuidere + freeloader | Sleepy freeloader | yes / yes | Spoiled rich |
| p09 | Proud, Kind | woman | smug tease + team mom | Smug tease team mom | yes / yes | Smug tease |
| p10 | Patient, Cruel | man | sadist | Cruel sadist | yes / yes | Sadist |
| p11 | Reckless, Gregarious | woman | gyaru | Reckless gyaru | yes / yes | Blood knight |
| p12 | Quiet, Honest | man | the stoic + mercenary professional | Stoic mercenary | yes / yes | Cloudcuckoolander |
| p13 | Stubborn, Greedy | woman | rogue | Stubborn rogue | yes / yes | Tomboy |
| p14 | Fickle, Lustful | man | casanova | Lustful casanova | yes / yes | Mood swinger |
| p15 | Cynical, Diligent | woman | heartless sellsword | Diligent heartless sellsword | yes / yes | Miser |
| p16 | Chaste, Temperate | man | daddy | Chaste daddy | yes / yes | Gentleman |
| p17 | Deceitful, Brave | woman | femme fatale + hot-blooded | Hot-blooded femme fatale | yes / yes | Queen bee |
| p18 | Kind, Lazy | man | glutton | Kind glutton | yes / yes | Deredere |
| p19 | Wrathful, Zealous | woman | crusader | Wrathful crusader | yes / yes | Bully |
| p20 | Gregarious, Deceitful | man | braggart | Friendly braggart | yes / yes | Stepford smiler |
| p21 | Proud, Cruel, Greedy | man | kamidere | Greedy kamidere | yes / yes | Showman |
| p22 | Humble, Kind, Diligent | woman | shundere + workaholic | Gloomy workaholic | yes / yes | By-the-book |
| p23 | Brave, Reckless, Lustful | man | knight in shining armor + bad boy | Bad boy knight | yes / yes | Tough survivor |
| p24 | Craven, Quiet, Honest | woman | dandere | Honest dandere | yes / yes | Rookie |
| p25 | Calm, Patient, Cynical | man | cynic | Patient cynic | yes / yes | Kuudere |
| p26 | Stubborn, Zealous, Chaste | woman | sourpuss + crusader | Sourpuss crusader | yes / yes | Honor-bound |
| p27 | Fickle, Gregarious, Temperate | man | gentleman + trickster | Gentleman trickster | yes / yes | Cloudcuckoolander |
| p28 | Wrathful, Deceitful, Lazy | woman | delinquent | Deceitful delinquent | yes / yes | Tsundere |
| p29 | Kind, Cynical, Fickle | man | gentle giant + cynic | Gentle giant cynic | yes / yes | Saint |
| p30 | Proud, Quiet, Diligent | woman | kuudere | Proud kuudere | yes / yes | Ice queen |

| id | stance | named | greeting | card line |
|---|---|---|---|---|
| p01 | heard you're hiring | yes | “Hm. Kyrran. I track and read weather. Does this camp always smoke like that?” | “Rain by dusk. Move the hay.” |
| p02 | trial run | yes | “Hm. Haldis. I smith, and I'm good at threats. Is the pay steady? I'll stay a while.” | “Fixing a buckle, Sunshine. Are we winning?” |
| p03 | heard you're hiring | no | “Hm. Hello. I cook, and I can run all day. Is the camp always this quiet?” | “Just stirring. Want a taste?” |
| p04 | you need me | yes | “Hm. Verena. I sew, and I scare people. Your company needs me, so where's my bed?” | “Mending this. Who ripped it? Tell me!” |
| p05 | trial run | no | “Um... hello. I grow crops. I mend tools too. Is this bunk all right for now?” | “Oh, just weeding. Am I in the way?” |
| p06 | nowhere better to be | yes | “Hm. Olvara. I climb and mend things. You're easy on the eyes. Pay's bad, I bet.” | “Mending this. It'll tear again, probably.” |
| p07 | sizing you up | no | “Hm, hello. I make and mend things. Fate brought me here, I think. Are you really the leader?” | “My flame shapes something grand today!” |
| p08 | owes you | yes | “Hm... hello. I'm Ishka. I cook. I owe you for the wagon. Is there a bed nearby?” | “Mm? Oh, the stew. I'm tasting it.” |
| p09 | sizing you up | no | “Hm. I shoot a bow and I run fast. You're the boss? Cute. Pay better be real.” | “Don't hover. Eat first, then we'll fail.” |
| p10 | nowhere better to be | yes | “Hm. Falk. I track things, and I scare people. Is that your whole company?” | “Take your time. I'm enjoying this.” |
| p11 | strictly business | no | “Oh, hi! I climb and run fast. So, is the pay good, or what?” | “Hey, boss! Watch me climb this!” |
| p12 | sizing you up | no | “Hm. Hello. I calm horses. You pay on time, yes?” | “Hold still. Almost done.” |
| p13 | strictly business | yes | “Hm. I'm Nomi. I know plants. How much is the pay, exactly? Put it in writing.” | “Is this part of the pay?” |
| p14 | heard you're hiring | no | “Hm, hello. I smith and I bargain. Is the pay any good, or just you?” | “Mm, just hammering. Come watch me?” |
| p15 | nowhere better to be | yes | “Hm. Savka. I know weather and plants. Rain's coming. Where do I start?” | “Busy. Grinding roots. Don't touch that.” |
| p16 | sizing you up | no | “Hm. I know plants. Not sure about you yet. Have you eaten today?” | “Sorting herbs. Have you eaten yet?” |
| p17 | heard you're hiring | yes | “Hm, hello. Dalila. I work a forge and I scare folks. Is the pay good, or just good talk?” | “Mind the fire, darling. Need something from me?” |
| p18 | sizing you up | no | “Hm. You're the leader? I haggle and I mend. Is there food, or will we starve?” | “Mm, still chewing. Is there more?” |
| p19 | nowhere better to be | yes | “Hm. Isarel. I read weather. That sword of yours looks dull. Who are we fighting?” | “Who left this rope frayed? Answer me.” |
| p20 | you need me | no | “Oh, hello! I haggle. Best in the land, really. You're lucky I came. Is the pay any good?” | “Ha! Counting your coins. I'd have done it faster.” |
| p21 | strictly business | yes | “Hm. I'm Brigan. I bargain, and I threaten. What's the pay? Make it worth my time.” | “Counting my share. Did you need something?” |
| p22 | heard you're hiring | yes | “Um... I'm Goriel. I sew and know herbs. Is the pay even enough?” | “Oh, just mending. It won't last.” |
| p23 | nowhere better to be | no | “Hm, hello. I forge and I track. Is the pay any good, or just the company?” | “Still at the forge, boss. Come watch.” |
| p24 | eager | yes | “Um, hello. Wilga. I mend things and calm beasts. Is there a stable?” | “Um, this strap is nearly worn through.” |
| p25 | heard you're hiring | no | “Hm. Hello. I cook and mend gear. This camp won't last the winter, will it?” | “Snares are set. Nothing will come.” |
| p26 | you need me | yes | “Hm. Sevra. I lead, and I fight up close. You need me. Is the pay ever on time?” | “Reading. Don't ask what. You won't like it.” |
| p27 | you need me | no | “Oh, hello. I shoot, and I patch wounds. You look short-handed, friend. Is the pay fair?” | “Sorting herbs, boss. Care to guess which cures?” |
| p28 | owes you | yes | “Hm. Darga. I scare folks and I know plants. I owe you. Where's my bunk?” | “Sorting seeds. Go on, count them yourself.” |
| p29 | trial run | no | “Um, hi. I track and I patch wounds. You always have this much mud in camp?” | “Oh, it's you. Checking up?” |
| p30 | heard you're hiring | yes | “Hm. Sarka. I cook. Heard you need hands. Where's the kitchen?” | “Onions. Stand out of my light.” |

## p01 Kyrran: Brave (man)

- **Inputs:** elf man, once a wizard; met as a drifter at the back table. Traits shown: Brave. Top skill: Survival; fighting style: none; knows Intimidation; fights with -; work deal Leadership, Survival, Cooking, Animal Handling, Nature, Mining (pick 3); battle deal - (pick 0).
- **Dealt:** boisterous bruiser (Brave), tough survivor (Brave), big brother (Brave), knight in shining armor (Brave), crusader (Brave), cool guy (Brave) · **Stance:** heard you're hiring · **Named:** yes
- **Took:** tough survivor · **Persona:** “Weary tough survivor”
- **Trade:** Storm wizard · **Picks:** work ["Survival","Nature","Animal Handling"], battle null, room Elven · **Speech:** dry, calm, few words
- **Greeting:** “Hm. Kyrran. I track and read weather. Does this camp always smoke like that?”
- **Card line:** “Rain by dusk. Move the hay.” · **Remark:** “Well, the stew's hot, anyway.”
- **Bio:** A storm wizard who lost his tower and wandered the roads, trading weather warnings for bread.

## p02 Haldis: Craven (woman)

- **Inputs:** wolfkin woman, once a artisan; met as a sellsword counting coins by the fire. Traits shown: Tough, Craven. Quirk: gives everyone a nickname. Top skill: Animal Handling; fighting style: Holy; knows Athletics; fights with -; work deal Animal Handling, Smithing, Survival, Intimidation (pick 2); battle deal Spirit, Ranged (pick 1).
- **Dealt:** smug (Craven), recluse (Craven), dandere (Craven), flatterer (Craven), superstitious (Craven), opportunist (Craven) · **Stance:** trial run · **Named:** yes
- **Took:** opportunist · **Persona:** “Tough opportunist”
- **Trade:** Bladesmith · **Picks:** work ["Smithing","Intimidation"], battle ["Ranged"], room Medieval · **Speech:** gruff, wheedling
- **Greeting:** “Hm. Haldis. I smith, and I'm good at threats. Is the pay steady? I'll stay a while.”
- **Card line:** “Fixing a buckle, Sunshine. Are we winning?” · **Remark:** “Fine, I'll stand behind you.”
- **Bio:** A wolfkin bladesmith who left her cold forge when the work dried up and now follows the coin.

## p03 Lucan: Calm (man)

- **Inputs:** wolfkin man, once a mercenary; met as a fighter pulled from a burning wagon. Traits shown: Calm. Top skill: Smithing; fighting style: Crossbow; knows Nature; fights with -; work deal Athletics, Smithing, Intimidation, Mining, Cooking, Tailoring (pick 3); battle deal Melee, Ranged (pick 1).
- **Dealt:** manipulator (Calm), deadpan snarker (Calm), saint (Calm), sweetheart (Calm), kuudere (Calm), jaded (Calm) · **Stance:** heard you're hiring · **Named:** no
- **Took:** saint + jaded · **Persona:** “Jaded saint”
- **Trade:** Caravan guard · **Picks:** work ["Athletics","Cooking","Intimidation"], battle ["Melee"], room Tribal · **Speech:** soft, dry, unhurried
- **Greeting:** “Hm. Hello. I cook, and I can run all day. Is the camp always this quiet?”
- **Card line:** “Just stirring. Want a taste?” · **Remark:** “Oh, rain by dusk. Bring a cloak.”
- **Bio:** A wolfkin caravan guard who has walked out of too many fires.

## p04 Verena: Wrathful (woman)

- **Inputs:** human woman, once a apprentice; met as a wanderer who bought the whole room a round. Traits shown: Dim, Very Beautiful, Wrathful. Top skill: Alchemy; fighting style: none; knows Alchemy; fights with -; work deal Tailoring, Intimidation, Mining, Negotiation (pick 2); battle deal - (pick 0).
- **Dealt:** jerk (Wrathful), bully (Wrathful), grump (Wrathful), paper tiger (Wrathful), mood swinger (Wrathful), loose cannon (Wrathful) · **Stance:** you need me · **Named:** yes
- **Took:** loose cannon · **Persona:** “Gorgeous loose cannon”
- **Trade:** Dyer's apprentice · **Picks:** work ["Tailoring","Intimidation"], battle null, room Classical · **Speech:** loud, blunt, hasty
- **Greeting:** “Hm. Verena. I sew, and I scare people. Your company needs me, so where's my bed?”
- **Card line:** “Mending this. Who ripped it? Tell me!” · **Remark:** “Oh, soup again? I'll throw it!”
- **Bio:** A dyer's apprentice whose looks got her hired and whose temper got her thrown out.

## p05 Rogum: Humble (man)

- **Inputs:** orc man, once a farmer; met as a hunter who barely looked up. Traits shown: Very Handsome, Scarred, Humble. Top skill: Mining; fighting style: Frost; knows Crafting; fights with -; work deal Mining, Nature (pick 1); battle deal Spirit, Magic (pick 1).
- **Dealt:** shundere (Humble), flatterer (Humble), dandere (Humble), by-the-book (Humble), shrinking violet (Humble), innocent (Humble) · **Stance:** trial run · **Named:** no
- **Took:** shrinking violet · **Persona:** “Scarred shrinking violet”
- **Trade:** Barley farmer · **Picks:** work ["Nature"], battle ["Spirit"], room Medieval · **Speech:** quiet, apologetic
- **Greeting:** “Um... hello. I grow crops. I mend tools too. Is this bunk all right for now?”
- **Card line:** “Oh, just weeding. Am I in the way?” · **Remark:** “Um, the soup is good. Thank you.”
- **Bio:** A barley farmer who worked one stony field until hard years and raiders drove him off it.

## p06 Olvara: Lustful (woman)

- **Inputs:** orc woman, once a sailor; met as a drifter at the back table. Traits shown: Lustful, Pessimist. Top skill: Crafting; fighting style: Dark; knows Smithing; fights with -; work deal Athletics, Animal Handling, Mining, Crafting (pick 2); battle deal Magic, Melee (pick 1).
- **Dealt:** lecher (Lustful), onee-san (Lustful), casanova (Lustful), masochist (Lustful), yandere (Lustful), kanedere (Lustful) · **Stance:** nowhere better to be · **Named:** yes
- **Took:** lecher · **Persona:** “Gloomy lecher”
- **Trade:** Sail rigger · **Picks:** work ["Athletics","Crafting"], battle ["Melee"], room Martial · **Speech:** flirty, gloomy, dry
- **Greeting:** “Hm. Olvara. I climb and mend things. You're easy on the eyes. Pay's bad, I bet.”
- **Card line:** “Mending this. It'll tear again, probably.” · **Remark:** “Rain again. Come keep me warm?”
- **Bio:** A sail rigger who spent years aloft on merchant ships, always expecting the mast to snap.

## p07 Yaldrin: Zealous (man)

- **Inputs:** dragonkin man, once a artisan; met as a sellsword counting coins by the fire. Traits shown: Zealous, Optimist. Top skill: Mining; fighting style: none; knows Mining; fights with -; work deal Leadership, Cooking, Survival, Crafting (pick 2); battle deal - (pick 0).
- **Dealt:** knight templar (Zealous), kamidere (Zealous), chuunibyou (Zealous), nerd (Zealous), yandere (Zealous), mad scientist (Zealous) · **Stance:** sizing you up · **Named:** no
- **Took:** chuunibyou · **Persona:** “Cheerful chuunibyou”
- **Trade:** Glassblower · **Picks:** work ["Crafting","Leadership"], battle null, room Ancient · **Speech:** theatrical, cheerful, grand
- **Greeting:** “Hm, hello. I make and mend things. Fate brought me here, I think. Are you really the leader?”
- **Card line:** “My flame shapes something grand today!” · **Remark:** “Ha, this stew is destined for greatness!”
- **Bio:** A dragonkin glassblower who shaped fine vases and lamps until the work dried up.

## p08 Ishka: Lazy (woman)

- **Inputs:** dragonkin woman, once a laborer; met as a fighter pulled from a burning wagon. Traits shown: Lazy. Top skill: Artistry; fighting style: Crossbow; knows Artistry; fights with -; work deal Nature, Cooking (pick 1); battle deal Spirit, Ranged (pick 1).
- **Dealt:** spoiled rich (Lazy), laid-back (Lazy), coward (Lazy), freeloader (Lazy), himedere (Lazy), nemuidere (Lazy) · **Stance:** owes you · **Named:** yes
- **Took:** nemuidere + freeloader · **Persona:** “Sleepy freeloader”
- **Trade:** Grain porter · **Picks:** work ["Cooking"], battle ["Ranged"], room Rustic · **Speech:** slow, drowsy, cheerful
- **Greeting:** “Hm... hello. I'm Ishka. I cook. I owe you for the wagon. Is there a bed nearby?”
- **Card line:** “Mm? Oh, the stew. I'm tasting it.” · **Remark:** “Are you eating that? Can I share?”
- **Bio:** A grain porter who hauled sacks all day and now naps whenever she can.

## p09 Umara: Proud, Kind (woman)

- **Inputs:** dragonkin woman, once a bandit; met as a wanderer who bought the whole room a round. Traits shown: Proud, Kind, Pessimist. Top skill: Mining; fighting style: Fire; knows Survival; fights with -; work deal Crafting, Intimidation, Mining, Athletics (pick 2); battle deal Magic, Ranged (pick 1).
- **Dealt:** smug tease (Proud), genius (Proud), chuunibyou (Proud), team mom (Kind), sweetheart (Kind), gentle giant (Kind) · **Stance:** sizing you up · **Named:** no
- **Took:** smug tease + team mom · **Persona:** “Smug tease team mom”
- **Trade:** Highwaywoman · **Picks:** work ["Intimidation","Athletics"], battle ["Ranged"], room Rustic · **Speech:** teasing, fussy, gloomy
- **Greeting:** “Hm. I shoot a bow and I run fast. You're the boss? Cute. Pay better be real.”
- **Card line:** “Don't hover. Eat first, then we'll fail.” · **Remark:** “Well, this roof won't last the winter.”
- **Bio:** A dragonkin highwaywoman who robbed merchant roads from the cliffs and still fed every starving cutthroat in her gang.

## p10 Falk: Patient, Cruel (man)

- **Inputs:** human man, once a laborer; met as a hunter who barely looked up. Traits shown: Patient, Cruel. Top skill: Athletics; fighting style: none; knows Mining; fights with -; work deal Athletics, Crafting, Intimidation, Cooking, Survival, Tailoring (pick 3); battle deal - (pick 0).
- **Dealt:** sadist (Patient), paranoid (Patient), daddy (Patient), heartless sellsword (Cruel), bully (Cruel), two-faced (Cruel) · **Stance:** nowhere better to be · **Named:** yes
- **Took:** sadist · **Persona:** “Cruel sadist”
- **Trade:** Stone breaker · **Picks:** work ["Survival","Intimidation","Athletics"], battle null, room Ancient · **Speech:** slow, soft, mocking
- **Greeting:** “Hm. Falk. I track things, and I scare people. Is that your whole company?”
- **Card line:** “Take your time. I'm enjoying this.” · **Remark:** “Rain soon. Good. Mud slows people.”
- **Bio:** A quarry laborer who spent years breaking stone and watching men get hurt.

## p11 Tomoe: Reckless, Gregarious (woman)

- **Inputs:** human woman, once a monk; met as a drifter at the back table. Traits shown: Reckless, Gregarious. Top skill: Animal Handling; fighting style: Holy; knows Animal Handling; fights with -; work deal Athletics, Nature (pick 1); battle deal Spirit, Magic (pick 1).
- **Dealt:** blood knight (Reckless), smug tease (Reckless), loose cannon (Reckless), tease (Gregarious), gyaru (Gregarious), queen bee (Gregarious) · **Stance:** strictly business · **Named:** no
- **Took:** gyaru · **Persona:** “Reckless gyaru”
- **Trade:** Warrior monk · **Picks:** work ["Athletics"], battle ["Spirit"], room Martial · **Speech:** loud, cheerful, bold
- **Greeting:** “Oh, hi! I climb and run fast. So, is the pay good, or what?”
- **Card line:** “Hey, boss! Watch me climb this!” · **Remark:** “Ha, this camp is way too quiet!”
- **Bio:** A warrior monk who left the temple for louder fights and better pay.

## p12 Toren: Quiet, Honest (man)

- **Inputs:** catfolk man, once a apprentice; met as a sellsword counting coins by the fire. Traits shown: Scarred, Quiet, Honest. Top skill: Athletics; fighting style: Weapon and shield; knows Athletics; fights with -; work deal Animal Handling, Nature (pick 1); battle deal Melee, Magic (pick 1).
- **Dealt:** cloudcuckoolander (Quiet), the stoic (Quiet), aloof prince (Quiet), himbo (Honest), mercenary professional (Honest), the reliable one (Honest) · **Stance:** sizing you up · **Named:** no
- **Took:** the stoic + mercenary professional · **Persona:** “Stoic mercenary”
- **Trade:** Farrier apprentice · **Picks:** work ["Animal Handling"], battle ["Melee"], room Medieval · **Speech:** quiet, blunt
- **Greeting:** “Hm. Hello. I calm horses. You pay on time, yes?”
- **Card line:** “Hold still. Almost done.” · **Remark:** “Coin's good. Stew's fine.”
- **Bio:** A farrier's apprentice turned sellsword, scarred by hooves.

## p13 Nomi: Stubborn, Greedy (woman)

- **Inputs:** catfolk woman, once a witch; met as a fighter pulled from a burning wagon. Traits shown: Sharp-eyed, Stubborn, Greedy. Top skill: Cooking; fighting style: none; knows Intimidation; fights with -; work deal Negotiation, Crafting, Nature, Survival, Athletics, Cooking (pick 3); battle deal - (pick 0).
- **Dealt:** tomboy (Stubborn), miser (Stubborn), disciplinarian (Stubborn), ojou-sama (Greedy), rogue (Greedy), spoiled rich (Greedy) · **Stance:** strictly business · **Named:** yes
- **Took:** rogue · **Persona:** “Stubborn rogue”
- **Trade:** Hedge witch · **Picks:** work ["Nature","Negotiation","Crafting"], battle null, room Arabesque · **Speech:** dry, haggling, blunt
- **Greeting:** “Hm. I'm Nomi. I know plants. How much is the pay, exactly? Put it in writing.”
- **Card line:** “Is this part of the pay?” · **Remark:** “Hm, that coin looks clipped.”
- **Bio:** A hedge witch who sold charms and cures to villagers, never for free.

## p14 Ruzan: Fickle, Lustful (man)

- **Inputs:** catfolk man, once a merchant; met as a wanderer who bought the whole room a round. Traits shown: Scarred, Fickle, Lustful, Sanguine. Top skill: Smithing; fighting style: Draconic; knows Smithing; fights with -; work deal Negotiation, Intimidation (pick 1); battle deal Melee, Spirit (pick 1).
- **Dealt:** mood swinger (Fickle), doormat (Fickle), casanova (Fickle), narcissist (Lustful), kanedere (Lustful), lecher (Lustful) · **Stance:** heard you're hiring · **Named:** no
- **Took:** casanova · **Persona:** “Lustful casanova”
- **Trade:** Ironmonger · **Picks:** work ["Negotiation"], battle ["Melee"], room Arabesque · **Speech:** smooth, warm, teasing
- **Greeting:** “Hm, hello. I smith and I bargain. Is the pay any good, or just you?”
- **Card line:** “Mm, just hammering. Come watch me?” · **Remark:** “Oh, you look lovely in this light.”
- **Bio:** An ironmonger who sold blades and tools along the trade roads, and wears the scars of bad deals.

## p15 Savka: Cynical, Diligent (woman)

- **Inputs:** catfolk woman, once a witch; met as a hunter who barely looked up. Traits shown: Scarred, Cynical, Diligent. Top skill: Nature; fighting style: Dark; knows Nature; fights with -; work deal Negotiation, Intimidation (pick 1); battle deal Magic, Melee (pick 1).
- **Dealt:** miser (Cynical), genius (Cynical), heartless sellsword (Cynical), by-the-book (Diligent), disciplinarian (Diligent), team mom (Diligent) · **Stance:** nowhere better to be · **Named:** yes
- **Took:** heartless sellsword · **Persona:** “Diligent heartless sellsword”
- **Trade:** Bog witch · **Picks:** work ["Intimidation"], battle ["Magic"], room Ancient · **Speech:** dry, blunt, few words
- **Greeting:** “Hm. Savka. I know weather and plants. Rain's coming. Where do I start?”
- **Card line:** “Busy. Grinding roots. Don't touch that.” · **Remark:** “Rain again. Of course it is.”
- **Bio:** A scarred bog witch who brewed cures and curses for coin, until the villages ran her out.

## p16 Bodin: Chaste, Temperate (man)

- **Inputs:** human man, once a physician; met as a drifter at the back table. Traits shown: Scarred, Chaste, Temperate, Sanguine. Top skill: Nature; fighting style: none; knows Tailoring; fights with -; work deal Lore, Survival, Crafting, Mining, Athletics, Nature (pick 3); battle deal - (pick 0).
- **Dealt:** gentleman (Chaste), saint (Chaste), zealot (Chaste), daddy (Temperate), workaholic (Temperate), zen master (Temperate) · **Stance:** sizing you up · **Named:** no
- **Took:** daddy · **Persona:** “Chaste daddy”
- **Trade:** Field surgeon · **Picks:** work ["Nature","Lore","Survival"], battle null, room Medieval · **Speech:** stern, calm, warm
- **Greeting:** “Hm. I know plants. Not sure about you yet. Have you eaten today?”
- **Card line:** “Sorting herbs. Have you eaten yet?” · **Remark:** “Good bread today. Eat before you fight.”
- **Bio:** A scarred field surgeon who stitched soldiers up on the battlefield.

## p17 Dalila: Deceitful, Brave (woman)

- **Inputs:** catfolk woman, once a mercenary; met as a sellsword counting coins by the fire. Traits shown: Fat, Deceitful, Brave. Top skill: Smithing; fighting style: Two-handed graceful; knows Doctor; fights with -; work deal Smithing, Crafting, Mining, Intimidation (pick 2); battle deal Melee, Ranged (pick 1).
- **Dealt:** queen bee (Deceitful), stepford smiler (Deceitful), femme fatale (Deceitful), crusader (Brave), hot-blooded (Brave), blood knight (Brave) · **Stance:** heard you're hiring · **Named:** yes
- **Took:** femme fatale + hot-blooded · **Persona:** “Hot-blooded femme fatale”
- **Trade:** Sellsword · **Picks:** work ["Smithing","Intimidation"], battle ["Melee"], room Arabesque · **Speech:** warm, teasing, bold
- **Greeting:** “Hm, hello. Dalila. I work a forge and I scare folks. Is the pay good, or just good talk?”
- **Card line:** “Mind the fire, darling. Need something from me?” · **Remark:** “Another bowl? Oh, you spoil me, darling.”
- **Bio:** A sellsword who fought for any purse and talked her way out of every debt.

## p18 Nedrick: Kind, Lazy (man)

- **Inputs:** dragonkin man, once a apprentice; met as a fighter pulled from a burning wagon. Traits shown: Fat, Kind, Lazy, Pessimist. Top skill: Roguery; fighting style: Firearm; knows Crafting; fights with -; work deal Athletics, Roguery, Negotiation, Survival (pick 2); battle deal Ranged, Magic (pick 1).
- **Dealt:** deredere (Kind), delinquent (Kind), saint (Kind), nemuidere (Lazy), glutton (Lazy), lecher (Lazy) · **Stance:** sizing you up · **Named:** no
- **Took:** glutton · **Persona:** “Kind glutton”
- **Trade:** Baker's apprentice · **Picks:** work ["Negotiation","Survival"], battle ["Magic"], room Japanese · **Speech:** slow, gloomy, gentle
- **Greeting:** “Hm. You're the leader? I haggle and I mend. Is there food, or will we starve?”
- **Card line:** “Mm, still chewing. Is there more?” · **Remark:** “Bread's nice. It'll be gone soon.”
- **Bio:** A baker's apprentice who minded the ovens and ate the day's mistakes.

## p19 Isarel: Wrathful, Zealous (woman)

- **Inputs:** elf woman, once a sailor; met as a wanderer who bought the whole room a round. Traits shown: Sharp-eyed, Wrathful, Zealous. Top skill: Nature; fighting style: none; knows Athletics; fights with -; work deal Survival, Tailoring, Negotiation, Nature, Mining, Cooking (pick 3); battle deal - (pick 0).
- **Dealt:** bully (Wrathful), vengeful (Wrathful), delinquent (Wrathful), yandere (Zealous), loyal retainer (Zealous), crusader (Zealous) · **Stance:** nowhere better to be · **Named:** yes
- **Took:** crusader · **Persona:** “Wrathful crusader”
- **Trade:** Masthead lookout · **Picks:** work ["Survival","Nature","Cooking"], battle null, room Elven · **Speech:** blunt, fierce, preachy
- **Greeting:** “Hm. Isarel. I read weather. That sword of yours looks dull. Who are we fighting?”
- **Card line:** “Who left this rope frayed? Answer me.” · **Remark:** “Clear sky tonight. Shame to waste it.”
- **Bio:** A masthead lookout who spotted reefs and raiders from the crow's nest and swore by her sea god.

## p20 Tomasi: Gregarious, Deceitful (man)

- **Inputs:** catfolk man, once a noble; met as a hunter who barely looked up. Traits shown: Weak, Gregarious, Deceitful. Top skill: Lore; fighting style: Single weapon; knows Lore; fights with -; work deal Nature, Negotiation (pick 1); battle deal Melee, Spirit (pick 1).
- **Dealt:** stepford smiler (Gregarious), tease (Gregarious), shameless flirt (Gregarious), secret pervert (Deceitful), braggart (Deceitful), casanova (Deceitful) · **Stance:** you need me · **Named:** no
- **Took:** braggart · **Persona:** “Friendly braggart”
- **Trade:** Spice baron · **Picks:** work ["Negotiation"], battle ["Spirit"], room Arabesque · **Speech:** chatty, boastful, smooth
- **Greeting:** “Oh, hello! I haggle. Best in the land, really. You're lucky I came. Is the pay any good?”
- **Card line:** “Ha! Counting your coins. I'd have done it faster.” · **Remark:** “I once fought twenty men. Maybe ten.”
- **Bio:** A ruined spice baron who talked his way through court and creditors.

## p21 Brigan: Proud, Cruel, Greedy (man)

- **Inputs:** wolfkin man, once a merchant; met as a drifter at the back table. Traits shown: Proud, Cruel, Greedy. Top skill: Cooking; fighting style: Unorthodox; knows Mining; fights with -; work deal Negotiation, Intimidation, Leadership, Cooking (pick 2); battle deal Magic, Ranged (pick 1).
- **Dealt:** showman (Proud), hinedere (Proud), sadist (Cruel), kamidere (Cruel), foodie (Greedy), spoiled rich (Greedy) · **Stance:** strictly business · **Named:** yes
- **Took:** kamidere · **Persona:** “Greedy kamidere”
- **Trade:** Moneylender · **Picks:** work ["Negotiation","Intimidation"], battle ["Ranged"], room Rustic · **Speech:** cold, haughty, curt
- **Greeting:** “Hm. I'm Brigan. I bargain, and I threaten. What's the pay? Make it worth my time.”
- **Card line:** “Counting my share. Did you need something?” · **Remark:** “Hm, thin soup again. Pay us more.”
- **Bio:** A wolfkin moneylender who bled debtors dry and called it business.

## p22 Goriel: Humble, Kind, Diligent (woman)

- **Inputs:** elf woman, once a priest; met as a sellsword counting coins by the fire. Traits shown: Humble, Kind, Diligent, Pessimist. Top skill: Roguery; fighting style: none; knows Survival; fights with -; work deal Roguery, Nature, Mining, Tailoring, Negotiation, Intimidation (pick 3); battle deal - (pick 0).
- **Dealt:** by-the-book (Humble), shundere (Humble), deredere (Kind), rogue (Kind), disciplinarian (Diligent), workaholic (Diligent) · **Stance:** heard you're hiring · **Named:** yes
- **Took:** shundere + workaholic · **Persona:** “Gloomy workaholic”
- **Trade:** Hospice priest · **Picks:** work ["Nature","Tailoring","Negotiation"], battle null, room Elven · **Speech:** soft, gloomy, humble
- **Greeting:** “Um... I'm Goriel. I sew and know herbs. Is the pay even enough?”
- **Card line:** “Oh, just mending. It won't last.” · **Remark:** “Rain again. Well, the herbs will like it.”
- **Bio:** A hospice priest who sat with the dying and tended them until the temple emptied.

## p23 Kaelen: Brave, Reckless, Lustful (man)

- **Inputs:** elf man, once a wizard; met as a fighter pulled from a burning wagon. Traits shown: Skinny, Scarred, Brave, Reckless, Lustful. Top skill: Athletics; fighting style: Beast form; knows Athletics; fights with -; work deal Smithing, Cooking, Survival, Tailoring (pick 2); battle deal Melee, Magic (pick 1).
- **Dealt:** tough survivor (Brave), knight in shining armor (Brave), klutz (Reckless), masochist (Reckless), bad boy (Lustful), narcissist (Lustful) · **Stance:** nowhere better to be · **Named:** no
- **Took:** knight in shining armor + bad boy · **Persona:** “Bad boy knight”
- **Trade:** Pyromancer · **Picks:** work ["Smithing","Survival"], battle ["Magic"], room Elven · **Speech:** cocky, warm, teasing
- **Greeting:** “Hm, hello. I forge and I track. Is the pay any good, or just the company?”
- **Card line:** “Still at the forge, boss. Come watch.” · **Remark:** “Warm night. Who's sharing my fire?”
- **Bio:** A scarred pyromancer who burned through war camps and bedchambers alike.

## p24 Wilga: Craven, Quiet, Honest (woman)

- **Inputs:** orc woman, once a monk; met as a wanderer who bought the whole room a round. Traits shown: Sharp-eyed, Craven, Quiet, Honest. Top skill: Animal Handling; fighting style: Unarmed; knows Animal Handling; fights with -; work deal Negotiation, Crafting (pick 1); battle deal Ranged, Melee (pick 1).
- **Dealt:** rookie (Craven), dandere (Craven), shundere (Quiet), kuudere (Quiet), workaholic (Honest), innocent (Honest) · **Stance:** eager · **Named:** yes
- **Took:** dandere · **Persona:** “Honest dandere”
- **Trade:** Stable monk · **Picks:** work ["Crafting"], battle ["Ranged"], room Japanese · **Speech:** soft, hesitant, plain
- **Greeting:** “Um, hello. Wilga. I mend things and calm beasts. Is there a stable?”
- **Card line:** “Um, this strap is nearly worn through.” · **Remark:** “Oh, the bread's good today.”
- **Bio:** A stable monk who kept the temple's beasts and left when the fighting came.

## p25 Tavren: Calm, Patient, Cynical (man)

- **Inputs:** wolfkin man, once a hunter; met as a hunter who barely looked up. Traits shown: Skinny, Calm, Patient, Cynical, Pessimist. Top skill: Athletics; fighting style: none; knows Survival; fights with -; work deal Mining, Negotiation, Intimidation, Cooking, Crafting, Athletics (pick 3); battle deal - (pick 0).
- **Dealt:** kuudere (Calm), manipulator (Calm), gentle giant (Patient), vengeful (Patient), cynic (Cynical), deadpan snarker (Cynical) · **Stance:** heard you're hiring · **Named:** no
- **Took:** cynic · **Persona:** “Patient cynic”
- **Trade:** Trapper · **Picks:** work ["Crafting","Cooking","Athletics"], battle null, room Rustic · **Speech:** dry, flat, unhurried
- **Greeting:** “Hm. Hello. I cook and mend gear. This camp won't last the winter, will it?”
- **Card line:** “Snares are set. Nothing will come.” · **Remark:** “Rain again. Of course it is.”
- **Bio:** A trapper who set snares in the high pinewoods and sold pelts to anyone who would pay.

## p26 Sevra: Stubborn, Zealous, Chaste (woman)

- **Inputs:** wolfkin woman, once a officer; met as a drifter at the back table. Traits shown: Stubborn, Zealous, Chaste, Pessimist. Top skill: Leadership; fighting style: Single weapon; knows Leadership; fights with -; work deal Lore, Nature (pick 1); battle deal Melee, Magic (pick 1).
- **Dealt:** honor-bound (Stubborn), sourpuss (Stubborn), crusader (Zealous), knight templar (Zealous), zen master (Chaste), zealot (Chaste) · **Stance:** you need me · **Named:** yes
- **Took:** sourpuss + crusader · **Persona:** “Sourpuss crusader”
- **Trade:** Cavalry captain · **Picks:** work ["Lore"], battle ["Melee"], room Gothic · **Speech:** gruff, grim, stiff
- **Greeting:** “Hm. Sevra. I lead, and I fight up close. You need me. Is the pay ever on time?”
- **Card line:** “Reading. Don't ask what. You won't like it.” · **Remark:** “Rain again. Of course it is.”
- **Bio:** A cavalry captain who lost most of her riders and still holds to the creed she swore over them.

## p27 Stogar: Fickle, Gregarious, Temperate (man)

- **Inputs:** orc man, once a knight; met as a sellsword counting coins by the fire. Traits shown: Sharp-eyed, Fickle, Gregarious, Temperate. Top skill: Doctor; fighting style: Holy; knows Doctor; fights with -; work deal Tailoring, Nature (pick 1); battle deal Spirit, Ranged (pick 1).
- **Dealt:** cloudcuckoolander (Fickle), trickster (Fickle), nerd (Gregarious), smooth talker (Gregarious), consummate professional (Temperate), gentleman (Temperate) · **Stance:** you need me · **Named:** no
- **Took:** gentleman + trickster · **Persona:** “Gentleman trickster”
- **Trade:** Hospitaller knight · **Picks:** work ["Nature"], battle ["Ranged"], room Martial · **Speech:** chatty, courteous, teasing
- **Greeting:** “Oh, hello. I shoot, and I patch wounds. You look short-handed, friend. Is the pay fair?”
- **Card line:** “Sorting herbs, boss. Care to guess which cures?” · **Remark:** “Lovely evening for an ambush, isn't it?”
- **Bio:** A Hospitaller knight who guarded pilgrim roads and tended the wounded, now a sellsword.

## p28 Darga: Wrathful, Deceitful, Lazy (woman)

- **Inputs:** orc woman, once a farmer; met as a fighter pulled from a burning wagon. Traits shown: Tall, Sharp-eyed, Wrathful, Deceitful, Lazy. Top skill: Leadership; fighting style: none; knows Leadership; fights with -; work deal Crafting, Cooking, Intimidation, Nature (pick 2); battle deal - (pick 0).
- **Dealt:** tsundere (Wrathful), delinquent (Wrathful), mysterious (Deceitful), femme fatale (Deceitful), yottadere (Lazy), coward (Lazy) · **Stance:** owes you · **Named:** yes
- **Took:** delinquent · **Persona:** “Deceitful delinquent”
- **Trade:** Pig farmer · **Picks:** work ["Intimidation","Nature"], battle null, room Martial · **Speech:** gruff, sly, slow
- **Greeting:** “Hm. Darga. I scare folks and I know plants. I owe you. Where's my bunk?”
- **Card line:** “Sorting seeds. Go on, count them yourself.” · **Remark:** “Rain by dusk. My knee says so.”
- **Bio:** A tall pig farmer who ran her pens by bullying the hands and dodging chores herself.

## p29 Yaren: Kind, Cynical, Fickle (man)

- **Inputs:** elf man, once a hunter; met as a wanderer who bought the whole room a round. Traits shown: Clumsy, Kind, Cynical, Fickle. Top skill: Animal Handling; fighting style: Unarmed; knows Animal Handling; fights with -; work deal Intimidation, Doctor, Negotiation, Survival (pick 2); battle deal Spirit, Melee (pick 1).
- **Dealt:** saint (Kind), gentle giant (Kind), hinedere (Cynical), cynic (Cynical), nervous wreck (Fickle), casanova (Fickle) · **Stance:** trial run · **Named:** no
- **Took:** gentle giant + cynic · **Persona:** “Gentle giant cynic”
- **Trade:** Stag hunter · **Picks:** work ["Survival","Doctor"], battle ["Melee"], room Elven · **Speech:** dry, gentle, mumbling
- **Greeting:** “Um, hi. I track and I patch wounds. You always have this much mud in camp?”
- **Card line:** “Oh, it's you. Checking up?” · **Remark:** “Hm, the stew's only a little burnt.”
- **Bio:** An elf stag hunter who knocked over more traps than he set.

## p30 Sarka: Proud, Quiet, Diligent (woman)

- **Inputs:** dragonkin woman, once a thug; met as a hunter who barely looked up. Traits shown: Fat, Scarred, Proud, Quiet, Diligent. Top skill: Doctor; fighting style: Dark; knows Doctor; fights with -; work deal Cooking, Mining (pick 1); battle deal Ranged, Magic (pick 1).
- **Dealt:** ice queen (Proud), ojou-sama (Proud), kuudere (Quiet), cloudcuckoolander (Quiet), obsessive (Diligent), workaholic (Diligent) · **Stance:** heard you're hiring · **Named:** yes
- **Took:** kuudere · **Persona:** “Proud kuudere”
- **Trade:** Debt collector · **Picks:** work ["Cooking"], battle ["Ranged"], room Rustic · **Speech:** quiet, blunt, dry
- **Greeting:** “Hm. Sarka. I cook. Heard you need hands. Where's the kitchen?”
- **Card line:** “Onions. Stand out of my light.” · **Remark:** “Stew's done. Eat before it cools.”
- **Bio:** A debt collector who broke doors and knees for a dock lender.
