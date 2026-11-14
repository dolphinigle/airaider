# E-0215 Persona round 3 (Sonnet stand-in, D-0622)

Thirty recruits (mercs, no captives): 8 of one personality trait, 12 of two, 10 of three, both genders, all 24 traits. Summary table first, then each recruit in full: the engine's inputs (the six dealt archetypes with the trait that dealt each) and every field the call wrote, as the game's check kept it. Fallback: the Persona with the AI off.

| id | traits | gender | took | Persona | ok (arch / persona) | fallback |
|---|---|---|---|---|---|---|
| p01 | Brave | man | cool guy | Weary cool guy | yes / yes | Boisterous bruiser |
| p02 | Craven | woman | opportunist | Tough opportunist | yes / yes | Smug |
| p03 | Calm | man | jaded + sweetheart | Jaded sweetheart | yes / yes | Manipulator |
| p04 | Wrathful | woman | loose cannon | Dim loose cannon | yes / yes | Jerk |
| p05 | Humble | man | shrinking violet | Handsome shrinking violet | yes / yes | Shundere |
| p06 | Lustful | woman | lecher | Gloomy lecher | yes / yes | Lecher |
| p07 | Zealous | man | chuunibyou | Cheerful chuunibyou | yes / yes | Knight templar |
| p08 | Lazy | woman | laid-back + coward | Laid-back coward | yes / yes | Spoiled rich |
| p09 | Proud, Kind | woman | genius + team mom | Genius team mom | yes / yes | Smug tease |
| p10 | Patient, Cruel | man | sadist | Cruel sadist | yes / yes | Sadist |
| p11 | Reckless, Gregarious | woman | blood knight + tease | Teasing blood knight | yes / yes | Blood knight |
| p12 | Quiet, Honest | man | mercenary professional | Quiet mercenary professional | yes / yes | Cloudcuckoolander |
| p13 | Stubborn, Greedy | woman | miser | Greedy miser | yes / yes | Tomboy |
| p14 | Fickle, Lustful | man | casanova | Randy casanova | yes / yes | Mood swinger |
| p15 | Cynical, Diligent | woman | heartless sellsword | Diligent sellsword | yes / yes | Miser |
| p16 | Chaste, Temperate | man | saint | Temperate saint | yes / yes | Gentleman |
| p17 | Deceitful, Brave | woman | queen bee | Brave queen bee | yes / yes | Queen bee |
| p18 | Kind, Lazy | man | glutton | Kind glutton | yes / yes | Deredere |
| p19 | Wrathful, Zealous | woman | crusader | Wrathful crusader | yes / yes | Bully |
| p20 | Gregarious, Deceitful | man | shameless flirt + braggart | Flirty braggart | yes / yes | Stepford smiler |
| p21 | Proud, Cruel, Greedy | man | kamidere | Greedy kamidere | yes / yes | Showman |
| p22 | Humble, Kind, Diligent | woman | shundere + deredere | Gloomy sweetheart | yes / yes | By-the-book |
| p23 | Brave, Reckless, Lustful | man | bad boy | Brave bad boy | yes / yes | Tough survivor |
| p24 | Craven, Quiet, Honest | woman | dandere | Honest wallflower | yes / yes | Rookie |
| p25 | Calm, Patient, Cynical | man | cynic | Patient cynic | yes / yes | Kuudere |
| p26 | Stubborn, Zealous, Chaste | woman | crusader + sourpuss | Sourpuss crusader | yes / yes | Honor-bound |
| p27 | Fickle, Gregarious, Temperate | man | trickster + gentleman | Trickster gentleman | yes / yes | Cloudcuckoolander |
| p28 | Wrathful, Deceitful, Lazy | woman | delinquent + mysterious | Mysterious delinquent | yes / yes | Tsundere |
| p29 | Kind, Cynical, Fickle | man | saint + cynic | Saint cynic | yes / yes | Saint |
| p30 | Proud, Quiet, Diligent | woman | ice queen + workaholic | Workaholic ice queen | yes / yes | Ice queen |

