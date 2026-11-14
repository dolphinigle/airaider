# E-0215 Persona round 4 (Sonnet stand-in, D-0622)

Thirty recruits (mercs, no captives): 8 of one personality trait, 12 of two, 10 of three, both genders, all 24 traits. Summary table first, then each recruit in full: the engine's inputs (the six dealt archetypes with the trait that dealt each) and every field the call wrote, as the game's check kept it. Fallback: the Persona with the AI off.

| id | traits | gender | took | Persona | ok (arch / persona) | fallback |
|---|---|---|---|---|---|---|
| p01 | Brave | man | tough survivor | Tough survivor | yes / yes | Boisterous bruiser |
| p02 | Craven | woman | superstitious + opportunist | Superstitious opportunist | yes / yes | Smug |
| p03 | Calm | man | deadpan snarker + saint | Deadpan saint | yes / yes | Manipulator |
| p04 | Wrathful | woman | paper tiger + mood swinger | Raging beauty | yes / yes | Jerk |
| p05 | Humble | man | shrinking violet | Shrinking violet | yes / yes | Shundere |
| p06 | Lustful | woman | lecher | Gloomy lecher | yes / yes | Lecher |
| p07 | Zealous | man | nerd + chuunibyou | Grandiose nerd | yes / yes | Knight templar |
| p08 | Lazy | woman | freeloader + nemuidere | Sleepy freeloader | yes / yes | Spoiled rich |
| p09 | Proud, Kind | woman | genius + team mom | Gloomy team mom | yes / yes | Smug tease |
| p10 | Patient, Cruel | man | paranoid + bully | Paranoid bully | yes / yes | Sadist |
| p11 | Reckless, Gregarious | woman | blood knight | Friendly blood knight | yes / yes | Blood knight |
| p12 | Quiet, Honest | man | the stoic + mercenary professional | Stoic mercenary | yes / yes | Cloudcuckoolander |
| p13 | Stubborn, Greedy | woman | miser | Greedy miser | yes / yes | Tomboy |
| p14 | Fickle, Lustful | man | lecher | Fickle lecher | yes / yes | Mood swinger |
| p15 | Cynical, Diligent | woman | miser | Diligent miser | yes / yes | Miser |
| p16 | Chaste, Temperate | man | saint + workaholic | Sunny saint | yes / yes | Gentleman |
| p17 | Deceitful, Brave | woman | femme fatale | Fearless femme fatale | yes / yes | Queen bee |
| p18 | Kind, Lazy | man | glutton | Kind glutton | yes / yes | Deredere |
| p19 | Wrathful, Zealous | woman | vengeful + crusader | Vengeful crusader | yes / yes | Bully |
| p20 | Gregarious, Deceitful | man | braggart + tease | Teasing braggart | yes / yes | Stepford smiler |
| p21 | Proud, Cruel, Greedy | man | sadist | Greedy sadist | yes / yes | Showman |
| p22 | Humble, Kind, Diligent | woman | shundere + workaholic | Gloomy workaholic | yes / yes | By-the-book |
| p23 | Brave, Reckless, Lustful | man | bad boy | Reckless bad boy | yes / yes | Tough survivor |
| p24 | Craven, Quiet, Honest | woman | dandere + workaholic | Quiet workaholic | yes / yes | Rookie |
| p25 | Calm, Patient, Cynical | man | cynic | Patient cynic | yes / yes | Kuudere |
| p26 | Stubborn, Zealous, Chaste | woman | honor-bound + zealot | Gloomy zealot | yes / yes | Honor-bound |
| p27 | Fickle, Gregarious, Temperate | man | trickster + gentleman | Chatty gentlemanly trickster | yes / yes | Cloudcuckoolander |
| p28 | Wrathful, Deceitful, Lazy | woman | delinquent | Lazy delinquent | yes / yes | Tsundere |
| p29 | Kind, Cynical, Fickle | man | saint + cynic | Cynical saint | yes / yes | Saint |
| p30 | Proud, Quiet, Diligent | woman | ice queen + workaholic | Frosty workaholic | yes / yes | Ice queen |

