# E-0218 sample round 1 (Sonnet stand-in, after D-0624)

Each call type: the request (seed or variant), then every field as the game's check kept it; "(rejected)" keeps the fallback. Prompts as sent: `prompts.txt`; raw replies: `round1.json`.

| call | calls | all fields pass | rejected fields |
|---|---|---|---|
| quest | 6 | 6 | - |
| run | 7 | 6 | run-s1: n2.before.0, run-s1: n2.before |
| run-after | 8 | 8 | - |
| report | 6 | 6 | - |
| abilities | 6 | 6 | - |
| abilities-plain | 6 | 6 | - |
| forge | 6 | 6 | - |
| material | 6 | 6 | - |
| theme | 6 | 6 | - |
| recruit | 12 | 12 | - |

## quest

### quest-s1 (seed 1)
- mods: “Swarm”
- checks: “Athletics” · “Leadership”
- foes: “Ash Bandit” · “Ember Cultist”
- boss: “Ash Fool”
- title: “Ash Woods Ambush”
- hook: “Drive bandits and cultists from the ash woods and find the missing ferrymen!”
- drops: “a hooded recruit from the ferry landing” · “a shawled fine wolfkin doctor from the cinder ferry”

### quest-s2 (seed 2)
- mods: “Swarm”
- checks: “Lore” · “Nature”
- foes: “Straw Watcher” · “Rope Wraith” · “Chaff Fiend”
- boss: “Chaff Matron”
- title: “Old Mill Horrors”
- hook: “Clear the eldritch horrors out of the old mill!”
- drops: “a cloaked recruit from the mill loft” · “a shawled fine wolfkin doctor from the flour cellar”

### quest-s3 (seed 3)
- mods: “Thorns”
- checks: “Athletics” · “Mining”
- foes: “Salt Golem” · “Clockwork Heron”
- boss: “Brine Warden”
- title: “Golems of the Marsh”
- hook: “Avenge the ferryman: smash the golems and clockwork of the salt marsh!”
- drops: “a cloaked recruit from the reed-choked sluice gate” · “a shawled wolfkin doctor from the rusted tide gate”

### quest-s4 (seed 4)
- mods: “Swarm” · “Regenerating”
- checks: “Intimidation”
- foes: “Grave Walker” · “Rotting Drover”
- boss: “Plague Sow”
- title: “Dead on the North Road”
- hook: “Undead haunt the north road, so go burn their nest!”
- drops: “a hooded recruit from the toll house” · “a rag-wrapped recruit from the salt cart” · “a shawled fine wolfkin doctor from the roadside shrine”

### quest-s5 (seed 5)
- mods: “Swarm” · “Regenerating”
- checks: “Nature”
- pair: “weak to frost, resists physical”
- foes: “Silt Wraith” · “Pew Crawler” · “Hollow Choir”
- boss: “Drowned Jailer”
- title: “Nameless Chapel Horrors”
- hook: “Nameless horrors crawl the sunken chapel, so hold it until dawn!”
- drops: “a cloaked recruit from the flooded crypt” · “a scarfed minstrel from the mossy choir loft”

### quest-s6 (seed 6)
- mods: “Thorns” · “Regenerating”
- checks: “Athletics”
- foes: “Brine Golem” · “Clockwork Heron”
- boss: “Rustsmith Orrin”
- title: “Salt Marsh Golems”
- hook: “Golems and clockwork haunt the salt marsh; find the lost bell!”
- drops: “a mud-caked recruit from the salt pans” · “a rope-bound recruit from the rusted sluice” · “a shawled fine wolfkin doctor from the drowned chapel”

## run

### run-s1 (seed 1)
- n4.before: Pell Crane: “Grave Lord! Time to test my latest invention!”
- rejected: n2.before.0, n2.before · raw: {"speaker":"actor","text":"Fascinating! These weeds are growing wrong. Let me examine them."} · [{"speaker":"actor","text":"Fascinating! These weeds are growing wrong. Let me examine them."}]