| id | stance | named | greeting | card line |
|---|---|---|---|---|
| p01 | heard you're hiring | yes | “Hey. Kyvren. I track and read the weather. Heard you're hiring. Any food left?” | “Rain by dusk. Tie the horses.” |
| p02 | trial run | yes | “Hey, Hadda here. I smith, and I track. Who pays best around here?” | “Sharpening this, Chief. Pay's on time, yeah?” |
| p03 | heard you're hiring | no | “Hey. I cook. I can run, too. Um, is there any stew left?” | “Still breathing, thanks for asking.” |
| p04 | you need me | yes | “Hey. Vesna. I scare people and haggle. You're lucky I'm here. What's for supper?” | “Stirring this. Is it supposed to smoke?” |
| p05 | trial run | no | “Um, hello. I grow things, and I mend things. Uh, is there enough bread?” | “Um, just sorting seeds. Am I in the way?” |
| p06 | nowhere better to be | yes | “Hey. I'm Olgra. I climb and I mend. Nice shoulders, boss. Pay's probably bad, though.” | “Mending this strap. It'll snap anyway, handsome.” |
| p07 | sizing you up | no | “Hey! I make and mend things. Fire-blood, you know. Um, is the pay good?” | “Mending this! Fate favors fine work.” |
| p08 | owes you | yes | “Hey, I'm Iskra. I cook. Um, no rush, right? Is there food yet?” | “Oh, hey. Just sitting. Is it dangerous?” |
| p09 | sizing you up | no | “Hey. I shoot and I climb. Um, you feed everyone here? This camp looks thin.” | “Careful with that. It'll probably break.” |
| p10 | nowhere better to be | yes | “Farrick. I track, and I scare folk. Hm. Does anyone here bruise easy?” | “Oh, just watching him squirm a bit.” |
| p11 | strictly business | no | “Hey. I'm quick on my feet and good with horses. What's the pay, boss?” | “Hah, watch this, boss!” |
| p12 | sizing you up | no | “Hey. I'm good with horses. Um, is the pay the same each week?” | “Mare's hoof was cracked. Fixed it.” |
| p13 | strictly business | yes | “Hey. I'm Nosha. I haggle and I mend things. What's the pay? Is supper free?” | “Don't touch that. It costs extra.” |
| p14 | heard you're hiring | no | “Oh, hey there. I do bargains. Uh, you always this good-looking, boss?” | “Haggling with the cook. Winning, too.” |
| p15 | nowhere better to be | yes | “Sahri. I cast spells and scare people. Is the pay on time?” | “Sorting herbs. Need something?” |
| p16 | sizing you up | no | “Hello. I stitch cloth and cuts. Um, is there any bread left?” | “Just boiling willow bark. Want some?” |
| p17 | heard you're hiring | yes | “Hello, Dasha here. I scare folks and work a forge. Is the pay good, darling?” | “Oh, darling. Just counting my coins. Need me?” |
| p18 | sizing you up | no | “Uh, hey. I haggle and mend things. Is there food here? Probably not.” | “Stewing this. It'll go wrong, though.” |
| p19 | nowhere better to be | yes | “Isendra. I read the weather. Um, is the pay on time, or do I hit someone?” | “Sharpening my knife. Who watched the ridge?” |
| p20 | you need me | no | “Hey! I talk well. Bargains, riddles, old books. You're lucky I came. Is that stew hot?” | “Almost done. Don't I look clever?” |
| p21 | strictly business | yes | “Brigan. I bargain, and I frighten people. What's the pay? Terms first.” | “Checking on me? Make it quick.” |
| p22 | heard you're hiring | yes | “Oh, hello. I'm Golwen. I know herbs and I sew. Um, will the pay last the winter?” | “Oh, just rolling bandages. Need some?” |
| p23 | nowhere better to be | no | “Hey. I cook. I work a forge, too. Got any wine, boss?” | “Just tending the coals. Come watch.” |
| p24 | eager | yes | “Um, hi. Wirga. I, uh, make and mend things. Is the stew ready?” | “Oh, just mending this strap.” |
| p25 | heard you're hiring | no | “Hey. I cook. I fix gear too. Is the food here any good? Probably not.” | “Mending this snare. Won't help.” |
| p26 | you need me | yes | “Hm. Sevra. I lead troops and read old writing. You're lucky. The camp will be damp, won't it?” | “Checking the guard. Why, do you doubt me?” |
| p27 | you need me | no | “Hey. I shoot, and I know herbs. You're lucky to find me. Is that stew free?” | “Picking herbs. Care to guess which one bites?” |
| p28 | owes you | yes | “Hey. Dakra. I'm good at scaring people. Plants too. Um, you the one who pulled me out?” | “Keep walking. I know that look.” |
| p29 | trial run | no | “Hey. I track things and patch people up. Uh, is the stew always this thin?” | “Oh, just patching my own thumb.” |
| p30 | heard you're hiring | yes | “Hm. Sarka. I cook. Heard you're hiring. Who feeds your people now?” | “Stew needs more time. Leave the lid.” |

## p01 Kyvren: Brave (man)

- **Inputs:** elf man, once a wizard; met as a drifter at the back table. Traits shown: Brave. Top skill: Survival; fighting style: none; knows Intimidation; fights with -; work deal Leadership, Survival, Cooking, Animal Handling, Nature, Mining (pick 3); battle deal - (pick 0).
- **Dealt:** boisterous bruiser (Brave), tough survivor (Brave), big brother (Brave), knight in shining armor (Brave), crusader (Brave), cool guy (Brave) · **Stance:** heard you're hiring · **Named:** yes
- **Took:** cool guy · **Persona:** “Weary cool guy”
- **Trade:** Storm wizard · **Picks:** work ["Nature","Survival","Animal Handling"], battle null, room Elven · **Speech:** calm, dry, unhurried
- **Greeting:** “Hey. Kyvren. I track and read the weather. Heard you're hiring. Any food left?”
- **Card line:** “Rain by dusk. Tie the horses.” · **Remark:** “Stew again. Fine by me.”
- **Bio:** A storm wizard who called down lightning for hire, then drifted from town to town.

## p02 Hadda: Craven (woman)

- **Inputs:** wolfkin woman, once a artisan; met as a sellsword counting coins by the fire. Traits shown: Tough, Craven. Quirk: gives everyone a nickname. Top skill: Animal Handling; fighting style: Holy; knows Athletics; fights with -; work deal Animal Handling, Smithing, Survival, Intimidation (pick 2); battle deal Spirit, Ranged (pick 1).
- **Dealt:** smug (Craven), recluse (Craven), dandere (Craven), flatterer (Craven), superstitious (Craven), opportunist (Craven) · **Stance:** trial run · **Named:** yes
- **Took:** opportunist · **Persona:** “Tough opportunist”
- **Trade:** Bladesmith · **Picks:** work ["Smithing","Survival"], battle ["Ranged"], room Medieval · **Speech:** gruff, wheedling, calculating
- **Greeting:** “Hey, Hadda here. I smith, and I track. Who pays best around here?”
- **Card line:** “Sharpening this, Chief. Pay's on time, yeah?” · **Remark:** “Winning side eats first, I always say.”
- **Bio:** A wolfkin bladesmith who sold her work to whoever paid best, and left when the money did.