| id | Persona | speech | cares | stance | named | greeting | card line |
|---|---|---|---|---|---|---|---|
| p01 | Tough survivor | dry, blunt, says "still standing" a lot | a warm fire | heard you're hiring | yes | “Still standing, and heard you're hiring. Kyren. I used to be a fire wizard. Is there a hearth?” | “Still standing. Just feeding the fire.” |
| p02 | Superstitious opportunist | gruff, quick, gives everyone a nickname | lucky coins | trial run | yes | “Evening, Chief. Hadda. I forged blades. I'll try it a while. That coin lucky?” | “Counting my coins, Chief. Don't jinx it.” |
| p03 | Deadpan saint | mild, dry, hums before answering | a good stew | heard you're hiring | no | “Hmm. Heard you were hiring. I guard caravans. Who tends the stew pot here?” | “Hmm. Stirring the stew. Want a bowl?” |
| p04 | Raging beauty | loud, huffy, snaps then forgets why | her hair | you need me | yes | “What? Oh. I'm Verena. I mix potions. You need me. Is my hair messy?” | “Brushing my hair. Why, is it messy?” |
| p05 | Shrinking violet | soft, hesitant, apologizes first | keeping seedlings alive | trial run | no | “Oh, sorry. I farmed turnips. Is there somewhere I could keep seedlings? Just for a while, maybe.” | “Oh, sorry. Just watering the seedlings.” |
| p06 | Gloomy lecher | dry, gloomy, calls everyone sweetheart | a warm bed | nowhere better to be | yes | “Hey, sweetheart. I'm Olgra. I was a sailor. Nowhere else to go. Any warm beds? Doubt it.” | “Warming the bed, sweetheart. It'll go cold.” |
| p07 | Grandiose nerd | bright, booming, calls everything a masterpiece | spotless glass | sizing you up | no | “What a masterpiece of a fire! I'm a glassblower. Do you keep your cups clean?” | “Ah, a masterpiece in the making! Mind the glass.” |
| p08 | Sleepy freeloader | drowsy, cheerful, yawns mid-sentence | a free meal | owes you | yes | “Haaah... I'm Iska. I cook. You pulled me out, so I'll pay you back. Lunch soon?” | “Just resting my eyes... haaah... any stew left?” |
| p09 | Gloomy team mom | dry, gloomy, predicts the worst | dry socks | sizing you up | no | “It'll rain soon. I shoot a bow. Does this company even keep dry socks?” | “Wringing out socks. It'll pour by evening.” |
| p10 | Paranoid bully | gruff, wary, asks who's asking | a locked door | nowhere better to be | yes | “Who's asking? Falk. I dig and haul. Nowhere else to go. Who's been near that lock?” | “Checking the lock. Who's asking?” |
| p11 | Friendly blood knight | loud, warm, calls everyone friend | a good spar | strictly business | no | “Hey, friend! I'm a monk. I hit hard. Any fights coming up, and what's the pay?” | “Stretching, friend. Want to spar a bit?” |
| p12 | Stoic mercenary | low, flat, starts with "Hm. | well-shod horses | sizing you up | no | “Hm. I shoe horses. I'm fair with a blade. Before I say yes, are your horses shod?” | “Hm. Checking this mare's hooves.” |
| p13 | Greedy miser | sharp, dry, names a price for everything | saved candle ends | strictly business | yes | “I'm Nosha. I was a hedge witch. Do you keep your candle stubs? Name the pay.” | “Sorting candle stubs. Want some? Two coppers.” |
| p14 | Fickle lecher | warm, breezy, calls everyone darling | a round of drinks | heard you're hiring | no | “Hello, darling. Heard you're hiring. I trade and I haggle. Fancy a round of drinks?” | “Just pouring a round, darling. Join me?” |
| p15 | Diligent miser | dry, quiet, prices everything | every spare copper | nowhere better to be | yes | “Sahrin. I was a hedge witch. Nowhere else to go. What does a bed cost here? Everything costs.” | “Mending my own boots. Cheaper that way.” |
| p16 | Sunny saint | warm, unhurried, calls people friend | clean hands | sizing you up | no | “Hello, friend. I stitch wounds. Do your people wash their hands? I'd like to know.” | “Boiling cloth, friend. Have you washed up?” |
| p17 | Fearless femme fatale | smooth, warm, calls everyone darling | a full purse | heard you're hiring | yes | “Heard you're hiring, darling. I'm Dalla. I used to sell my spear. Is the pay good, darling?” | “Counting my coin, darling. Need something?” |
| p18 | Kind glutton | mild, gloomy, sighs before answering | a warm meal | sizing you up | no | “Sigh. You're the boss? I mend things and cast a little. Is there hot food here?” | “Sigh. Stew's on. It'll burn, probably.” |
| p19 | Vengeful crusader | blunt, fierce, calls everyone landsman | well-kept rope | nowhere better to be | yes | “Landsman. Isaeth. I was a lookout. Nowhere else to go. Is your rope kept dry?” | “Landsman, quiet. I'm mending this rope.” |
| p20 | Teasing braggart | smooth, breezy, calls everyone darling | his good name | you need me | no | “Darling! I strike deals. Best there is. You've heard of me, yes? You'll want me.” | “Just polishing my story, darling. Want to hear?” |
| p21 | Greedy sadist | smooth, cold, chuckles at your losses | counting his coin | strictly business | yes | “Heh. I'm Brisen. I was a salt merchant. What's the pay? I'll count it.” | “Heh. Counting my coin. Come to watch?” |
| p22 | Gloomy workaholic | soft, tired, expects the worst | mending torn cloaks | heard you're hiring | yes | “Golwen. I mend cloth. Heard you're hiring. Your cloaks look thin. They'll tear soon.” | “Mending this cloak. It will tear again.” |
| p23 | Reckless bad boy | cocky, smooth, calls everyone darling | a warm bed | nowhere better to be | no | “Well, hello, darling. I throw fire. Nowhere else to go, anyway. Got a warm bed?” | “Just warming my hands, darling. Join me?” |
| p24 | Quiet workaholic | soft, steady, adds "if that's all right | well-kept tools | eager | yes | “Hello. I'm Wirga. I mend things. Could I look after your tools, if that's all right?” | “Mending a strap, if that's all right.” |
| p25 | Patient cynic | dry, quiet, says "figures" a lot | dry boots | heard you're hiring | no | “Figures. Heard you're hiring. I trap game. Got a place to dry boots?” | “Drying my boots. Figures it'd rain again.” |
| p26 | Gloomy zealot | flat, grim, says "mark me | morning prayers | you need me | yes | “Mark me. Sevra. I lead soldiers. You'll need that. Do you keep morning prayers?” | “Praying. Mark me, you'll want it too.” |
| p27 | Chatty gentlemanly trickster | warm, polite, calls everyone friend | a fair dice game | you need me | no | “Friend, you're the boss? I shoot. You'll want me. Fancy a fair game of dice?” | “Dealing a hand, friend. Care to join?” |
| p28 | Lazy delinquent | gruff, drawling, calls everyone runt | a good nap | owes you | yes | “Runt. I'm Dagra. I raised pigs. You got me out; I'll pay it back. Any free cot, runt?” | “Resting my eyes, runt. Don't wake me.” |
| p29 | Cynical saint | dry, gentle, mutters "great" at his own mishaps | stray animals | trial run | no | “Great, a new boss. I was a hunter. Any strays around? I'll try it a while.” | “Oh, great. Just feeding this stray. Need something?” |
| p30 | Frosty workaholic | cold, clipped, says "Later." to small talk | work done right | heard you're hiring | yes | “Heard you're hiring. Sarka. I used to break knees. Now I shoot. Do your people finish jobs?” | “Later. This seam isn't finished yet.” |

## p01 Kyren: Brave (man)