### run-s2 (seed 2)
- n3.before: Pell Fallow: “Your swordwork's wonderful, friend. I'll take the drone.”
- n4.before: Pell Fallow: “Such a grand colossus. Forgive me, I must fight it.”

### run-s3 (seed 3)
- n3.before: actor: “Watch me crack this rock, easy work.”
- n4.before: Edda Ember: “A Lich? I've dusted worse before breakfast.”

### run-s4 (seed 4)
- n1.before: Gale Vale: “Filthy bones. Mind my cloak, you rattling wretches.”
- n4.before: Gale Vale: “A Lich? Surely its hoard is worth my trouble.”

### run-s5 (seed 5)
- n2.before: Quin Thorne: “Stone and iron? Good. I'll hit them first.”
- n4.before: Quin Thorne: “Warden Engine, I came to die fighting.”

### run-s6 (seed 6)
- n3.before: actor: “Ash ore! Hold still, I'll extract it!”
- n4.before: Dara Blackwell: “A Lich! Marvelous! Let's test my invention!”

### run-v-check (a check node, a squad of three)
- n1.before: actor: “Let me work on this broken door.”
- n3.before: Brakka Vane: “Bandits ahead. Good. Let's break them.”
- n4.before: Tess Moore: “That's the Warlord? Sorry, I'm staying behind.”

## run-after

### run-after-s1 (seed 1)
- n2.after: Pell Crane: “Fascinating! The grave moss reacted exactly as predicted!”
- n4.after: Pell Crane: “Hypothesis confirmed! Grave Lord, thoroughly disproven!”
- reward Pell Crane.end: “Full purse! Now, funding my next experiment.”
- reward Pell Crane.retreat: “Premature! My data was incomplete, you know.”

### run-after-s2 (seed 2)
- n3.after: Pell Fallow: “Fine work, everyone. You make it look easy.”
- n4.after: Pell Fallow: “It fell! Truly, that was your doing too.”
- reward Pell Fallow.end: “Full purse, and all of you in one piece. Lovely.”
- reward Pell Fallow.retreat: “Wise to leave. Braver souls than me agree.”

### run-after-s3 (seed 3)
- n3.after: Edda Ember: “Struck a rich vein. Naturally. I'm gifted.”
- n4.after: Edda Ember: “Lich is dust! Sing of my blade!”
- reward Edda Ember.end: “Full purse, and the best tale. All mine, truly.”
- reward Edda Ember.retreat: “Strategic withdrawal. I'd have won, mind you.”

### run-after-s4 (seed 4)
- n1.after: Gale Vale: “Bones? Hardly worth soiling my gloves.”
- n4.after: Gale Vale: “Kneel, Lich. That blow was flawless.”
- reward Gale Vale.end: “Full purse and a recruit. Naturally, I'm brilliant.”
- reward Gale Vale.retreat: “Leaving unpaid? Appalling. Don't mention this.”

### run-after-s5 (seed 5)
- n2.after: Quin Thorne: “Disappointing. I barely got scratched.”
- n3.after: Quin Thorne: “Talking's not my strength. Sorry about that.”
- n4.after: Quin Thorne: “Got it! Pity it didn't get me.”
- reward Quin Thorne.end: “Half a purse and a new face. Fine.”
- reward Quin Thorne.retreat: “Pulling out? I wanted a harder fight.”

### run-after-s6 (seed 6)
- n3.after: Dara Blackwell: “Ha! The ore sings! Pure ash-iron, honestly!”
- n4.after: Dara Blackwell: “Lich is dust! My blade, my glory!”
- reward Dara Blackwell.end: “Full purse, and a new friend. Splendid science!”
- reward Dara Blackwell.retreat: “Retreating? Fine, but I'm honestly furious.”

