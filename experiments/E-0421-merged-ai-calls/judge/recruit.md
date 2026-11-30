# Blind judging: recruit

Each item shows two answers, A and B, to the same request. The rule files named are relative to experiments/E-0421-merged-ai-calls/.

## Item 1: recruit card (s1-m1)

Rules and facts: prompts/s1-m1/separate-recruit.txt

### A

```
{"background":"Toll robber","archetypes":["workaholic","klutz"],"persona":"Workaholic klutz","voice":"workaholic","speech":"brisk, earnest, flustered","speechExamples":["Good, you're here. Got more work, eh?","Tired, but I'll finish this shelf."],"bio":"A former toll robber who waylaid merchant wagons on the north road, now working hard to stay clean.","quarters":{"simple":["flowers","boots"],"fine":["gloves","cloak"],"rich":["books","medicines"]},"greeting":"I hit things from far off, mostly with bows. Got any work?","lines":{"job":["Good. Give me the list.","Right, I'm on it now."],"quest":["Lead on, I'm ready.","Fine, I'll be back soon."],"gift":["Thanks. I won't waste it.","Oh, that's kind of you."]}}
```

### B

```
{"background":"Coach robber","archetypes":["workaholic","by-the-book"],"persona":"Workaholic by-the-book","voice":"workaholic","speech":"brisk, earnest","speechExamples":["Good, you're here. Let's get moving, eh?","Rain's coming, so I'll check the roof."],"bio":"A former coach robber, taught to shoot by a camp captain, now an eager hired hand.","quarters":{"simple":["practice weapons","woodenware"],"fine":["cloak","iron tools"],"rich":["steel tools","medicines"]},"greeting":"I shoot bows and slings, and throw knives from afar. Got work for me, eh?","lines":{"job":["Fine. I'll get started.","Right, I'm on it."],"quest":["Understood. Leaving at once.","Consider it done, eh?"],"gift":["Thank you. I'll put it to use.","Oh, that's useful. Thanks."]}}
```

## Item 2: the same merc's fight picks and move name (s1-m1)

Rules and facts: prompts/s1-m1/separate-abilities.txt

### A

```
{"style":"Crossbow","weapon":"worn yew crossbow","move":"Weaken","mods":["Poisonous","Slow Start","Guarded","Stunning"],"name":"Steady Bolt Down"}
```

### B

```
{"style":"Throwing","weapon":"worn throwing knives","move":"Execute","mods":["Poisonous","Stunning","Guarded","Slow Start"],"name":"Finish the wounded"}
```

## Item 3: recruit card (s1-m35)

Rules and facts: prompts/s1-m35/separate-recruit.txt

### A

```
{"battle":["Magic","Melee"],"background":"Pikeman","archetypes":["shrinking violet","workaholic"],"persona":"Shrinking workaholic","voice":"shrinking violet","speech":"quiet, hesitant, earnest","speechExamples":["Oh! Um, hello. Just tidying up.","Um, the stew smells good tonight."],"bio":"A former pikeman who painted shields and banners for a captain's company, now singing and performing for coin.","quarters":{"simple":["instruments","ink"],"fine":["dye","soap"],"rich":["fine art","books"]},"greeting":"Patik here. I paint, sing, and put on shows. Um, is that any use?","lines":{"job":["Fine. I'll get started.","Um, yes. I can do that."],"quest":["Right. I'll be careful out there.","Okay. I'll try my best."],"gift":["Oh! You didn't have to.","Thank you. I'll take care of it."]}}
```

### B

```
{"battle":["Melee","Ranged"],"background":"Pikeman","archetypes":["shrinking violet","workaholic"],"persona":"Shrinking workaholic","voice":"shrinking violet","speech":"quiet, earnest, brief","speechExamples":["Um, sorry. I'm just sorting my paints.","Um, the rain got in my boots."],"bio":"A former pikeman who now paints signs and sings in market towns for coin.","greeting":"Um, hello. I'm Patik. I paint, sing, and do shows. Need any help?","quarters":{"simple":["instruments","parchment"],"fine":["dye","iron tools"],"rich":["fine art","books"]},"lines":{"job":["Okay. I'll start on it now.","Right away. I'll get to it."],"quest":["Right. I'll be back soon.","Yes. I'll go right now."],"gift":["Oh, thank you. Really.","I didn't expect this. Thank you."]}}
```

## Item 4: the same merc's fight picks and move name (s1-m35)

Rules and facts: prompts/s1-m35/separate-abilities.txt

### A

```
{"style":"Lightning","element":"Lightning","weapon":"rune-cut staff","move":"Slow Pure DoT","mods":["Slow Start","Hardy"],"name":"Patient Spark Burn"}
```

### B

```
{"style":"Lightning","element":"Lightning","weapon":"ink-stained brush staff","move":"Weaken","mods":["Hardy","Slow Start"],"name":"Dull their edge"}
```

## Item 5: recruit card (s1-m43)

Rules and facts: prompts/s1-m43/separate-recruit.txt

### A

```
{"work":["Lore","Negotiation","Animal Handling"],"background":"Leech-doctor","archetypes":["lusty","casanova"],"persona":"Loud charmer","voice":"lusty","speech":"loud, warm, frank","speechExamples":["Ah, boss! Hungry? Come smell this.","Smells like rain, and my boots are soaked."],"bio":"A river-town leech-doctor who bled the sick for coin and loved a good drink.","quarters":{"simple":["mead","fruit"],"fine":["wine","honey"],"rich":["liqueur","sweets"]},"greeting":"I make food for hungry folk, and I'm good at it. Care for a bite?","lines":{"job":["Aye, I'll see to it.","Right, I'm on it now."],"quest":["Off I go, then.","Let's see what waits."],"gift":["Well, that's very kind.","Oh, you shouldn't have."]}}
```