- **Inputs:** elf man, once a wizard; met as a drifter at the back table. Traits shown: Brave. Top skill: Survival; fighting style: none; knows Intimidation; fights with -; work deal Leadership, Survival, Cooking, Animal Handling, Nature, Mining (pick 3); battle deal - (pick 0).
- **Dealt:** boisterous bruiser (Brave), tough survivor (Brave), big brother (Brave), knight in shining armor (Brave), crusader (Brave), cool guy (Brave) · **Stance:** heard you're hiring · **Named:** yes
- **Took:** tough survivor · **Persona:** “Tough survivor”
- **Trade:** Fire wizard · **Picks:** work ["Survival","Nature","Cooking"], battle null, room Elven · **Speech:** dry, blunt, says "still standing" a lot · **Cares:** a warm fire
- **Greeting:** “Still standing, and heard you're hiring. Kyren. I used to be a fire wizard. Is there a hearth?”
- **Card line:** “Still standing. Just feeding the fire.” · **Remark:** “Still standing. A good fire beats armor.”
- **Bio:** A fire wizard turned drifter, burned out of his tower and still going.

## p02 Hadda: Craven (woman)

- **Inputs:** wolfkin woman, once a artisan; met as a sellsword counting coins by the fire. Traits shown: Tough, Craven. Quirk: gives everyone a nickname. Top skill: Animal Handling; fighting style: Holy; knows Athletics; fights with -; work deal Animal Handling, Smithing, Survival, Intimidation (pick 2); battle deal Spirit, Ranged (pick 1).
- **Dealt:** smug (Craven), recluse (Craven), dandere (Craven), flatterer (Craven), superstitious (Craven), opportunist (Craven) · **Stance:** trial run · **Named:** yes
- **Took:** superstitious + opportunist · **Persona:** “Superstitious opportunist”
- **Trade:** Bladesmith · **Picks:** work ["Smithing","Survival"], battle ["Ranged"], room Tribal · **Speech:** gruff, quick, gives everyone a nickname · **Cares:** lucky coins
- **Greeting:** “Evening, Chief. Hadda. I forged blades. I'll try it a while. That coin lucky?”
- **Card line:** “Counting my coins, Chief. Don't jinx it.” · **Remark:** “Never spend a coin that landed edge-up.”
- **Bio:** A wolfkin bladesmith who lost her forge and now sells her aim to whoever pays.

## p03 Lucan: Calm (man)

- **Inputs:** wolfkin man, once a mercenary; met as a fighter pulled from a burning wagon. Traits shown: Calm. Top skill: Smithing; fighting style: Crossbow; knows Nature; fights with -; work deal Athletics, Smithing, Intimidation, Mining, Cooking, Tailoring (pick 3); battle deal Melee, Ranged (pick 1).
- **Dealt:** manipulator (Calm), deadpan snarker (Calm), saint (Calm), sweetheart (Calm), kuudere (Calm), jaded (Calm) · **Stance:** heard you're hiring · **Named:** no
- **Took:** deadpan snarker + saint · **Persona:** “Deadpan saint”
- **Trade:** Caravan guard · **Picks:** work ["Cooking","Athletics","Intimidation"], battle ["Melee"], room Tribal · **Speech:** mild, dry, hums before answering · **Cares:** a good stew
- **Greeting:** “Hmm. Heard you were hiring. I guard caravans. Who tends the stew pot here?”
- **Card line:** “Hmm. Stirring the stew. Want a bowl?” · **Remark:** “Hmm. Stew's better the second day.”
- **Bio:** A wolfkin caravan guard who walked the trade roads for years, until a burning wagon nearly ended him.

## p04 Verena: Wrathful (woman)

- **Inputs:** human woman, once a apprentice; met as a wanderer who bought the whole room a round. Traits shown: Dim, Very Beautiful, Wrathful. Top skill: Alchemy; fighting style: none; knows Alchemy; fights with -; work deal Tailoring, Intimidation, Mining, Negotiation (pick 2); battle deal - (pick 0).
- **Dealt:** jerk (Wrathful), bully (Wrathful), grump (Wrathful), paper tiger (Wrathful), mood swinger (Wrathful), loose cannon (Wrathful) · **Stance:** you need me · **Named:** yes
- **Took:** paper tiger + mood swinger · **Persona:** “Raging beauty”
- **Trade:** Apothecary apprentice · **Picks:** work ["Intimidation","Negotiation"], battle null, room Classical · **Speech:** loud, huffy, snaps then forgets why · **Cares:** her hair
- **Greeting:** “What? Oh. I'm Verena. I mix potions. You need me. Is my hair messy?”
- **Card line:** “Brushing my hair. Why, is it messy?” · **Remark:** “Rain ruins hair. I hate rain.”
- **Bio:** An apothecary's apprentice who mixed tonics and poisons until her temper got her thrown out.

## p05 Rorgan: Humble (man)

- **Inputs:** orc man, once a farmer; met as a hunter who barely looked up. Traits shown: Very Handsome, Scarred, Humble. Top skill: Mining; fighting style: Frost; knows Crafting; fights with -; work deal Mining, Nature (pick 1); battle deal Spirit, Magic (pick 1).
- **Dealt:** shundere (Humble), flatterer (Humble), dandere (Humble), by-the-book (Humble), shrinking violet (Humble), innocent (Humble) · **Stance:** trial run · **Named:** no
- **Took:** shrinking violet · **Persona:** “Shrinking violet”
- **Trade:** Turnip farmer · **Picks:** work ["Nature"], battle ["Spirit"], room Medieval · **Speech:** soft, hesitant, apologizes first · **Cares:** keeping seedlings alive
- **Greeting:** “Oh, sorry. I farmed turnips. Is there somewhere I could keep seedlings? Just for a while, maybe.”
- **Card line:** “Oh, sorry. Just watering the seedlings.” · **Remark:** “Sorry... this soil's better than it looks.”
- **Bio:** A turnip farmer who worked his family's fields until the hard winters drove him off the land.

## p06 Olgra: Lustful (woman)