## p03 Lucan: Calm (man)

- **Inputs:** wolfkin man, once a mercenary; met as a fighter pulled from a burning wagon. Traits shown: Calm. Top skill: Smithing; fighting style: Crossbow; knows Nature; fights with -; work deal Athletics, Smithing, Intimidation, Mining, Cooking, Tailoring (pick 3); battle deal Melee, Ranged (pick 1).
- **Dealt:** manipulator (Calm), deadpan snarker (Calm), saint (Calm), sweetheart (Calm), kuudere (Calm), jaded (Calm) · **Stance:** heard you're hiring · **Named:** no
- **Took:** jaded + sweetheart · **Persona:** “Jaded sweetheart”
- **Trade:** Caravan guard · **Picks:** work ["Athletics","Cooking","Intimidation"], battle ["Melee"], room Tribal · **Speech:** calm, dry, gentle
- **Greeting:** “Hey. I cook. I can run, too. Um, is there any stew left?”
- **Card line:** “Still breathing, thanks for asking.” · **Remark:** “Oh, stew again. Fine by me.”
- **Bio:** A wolfkin caravan guard pulled alive from a burning wagon.

## p04 Vesna: Wrathful (woman)

- **Inputs:** human woman, once a apprentice; met as a wanderer who bought the whole room a round. Traits shown: Dim, Very Beautiful, Wrathful. Top skill: Alchemy; fighting style: none; knows Alchemy; fights with -; work deal Tailoring, Intimidation, Mining, Negotiation (pick 2); battle deal - (pick 0).
- **Dealt:** jerk (Wrathful), bully (Wrathful), grump (Wrathful), paper tiger (Wrathful), mood swinger (Wrathful), loose cannon (Wrathful) · **Stance:** you need me · **Named:** yes
- **Took:** loose cannon · **Persona:** “Dim loose cannon”
- **Trade:** Apothecary apprentice · **Picks:** work ["Intimidation","Negotiation"], battle null, room Classical · **Speech:** loud, hot-tempered, simple
- **Greeting:** “Hey. Vesna. I scare people and haggle. You're lucky I'm here. What's for supper?”
- **Card line:** “Stirring this. Is it supposed to smoke?” · **Remark:** “Soup again? Who picked that, you?”
- **Bio:** An apothecary's apprentice who mixed the wrong tonics and wrecked the shop.

## p05 Rokar: Humble (man)

- **Inputs:** orc man, once a farmer; met as a hunter who barely looked up. Traits shown: Very Handsome, Scarred, Humble. Top skill: Mining; fighting style: Frost; knows Crafting; fights with -; work deal Mining, Nature (pick 1); battle deal Spirit, Magic (pick 1).
- **Dealt:** shundere (Humble), flatterer (Humble), dandere (Humble), by-the-book (Humble), shrinking violet (Humble), innocent (Humble) · **Stance:** trial run · **Named:** no
- **Took:** shrinking violet · **Persona:** “Handsome shrinking violet”
- **Trade:** Barley farmer · **Picks:** work ["Nature"], battle ["Spirit"], room Medieval · **Speech:** soft, hesitant
- **Greeting:** “Um, hello. I grow things, and I mend things. Uh, is there enough bread?”
- **Card line:** “Um, just sorting seeds. Am I in the way?” · **Remark:** “Rain's coming. I can smell it.”
- **Bio:** A barley farmer from a small hill plot.

## p06 Olgra: Lustful (woman)

- **Inputs:** orc woman, once a sailor; met as a drifter at the back table. Traits shown: Lustful, Pessimist. Top skill: Crafting; fighting style: Dark; knows Smithing; fights with -; work deal Athletics, Animal Handling, Mining, Crafting (pick 2); battle deal Magic, Melee (pick 1).
- **Dealt:** lecher (Lustful), onee-san (Lustful), casanova (Lustful), masochist (Lustful), yandere (Lustful), kanedere (Lustful) · **Stance:** nowhere better to be · **Named:** yes
- **Took:** lecher · **Persona:** “Gloomy lecher”
- **Trade:** Ship's rigger · **Picks:** work ["Athletics","Crafting"], battle ["Melee"], room Martial · **Speech:** dry, gloomy, flirty
- **Greeting:** “Hey. I'm Olgra. I climb and I mend. Nice shoulders, boss. Pay's probably bad, though.”
- **Card line:** “Mending this strap. It'll snap anyway, handsome.” · **Remark:** “Soup again? We're doomed. Nice arms, though.”
- **Bio:** A ship's rigger who spent years aloft in the ropes, now drifting ashore and expecting the worst.

## p07 Yazkar: Zealous (man)