### run-after-v-squad (a squad of three, a quirk merc, a dead merc)
- n1.after: Brakka Vane: “Done, boss. Hinge is fixed.” / Ines Ashford: “Good work, Brakka.”
- n3.after: Ines Ashford: “Tess... no. Stay with me.” / Brakka Vane: “Ines, boss, you're bleeding. Sit down.”
- n4.after: Brakka Vane: “Warlord's down. Nice blow, boss.” / Ines Ashford: “For Tess. Let's go home.”
- reward Ines Ashford.end: “Tess should be here. Rest easy.”
- reward Ines Ashford.retreat: “We failed her. We should go.”
- reward Brakka Vane.end: “Pay first next time, boss. Boots ruined.”
- reward Brakka Vane.retreat: “Bad job, boss. Walk away.”
- reward Tess Moore.retreat: “Sorry... can we go? Please?”

### run-after-v-pair (a squad of two, a close call)
- n3.after: Tess Moore: “I'm... still standing? Sorry, barely.” / Ines Ashford: “Tess. Behind me. Rest.”
- n4.after: Ines Ashford: “It's done. The Warlord's finished.” / Tess Moore: “Ines, you did it! I'm unhurt!”
- reward Ines Ashford.end: “Full purse, and a new friend. Good.”
- reward Ines Ashford.retreat: “Not worth losing anyone. We go.”
- reward Tess Moore.end: “Sorry, is the new recruit mine?”
- reward Tess Moore.retreat: “Sorry... can we please go home?”

## report

### report-s1 (seed 1)
- n1: “Morale's too low. I can't level up yet.”
- n2: “I just got here. Where do I sleep?”
- n3: “No food all week. My belly's empty.”

### report-s2 (seed 2)
- n1: “Morale is low. I can't level up.”
- n2: “I just arrived. Where do I sleep?”
- n3: “My stomach is empty. Feed us next time.”

### report-s3 (seed 3)
- n1: “Not yet. The company's spirit is too low.”
- n2: “I'm new here. Where do I sleep?”
- n3: “My belly is empty. I can't fight like this.”

### report-s4 (seed 4)
- n1: “I wanted to level up. Morale says no.”
- n2: “Glad to be here. Where do I sleep?”
- n3: “My belly's empty. Someone fix that soon.”

### report-s5 (seed 5)
- n1: “I'm ready, but the men are too tired.”
- n2: “Just arrived. Where do I sleep?”
- n3: “My belly is empty. Feed us next time.”

### report-s6 (seed 6)
- n1: “I can't level up. Spirits are too low.”
- n2: “Glad to be here. Where do I sleep?”
- n3: “My belly is empty. We need food.”

## abilities

### abilities-s1 (seed 1)
- style: “Unorthodox”
- element: “Lightning”
- weapon: “hollow wolf-bone flute”
- move: “Staggering Blast”
- mods: “Quick”
- name: “Whispered Stagger Bolt”

### abilities-s2 (seed 2)
- style: “Elemental”
- element: “Lightning”
- weapon: “bone-hung iron staff”
- move: “Withering Blast”
- mods: “Guarded”
- name: “Wounds Never Close”

### abilities-s3 (seed 3)
- style: “Frost”
- element: “Frost”
- weapon: “frost-etched driftwood staff”
- move: “Blast”
- mods: “Heavy” · “Guarded”
- name: “Slow Frost Wave”

### abilities-s4 (seed 4)
- style: “Lightning”
- element: “Lightning”
- weapon: “storm-forged war staff”
- move: “Staggering Blast”
- mods: “Guarded”
- name: “Kael's Thunder Command”

### abilities-s5 (seed 5)
- style: “Lightning”
- element: “Lightning”
- weapon: “wolf-skull storm staff”
- move: “Blast”
- mods: “Heavy” · “Potent”
- name: “Crown of Thunder”

### abilities-s6 (seed 6)
- style: “Frost”
- element: “Frost”
- weapon: “rime-bound wolfbone staff”
- move: “Withering Blast”
- mods: “Slow Start” · “Heavy”
- name: “Slow Wasting Frost”

## abilities-plain

### abilities-plain-s1 (seed 1)
- name: “Hammer Swing”