- **Inputs:** orc woman, once a sailor; met as a drifter at the back table. Traits shown: Lustful, Pessimist. Top skill: Crafting; fighting style: Dark; knows Smithing; fights with -; work deal Athletics, Animal Handling, Mining, Crafting (pick 2); battle deal Magic, Melee (pick 1).
- **Dealt:** lecher (Lustful), onee-san (Lustful), casanova (Lustful), masochist (Lustful), yandere (Lustful), kanedere (Lustful) · **Stance:** nowhere better to be · **Named:** yes
- **Took:** lecher · **Persona:** “Gloomy lecher”
- **Trade:** Rigger · **Picks:** work ["Athletics","Crafting"], battle ["Melee"], room Martial · **Speech:** dry, gloomy, calls everyone sweetheart · **Cares:** a warm bed
- **Greeting:** “Hey, sweetheart. I'm Olgra. I was a sailor. Nowhere else to go. Any warm beds? Doubt it.”
- **Card line:** “Warming the bed, sweetheart. It'll go cold.” · **Remark:** “Every warm bed goes cold, sweetheart.”
- **Bio:** A former ship's rigger who climbed storm-wet masts and spent every shore leave in taverns.

## p07 Yarvoth: Zealous (man)

- **Inputs:** dragonkin man, once a artisan; met as a sellsword counting coins by the fire. Traits shown: Zealous, Optimist. Top skill: Mining; fighting style: none; knows Mining; fights with -; work deal Leadership, Cooking, Survival, Crafting (pick 2); battle deal - (pick 0).
- **Dealt:** knight templar (Zealous), kamidere (Zealous), chuunibyou (Zealous), nerd (Zealous), yandere (Zealous), mad scientist (Zealous) · **Stance:** sizing you up · **Named:** no
- **Took:** nerd + chuunibyou · **Persona:** “Grandiose nerd”
- **Trade:** glassblower · **Picks:** work ["Crafting","Cooking"], battle null, room Ancient · **Speech:** bright, booming, calls everything a masterpiece · **Cares:** spotless glass
- **Greeting:** “What a masterpiece of a fire! I'm a glassblower. Do you keep your cups clean?”
- **Card line:** “Ah, a masterpiece in the making! Mind the glass.” · **Remark:** “Fingerprints on glass? A tragedy, friend, a tragedy.”
- **Bio:** A dragonkin glassblower who made fine cups for lords and never doubted tomorrow.

## p08 Iska: Lazy (woman)

- **Inputs:** dragonkin woman, once a laborer; met as a fighter pulled from a burning wagon. Traits shown: Lazy. Top skill: Artistry; fighting style: Crossbow; knows Artistry; fights with -; work deal Nature, Cooking (pick 1); battle deal Spirit, Ranged (pick 1).
- **Dealt:** spoiled rich (Lazy), laid-back (Lazy), coward (Lazy), freeloader (Lazy), himedere (Lazy), nemuidere (Lazy) · **Stance:** owes you · **Named:** yes
- **Took:** freeloader + nemuidere · **Persona:** “Sleepy freeloader”
- **Trade:** Dock porter · **Picks:** work ["Cooking"], battle ["Ranged"], room Rustic · **Speech:** drowsy, cheerful, yawns mid-sentence · **Cares:** a free meal
- **Greeting:** “Haaah... I'm Iska. I cook. You pulled me out, so I'll pay you back. Lunch soon?”
- **Card line:** “Just resting my eyes... haaah... any stew left?” · **Remark:** “Haaah... you gonna finish that bread?”
- **Bio:** A dock porter who hauled grain sacks until naps and free meals looked better.

## p09 Umbra: Proud, Kind (woman)

- **Inputs:** dragonkin woman, once a bandit; met as a wanderer who bought the whole room a round. Traits shown: Proud, Kind, Pessimist. Top skill: Mining; fighting style: Fire; knows Survival; fights with -; work deal Crafting, Intimidation, Mining, Athletics (pick 2); battle deal Magic, Ranged (pick 1).
- **Dealt:** smug tease (Proud), genius (Proud), chuunibyou (Proud), team mom (Kind), sweetheart (Kind), gentle giant (Kind) · **Stance:** sizing you up · **Named:** no
- **Took:** genius + team mom · **Persona:** “Gloomy team mom”
- **Trade:** Ambush archer · **Picks:** work ["Intimidation","Athletics"], battle ["Ranged"], room Gothic · **Speech:** dry, gloomy, predicts the worst · **Cares:** dry socks
- **Greeting:** “It'll rain soon. I shoot a bow. Does this company even keep dry socks?”
- **Card line:** “Wringing out socks. It'll pour by evening.” · **Remark:** “Your boots will be soaked by noon.”
- **Bio:** A dragonkin ambush archer who robbed merchant carts from the cliffs until the road dried up.

## p10 Falk: Patient, Cruel (man)

- **Inputs:** human man, once a laborer; met as a hunter who barely looked up. Traits shown: Patient, Cruel. Top skill: Athletics; fighting style: none; knows Mining; fights with -; work deal Athletics, Crafting, Intimidation, Cooking, Survival, Tailoring (pick 3); battle deal - (pick 0).
- **Dealt:** sadist (Patient), paranoid (Patient), daddy (Patient), heartless sellsword (Cruel), bully (Cruel), two-faced (Cruel) · **Stance:** nowhere better to be · **Named:** yes
- **Took:** paranoid + bully · **Persona:** “Paranoid bully”
- **Trade:** Ore hauler · **Picks:** work ["Intimidation","Athletics","Crafting"], battle null, room Martial · **Speech:** gruff, wary, asks who's asking · **Cares:** a locked door
- **Greeting:** “Who's asking? Falk. I dig and haul. Nowhere else to go. Who's been near that lock?”
- **Card line:** “Checking the lock. Who's asking?” · **Remark:** “Who's been near my door?”
- **Bio:** A hauler who carried ore out of the pits for a pittance and learned to trust no one.

## p11 Tova: Reckless, Gregarious (woman)