- **Inputs:** dragonkin man, once a artisan; met as a sellsword counting coins by the fire. Traits shown: Zealous, Optimist. Top skill: Mining; fighting style: none; knows Mining; fights with -; work deal Leadership, Cooking, Survival, Crafting (pick 2); battle deal - (pick 0).
- **Dealt:** knight templar (Zealous), kamidere (Zealous), chuunibyou (Zealous), nerd (Zealous), yandere (Zealous), mad scientist (Zealous) · **Stance:** sizing you up · **Named:** no
- **Took:** chuunibyou · **Persona:** “Cheerful chuunibyou”
- **Trade:** Glassblower · **Picks:** work ["Crafting","Leadership"], battle null, room Ancient · **Speech:** grand, sunny, theatrical
- **Greeting:** “Hey! I make and mend things. Fire-blood, you know. Um, is the pay good?”
- **Card line:** “Mending this! Fate favors fine work.” · **Remark:** “Oh, lovely, soup! Fire-blood thanks you.”
- **Bio:** A glassblower who spun fire into fine bowls.

## p08 Iskra: Lazy (woman)

- **Inputs:** dragonkin woman, once a laborer; met as a fighter pulled from a burning wagon. Traits shown: Lazy. Top skill: Artistry; fighting style: Crossbow; knows Artistry; fights with -; work deal Nature, Cooking (pick 1); battle deal Spirit, Ranged (pick 1).
- **Dealt:** spoiled rich (Lazy), laid-back (Lazy), coward (Lazy), freeloader (Lazy), himedere (Lazy), nemuidere (Lazy) · **Stance:** owes you · **Named:** yes
- **Took:** laid-back + coward · **Persona:** “Laid-back coward”
- **Trade:** Dock porter · **Picks:** work ["Cooking"], battle ["Ranged"], room Rustic · **Speech:** slow, easygoing, nervous
- **Greeting:** “Hey, I'm Iskra. I cook. Um, no rush, right? Is there food yet?”
- **Card line:** “Oh, hey. Just sitting. Is it dangerous?” · **Remark:** “Oh, lovely, a nap before supper.”
- **Bio:** A dock porter who hauled grain sacks for years and ducked every fight.

## p09 Umara: Proud, Kind (woman)

- **Inputs:** dragonkin woman, once a bandit; met as a wanderer who bought the whole room a round. Traits shown: Proud, Kind, Pessimist. Top skill: Mining; fighting style: Fire; knows Survival; fights with -; work deal Crafting, Intimidation, Mining, Athletics (pick 2); battle deal Magic, Ranged (pick 1).
- **Dealt:** smug tease (Proud), genius (Proud), chuunibyou (Proud), team mom (Kind), sweetheart (Kind), gentle giant (Kind) · **Stance:** sizing you up · **Named:** no
- **Took:** genius + team mom · **Persona:** “Genius team mom”
- **Trade:** Highwaywoman · **Picks:** work ["Intimidation","Athletics"], battle ["Ranged"], room Rustic · **Speech:** dry, gloomy, fussy
- **Greeting:** “Hey. I shoot and I climb. Um, you feed everyone here? This camp looks thin.”
- **Card line:** “Careful with that. It'll probably break.” · **Remark:** “Eat something. You look thin, honestly.”
- **Bio:** A highwaywoman who robbed trade roads from the cliffs, then fed her crew.

## p10 Farrick: Patient, Cruel (man)

- **Inputs:** human man, once a laborer; met as a hunter who barely looked up. Traits shown: Patient, Cruel. Top skill: Athletics; fighting style: none; knows Mining; fights with -; work deal Athletics, Crafting, Intimidation, Cooking, Survival, Tailoring (pick 3); battle deal - (pick 0).
- **Dealt:** sadist (Patient), paranoid (Patient), daddy (Patient), heartless sellsword (Cruel), bully (Cruel), two-faced (Cruel) · **Stance:** nowhere better to be · **Named:** yes
- **Took:** sadist · **Persona:** “Cruel sadist”
- **Trade:** Stonecutter · **Picks:** work ["Athletics","Intimidation","Survival"], battle null, room Ancient · **Speech:** soft, slow, mocking
- **Greeting:** “Farrick. I track, and I scare folk. Hm. Does anyone here bruise easy?”
- **Card line:** “Oh, just watching him squirm a bit.” · **Remark:** “Oh, lovely, he dropped it again.”
- **Bio:** A stonecutter who spent years splitting rock and watching other men flinch.

## p11 Tova: Reckless, Gregarious (woman)

- **Inputs:** human woman, once a monk; met as a drifter at the back table. Traits shown: Reckless, Gregarious. Top skill: Animal Handling; fighting style: Holy; knows Animal Handling; fights with -; work deal Athletics, Nature (pick 1); battle deal Spirit, Magic (pick 1).
- **Dealt:** blood knight (Reckless), smug tease (Reckless), loose cannon (Reckless), tease (Gregarious), gyaru (Gregarious), queen bee (Gregarious) · **Stance:** strictly business · **Named:** no
- **Took:** blood knight + tease · **Persona:** “Teasing blood knight”
- **Trade:** Fighting monk · **Picks:** work ["Athletics"], battle ["Spirit"], room Martial · **Speech:** loud, teasing, cheerful
- **Greeting:** “Hey. I'm quick on my feet and good with horses. What's the pay, boss?”
- **Card line:** “Hah, watch this, boss!” · **Remark:** “Peace again? Wake me for a fight.”
- **Bio:** A fighting monk from a mountain temple.

## p12 Toren: Quiet, Honest (man)