### abilities-plain-s2 (seed 2)
- name: “Coin Toss Ballad”

### abilities-plain-s3 (seed 3)
- name: “Plain Sleeping Draught”

### abilities-plain-s4 (seed 4)
- name: “Rune of Ruin”

### abilities-plain-s5 (seed 5)
- name: “Stubborn Song Strike”

### abilities-plain-s6 (seed 6)
- name: “Cruel Hush”

## forge

### forge-s1 (seed 1)
- name: “Ember Reed Pick”
- line: “Bound reeds glow orange at the seams, and it digs through stone like it has a grudge.”

### forge-s2 (seed 2)
- name: “Tribal Glassfire Pick”
- line: “Red-orange shards are lashed to a carved bone haft, and it glows like it's cross about the rock in its way.”

### forge-s3 (seed 3)
- name: “Charmed Kiln Pickaxe”
- line: “Its clay head glows like a warm oven and it breaks rock well, though it makes everyone want to hold it.”

### forge-s4 (seed 4)
- name: “Glassfire Tsurugi Pick”
- line: “A red-lit pick with a lacquered grip and a blade that glows like a stove, and it makes the mountain apologize.”

### forge-s5 (seed 5)
- name: “Tribal Fire Pick”
- line: “Painted with ash-red spirals, it's warm to hold and a bit smug about how little rock it respects.”

### forge-s6 (seed 6)
- name: “Ember Reed Pick”
- line: “Bound reeds glow orange along the haft, and the stone seems to give way mostly out of politeness.”

## material

### material-s1 (seed 1)
- name: “Ember Hide Ore”
- line: “It came wrapped in greasy hides that still smell of smoke, and the metal inside stays warm to the touch, like a sulking hearth.”

### material-s2 (seed 2)
- name: “Ember-Oiled Hide”
- line: “It comes tied in greasy bundles that smell of smoke and stay warm long after the fire is gone.”

### material-s3 (seed 3)
- name: “Ember-Oiled Hide”
- line: “It arrived as a greasy bundle that smells of smoke, and it warms your hands like it wants something.”

### material-s4 (seed 4)
- name: “Ember Lacquer Hide”
- line: “It comes wrapped in oily hides, black and glossy like old temple lacquer, and it stays warm long after anyone has stopped being polite to it.”

### material-s5 (seed 5)
- name: “Ember-Oiled Hide”
- line: “It comes wrapped in greasy hides that stay warm to the touch, and it smells like a campfire that lost an argument.”

### material-s6 (seed 6)
- name: “Emberhide Ore”
- line: “It arrived wrapped in greasy hides that smelled of smoke, and the rock inside is warm and stubborn, like a cook who won't retire.”

## theme

### theme-s1 (seed 1)
- title: “Grove Climber”
- flavor: “Pale moonlight falls through tall trees where woodcutters work among stacked logs and swaying lanterns.”
- traits: “Scarred”
- style: “Gothic”

### theme-s2 (seed 2)
- title: “Grove Climber”
- flavor: “Pale moonlight falls between tall trunks, where woodcutters stack fresh logs beside quiet paths and hanging ropes.”
- traits: “Sharp-eyed”
- style: “Japanese”

### theme-s3 (seed 3)
- title: “Moonwood Climber”
- flavor: “Pale moonlight falls through tall trees, and woodcutters work among silver trunks, stacking fresh logs beside quiet paths.”
- traits: “Patient” · “Tough”
- style: “Elven”

### theme-s4 (seed 4)
- title: “Grove Climber”
- flavor: “Pale moonlight falls between tall trunks while woodcutters work axes and saws among stacked logs and fresh stumps.”
- traits: “Diligent”
- style: “Tribal”

### theme-s5 (seed 5)
- title: “Grove Climber”
- flavor: “Pale moonlight slips between tall trees where woodcutters stack fresh logs beside quiet paths.”
- traits: “Diligent” · “Brave”
- style: “Elven”