- **Inputs:** human woman, once a monk; met as a drifter at the back table. Traits shown: Reckless, Gregarious. Top skill: Animal Handling; fighting style: Holy; knows Animal Handling; fights with -; work deal Athletics, Nature (pick 1); battle deal Spirit, Magic (pick 1).
- **Dealt:** blood knight (Reckless), smug tease (Reckless), loose cannon (Reckless), tease (Gregarious), gyaru (Gregarious), queen bee (Gregarious) · **Stance:** strictly business · **Named:** no
- **Took:** blood knight · **Persona:** “Friendly blood knight”
- **Trade:** Warrior monk · **Picks:** work ["Athletics"], battle ["Spirit"], room Martial · **Speech:** loud, warm, calls everyone friend · **Cares:** a good spar
- **Greeting:** “Hey, friend! I'm a monk. I hit hard. Any fights coming up, and what's the pay?”
- **Card line:** “Stretching, friend. Want to spar a bit?” · **Remark:** “Quiet days are the worst, friend.”
- **Bio:** A warrior monk who left the temple after one too many sparring bouts.

## p12 Tolan: Quiet, Honest (man)

- **Inputs:** catfolk man, once a apprentice; met as a sellsword counting coins by the fire. Traits shown: Scarred, Quiet, Honest. Top skill: Athletics; fighting style: Weapon and shield; knows Athletics; fights with -; work deal Animal Handling, Nature (pick 1); battle deal Melee, Magic (pick 1).
- **Dealt:** cloudcuckoolander (Quiet), the stoic (Quiet), aloof prince (Quiet), himbo (Honest), mercenary professional (Honest), the reliable one (Honest) · **Stance:** sizing you up · **Named:** no
- **Took:** the stoic + mercenary professional · **Persona:** “Stoic mercenary”
- **Trade:** Farrier's apprentice · **Picks:** work ["Animal Handling"], battle ["Melee"], room Medieval · **Speech:** low, flat, starts with "Hm. · **Cares:** well-shod horses
- **Greeting:** “Hm. I shoe horses. I'm fair with a blade. Before I say yes, are your horses shod?”
- **Card line:** “Hm. Checking this mare's hooves.” · **Remark:** “Hm. Good hooves make a good horse.”
- **Bio:** A farrier's apprentice who shod warhorses until a kick and a forge fire left him scarred.

## p13 Nosha: Stubborn, Greedy (woman)

- **Inputs:** catfolk woman, once a witch; met as a fighter pulled from a burning wagon. Traits shown: Sharp-eyed, Stubborn, Greedy. Top skill: Cooking; fighting style: none; knows Intimidation; fights with -; work deal Negotiation, Crafting, Nature, Survival, Athletics, Cooking (pick 3); battle deal - (pick 0).
- **Dealt:** tomboy (Stubborn), miser (Stubborn), disciplinarian (Stubborn), ojou-sama (Greedy), rogue (Greedy), spoiled rich (Greedy) · **Stance:** strictly business · **Named:** yes
- **Took:** miser · **Persona:** “Greedy miser”
- **Trade:** Hedge witch · **Picks:** work ["Nature","Crafting","Negotiation"], battle null, room Arabesque · **Speech:** sharp, dry, names a price for everything · **Cares:** saved candle ends
- **Greeting:** “I'm Nosha. I was a hedge witch. Do you keep your candle stubs? Name the pay.”
- **Card line:** “Sorting candle stubs. Want some? Two coppers.” · **Remark:** “Throw out that stub? That's a copper gone.”
- **Bio:** A hedge witch who sold charms and salves to farmers, and never once gave one free.

## p14 Rufus: Fickle, Lustful (man)

- **Inputs:** catfolk man, once a merchant; met as a wanderer who bought the whole room a round. Traits shown: Scarred, Fickle, Lustful, Sanguine. Top skill: Smithing; fighting style: Draconic; knows Smithing; fights with -; work deal Negotiation, Intimidation (pick 1); battle deal Melee, Spirit (pick 1).
- **Dealt:** mood swinger (Fickle), doormat (Fickle), casanova (Fickle), narcissist (Lustful), kanedere (Lustful), lecher (Lustful) · **Stance:** heard you're hiring · **Named:** no
- **Took:** lecher · **Persona:** “Fickle lecher”
- **Trade:** Ore trader · **Picks:** work ["Negotiation"], battle ["Melee"], room Arabesque · **Speech:** warm, breezy, calls everyone darling · **Cares:** a round of drinks
- **Greeting:** “Hello, darling. Heard you're hiring. I trade and I haggle. Fancy a round of drinks?”
- **Card line:** “Just pouring a round, darling. Join me?” · **Remark:** “Nothing beats a round with good company, darling.”
- **Bio:** An ore trader who sold iron through the border towns and bought drinks for every room he passed.

## p15 Sahrin: Cynical, Diligent (woman)

- **Inputs:** catfolk woman, once a witch; met as a hunter who barely looked up. Traits shown: Scarred, Cynical, Diligent. Top skill: Nature; fighting style: Dark; knows Nature; fights with -; work deal Negotiation, Intimidation (pick 1); battle deal Magic, Melee (pick 1).
- **Dealt:** miser (Cynical), genius (Cynical), heartless sellsword (Cynical), by-the-book (Diligent), disciplinarian (Diligent), team mom (Diligent) · **Stance:** nowhere better to be · **Named:** yes
- **Took:** miser · **Persona:** “Diligent miser”
- **Trade:** Hedge witch · **Picks:** work ["Negotiation"], battle ["Magic"], room Ancient · **Speech:** dry, quiet, prices everything · **Cares:** every spare copper
- **Greeting:** “Sahrin. I was a hedge witch. Nowhere else to go. What does a bed cost here? Everything costs.”
- **Card line:** “Mending my own boots. Cheaper that way.” · **Remark:** “Rain's coming. Dried herbs sell better then.”
- **Bio:** A scarred hedge witch who sold charms and herb cures to farms until the villages stopped paying.

## p16 Bodin: Chaste, Temperate (man)