- **Inputs:** catfolk man, once a apprentice; met as a sellsword counting coins by the fire. Traits shown: Scarred, Quiet, Honest. Top skill: Athletics; fighting style: Weapon and shield; knows Athletics; fights with -; work deal Animal Handling, Nature (pick 1); battle deal Melee, Magic (pick 1).
- **Dealt:** cloudcuckoolander (Quiet), the stoic (Quiet), aloof prince (Quiet), himbo (Honest), mercenary professional (Honest), the reliable one (Honest) · **Stance:** sizing you up · **Named:** no
- **Took:** mercenary professional · **Persona:** “Quiet mercenary professional”
- **Trade:** Farrier apprentice · **Picks:** work ["Animal Handling"], battle ["Melee"], room Medieval · **Speech:** blunt, few words
- **Greeting:** “Hey. I'm good with horses. Um, is the pay the same each week?”
- **Card line:** “Mare's hoof was cracked. Fixed it.” · **Remark:** “Coin's good. Fire's warm.”
- **Bio:** A farrier's apprentice turned sellsword, scarred by hooves.

## p13 Nosha: Stubborn, Greedy (woman)

- **Inputs:** catfolk woman, once a witch; met as a fighter pulled from a burning wagon. Traits shown: Sharp-eyed, Stubborn, Greedy. Top skill: Cooking; fighting style: none; knows Intimidation; fights with -; work deal Negotiation, Crafting, Nature, Survival, Athletics, Cooking (pick 3); battle deal - (pick 0).
- **Dealt:** tomboy (Stubborn), miser (Stubborn), disciplinarian (Stubborn), ojou-sama (Greedy), rogue (Greedy), spoiled rich (Greedy) · **Stance:** strictly business · **Named:** yes
- **Took:** miser · **Persona:** “Greedy miser”
- **Trade:** Hedge witch · **Picks:** work ["Negotiation","Crafting","Nature"], battle null, room Arabesque · **Speech:** sharp, curt, haggling
- **Greeting:** “Hey. I'm Nosha. I haggle and I mend things. What's the pay? Is supper free?”
- **Card line:** “Don't touch that. It costs extra.” · **Remark:** “Oh, free bread? I'll take two.”
- **Bio:** A catfolk hedge witch who sold charms and cures to villages and never gave credit.

## p14 Ruvio: Fickle, Lustful (man)

- **Inputs:** catfolk man, once a merchant; met as a wanderer who bought the whole room a round. Traits shown: Scarred, Fickle, Lustful, Sanguine. Top skill: Smithing; fighting style: Draconic; knows Smithing; fights with -; work deal Negotiation, Intimidation (pick 1); battle deal Melee, Spirit (pick 1).
- **Dealt:** mood swinger (Fickle), doormat (Fickle), casanova (Fickle), narcissist (Lustful), kanedere (Lustful), lecher (Lustful) · **Stance:** heard you're hiring · **Named:** no
- **Took:** casanova · **Persona:** “Randy casanova”
- **Trade:** Spice trader · **Picks:** work ["Negotiation"], battle ["Melee"], room Arabesque · **Speech:** warm, smooth, teasing
- **Greeting:** “Oh, hey there. I do bargains. Uh, you always this good-looking, boss?”
- **Card line:** “Haggling with the cook. Winning, too.” · **Remark:** “Warm night. Stay and have a drink.”
- **Bio:** A spice trader with bandit scars and a smile for every buyer.

## p15 Sahri: Cynical, Diligent (woman)

- **Inputs:** catfolk woman, once a witch; met as a hunter who barely looked up. Traits shown: Scarred, Cynical, Diligent. Top skill: Nature; fighting style: Dark; knows Nature; fights with -; work deal Negotiation, Intimidation (pick 1); battle deal Magic, Melee (pick 1).
- **Dealt:** miser (Cynical), genius (Cynical), heartless sellsword (Cynical), by-the-book (Diligent), disciplinarian (Diligent), team mom (Diligent) · **Stance:** nowhere better to be · **Named:** yes
- **Took:** heartless sellsword · **Persona:** “Diligent sellsword”
- **Trade:** Hedge witch · **Picks:** work ["Intimidation"], battle ["Magic"], room Ancient · **Speech:** dry, flat, brisk
- **Greeting:** “Sahri. I cast spells and scare people. Is the pay on time?”
- **Card line:** “Sorting herbs. Need something?” · **Remark:** “Soup again. Fine. It's paid for.”
- **Bio:** A scarred hedge witch who sold curses and weather cures to farm villages.

## p16 Boaz: Chaste, Temperate (man)

- **Inputs:** human man, once a physician; met as a drifter at the back table. Traits shown: Scarred, Chaste, Temperate, Sanguine. Top skill: Nature; fighting style: none; knows Tailoring; fights with -; work deal Lore, Survival, Crafting, Mining, Athletics, Nature (pick 3); battle deal - (pick 0).
- **Dealt:** gentleman (Chaste), saint (Chaste), zealot (Chaste), daddy (Temperate), workaholic (Temperate), zen master (Temperate) · **Stance:** sizing you up · **Named:** no
- **Took:** saint · **Persona:** “Temperate saint”
- **Trade:** Field surgeon · **Picks:** work ["Nature","Lore","Crafting"], battle null, room Medieval · **Speech:** warm, mild, dry humor
- **Greeting:** “Hello. I stitch cloth and cuts. Um, is there any bread left?”
- **Card line:** “Just boiling willow bark. Want some?” · **Remark:** “Well, the soup's honest, at least.”
- **Bio:** A field surgeon who stitched soldiers back together until the war ended.

## p17 Dasha: Deceitful, Brave (woman)