### theme-s6 (seed 6)
- title: “Grove Climber”
- flavor: “Pale moonlight falls between tall trunks, where woodcutters work by lantern and stacked logs glow silver.”
- traits: “Stubborn” · “Scarred”
- style: “Japanese”

## recruit

### recruit-01 (seed 2180; mood Pessimist; named; personality Temperate, Calm, Diligent)
- work: “Nature” · “Athletics” · “Crafting”
- room: “Tribal”
- background: “Ship's bosun”
- name: “Perrin”
- archetypes: “laid-back” · “workaholic”
- persona: “Laid-back workaholic”
- bio: “A scarred wolfkin bosun who kept a ship's rigging and crew in order through many hard crossings.”
- speech: “calm, steady, few words”
- speechExamples: “Morning, boss. No rush. Sit a while.” · “Wind's turning. Rain by evening, I'd say.”
- greeting: “I'm Perrin. I mix potions. Sit down, there's no rush. Got any work for me?”

### recruit-02 (seed 2181; mood Pessimist; not named; personality Chaste, Patient)
- work: “Nature”
- battle: “Spirit”
- room: “Rustic”
- background: “Shepherd”
- name: “Umber”
- archetypes: “the stoic” · “hajidere”
- persona: “Bashful stoic”
- bio: “A shepherd who kept his flock through hard winters and watched the hills alone.”
- speech: “slow, quiet, plain”
- speechExamples: “Boss. Fences hold. Nothing to report.” · “Rain by dusk. The wind turned.”
- greeting: “I herd sheep. Or I did. You have clean boots. Er, hello.”

### recruit-03 (seed 2182; mood Depressive; named; personality Fickle, Gregarious, Deceitful)
- work: “Negotiation”
- battle: “Ranged”
- room: “Tribal”
- background: “Sheep farmer”
- name: “Dreya”
- archetypes: “trickster” · “slacker”
- persona: “Lazy trickster”
- bio: “A dragonkin sheep farmer who haggled at every market and once sold a neighbor her worst ram.”
- speech: “drawling, chatty, sly”
- speechExamples: “Oh, hey boss. Pull up a stool.” · “Fence needs fixing. Someone else's job, though.”
- greeting: “Name's Dreya. I haggle. Bet you paid too much for me, though.”

### recruit-04 (seed 2183; mood Optimist; not named; personality Lazy, Craven, Temperate)
- work: “Cooking” · “Nature” · “Tailoring”
- room: “Medieval”
- background: “Scribe's apprentice”
- name: “Vesna”
- archetypes: “laid-back” · “shundere”
- persona: “Fretful slacker”
- bio: “A scribe's apprentice who copied old books and slipped out of every quarrel.”
- speech: “soft, sighing, unhurried”
- speechExamples: “Oh. It's you. No rush, though.” · “The soup will probably burn anyway.”
- greeting: “I read old script. Sit, no rush. Is there fighting? Please say no.”

### recruit-05 (seed 2184; mood Pessimist; named; personality Stubborn, Wrathful, Quiet)
- work: “Roguery”
- battle: “Melee”
- room: “Japanese”
- background: “Knife assassin”
- name: “Hakra”
- archetypes: “lone wolf” · “blood knight”
- persona: “Grim killer”
- bio: “A knife assassin who killed for coin in the high towns, then walked away when the work turned sour.”
- speech: “quiet, curt, cold”
- speechExamples: “Evening, Sparrow. Sit down or leave.” · “The knife needs a new edge.”
- greeting: “Hakra. I pick locks. You walk loud, Rabbit. Try not to.”

### recruit-06 (seed 2185; mood none; not named; personality Temperate, Zealous, Kind)
- work: “Negotiation”
- battle: “Spirit”
- room: “Medieval”
- background: “Theologian”
- name: “Dren”
- archetypes: “idealist”
- persona: “Idealist”
- bio: “A scarred wolfkin theologian who left his temple library to spread his faith on the road.”
- speech: “gentle, earnest, calm”
- speechExamples: “Good to see you. Today feels hopeful.” · “The horses were calm during the storm.”
- greeting: “I calm beasts. Most only want kindness. Don't you think people are the same?”