- **Inputs:** human man, once a physician; met as a drifter at the back table. Traits shown: Scarred, Chaste, Temperate, Sanguine. Top skill: Nature; fighting style: none; knows Tailoring; fights with -; work deal Lore, Survival, Crafting, Mining, Athletics, Nature (pick 3); battle deal - (pick 0).
- **Dealt:** gentleman (Chaste), saint (Chaste), zealot (Chaste), daddy (Temperate), workaholic (Temperate), zen master (Temperate) · **Stance:** sizing you up · **Named:** no
- **Took:** saint + workaholic · **Persona:** “Sunny saint”
- **Trade:** Field surgeon · **Picks:** work ["Nature","Survival","Crafting"], battle null, room Medieval · **Speech:** warm, unhurried, calls people friend · **Cares:** clean hands
- **Greeting:** “Hello, friend. I stitch wounds. Do your people wash their hands? I'd like to know.”
- **Card line:** “Boiling cloth, friend. Have you washed up?” · **Remark:** “Wash your hands first, friend. Always.”
- **Bio:** A field surgeon who stitched soldiers on muddy battlefields and carries the scars to show for it.

## p17 Dalla: Deceitful, Brave (woman)

- **Inputs:** catfolk woman, once a mercenary; met as a sellsword counting coins by the fire. Traits shown: Fat, Deceitful, Brave. Top skill: Smithing; fighting style: Two-handed graceful; knows Doctor; fights with -; work deal Smithing, Crafting, Mining, Intimidation (pick 2); battle deal Melee, Ranged (pick 1).
- **Dealt:** queen bee (Deceitful), stepford smiler (Deceitful), femme fatale (Deceitful), crusader (Brave), hot-blooded (Brave), blood knight (Brave) · **Stance:** heard you're hiring · **Named:** yes
- **Took:** femme fatale · **Persona:** “Fearless femme fatale”
- **Trade:** Pike mercenary · **Picks:** work ["Intimidation","Crafting"], battle ["Melee"], room Rustic · **Speech:** smooth, warm, calls everyone darling · **Cares:** a full purse
- **Greeting:** “Heard you're hiring, darling. I'm Dalla. I used to sell my spear. Is the pay good, darling?”
- **Card line:** “Counting my coin, darling. Need something?” · **Remark:** “Never trust a thin purse, darling.”
- **Bio:** A pike-for-hire who sold her spear to any banner that paid in advance.

## p18 Nerrick: Kind, Lazy (man)

- **Inputs:** dragonkin man, once a apprentice; met as a fighter pulled from a burning wagon. Traits shown: Fat, Kind, Lazy, Pessimist. Top skill: Roguery; fighting style: Firearm; knows Crafting; fights with -; work deal Athletics, Roguery, Negotiation, Survival (pick 2); battle deal Ranged, Magic (pick 1).
- **Dealt:** deredere (Kind), delinquent (Kind), saint (Kind), nemuidere (Lazy), glutton (Lazy), lecher (Lazy) · **Stance:** sizing you up · **Named:** no
- **Took:** glutton · **Persona:** “Kind glutton”
- **Trade:** Alchemist's apprentice · **Picks:** work ["Negotiation","Survival"], battle ["Magic"], room Ancient · **Speech:** mild, gloomy, sighs before answering · **Cares:** a warm meal
- **Greeting:** “Sigh. You're the boss? I mend things and cast a little. Is there hot food here?”
- **Card line:** “Sigh. Stew's on. It'll burn, probably.” · **Remark:** “Sigh. Nobody packs enough bread for the road.”
- **Bio:** An alchemist's apprentice who left the shop half-trained and ate his way across the roads.

## p19 Isaeth: Wrathful, Zealous (woman)

- **Inputs:** elf woman, once a sailor; met as a wanderer who bought the whole room a round. Traits shown: Sharp-eyed, Wrathful, Zealous. Top skill: Nature; fighting style: none; knows Athletics; fights with -; work deal Survival, Tailoring, Negotiation, Nature, Mining, Cooking (pick 3); battle deal - (pick 0).
- **Dealt:** bully (Wrathful), vengeful (Wrathful), delinquent (Wrathful), yandere (Zealous), loyal retainer (Zealous), crusader (Zealous) · **Stance:** nowhere better to be · **Named:** yes
- **Took:** vengeful + crusader · **Persona:** “Vengeful crusader”
- **Trade:** Masthead lookout · **Picks:** work ["Nature","Survival","Tailoring"], battle null, room Elven · **Speech:** blunt, fierce, calls everyone landsman · **Cares:** well-kept rope
- **Greeting:** “Landsman. Isaeth. I was a lookout. Nowhere else to go. Is your rope kept dry?”
- **Card line:** “Landsman, quiet. I'm mending this rope.” · **Remark:** “Wet rope rots, landsman. Remember that.”
- **Bio:** A masthead lookout who watched the far horizon until her temper cost her every berth.

## p20 Tomaso: Gregarious, Deceitful (man)

- **Inputs:** catfolk man, once a noble; met as a hunter who barely looked up. Traits shown: Weak, Gregarious, Deceitful. Top skill: Lore; fighting style: Single weapon; knows Lore; fights with -; work deal Nature, Negotiation (pick 1); battle deal Melee, Spirit (pick 1).
- **Dealt:** stepford smiler (Gregarious), tease (Gregarious), shameless flirt (Gregarious), secret pervert (Deceitful), braggart (Deceitful), casanova (Deceitful) · **Stance:** you need me · **Named:** no
- **Took:** braggart + tease · **Persona:** “Teasing braggart”
- **Trade:** Merchant Prince · **Picks:** work ["Negotiation"], battle ["Spirit"], room Arabesque · **Speech:** smooth, breezy, calls everyone darling · **Cares:** his good name
- **Greeting:** “Darling! I strike deals. Best there is. You've heard of me, yes? You'll want me.”
- **Card line:** “Just polishing my story, darling. Want to hear?” · **Remark:** “Darling, they sing about me in every city.”
- **Bio:** A merchant prince's son who bluffed his way through trade courts until the debts came due.

## p21 Brisen: Proud, Cruel, Greedy (man)