- **Inputs:** catfolk woman, once a mercenary; met as a sellsword counting coins by the fire. Traits shown: Fat, Deceitful, Brave. Top skill: Smithing; fighting style: Two-handed graceful; knows Doctor; fights with -; work deal Smithing, Crafting, Mining, Intimidation (pick 2); battle deal Melee, Ranged (pick 1).
- **Dealt:** queen bee (Deceitful), stepford smiler (Deceitful), femme fatale (Deceitful), crusader (Brave), hot-blooded (Brave), blood knight (Brave) · **Stance:** heard you're hiring · **Named:** yes
- **Took:** queen bee · **Persona:** “Brave queen bee”
- **Trade:** Sellsword · **Picks:** work ["Intimidation","Smithing"], battle ["Melee"], room Rustic · **Speech:** smooth, sweet, teasing
- **Greeting:** “Hello, Dasha here. I scare folks and work a forge. Is the pay good, darling?”
- **Card line:** “Oh, darling. Just counting my coins. Need me?” · **Remark:** “Mm, more stew? Lovely. Save me a bowl.”
- **Bio:** A plump catfolk sellsword who fought for any purse and always kept the biggest share.

## p18 Nerrim: Kind, Lazy (man)

- **Inputs:** dragonkin man, once a apprentice; met as a fighter pulled from a burning wagon. Traits shown: Fat, Kind, Lazy, Pessimist. Top skill: Roguery; fighting style: Firearm; knows Crafting; fights with -; work deal Athletics, Roguery, Negotiation, Survival (pick 2); battle deal Ranged, Magic (pick 1).
- **Dealt:** deredere (Kind), delinquent (Kind), saint (Kind), nemuidere (Lazy), glutton (Lazy), lecher (Lazy) · **Stance:** sizing you up · **Named:** no
- **Took:** glutton · **Persona:** “Kind glutton”
- **Trade:** Alchemist's apprentice · **Picks:** work ["Negotiation","Survival"], battle ["Magic"], room Ancient · **Speech:** slow, gloomy, gentle
- **Greeting:** “Uh, hey. I haggle and mend things. Is there food here? Probably not.”
- **Card line:** “Stewing this. It'll go wrong, though.” · **Remark:** “Oh, great, rain again. Just our luck.”
- **Bio:** An alchemist's apprentice who mixed tonics and ate half the shop's bread.

## p19 Isendra: Wrathful, Zealous (woman)

- **Inputs:** elf woman, once a sailor; met as a wanderer who bought the whole room a round. Traits shown: Sharp-eyed, Wrathful, Zealous. Top skill: Nature; fighting style: none; knows Athletics; fights with -; work deal Survival, Tailoring, Negotiation, Nature, Mining, Cooking (pick 3); battle deal - (pick 0).
- **Dealt:** bully (Wrathful), vengeful (Wrathful), delinquent (Wrathful), yandere (Zealous), loyal retainer (Zealous), crusader (Zealous) · **Stance:** nowhere better to be · **Named:** yes
- **Took:** crusader · **Persona:** “Wrathful crusader”
- **Trade:** Masthead lookout · **Picks:** work ["Nature","Survival","Tailoring"], battle null, room Elven · **Speech:** blunt, fierce, preaching
- **Greeting:** “Isendra. I read the weather. Um, is the pay on time, or do I hit someone?”
- **Card line:** “Sharpening my knife. Who watched the ridge?” · **Remark:** “Fog by dawn. Mark my words.”
- **Bio:** A masthead lookout who spent years watching the horizon for storms and raiders.

## p20 Tomasso: Gregarious, Deceitful (man)

- **Inputs:** catfolk man, once a noble; met as a hunter who barely looked up. Traits shown: Weak, Gregarious, Deceitful. Top skill: Lore; fighting style: Single weapon; knows Lore; fights with -; work deal Nature, Negotiation (pick 1); battle deal Melee, Spirit (pick 1).
- **Dealt:** stepford smiler (Gregarious), tease (Gregarious), shameless flirt (Gregarious), secret pervert (Deceitful), braggart (Deceitful), casanova (Deceitful) · **Stance:** you need me · **Named:** no
- **Took:** shameless flirt + braggart · **Persona:** “Flirty braggart”
- **Trade:** Viscount · **Picks:** work ["Negotiation"], battle ["Spirit"], room Arabesque · **Speech:** charming, boastful, teasing
- **Greeting:** “Hey! I talk well. Bargains, riddles, old books. You're lucky I came. Is that stew hot?”
- **Card line:** “Almost done. Don't I look clever?” · **Remark:** “Oh, lovely, soup again. Delightful.”
- **Bio:** A fallen viscount who charmed his creditors for years, until the charm ran out.

## p21 Brigan: Proud, Cruel, Greedy (man)

- **Inputs:** wolfkin man, once a merchant; met as a drifter at the back table. Traits shown: Proud, Cruel, Greedy. Top skill: Cooking; fighting style: Unorthodox; knows Mining; fights with -; work deal Negotiation, Intimidation, Leadership, Cooking (pick 2); battle deal Magic, Ranged (pick 1).
- **Dealt:** showman (Proud), hinedere (Proud), sadist (Cruel), kamidere (Cruel), foodie (Greedy), spoiled rich (Greedy) · **Stance:** strictly business · **Named:** yes
- **Took:** kamidere · **Persona:** “Greedy kamidere”
- **Trade:** Fur trader · **Picks:** work ["Negotiation","Intimidation"], battle ["Ranged"], room Rustic · **Speech:** cold, clipped, haughty
- **Greeting:** “Brigan. I bargain, and I frighten people. What's the pay? Terms first.”
- **Card line:** “Checking on me? Make it quick.” · **Remark:** “Is that all the coin?”
- **Bio:** A fur trader who cheated trappers for years and looks down on anyone poorer.