### recruit-07 (seed 2186; mood none; named; personality Greedy)
- work: “Mining” · “Crafting” · “Intimidation”
- room: “Arabesque”
- background: “Salt trader”
- name: “Cadra”
- archetypes: “miser”
- persona: “Miser”
- bio: “A salt trader who hauled barrels across the plains and never gave a discount.”
- speech: “sharp, clipped, thrifty”
- speechExamples: “Boss. Did you pay for that?” · “Somebody wasted a whole candle again.”
- greeting: “I'm Cadra. I mine. Does the lamp need to burn all night? Oil isn't free.”

### recruit-08 (seed 2187; mood none; not named; personality Fickle, Zealous)
- work: “Athletics” · “Survival” · “Negotiation”
- battle: “Ranged”
- room: “Martial”
- background: “Baron”
- name: “Tiberon”
- archetypes: “casanova” · “idealist”
- persona: “Smooth idealist”
- bio: “A baron who lost his hall and lands, now drifting from tavern to tavern in search of a cause.”
- speech: “smooth, fervent, hopeful”
- speechExamples: “Love, you came by! This is our day.” · “Even those bandits just need a warm meal.”
- greeting: “I shoot. Name's Tiberon, love. Think you could use a true believer at your side?”

### recruit-09 (seed 2188; mood Optimist; named; personality Cruel)
- work: “Athletics” · “Nature”
- battle: “Ranged”
- room: “Gothic”
- background: “Harpooner”
- name: “Perrin”
- archetypes: “bully”
- persona: “Bully”
- bio: “A whaling-ship harpooner who read weather and men alike, and liked watching both turn on someone.”
- speech: “sly, cutting, calm”
- speechExamples: “Look, you're standing in my light.” · “Rain by dusk. The weak will whine.”
- greeting: “Perrin. I throw a harpoon. Try not to be the thing I aim at.”

### recruit-10 (seed 2189; mood none; not named; personality Diligent)
- work: “Tailoring” · “Doctor”
- room: “Ancient”
- background: “Bookbinder”
- name: “Tirak”
- archetypes: “disciplinarian” · “nice guy”
- persona: “Strict helper”
- bio: “A bookbinder who sewed and mended old tomes by lamplight, until a fire left him scarred.”
- speech: “clipped, warm, steady”
- speechExamples: “Sit. Let me fix that sleeve first.” · “Rain's coming. Someone check the roof.”
- greeting: “I bind books. Your pack strap is frayed. Give it here. I'll fix it.”

### recruit-11 (seed 2190; mood none; named; personality Proud, Zealous, Gregarious)
- work: “Mining”
- battle: “Melee”
- room: “Tribal”
- background: “Highwayman”
- name: “Kyran”
- archetypes: “showman” · “knight templar”
- persona: “Showman templar”
- bio: “A highwayman who stopped coaches on the old road for years and now swears he is done with it.”
- speech: “loud, proud, certain”
- speechExamples: “Lead on, boss. I'm right behind you.” · “That man by the door is lying.”
- greeting: “Kyran. I mine. Honest work now, boss. Who at this table needs watching?”

### recruit-12 (seed 2191; mood Depressive; not named; personality Quiet, Stubborn, Humble)
- work: “Cooking” · “Nature”
- battle: “Melee”
- room: “Martial”
- background: “Camp cook”
- name: “Stovra”
- archetypes: “lone wolf” · “workaholic”
- persona: “Guarded workhorse”
- bio: “A camp cook who fed marching soldiers from one big kettle, then drifted from town to town alone.”
- speech: “quiet, blunt, steady”
- speechExamples: “Anything need doing, captain?” · “Rain's coming by dusk. Check the tents.”
- greeting: “I cook for camps. I work alone and sleep apart. Got any work?”