- **Inputs:** wolfkin man, once a merchant; met as a drifter at the back table. Traits shown: Proud, Cruel, Greedy. Top skill: Cooking; fighting style: Unorthodox; knows Mining; fights with -; work deal Negotiation, Intimidation, Leadership, Cooking (pick 2); battle deal Magic, Ranged (pick 1).
- **Dealt:** showman (Proud), hinedere (Proud), sadist (Cruel), kamidere (Cruel), foodie (Greedy), spoiled rich (Greedy) · **Stance:** strictly business · **Named:** yes
- **Took:** sadist · **Persona:** “Greedy sadist”
- **Trade:** Salt merchant · **Picks:** work ["Negotiation","Intimidation"], battle ["Ranged"], room Rustic · **Speech:** smooth, cold, chuckles at your losses · **Cares:** counting his coin
- **Greeting:** “Heh. I'm Brisen. I was a salt merchant. What's the pay? I'll count it.”
- **Card line:** “Heh. Counting my coin. Come to watch?” · **Remark:** “Heh. Count twice. Somebody's always short.”
- **Bio:** A salt merchant who sold to the desperate and bled them for every last coin.

## p22 Golwen: Humble, Kind, Diligent (woman)

- **Inputs:** elf woman, once a priest; met as a sellsword counting coins by the fire. Traits shown: Humble, Kind, Diligent, Pessimist. Top skill: Roguery; fighting style: none; knows Survival; fights with -; work deal Roguery, Nature, Mining, Tailoring, Negotiation, Intimidation (pick 3); battle deal - (pick 0).
- **Dealt:** by-the-book (Humble), shundere (Humble), deredere (Kind), rogue (Kind), disciplinarian (Diligent), workaholic (Diligent) · **Stance:** heard you're hiring · **Named:** yes
- **Took:** shundere + workaholic · **Persona:** “Gloomy workaholic”
- **Trade:** Grove priest · **Picks:** work ["Nature","Tailoring","Negotiation"], battle null, room Elven · **Speech:** soft, tired, expects the worst · **Cares:** mending torn cloaks
- **Greeting:** “Golwen. I mend cloth. Heard you're hiring. Your cloaks look thin. They'll tear soon.”
- **Card line:** “Mending this cloak. It will tear again.” · **Remark:** “Rain's coming. That cloak won't last, I fear.”
- **Bio:** A grove priest who tended shrines and the sick until the old trees fell silent.

## p23 Kaelis: Brave, Reckless, Lustful (man)

- **Inputs:** elf man, once a wizard; met as a fighter pulled from a burning wagon. Traits shown: Skinny, Scarred, Brave, Reckless, Lustful. Top skill: Athletics; fighting style: Beast form; knows Athletics; fights with -; work deal Smithing, Cooking, Survival, Tailoring (pick 2); battle deal Melee, Magic (pick 1).
- **Dealt:** tough survivor (Brave), knight in shining armor (Brave), klutz (Reckless), masochist (Reckless), bad boy (Lustful), narcissist (Lustful) · **Stance:** nowhere better to be · **Named:** no
- **Took:** bad boy · **Persona:** “Reckless bad boy”
- **Trade:** Pyromancer · **Picks:** work ["Smithing","Cooking"], battle ["Magic"], room Elven · **Speech:** cocky, smooth, calls everyone darling · **Cares:** a warm bed
- **Greeting:** “Well, hello, darling. I throw fire. Nowhere else to go, anyway. Got a warm bed?”
- **Card line:** “Just warming my hands, darling. Join me?” · **Remark:** “Cold night, darling. Nothing beats a warm bed.”
- **Bio:** A pyromancer who lost his tower and half his skin to his own fires.

## p24 Wirga: Craven, Quiet, Honest (woman)

- **Inputs:** orc woman, once a monk; met as a wanderer who bought the whole room a round. Traits shown: Sharp-eyed, Craven, Quiet, Honest. Top skill: Animal Handling; fighting style: Unarmed; knows Animal Handling; fights with -; work deal Negotiation, Crafting (pick 1); battle deal Ranged, Melee (pick 1).
- **Dealt:** rookie (Craven), dandere (Craven), shundere (Quiet), kuudere (Quiet), workaholic (Honest), innocent (Honest) · **Stance:** eager · **Named:** yes
- **Took:** dandere + workaholic · **Persona:** “Quiet workaholic”
- **Trade:** Brewer monk · **Picks:** work ["Crafting"], battle ["Ranged"], room Japanese · **Speech:** soft, steady, adds "if that's all right · **Cares:** well-kept tools
- **Greeting:** “Hello. I'm Wirga. I mend things. Could I look after your tools, if that's all right?”
- **Card line:** “Mending a strap, if that's all right.” · **Remark:** “These tools need oil, if that's all right.”
- **Bio:** A temple brewer who tended the monastery's mules and kept its cellar.

## p25 Taruk: Calm, Patient, Cynical (man)

- **Inputs:** wolfkin man, once a hunter; met as a hunter who barely looked up. Traits shown: Skinny, Calm, Patient, Cynical, Pessimist. Top skill: Athletics; fighting style: none; knows Survival; fights with -; work deal Mining, Negotiation, Intimidation, Cooking, Crafting, Athletics (pick 3); battle deal - (pick 0).
- **Dealt:** kuudere (Calm), manipulator (Calm), gentle giant (Patient), vengeful (Patient), cynic (Cynical), deadpan snarker (Cynical) · **Stance:** heard you're hiring · **Named:** no
- **Took:** cynic · **Persona:** “Patient cynic”
- **Trade:** Trapper · **Picks:** work ["Crafting","Cooking","Athletics"], battle null, room Rustic · **Speech:** dry, quiet, says "figures" a lot · **Cares:** dry boots
- **Greeting:** “Figures. Heard you're hiring. I trap game. Got a place to dry boots?”
- **Card line:** “Drying my boots. Figures it'd rain again.” · **Remark:** “Wet feet again. Figures. Boots never last.”
- **Bio:** A lean wolfkin trapper who spent years waiting out game in cold woods.

## p26 Sevra: Stubborn, Zealous, Chaste (woman)