## p22 Golwen: Humble, Kind, Diligent (woman)

- **Inputs:** elf woman, once a priest; met as a sellsword counting coins by the fire. Traits shown: Humble, Kind, Diligent, Pessimist. Top skill: Roguery; fighting style: none; knows Survival; fights with -; work deal Roguery, Nature, Mining, Tailoring, Negotiation, Intimidation (pick 3); battle deal - (pick 0).
- **Dealt:** by-the-book (Humble), shundere (Humble), deredere (Kind), rogue (Kind), disciplinarian (Diligent), workaholic (Diligent) · **Stance:** heard you're hiring · **Named:** yes
- **Took:** shundere + deredere · **Persona:** “Gloomy sweetheart”
- **Trade:** Hospice priest · **Picks:** work ["Nature","Tailoring","Negotiation"], battle null, room Elven · **Speech:** soft, gloomy, warm
- **Greeting:** “Oh, hello. I'm Golwen. I know herbs and I sew. Um, will the pay last the winter?”
- **Card line:** “Oh, just rolling bandages. Need some?” · **Remark:** “Rain again. Well, the herbs will like it.”
- **Bio:** A hospice priest who sat with the dying and now looks for honest work.

## p23 Kaelan: Brave, Reckless, Lustful (man)

- **Inputs:** elf man, once a wizard; met as a fighter pulled from a burning wagon. Traits shown: Skinny, Scarred, Brave, Reckless, Lustful. Top skill: Athletics; fighting style: Beast form; knows Athletics; fights with -; work deal Smithing, Cooking, Survival, Tailoring (pick 2); battle deal Melee, Magic (pick 1).
- **Dealt:** tough survivor (Brave), knight in shining armor (Brave), klutz (Reckless), masochist (Reckless), bad boy (Lustful), narcissist (Lustful) · **Stance:** nowhere better to be · **Named:** no
- **Took:** bad boy · **Persona:** “Brave bad boy”
- **Trade:** Pyromancer · **Picks:** work ["Smithing","Cooking"], battle ["Magic"], room Elven · **Speech:** cocky, teasing
- **Greeting:** “Hey. I cook. I work a forge, too. Got any wine, boss?”
- **Card line:** “Just tending the coals. Come watch.” · **Remark:** “Nice night. Shame to spend it alone.”
- **Bio:** A pyromancer who lived by fire and wears the scars to show it.

## p24 Wirga: Craven, Quiet, Honest (woman)

- **Inputs:** orc woman, once a monk; met as a wanderer who bought the whole room a round. Traits shown: Sharp-eyed, Craven, Quiet, Honest. Top skill: Animal Handling; fighting style: Unarmed; knows Animal Handling; fights with -; work deal Negotiation, Crafting (pick 1); battle deal Ranged, Melee (pick 1).
- **Dealt:** rookie (Craven), dandere (Craven), shundere (Quiet), kuudere (Quiet), workaholic (Honest), innocent (Honest) · **Stance:** eager · **Named:** yes
- **Took:** dandere · **Persona:** “Honest wallflower”
- **Trade:** Brewer monk · **Picks:** work ["Crafting"], battle ["Ranged"], room Japanese · **Speech:** shy, soft, plain-spoken
- **Greeting:** “Um, hi. Wirga. I, uh, make and mend things. Is the stew ready?”
- **Card line:** “Oh, just mending this strap.” · **Remark:** “Um, the barley smells good.”
- **Bio:** A cloister brewer who tends beasts and keeps quiet.

## p25 Tavik: Calm, Patient, Cynical (man)

- **Inputs:** wolfkin man, once a hunter; met as a hunter who barely looked up. Traits shown: Skinny, Calm, Patient, Cynical, Pessimist. Top skill: Athletics; fighting style: none; knows Survival; fights with -; work deal Mining, Negotiation, Intimidation, Cooking, Crafting, Athletics (pick 3); battle deal - (pick 0).
- **Dealt:** kuudere (Calm), manipulator (Calm), gentle giant (Patient), vengeful (Patient), cynic (Cynical), deadpan snarker (Cynical) · **Stance:** heard you're hiring · **Named:** no
- **Took:** cynic · **Persona:** “Patient cynic”
- **Trade:** Trapper · **Picks:** work ["Crafting","Athletics","Cooking"], battle null, room Rustic · **Speech:** dry, flat, unhurried
- **Greeting:** “Hey. I cook. I fix gear too. Is the food here any good? Probably not.”
- **Card line:** “Mending this snare. Won't help.” · **Remark:** “Rain's holding off. Won't last.”
- **Bio:** A lean trapper who waited out winters on snare lines.

## p26 Sevra: Stubborn, Zealous, Chaste (woman)