### B

```
{"work":["Lore","Negotiation","Survival"],"background":"Field surgeon","archetypes":["lusty","blunt"],"persona":"Lusty blunt","voice":"lusty","speech":"loud, honest, warm","speechExamples":["Ah, you're just in time.","Thought I'd burn the porridge again."],"bio":"A field surgeon who patched up hired swords in muddy camps and still loves a good meal.","quarters":{"simple":["candles","mead"],"fine":["honey","wine"],"rich":["sweets","medicines"]},"greeting":"I cook food for a living, mostly stews. You look hungry, friend.","lines":{"job":["Fine. I'll get started.","Right, I'm on it now."],"quest":["Lead on, I'm ready.","Alright, let's see what waits."],"gift":["Well, that's kind of you.","Oh, this is very welcome."]}}
```

## Item 6: the same merc's fight picks and move name (s1-m43)

Rules and facts: prompts/s1-m43/separate-abilities.txt

### A

```
{"move":"Quick Attack","mods":["Dexterous","Stunning"],"name":"Flying Needle Stitch"}
```

### B

```
{"move":"Quick Attack","mods":["Dexterous","Leeching"],"name":"Needle Jab"}
```

## Item 7: recruit card (s6-m34)

Rules and facts: prompts/s6-m34/separate-recruit.txt

### A

```
{"work":["Crafting"],"battle":["Ranged"],"background":"Fire dancer","archetypes":["two-faced","secret pervert"],"persona":"Two-faced pervert","voice":"two-faced","speech":"warm, sly","speechExamples":["Hey, Chief! Sit down. Heard any gossip?","Ugh, the cook burned the stew again."],"bio":"A former fire dancer who drifted from port to port, trading potions and whispered secrets.","quarters":{"simple":["candles","flowers"],"fine":["velvet","sweet resin"],"rich":["fine clothes","fragrance"]},"greeting":"Hi, I'm Shahinaz. I mix potions and poisons. Buying, or just looking?","lines":{"job":["Sure thing, I'm on it.","Easy coin. Consider it done."],"quest":["Let's see what's out there.","Watch my back, will you?"],"gift":["Oh, you shouldn't have.","Aww, for me? Lovely."]}}
```

### B

```
{"work":["Crafting"],"battle":["Ranged"],"background":"Belly dancer","archetypes":["trickster","secret pervert"],"persona":"Sly prude","voice":"trickster","speech":"sly, teasing, giggly","speechExamples":["Oh, it's you. Come sit, love.","The cook burned supper again. Hee."],"bio":"A former belly dancer who sold poisons and sweet lies to drifters and sailors on the road.","quarters":{"simple":["instruments","charms"],"fine":["velvet","poison"],"rich":["fine clothes","jewelry"]},"greeting":"Shahinaz, at your service. I mix potions and poisons, love. Care to buy one?","lines":{"job":["Easy. Give me a minute.","Done before you blink."],"quest":["Adventure, right up my alley.","Lead on. I'll keep up."],"gift":["Oh, for me? Sweet.","Now that's a lovely gift."]}}
```

## Item 8: the same merc's fight picks and move name (s6-m34)

Rules and facts: prompts/s6-m34/separate-abilities.txt

### A

```
{"style":"Throwing","weapon":"gilded throwing knives","move":"Double Attack","mods":["to Dark"],"name":"Velvet Kiss Cut"}
```

### B

```
{"style":"Throwing","weapon":"Brass throwing knives","move":"Execute","mods":["to Dark"],"name":"Finish Them Sweetly"}
```

## Item 9: recruit card (s6-m91)

Rules and facts: prompts/s6-m91/separate-recruit.txt

### A

```
{"work":["Lore","Mining"],"background":"Rope dancer","archetypes":["bully","grump"],"persona":"Bully grump","voice":"bully","speech":"blunt, sneering","speechExamples":["Oh, it's you again. Make it quick.","Boots wore through. Cost me two silver."],"bio":"A rope dancer who spent years on fair wires, climbing and running from angry town guards.","quarters":{"simple":["practice weapons","boots"],"fine":["armaments","moonshine"],"rich":["jewelry","fine boots"]},"greeting":"I scale walls and outrun anyone. You look soft. Got coin for me?","lines":{"job":["Fine. I'll get started.","Pay first, then I work."],"quest":["Long road. Fair pay, though.","Don't slow me down."],"gift":["Hm. Not bad, I suppose.","Good. Now it's mine."]}}
```

### B

```
{"work":["Mining","Animal Handling"],"background":"Fire-eater","archetypes":["bully","curmudgeon"],"persona":"Pushy curmudgeon","voice":"bully","speech":"Loud, blunt, sneering","speechExamples":["Oh, it's you again. Make it quick.","Dug that trench myself. Nobody helped."],"bio":"A former fire-eater who still wants a bigger cut of every job and won't back down.","quarters":{"simple":["candles","mead"],"fine":["armaments","wine"],"rich":["gems","jewelry"]},"greeting":"I climb anything and outrun most dogs. You hiring, or just staring?","lines":{"job":["Fine. I'll get started.","Good. Pay me first."],"quest":["Lead on. I'm ready.","Fine. Let's get moving."],"gift":["Better than nothing. Thanks.","Now that's more like it."]}}
```

## Item 10: the same merc's fight picks and move name (s6-m91)

Rules and facts: prompts/s6-m91/separate-abilities.txt

### A

```
{"move":"Slow Cleave","mods":["Berserking","Strengthening"],"name":"Rockfall Wrath"}
```

### B

```
{"name":"Skull-Grinder Spite","move":"Stun","mods":["Berserking","Poisonous"]}
```