- **Inputs:** wolfkin woman, once a officer; met as a drifter at the back table. Traits shown: Stubborn, Zealous, Chaste, Pessimist. Top skill: Leadership; fighting style: Single weapon; knows Leadership; fights with -; work deal Lore, Nature (pick 1); battle deal Melee, Magic (pick 1).
- **Dealt:** honor-bound (Stubborn), sourpuss (Stubborn), crusader (Zealous), knight templar (Zealous), zen master (Chaste), zealot (Chaste) · **Stance:** you need me · **Named:** yes
- **Took:** honor-bound + zealot · **Persona:** “Gloomy zealot”
- **Trade:** Garrison captain · **Picks:** work ["Lore"], battle ["Melee"], room Gothic · **Speech:** flat, grim, says "mark me · **Cares:** morning prayers
- **Greeting:** “Mark me. Sevra. I lead soldiers. You'll need that. Do you keep morning prayers?”
- **Card line:** “Praying. Mark me, you'll want it too.” · **Remark:** “Mark me, no one keeps morning prayers anymore.”
- **Bio:** A wolfkin garrison captain who held a border fort long after the pay stopped.

## p27 Stovak: Fickle, Gregarious, Temperate (man)

- **Inputs:** orc man, once a knight; met as a sellsword counting coins by the fire. Traits shown: Sharp-eyed, Fickle, Gregarious, Temperate. Top skill: Doctor; fighting style: Holy; knows Doctor; fights with -; work deal Tailoring, Nature (pick 1); battle deal Spirit, Ranged (pick 1).
- **Dealt:** cloudcuckoolander (Fickle), trickster (Fickle), nerd (Gregarious), smooth talker (Gregarious), consummate professional (Temperate), gentleman (Temperate) · **Stance:** you need me · **Named:** no
- **Took:** trickster + gentleman · **Persona:** “Chatty gentlemanly trickster”
- **Trade:** Hedge knight · **Picks:** work ["Nature"], battle ["Ranged"], room Martial · **Speech:** warm, polite, calls everyone friend · **Cares:** a fair dice game
- **Greeting:** “Friend, you're the boss? I shoot. You'll want me. Fancy a fair game of dice?”
- **Card line:** “Dealing a hand, friend. Care to join?” · **Remark:** “Friend, a fair game never hurt anyone.”
- **Bio:** A hedge knight who rode the border roads and fought tourneys for coin.

## p28 Dagra: Wrathful, Deceitful, Lazy (woman)

- **Inputs:** orc woman, once a farmer; met as a fighter pulled from a burning wagon. Traits shown: Tall, Sharp-eyed, Wrathful, Deceitful, Lazy. Top skill: Leadership; fighting style: none; knows Leadership; fights with -; work deal Crafting, Cooking, Intimidation, Nature (pick 2); battle deal - (pick 0).
- **Dealt:** tsundere (Wrathful), delinquent (Wrathful), mysterious (Deceitful), femme fatale (Deceitful), yottadere (Lazy), coward (Lazy) · **Stance:** owes you · **Named:** yes
- **Took:** delinquent · **Persona:** “Lazy delinquent”
- **Trade:** Pig farmer · **Picks:** work ["Intimidation","Nature"], battle null, room Medieval · **Speech:** gruff, drawling, calls everyone runt · **Cares:** a good nap
- **Greeting:** “Runt. I'm Dagra. I raised pigs. You got me out; I'll pay it back. Any free cot, runt?”
- **Card line:** “Resting my eyes, runt. Don't wake me.” · **Remark:** “Best part of the day is napping, runt.”
- **Bio:** A tall pig farmer who lied her way out of chores and let the hired hands work.

## p29 Yarrow: Kind, Cynical, Fickle (man)

- **Inputs:** elf man, once a hunter; met as a wanderer who bought the whole room a round. Traits shown: Clumsy, Kind, Cynical, Fickle. Top skill: Animal Handling; fighting style: Unarmed; knows Animal Handling; fights with -; work deal Intimidation, Doctor, Negotiation, Survival (pick 2); battle deal Spirit, Melee (pick 1).
- **Dealt:** saint (Kind), gentle giant (Kind), hinedere (Cynical), cynic (Cynical), nervous wreck (Fickle), casanova (Fickle) · **Stance:** trial run · **Named:** no
- **Took:** saint + cynic · **Persona:** “Cynical saint”
- **Trade:** Stag hunter · **Picks:** work ["Survival","Doctor"], battle ["Melee"], room Elven · **Speech:** dry, gentle, mutters "great" at his own mishaps · **Cares:** stray animals
- **Greeting:** “Great, a new boss. I was a hunter. Any strays around? I'll try it a while.”
- **Card line:** “Oh, great. Just feeding this stray. Need something?” · **Remark:** “Great, another stray. Someone should feed it.”
- **Bio:** An elf stag hunter who gave up the bow after one kill too many.

## p30 Sarka: Proud, Quiet, Diligent (woman)

- **Inputs:** dragonkin woman, once a thug; met as a hunter who barely looked up. Traits shown: Fat, Scarred, Proud, Quiet, Diligent. Top skill: Doctor; fighting style: Dark; knows Doctor; fights with -; work deal Cooking, Mining (pick 1); battle deal Ranged, Magic (pick 1).
- **Dealt:** ice queen (Proud), ojou-sama (Proud), kuudere (Quiet), cloudcuckoolander (Quiet), obsessive (Diligent), workaholic (Diligent) · **Stance:** heard you're hiring · **Named:** yes
- **Took:** ice queen + workaholic · **Persona:** “Frosty workaholic”
- **Trade:** Knee-breaker · **Picks:** work ["Mining"], battle ["Ranged"], room Rustic · **Speech:** cold, clipped, says "Later." to small talk · **Cares:** work done right
- **Greeting:** “Heard you're hiring. Sarka. I used to break knees. Now I shoot. Do your people finish jobs?”
- **Card line:** “Later. This seam isn't finished yet.” · **Remark:** “Later. A job done right shows.”
- **Bio:** A heavy, scarred dragonkin who broke knees for a dock loan crew.