- **Inputs:** wolfkin woman, once a officer; met as a drifter at the back table. Traits shown: Stubborn, Zealous, Chaste, Pessimist. Top skill: Leadership; fighting style: Single weapon; knows Leadership; fights with -; work deal Lore, Nature (pick 1); battle deal Melee, Magic (pick 1).
- **Dealt:** honor-bound (Stubborn), sourpuss (Stubborn), crusader (Zealous), knight templar (Zealous), zen master (Chaste), zealot (Chaste) · **Stance:** you need me · **Named:** yes
- **Took:** crusader + sourpuss · **Persona:** “Sourpuss crusader”
- **Trade:** Cavalry captain · **Picks:** work ["Lore"], battle ["Melee"], room Gothic · **Speech:** stern, grim, curt
- **Greeting:** “Hm. Sevra. I lead troops and read old writing. You're lucky. The camp will be damp, won't it?”
- **Card line:** “Checking the guard. Why, do you doubt me?” · **Remark:** “Rain again. Of course it is.”
- **Bio:** A wolfkin cavalry captain who rode in the faith's wars and buried most of her riders.

## p27 Stovak: Fickle, Gregarious, Temperate (man)

- **Inputs:** orc man, once a knight; met as a sellsword counting coins by the fire. Traits shown: Sharp-eyed, Fickle, Gregarious, Temperate. Top skill: Doctor; fighting style: Holy; knows Doctor; fights with -; work deal Tailoring, Nature (pick 1); battle deal Spirit, Ranged (pick 1).
- **Dealt:** cloudcuckoolander (Fickle), trickster (Fickle), nerd (Gregarious), smooth talker (Gregarious), consummate professional (Temperate), gentleman (Temperate) · **Stance:** you need me · **Named:** no
- **Took:** trickster + gentleman · **Persona:** “Trickster gentleman”
- **Trade:** Knight Errant · **Picks:** work ["Nature"], battle ["Ranged"], room Martial · **Speech:** polite, teasing, chatty
- **Greeting:** “Hey. I shoot, and I know herbs. You're lucky to find me. Is that stew free?”
- **Card line:** “Picking herbs. Care to guess which one bites?” · **Remark:** “Fine weather for a small wager.”
- **Bio:** A knight errant who rode the old roads for a lord, now selling his bow.

## p28 Dakra: Wrathful, Deceitful, Lazy (woman)

- **Inputs:** orc woman, once a farmer; met as a fighter pulled from a burning wagon. Traits shown: Tall, Sharp-eyed, Wrathful, Deceitful, Lazy. Top skill: Leadership; fighting style: none; knows Leadership; fights with -; work deal Crafting, Cooking, Intimidation, Nature (pick 2); battle deal - (pick 0).
- **Dealt:** tsundere (Wrathful), delinquent (Wrathful), mysterious (Deceitful), femme fatale (Deceitful), yottadere (Lazy), coward (Lazy) · **Stance:** owes you · **Named:** yes
- **Took:** delinquent + mysterious · **Persona:** “Mysterious delinquent”
- **Trade:** Wheat farmer · **Picks:** work ["Intimidation","Nature"], battle null, room Martial · **Speech:** gruff, low, cryptic
- **Greeting:** “Hey. Dakra. I'm good at scaring people. Plants too. Um, you the one who pulled me out?”
- **Card line:** “Keep walking. I know that look.” · **Remark:** “Rain by dusk. Smell that?”
- **Bio:** A tall wheat farmer who drove off tax men and thieves with a glare and a scythe.

## p29 Yaren: Kind, Cynical, Fickle (man)

- **Inputs:** elf man, once a hunter; met as a wanderer who bought the whole room a round. Traits shown: Clumsy, Kind, Cynical, Fickle. Top skill: Animal Handling; fighting style: Unarmed; knows Animal Handling; fights with -; work deal Intimidation, Doctor, Negotiation, Survival (pick 2); battle deal Spirit, Melee (pick 1).
- **Dealt:** saint (Kind), gentle giant (Kind), hinedere (Cynical), cynic (Cynical), nervous wreck (Fickle), casanova (Fickle) · **Stance:** trial run · **Named:** no
- **Took:** saint + cynic · **Persona:** “Saint cynic”
- **Trade:** Stag hunter · **Picks:** work ["Survival","Doctor"], battle ["Spirit"], room Elven · **Speech:** dry, gentle, trailing off
- **Greeting:** “Hey. I track things and patch people up. Uh, is the stew always this thin?”
- **Card line:** “Oh, just patching my own thumb.” · **Remark:** “Well, the stew's only mildly cursed.”
- **Bio:** A stag hunter from the deep woods who still trips over his own boots.

## p30 Sarka: Proud, Quiet, Diligent (woman)

- **Inputs:** dragonkin woman, once a thug; met as a hunter who barely looked up. Traits shown: Fat, Scarred, Proud, Quiet, Diligent. Top skill: Doctor; fighting style: Dark; knows Doctor; fights with -; work deal Cooking, Mining (pick 1); battle deal Ranged, Magic (pick 1).
- **Dealt:** ice queen (Proud), ojou-sama (Proud), kuudere (Quiet), cloudcuckoolander (Quiet), obsessive (Diligent), workaholic (Diligent) · **Stance:** heard you're hiring · **Named:** yes
- **Took:** ice queen + workaholic · **Persona:** “Workaholic ice queen”
- **Trade:** Debt collector · **Picks:** work ["Cooking"], battle ["Ranged"], room Rustic · **Speech:** cool, clipped, steady
- **Greeting:** “Hm. Sarka. I cook. Heard you're hiring. Who feeds your people now?”
- **Card line:** “Stew needs more time. Leave the lid.” · **Remark:** “Eat. It's getting cold.”
- **Bio:** A scarred dragonkin debt collector who broke knees for a loan shark.
