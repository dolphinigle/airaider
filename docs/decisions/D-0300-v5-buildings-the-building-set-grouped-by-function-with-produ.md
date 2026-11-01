---
id: D-0300
title: v5 buildings: the building set, grouped by function, with production tiers
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-31
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0025, E-0026, E-0027, E-0028]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

NOW.md item 7: the v5 building list and each building's upgrade tree. Slot design is done (D-0299): the engine owns slot counts and kinds per room, unlocked by upgrades; each slot field is Fixed or Asked from the player's theme. Buildings serve the spine (level ← Morale ← buildings ← gold and quest-only drops ← harder quests, D-0291), Prestige as a held level from buildings, upgrades and relics (D-0292), and home and quests each supplying what the other can't (D-0289). The paper tests found that wood gated everything until day labor (E-0027) and that a shared upkeep failure (the Hearth) is felt (E-0027).

Claude drafted 18 buildings by unlock tier (Bunkhouse, Farm, Woodcutter; Hearth, Kitchen, Quarry, Trophy Hall, Captive Quarters; Private Room, Infirmary, Training Ground, Market, Scout Post, Recruiting Hall, Mine; Smithy, Tavern, Library, Apothecary, Stables), each with a worker skill, relic Types and output.

## Decision

**The designer's first pass** (2026-10-31: "Bunkhouse is special: it has ROOMS inside it, and each room has its own \"requirements\" in it. for example. it cannot be themed for this reason. Probably rename it to dormitory or sleeping quarters or something. It has upgrades, e.g., the morale giving ones can be things like 'add a bathroom', while the other spectrum is 'add a relic slot to it'. for its relic slot requirement (eg furniture) it should be ai determined, depends on the ai. role is for Morale yes. -- Farm: should require nature, ists fine because natur is a global skill so everyone has it. same relic type should be ai generated. at this point i think we are NOT doing relic types etc, so just remove that column. we are also not yet doing \"how many unit/relic' inside. for farm i think we want it to support multiple worker eventually. farm is \"raw food production\". woodcutter: for this one you need to propose first the \"tiers\" of material types. e.g., wood -> stone -> ??? etc. probably same with farm? like farm -> kitchen -> herb farm, etc? the \"progression\". food is also indirectly serves morale so should be there? same with the prestige thing, i think you should group buildings by \"functions\" first. there are ofc unique ones like infirmary market etc. this way we can see if we should group the production buildings together inside one building and make them subbuildlings or not"):
- **The Bunkhouse becomes the Dormitory** (name open: Dormitory or Sleeping Quarters). It is special: **it holds rooms, and each room has its own requirements**, so the Dormitory itself **cannot be themed**. Its role is Morale.
- **Dormitory upgrades run on two spectrums:** Morale amenities ("add a bathroom") and relic slots ("add a relic slot"). **A room's relic slot requirement (such as Furniture) is AI-determined.**
- **The Farm is raw food production. It requires Nature**, which is fine, since Nature is a common skill everyone has. Its relic requirements are AI-determined, and it supports more workers as it upgrades.
- **Relic Types and slot counts are left out of the building pass for now.**
- **Before the list:** group buildings by function, propose the material tiers (wood → stone → …) and the food progression (Farm → Kitchen → …), and decide whether production buildings are sub-buildings of one building. Food serves Morale indirectly.

**Four categories, planned one at a time** (designer, 2026-10-31, on Claude's seven functional groups, material tiers and food chain: "ok so there are four big categories right? prestige, morale, resource-production, and quest stuffs? so i think we should start there instead, for example, plan for prestige what is the intended progression, what buidling(s), etc."):
- **Buildings fall into four categories: Prestige, Morale, Resource production, and Quest.**
- **Each category is planned as a progression first** (what it is for, how it grows, which buildings), starting with Prestige. Claude's material tiers and food chain wait for the Resource production pass.

**Many Prestige buildings, chosen by playstyle; each unlock costs more** (designer, 2026-10-31, on Claude's plan of three Prestige sources (built, displayed, hosted) plus Monuments: "hmm i was thinking we should allow more right? its prestige gated (room upgrades also should have prestige cost). so for example, we can have 10, then players can choose which one to build first depending on their way of playing. unlocking more the prestige cost ramps up?"):
- **About 10 Prestige buildings**, all gated by Prestige. **The player picks which to unlock first**, by their way of playing.
- **Each unlock costs more than the last**, whichever building it is.
- **Room upgrades cost Prestige too.**

Claude's notes, for the designer's ruling: the ramp is linear in the number already unlocked (E-0013: an exponential ladder leaves the top unreachable). Each Prestige building earns from a different activity, so the order a player picks reflects how they play.

**One building per skill, as the starting point** (designer, 2026-10-31, after Claude's ten Prestige buildings: "hmm, actually how about you start by proposing a building (regardless of where it is in the classification, eg prestige, etc) for each skill?"). Claude's draft: Nature: Farm; Athletics: Woodcutter; Mining: Quarry then Mine; Cooking: Kitchen; Performance: Tavern; Crafting: Workshop; Negotiation: Market; Survival: Hunter's Lodge; Smithing: Smithy; Doctor: Infirmary; Leadership: Training Ground; Alchemy: Alchemy Lab; Roguery: Den; Animal Handling: Stables; Intimidation: Captive Quarters; Lore: Library. No skill: Dormitory, Recruiting Hall, Monument.

**No Construction: building and upgrading are instant** (designer, 2026-10-31, on the Builder's Yard: "Hmm im thinking construction is not a great fit for our game. maybe we remove the skill. it seems to be a chore to do if we have to assign construction guy to every upgrade etc instead of having it instantly happen."). Claude's Builder's Yard is dropped, and so is the skill (D-0298).

**Buildings per skill** (designer, 2026-10-31, on Claude's one-building-per-skill table: "nature: farm, garden. athletics: woodcutter, colosseum (for captives). cooking: kitchen, brewery. performance: tavern, stage. survival: hunter lodge, herb gatherer? leadership: training ground, war room. alchemy: alchemy lab, brewery. roguery: stage, den. animal handling: pasture, zoo. intimidation: captive quarters, captive related buildings. -- ok looks pretty good actually. now lets go back, start with prestige, suggest buildings. no need to be exacty 10 thats just what i suggested. write things that make sense and interesting for players"):

| Skill | Buildings |
|---|---|
| Nature | Farm, Garden |
| Athletics | Woodcutter, Colosseum (captives) |
| Mining | Quarry, Mine |
| Cooking | Kitchen, Brewery |
| Performance | Tavern, Stage |
| Crafting | Workshop |
| Tailoring | Tailor (added 2026-11-01, D-0298) |
| Negotiation | Market |
| Survival | Hunter's Lodge, Herb Gatherer (tentative) |
| Smithing | Smithy |
| Doctor | Infirmary |
| Leadership | Training Ground, War Room |
| Alchemy | Alchemy Lab, Brewery |
| Roguery | Stage, Den |
| Animal Handling | Pasture, Zoo |
| Intimidation | Captive Quarters and other captive buildings |
| Lore | Library |

- A building can use two skills (the Brewery: Cooking or Alchemy; the Stage: Performance or Roguery).
- **The Prestige count is open**: about 10 was a suggestion. The Prestige buildings should be the ones that make sense and are interesting for players.

**Prestige buildings all work the same; their mix differs** (designer, 2026-10-31, on Claude's ten Prestige buildings (Trophy Hall, Hall of Heroes, Shrine, Garden, Stage, Colosseum, Zoo, Feast Hall, Library, Monument), each turning something different into Prestige: "keep: Library, Garden, Zoo, Stage, Colosseum, there are excellent. the \"turns this into prestige\" part unsure if necessary, i think for v5 can just keep it simple and all behave the same, has an upgrade tree, and can assign worker/relics to it. the TOTAL prestige from each building if its maxed out should be the same, but the way of achieveing it should vary somewhat. e.g some rooms are relic heavy, some are worker heavy, some are upgrade heavy. propose more."):
- **Kept: Library, Garden, Zoo, Stage, Colosseum.** The Trophy Hall, Hall of Heroes, Shrine, Feast Hall and Monument were not kept.
- **Every Prestige building works the same way in v5:** an upgrade tree, plus workers and relics assigned to it. No special conversion rule.
- **Every Prestige building gives the same total Prestige when maxed.** They differ in how they get there: some are relic-heavy, some worker-heavy, some upgrade-heavy.
- **Some also consume materials to produce extra Prestige** (designer, 2026-10-31, in the same exchange: "some can consume materials to function too yea", then "to produce extra prestige*").

**The Prestige mix; custom mechanics after v5** (designer, 2026-10-31, on Claude's U/W/R/M mix (upgrades, workers, relics, materials, summing to the same max) and seven new Prestige buildings (Gallery, Armory Hall, Observatory, Cathedral, Bell Tower, Guild Hall, Hippodrome): "after v5: for more fun there should be cusotm ways for some of the rooms to generate prestige. for example, zoo should allow u to \"collect animals\". but yea after v5. good ones from your list: Gallery (rename museum maybe), Armory, Guild Hall. any other suggestions? you can take alook at fort of chains / other games too"):
- **Kept from Claude's list: Museum (the Gallery renamed), Armory, Guild Hall.** The Prestige buildings so far: Library, Garden, Zoo, Stage, Colosseum, Museum, Armory, Guild Hall.
- **After v5:** some Prestige buildings get their own way of earning, like a Zoo where the player collects animals. In v5 they all work the same way.

**Research: Fort of Chains buildings** (Claude, 2026-10-31, from the source at gitgud.io/obriere/fort-of-chains, `project/twee/building/templates/`, at the designer's request): building categories are accommodation, decoration, heal, hiring, misc, office, purification, recreation, scout, storage, structural and training. Ideas worth noting:
- **Decorations trade one bonus for another:** a Statue gives one skill +X and another −X; each decoration building unlocks one small room (Vase, Sofa, Statue, Flowerbed, Fountain, Tree).
- **Buildings unlock duties** (worker jobs), as our slots do.
- **Milestone buildings require a set of earlier buildings:** the Great Hall needs the Dungeons, Hiring Square, Noticeboards and Lodgings; the Veteran Hall needs the Armory, Bedchamber Wing, Classroom and Duty Room.
- **Some buildings need a unit with a trait:** the Temple needs a slaver with fire magic.
- **Scouting is per region** (a Scout Outpost each for the city, forest, desert, sea and vale), and **offices hold specialists** (Marketer, Insurer, Rescuer, Damage Control): ideas for the Quest category.

**The Bathhouse is a Morale building** (designer, 2026-10-31, on Claude's Bathhouse as a Prestige building: "bathhouse sounds like a morale building instead.").

**Prestige pauses; Morale is consumption** (designer, 2026-10-31: "lets just save prestige progress for now. lets go to morale. so the key concept for morale is CONSUMPTION. i.e., all ways to increase morale is by consuming something, and its progressively more. for example, initially mercs have no needs. Then you can unlock a need using prestige, for eaxmple FOOD. then you can start filling th eneed (its a score, no food just means storywise they forage on their own and hence lowmorale), for example by supplying vegetables. Then kitchen allows you to supplier more types, e.g, vegetable and meat (doesnt mean its half each, the amount total should incrase, maybe even just originally 10 vegies now 10 vegies and 10 meats). same for say Hygiene need. initially Wood for bathhouse, then soap, which takes a production chain (flower -> oil, then oil + flower -> soap). same for Drink, initially just well for water, then beer, etc. what do you think?"):
- **Prestige progress so far is saved and paused** (eight kept; Great Hall, Temple, Tournament Grounds, Mint, Chronicle Hall and Plaza proposed).
- **Every way to raise Morale is consuming something, progressively more.**
- **Mercs start with no needs. A need is unlocked with Prestige** (Food, Hygiene, Drink).
- **A need is a score.** An unfilled need is just low: with no food, the mercs forage for themselves (story) and Morale stays low.
- **Each need climbs through goods.** Food starts with vegetables; the Kitchen adds meat. **A new good adds to the total, never splits it**: 10 vegetables become 10 vegetables plus 10 meat.
- **Hygiene:** wood for the Bathhouse, then soap through a chain (flowers → oil; oil + flowers → soap). **Drink:** water from a Well, then beer, and so on.

Claude's draft needs ladder (for the designer's ruling): Food (vegetables; + meat via the Kitchen; + bread), Drink (water from a Well; + beer; + wine), Hygiene (hot water; + soap; + perfume), Clothing (hides; + linen; + fine clothes), Entertainment (Tavern; + Stage shows; + feasts).

**Medicine, not Entertainment** (designer, 2026-10-31, on the draft ladder: "hmm i really dont like entertainment fitting there. maybe medicine needs instead?"): Entertainment is not a need; Medicine is a candidate in its place.

**The designer wants Entertainment, with its consumption open** (designer, 2026-10-31: "but we WANT entertainment, just unclear what the consumption should be"). Claude's options: shows as perishable goods made by performers (Music, Games, Bouts, Plays); leisure goods (tobacco, dice, books); venues burning goods (Tavern beer).

**Research: Song of Syx needs** (Claude, 2026-10-31, songsofsyx.wiki.gg plus Claude's knowledge of the game, at the designer's request "can you check song of syx for what kind of other things we can leverage here?"):
- **Needs are goods and services.** Goods: food (variety of preferred kinds), drink, clothes, furnishings (furniture, pottery, jewelry). Services run by workers, some burning an input: Restaurant (eating; burns herbs), Tavern (drinking), Bath and Lavatory (hygiene), Temple and Shrine (religion), Arena (gladiators: slaves and prisoners fight and can die), Stage, Speaker (gossip), Market (shopping), Hospital, Graveyard (burial).
- **Species preferences:** each race prefers certain foods, drinks and services, and dislikes living beside some other races (brawls).
- **Access:** the player chooses which goods each class gets (nobles, citizens, slaves) and how many servings.
- **A stocked larder counts:** "Food Days" fulfillment comes from food stored against servings, not only from what is eaten.
- **Health is not the Hospital:** health comes from food variety, hygiene and research; the Hospital only treats the sick (and burns opiates).
- **Unburied dead lower health**; burial is a need.

**Race preferences after v5; Entertainment burns gold** (designer, 2026-10-31, on Claude's Song of Syx ideas (captives as Entertainment input, race preferences, rank access, stock, burial, medicine as health): "race pref is a good idea but shelf if for after v5. entertainment burning gold is a good idea! what im asking is in song of syx there are food need, medicine need, what other needs there?"):
- **Race preferences** (each race weights goods differently) **are shelved until after v5.**
- **Entertainment can burn gold** (a Gambling Den).

**Faith after v5; no Luxury need** (designer, 2026-10-31, on Claude's candidates Warmth, Faith, Luxury and Burial: "faith is after v5 but good idea. its too coplex. luxury i think we dont need, the other needs naturally will go into luxury."):
- **Faith is shelved until after v5** (too complex for now).
- **There is no Luxury need:** each need's top tier is its luxury.

**Six needs; Warmth removed** (designer, 2026-10-31: "warmth bad, remove. ok lets save these 6 for now. next, lets work out what these can have for the tiers. ideally we want to have a lot of tiers, 10 is best but too much or no?"):
- **The Morale needs are Food, Drink, Hygiene, Clothing, Medicine, Entertainment.** Warmth is out.
- Claude's tier drafts so far: Food (vegetables; + meat via the Kitchen; + bread), Drink (water; + beer; + wine), Hygiene (hot water; + soap; + perfume), Clothing (hides; + linen; + fine clothes), Medicine (herbs; + salves; + tonics), Entertainment (Tavern burning beer; + Gambling Den burning gold).
- **Next: each need's tiers.** The designer would like many, ideally 10.

Claude's note on tier count (for the designer's ruling): 10 tiers a need works only if higher tiers are recipes from goods already made (Food: vegetables, meat, bread, stew, ... feast), not 60 new raw goods. 

**The player picks: specialize or spread, both viable** (designer, 2026-10-31: "the game design goal is that you have to pick, like in song of syx. you can overspecialize or spread out, both shoudl work."): the player cannot fill every need's every tier, so they choose. Going deep in a few needs and going shallow across many must both work.
- **Prestige leans toward spreading without locking it in** (designer, same exchange: "but the game prestige value will naturally lean towards spreading, but it doesnt LOCk you into it."): spreading earns more Prestige, but a specialist is never shut out.

Claude's natural tier counts (forced tiers dropped): Food 9 (vegetables, meat, bread, cheese, stew, meat pie, roast, honey cakes, feast), Drink 7 (water, milk, beer, cider, mead, wine, spirits), Clothing 8 (furs, leather, wool, linen, boots, cloaks, dyed clothes, finery), Hygiene 7 (wash water, hot bath, soap, scented soap, steam bath, barber, perfume), Medicine 7 (herbs, bandages, salves, splints, tinctures, painkillers, tonics), Entertainment 8 (tavern music, dice, storytelling, pit fights, dancers, plays, races, festival). About 46.

**Free order within a need** (designer, 2026-10-31, on whether uneven depth per need is OK: "best is even within each need, you also have freedom. for example for food, best is if we allow them to pick, do they want vegetables first? meat first? etc"):
- **Goods within a need are even, not a fixed ladder.** The player picks the order: vegetables first or meat first.
- **The first good may be fixed** (designer, same exchange: "its fine if the first one is fixed though eg baththouse"): Hygiene can always start with the Bathhouse.

**Needs are per merc, with access per merc** (designer, 2026-10-31, on Claude's rule that a need's score is the count of goods supplied, each equal, and whether a good counts only in full: "i think its per merc. i imagine the ui is like there will be a checkbox for each merc wher you can designate what items are avialble to each or something"):
- **Each merc's need score counts the goods that merc gets.**
- **The player sets each merc's access:** a checkbox per merc per good (as Song of Syx's access menu).
- **Access is a UI matter: a tab per need** (designer, 2026-10-31, on Claude's worry about ~700 checkboxes: "eh its fine thats just ui thing, probably just make it a TAB for each need."). Claude's defaults: everything on until restricted; a shortage order decides who gets goods first.

**Terror next, before the goods** (designer, 2026-10-31: "ok recor dna dsave, then prepare for /compact. after this, we want to design terror first before we delve more into the food tiers etc."): Terror (the captives' Morale, D-0299) is designed next; each need's goods come after.

**Balancing comes later, as its own design pass before the v5 build** (designer, 2026-10-31, on Claude's Hygiene tree with Prestige costs: "the balancing is later . i think before v5, ill ask u to do a balancing design, including planning on how the overall balancing should be calculated so it can be refined from tests etc."). Numbers (costs, upkeep units, ramps) stay out of the needs design until then. The method is budgets and tables (designer: "but in general for balancing we want mathing/budget/table"): every number derives from a budget table, never set by feel one at a time.

Claude's draft, for the designer's ruling: the Hygiene Prestige tree as the benchmark for every need's goods. All goods are worth the same, and tier gates control only what is offered.
- Root: the Hygiene need (Prestige unlock). **Hot bath** (Bathhouse, burns wood) is the fixed first good.
- Tier 1, local: **Lye soap** (ash from the bath + fat from the Kitchen), **Linen towels** (flax from the Farm → linen at the Workshop), **Tooth powder** (chalk from the Quarry + mint from the Garden).
- Tier 2, needs any 2 of tier 1; pulls in a second building: **Steam room** (hot stones from the Quarry + wood; a Bathhouse upgrade), **Barber** (razors from the Smithy; a Bathhouse worker slot), **Flower soap** (Garden flowers → Alchemy Lab oil → + lye soap).
- Tier 3, needs Flower soap: **Bath salts** (salt from the Mine + oil from the Alchemy Lab).
- Cost shape: each further good within the same need costs more, wherever it sits; the first good of a new need is cheap (Prestige leans to spreading).

**The designer's Hygiene rulings** (2026-10-31: "my proposal for hygiene: Hot bath: initially wood, then charcoal too. btw the concept of \"consumption\" should be \"bonus prestgie per extra resource allowed\", e.g., allowing only wood is say 1 prestige, charcoal only is 2, both is 3. amount consumed math should be in balancing, but ideally the amount each for \"fuel\" should decraese but the actual budget should incrase -- fine if you cant though (budget is like, e.g., say charcoal is made in charcoal burner, meaning 1 charcoal value is \"larger\" than 1 wood right? things like that). Why ash? fat from kitchen feels wrong, just oil maybe? Towel sounds good. what is tooth powder? Barber sounds good. Steam room sounds good. Bath salts sound good. Hmm i think 5 tiers is good enough? so tier 1 is for level 1-4, tier 2 for 5-8, tier 3 for 9-12, tier 4 for 13-16, tier 5 for 17-20. preferably we also have a tier 6 which are absurdly hard for the \"postgame\" goal." Then: "actually maybe 4 tiers is enoguh" / "since we have multiple \"needs\""):
- **A good accepts several resources.** Hot bath burns wood at first, then charcoal too.
- **Consumption pays bonus Prestige per resource allowed,** scaled by the resource's value: wood only 1, charcoal only 2, both 3.
- **Budget value, not unit count:** a processed resource (charcoal from a charcoal burner) is worth more per unit than its input. Ideally a better fuel is consumed in smaller amounts while its budget value is higher. The amounts belong to the balancing pass.
- **Soap uses oil,** not ash and fat.
- **Kept:** Towels, Barber, Steam room, Bath salts. Tooth powder awaits the designer.
- **Four tiers per need** (enough, since there are several needs), each tied to a band of merc levels, plus a preferred absurdly hard postgame tier.

**Tiers anchor the level budget** (designer, 2026-10-31: "so for example, having ALL needs at tier 1 satisfied should be enough for level 7, then all at tier 2 for 13, then all at tier 3 for 19, and all at tier 4 for unlimited levels"):

| Every need filled through | Morale enough for |
|---|---|
| Tier 1 | Lv 7 |
| Tier 2 | Lv 13 |
| Tier 3 | Lv 19 |
| Tier 4 | unlimited levels |

Claude's notes, for the designer's ruling: these are the balancing pass's anchor rows. Morale stays one total, so a player who specializes reaches the same level by going deeper in fewer needs (specialize or spread both work). Tier 4 is then the postgame tier, so no separate postgame good is needed.

**Five tiers per need; tier 5 is the postgame** (designer, 2026-10-31, on Claude's Hygiene redraft of four tiers plus a postgame row: "ok 5 tier like what you have looks better, lets do that"). This replaces "four tiers per need". Hygiene, as drafted:

| Tier | Goods (resources allowed) |
|---|---|
| 1 | Hot bath (wood → charcoal), Towels (rough → fine linen) |
| 2 | Soap (plant → flower oil), Barber (iron → steel razors) |
| 3 | Steam room (hot stones + the bath's fuel) |
| 4 | Bath salts (rock → scented salts) |
| 5 (postgame) | Hot spring (a quest-only resource, absurdly hard) |

Claude's notes, for the designer's ruling: the level anchors become tier 1 → Lv 7, 2 → 13, 3 → 19, 4 → 25 (the same six-level step), and 5 → unlimited. Tooth powder is dropped.

**Tier 1 is generous; levels slow down after it** (designer, 2026-10-31: "but tier 1 should just be more generous i think, e.g., tier is up to level 9, then it slows down considerably after that."): every need filled through tier 1 is enough for Lv 9.

Claude's draft, for the designer's ruling, with shrinking steps (+5, +4, +3): tier 1 → Lv 9, 2 → 14, 3 → 18, 4 → 21, 5 → unlimited. This replaces Claude's earlier six-level step.

**Level anchors: 9, 14, 18, 20** (designer, 2026-10-31: "i propose 9, 14, 18, 20"). This replaces Claude's 21 for tier 4.

| Every need filled through | Morale enough for |
|---|---|
| Tier 1 | Lv 9 |
| Tier 2 | Lv 14 |
| Tier 3 | Lv 18 |
| Tier 4 | Lv 20 |
| Tier 5 (postgame) | unlimited levels |

Lv 20 is the soft level cap from the XP design side (designer, 2026-10-31: "20 is the \"soft level cap\" anyways from exp design perspective"). Tier 5 is what lets mercs go past it.

**The Bathhouse tiers** (designer, 2026-10-31: "tier 1 should be: wood. tier 2: soap, towel, charcoal. tier 3: barber, steam room, each with their own attendant (likely captives). tier 4: massage, spa. tier 5: luxury goods like luxury soap, luxury towel, basically luxury versions of the consumed items. redo the table?"). This replaces Claude's Hygiene drafts above. Inputs and makers are Claude's draft:

| Tier (Lv) | Unlocks | Consumes | Made at |
|---|---|---|---|
| 1 (→9) | Hot bath | wood | Woodcutter |
| 2 (→14) | Soap | oil | Farm (seed press) |
| | Towels | linen | Farm flax + Workshop |
| | Charcoal (a second bath fuel) | charcoal | Woodcutter (kiln) |
| 3 (→18) | Barber + attendant | razors | Smithy |
| | Steam room + attendant | hot stones (+ the bath's fuel) | Quarry |
| 4 (→20) | Massage | massage oil | Garden flowers + Alchemy Lab |
| | Spa | mineral mud or salts | Mine |
| 5 (postgame) | Luxury versions of the consumed goods: luxury soap, luxury towels, luxury fuel, razors, stones, oils, salts | each luxury good needs a quest-only ingredient | the same makers |

- Tier 3 attendants are worker slots, likely for captives.

**Three goods per tier; tier 1 has one, as the intro tier** (designer, 2026-10-31: "hmm we wkinda want 3 per tier though. pls suggest something for tier 3 and 4." Then: "tier one only one is fine because tier 1 is the intro tier btw").

Claude's draft, for the designer's ruling, for the third good:
- Tier 3: **Herbal bath** (dried herbs from the Herb Gatherer), or Laundry (soap, plus an attendant; ties to Clothing), or Cold plunge (ice).
- Tier 4: **Perfume** (flower oil + spirits from the Alchemy Lab and Brewery), or Bath salts (salt from the Mine → scented), or Manicurist (an attendant).

**The third goods** (designer, 2026-10-31: "tier 3: add bathing clothes (like the towel bath thing, not sure what to call it). tier 4: add lotions maybe?"). The Bathhouse table, with inputs and makers still Claude's draft:

| Tier (Lv) | Unlocks | Consumes | Made at |
|---|---|---|---|
| 1 (→9) | Hot bath | wood | Woodcutter |
| 2 (→14) | Soap · Towels · Charcoal | oil · linen · charcoal | Farm (seed press) · Farm flax + Tailor · Woodcutter (kiln) |
| 3 (→18) | Barber + attendant · Steam room + attendant · Bath robes | razors · hot stones · cotton or wool | Smithy · Quarry · Tailor (Farm cotton or Pasture wool) |
| 4 (→20) | Massage · Spa · Lotions | massage oil · mineral mud · lotion | Alchemy Lab (Garden flowers) · Mine · Alchemy Lab (oil + herbs) |
| 5 (postgame) | luxury versions of the consumed goods | to be designed | to be designed |

"Bath robes" is Claude's name for the designer's bathing clothes.

**A Tailor building** (designer, 2026-10-31: "i think you want to add the Tailor building, we have lots of clothes items to make i think to the earlier docs."): the Tailor makes cloth goods, such as the Bathhouse's towels and bath robes and the Clothing need's goods. Its skill is Claude's draft, for the designer's ruling: Crafting, beside the Workshop. (Now Tailoring, D-0298.)

**The Bathhouse table is approved; tier 5's requirements stay open** (designer, 2026-10-31: "dont decide what the luxury ones require. just put it as to be thinked or something. other than that this loos good."). Claude's earlier note about a quest-only ingredient is withdrawn.

Claude's draft, for the designer's ruling: **the Food need on the Bathhouse template**, served at a **Mess Hall** (Food's Morale building, as the Bathhouse is Hygiene's). The Kitchen cooks for it.

| Tier (Lv) | Unlocks | Consumes | Made at |
|---|---|---|---|
| 1 (→9) | Raw vegetables | vegetables | Farm |
| 2 (→14) | Meat · Bread · Eggs | game · bread · eggs | Hunter's Lodge · Farm grain + Kitchen oven · Pasture |
| 3 (→18) | Stew + cook · Cheese · Fruit | meat + vegetables · cheese · fruit | Kitchen (a Mess Hall cook slot) · Pasture milk + Kitchen · Garden orchard |
| 4 (→20) | Roast · Pastries · Spices | meat + herbs · flour + honey · spices | Kitchen · Kitchen (Garden apiary honey) · Market (bought with gold) |
| 5 (postgame) | luxury versions of the consumed goods | to be designed | to be designed |

**The tiers run on surplus** (designer, 2026-10-31: "so the concept is: as you level up, your effectiveness ont he workplaces increase, therefore the production increase, therefore you have surplus to be refined into the higher tier items."): a higher level makes a merc better at their job, the extra output is refined into the next tier's goods, those goods raise Morale, and Morale allows the next levels. Higher-tier goods are mostly refined from lower-tier output. It is the same as Song of Syx (designer: "basically same as song of syx"). The balancing pass sizes production per level so that each tier's surplus feeds the next.

**The Food tiers** (designer, 2026-10-31: "food: tier 1 good. tier 2: meat, fish, milk, wooden tableware. tier 3: meal (veggie + meat + fish), bread, dairy products. tier 4: sweets (honey + bread + dairy products), fine meal (meal but more resource hungry), steel tableware. tier 5: luxury versions?"). This replaces Claude's Food draft above; makers are Claude's draft:

| Tier (Lv) | Unlocks | Consumes | Made at |
|---|---|---|---|
| 1 (→9) | Raw vegetables | vegetables | Farm |
| 2 (→14) | Meat · Fish · Milk · Wooden tableware | game · fish · milk · wood | Hunter's Lodge · a Fishery (new) · Pasture · Workshop |
| 3 (→18) | Meal · Bread · Dairy products | vegetables + meat + fish · grain · milk | Kitchen · Farm grain + Kitchen · Kitchen |
| 4 (→20) | Sweets · Fine meal · Steel tableware | honey + bread + dairy · a meal's inputs, more of them · steel | Kitchen (Garden apiary honey) · Kitchen · Smithy |
| 5 (postgame) | luxury versions | to be designed | to be designed |

- Tableware is Food's durable good, as towels are Hygiene's.
- Every tier above 1 refines lower-tier output (the surplus loop), and Spices are dropped.
- Tier 2 has four goods.

**A few workshops, each with a production checklist** (designer, 2026-10-31: "yea one building per item is micro mgm hell. i think just a couple of workshop should do. then they can \"checklist\" what they want to produce. then the game should just make them product the item with the lowest count until the week is up (its turn based so each turn the effectiveness translates to amount of work done each week, which translates to how many goods produced)"):
- **One building per material, not per item:** Workshop (wood), Tailor (cloth), Smithy (metal), Alchemy Lab (oils, herbs), Kitchen (food). The designer confirmed it: "by a coupl of workshop i mean one workshop, one tailor, one smithy, one alch lab for example". A split like Kitchen and Bakery is the wrong grain (designer: "separating kitchen and bakery like i did wasnt good for example"); a bakery is one theme a Kitchen can take. **The Bakery is a Kitchen upgrade** (designer: "bakery can be akitchen upgrade"), so a building's upgrade tree can add its specialties. **The Brewery is a Kitchen upgrade too** (designer: "yea brewery is defo kitchen upgrade"); it is no longer a building under Cooking or Alchemy. Its skill is Cooking. Distilled spirits come from a **Still**, an Alchemy Lab upgrade, if the Drink tiers want them (Claude's proposal; designer: "ok").
- **The player ticks the goods a building may make.** Recipes unlock as need tiers are bought.
- **The game always makes the ticked good with the lowest stock** until the week's work is spent.
- **Effectiveness becomes weekly work, and work becomes goods:** the workers' skill and level set the week's work points, and each good costs work.

**Food's open points** (designer, 2026-10-31: "fishery under survival is ok. nah the three isnt a hard rule. serving via mess hall is w/e, either skip or add to the unlocks above -- the room just increase morale does nothing else."):
- **A Fishery, under Survival,** makes fish.
- **Three goods per tier is a target, not a rule.**
- **The Mess Hall is a Food unlock at tier 2** (designer: "(also move mess hall from food to tier 2)"; Claude had picked tier 3, beside Meal). It is a room that only raises Morale, and food is served without it.
- Honey from a Garden apiary upgrade stays Claude's draft.

Claude's draft, for the designer's ruling: **the Drink tiers.**

| Tier (Lv) | Unlocks | Consumes | Made at |
|---|---|---|---|
| 1 (→9) | Water | (none) | a Well |
| 2 (→14) | Beer · Cider · Tea | grain · fruit · herbs | Kitchen (Brewery) · Garden orchard + Brewery · Herb Gatherer + Kitchen |
| 3 (→18) | Wine · Mead · Cellar (a room; only raises Morale) | grapes · honey | Garden vineyard + Brewery · Garden apiary + Brewery |
| 4 (→20) | Spirits · Liqueur · Glassware | beer or wine · spirits + fruit + honey · glass | Alchemy Lab (Still) · Alchemy Lab · Workshop (kiln upgrade; sand from the Quarry) |
| 5 (postgame) | luxury versions | to be designed | to be designed |

**The designer's Drink tiers** (2026-10-31: "tier 2 should be milk (remove from food), juice, wooden drinkware, tavern. tier 3: beer, wine, herbal drinks, sweet drinks (eg honey milk). tier 4: liqueur, glassware, coffee. what do you think?"). This replaces Claude's Drink draft; Milk leaves Food's tier 2, and Dairy products still consume milk. Makers are Claude's draft:

| Tier (Lv) | Unlocks | Consumes | Made at |
|---|---|---|---|
| 1 (→9) | Water | (none) | a Well |
| 2 (→14) | Milk · Juice · Wooden drinkware · Tavern (a room) | milk · fruit · wood | Pasture · Garden orchard + Kitchen · Workshop |
| 3 (→18) | Beer · Wine · Herbal drinks · Sweet drinks | grain · grapes · herbs · honey + milk | Kitchen (Brewery) · Garden vineyard + Brewery · Herb Gatherer + Kitchen · Kitchen |
| 4 (→20) | Liqueur · Glassware · Iced drinks | spirits + fruit + honey · glass · ice + juice | Alchemy Lab (Still makes the spirits) · Workshop (kiln; sand from the Quarry) · an Icemaker |
| 5 (postgame) | luxury versions | to be designed | to be designed |

Claude's notes, for the designer's ruling: the Tavern was listed under Performance (Entertainment); as a Drink room it can serve both needs, gaining Performance staff from Entertainment's tiers. Coffee has no local source: a Market import paid in gold (a late gold sink) or a Garden greenhouse upgrade.

**Iced drinks replace Coffee** (designer, 2026-10-31: "ok change coffee then. what do you suggest?" Then, on Claude's options: "iced drink sounds good. we can have a icemaker which consumes water and require ice magic."): an **Icemaker** turns water into ice, and its worker slot requires Ice magic. It is one of the first home jobs for a battle skill.

**The Tavern serves only Drink** (designer, 2026-10-31: "tavern only drink. we'll replace entertainment building with something else. icemaker up to u but probably later."): Entertainment (Performance) gets a different building, to be named with its tiers. Where the Icemaker sits is Claude's call, made later (Claude leans to a Well upgrade).

Claude's draft, for the designer's ruling: **the Clothing tiers.** Leather comes from a **Tannery**, a Tailor upgrade (as the Bakery is a Kitchen upgrade).

| Tier (Lv) | Unlocks | Consumes | Made at |
|---|---|---|---|
| 1 (→9) | Hide wraps | hides | Hunter's Lodge |
| 2 (→14) | Linen clothes · Leather boots · Wool cloaks · Laundry (a room) | linen · leather · wool · soap | Tailor (Farm flax) · Tailor (Tannery) · Tailor (Pasture wool) · (Hygiene's soap) |
| 3 (→18) | Dyed clothes · Fur coats · Belts and clasps | cloth + dye · furs · leather + iron | Tailor (dye from Garden flowers) · Tailor (Hunter's Lodge furs) · Smithy |
| 4 (→20) | Embroidered clothes · Jewelry · Fine boots | dyed thread · silver or gems · leather + steel | Tailor · Smithy (Mine silver and gems) · Tailor + Smithy |
| 5 (postgame) | luxury versions | to be designed | to be designed |

**The designer's Clothing tiers** (2026-10-31: "tier 1 should just be Linen. tier 2: basic clothes, boots, laundry (consumes water). tier 3: belts and clasps, cloak, soap (for laundry). tier 4: fine clothes, jewelry, fine boots  -- btw same as song of syx you should allow multiple recipes for some of the items, eg basic clothes can be made from linen or leather"). This replaces Claude's Clothing draft; recipes and makers are Claude's draft:

| Tier (Lv) | Unlocks | Consumes (recipes, "or" = alternatives) | Made at |
|---|---|---|---|
| 1 (→9) | Linen | flax | Tailor (Farm flax) |
| 2 (→14) | Basic clothes · Boots · Laundry (a room) | linen or leather · leather · water | Tailor · Tailor (Tannery upgrade) · (the Well) |
| 3 (→18) | Belts and clasps · Cloak · Soap for the Laundry | leather + iron · wool or fur · oil | Tailor + Smithy · Tailor (Pasture wool or Hunter's Lodge fur) · Farm (seed press) |
| 4 (→20) | Fine clothes · Jewelry · Fine boots | linen or wool + dye · silver or gems · leather + steel | Tailor (Garden dye) · Smithy (Mine) · Tailor + Smithy |
| 5 (postgame) | luxury versions | to be designed | to be designed |

- **Any good in any need can have several recipes, as in Song of Syx** (designer: "(the can have multiple recipes is for everything not just the clothings)"): basic clothes from linen or from leather. This is the same idea as Hot bath burning wood or charcoal.

**Recipes pay no bonus Prestige; only additive goods do** (designer, 2026-10-31: "no it shouldnt give bonus prestige. charcoal gives bonus prestige because it has an additive thing, e.g., in the bathhouse it opens the \"very hot bath\" which needs charcoal or something. do medicine"). This refines "bonus Prestige per resource allowed": an alternative recipe only changes what a good is made from, while a resource that opens a new good (charcoal opens a very hot bath) adds that good, and with it Morale and Prestige.

Claude's draft, for the designer's ruling: **the Medicine tiers.**

| Tier (Lv) | Unlocks | Consumes ("or" = alternative recipes) | Made at |
|---|---|---|---|
| 1 (→9) | Medicinal herbs | herbs | Herb Gatherer |
| 2 (→14) | Bandages · Salve · Splints | linen · herbs + oil · wood | Tailor · Alchemy Lab · Workshop |
| 3 (→18) | Tinctures · Surgery + surgeon · Sickbay (a room) | herbs + spirits · steel tools | Alchemy Lab (Still) · Infirmary (a Doctor slot; Smithy tools) |
| 4 (→20) | Painkillers · Elixirs · Blessed remedies | poppy · rare herbs + honey · holy water | Alchemy Lab (Garden poppy) · Alchemy Lab · a slot requiring Holy magic |
| 5 (postgame) | luxury versions | to be designed | to be designed |

Poppy also feeds captives' Keep (laudanum), so Medicine and Terror share a chain. Blessed remedies give Holy magic a home job, as the Icemaker does for Ice.

**The designer's Medicine tiers** (2026-10-31: "tier 1 should just be herbs. tier 2: should unlock infirmary, which DOUBLES as mercenary injury healing building. tier 3: tinctures, surgery good, sickbay bad remove. add alcohol / spirits as consumed use by one of the buildings. tier 4: Medicines (herb + bandage + spirit or something complex), Healing scrolls (made by holy magic, like icemaker but holy), prosthetics maybe"). This replaces Claude's Medicine draft. Bandages and Salve at tier 2, and the makers, are Claude's draft:

| Tier (Lv) | Unlocks | Consumes ("or" = alternative recipes) | Made at |
|---|---|---|---|
| 1 (→9) | Herbs | herbs | Herb Gatherer |
| 2 (→14) | Infirmary · Bandages · Salve · Splints | (a room) · linen · herbs + oil · wood | (Doctor) · Tailor · Alchemy Lab · Workshop |
| 3 (→18) | Tinctures · Surgery · Spirits (disinfectant) | herbs + spirits · steel tools · spirits | Alchemy Lab (Still) · Infirmary (a Doctor slot; Smithy tools) · Infirmary |
| 4 (→20) | Medicines · Healing scrolls · Prosthetics | herbs + bandages + spirits · holy power + parchment · wood or steel | Alchemy Lab · a slot requiring Holy magic · Workshop or Smithy |
| 5 (postgame) | luxury versions | to be designed | to be designed |

- **Tier 2 keeps Bandages, Salve and Splints** (designer: "keep splints in tier 2 too.").
- **The Infirmary doubles as the building that heals mercs' injuries.** It does so through a **Patient Job** (D-0305, designer 2026-11-01): the Doctor's work points fill each injury's requirement, which grows with the merc's level.
- **Healing scrolls are Holy magic's home job,** as the Icemaker is Ice's. Their parchment comes from the Workshop (designer: "just workshop will do").

Claude's draft, for the designer's ruling: **the Entertainment tiers**, with a **Revel Hall** as Entertainment's room (replacing the Tavern's old Performance role).

| Tier (Lv) | Unlocks | Consumes ("or" = alternative recipes) | Made at |
|---|---|---|---|
| 1 (→9) | Dice games | bones or wood | Hunter's Lodge or Woodcutter |
| 2 (→14) | Revel Hall (a room) · Music · Cards · Tobacco | (none) · instruments · parchment · tobacco leaf | (Performance slot) · Workshop · Workshop · Garden |
| 3 (→18) | Gambling · Books · Plays | gold · parchment + ink · costumes | a Den (Roguery slot) · Library (Lore) · Tailor + a Performance slot |
| 4 (→20) | Fireworks · Fine instruments · Illusions | saltpeter + sulfur · steel or silver · (magic) | a slot requiring Fire magic (Mine minerals) · Smithy · a slot requiring Dark magic |
| 5 (postgame) | luxury versions | to be designed | to be designed |

Gambling is the ruled gold sink. Fireworks and Illusions give Fire and Dark magic home jobs, as the Icemaker and Healing scrolls do for Ice and Holy.

**The designer's Entertainment tiers** (2026-10-31: "tier 1 Something replacing tavern. tier 2: Den? gambling den? betting den?, games (dice, card etc just fold to games), and gold (entertainment is heavy on assigned captive/merc to provide). tier 3: Arena (for brawling), consumes bandages. tier 4: Theatre? pls suggest one more. the emphasis on entertainment is most is provide by assigned merc/captive"). This replaces Claude's Entertainment draft:
- **Entertainment is mostly a service:** assigned mercs and captives provide it, and goods matter less than in the other needs.
- Tier 1: a hall replacing the Tavern's old role (name open).
- Tier 2: a Den (gambling or betting), Games (dice, cards and the like, as one good), Gold (burned in the Den).
- Tier 3: an Arena for brawling, consuming bandages.
- Tier 4: a Theatre, plus one more (Claude to suggest).

Claude's draft, for the designer's ruling: worker slots per tier: the hall's storyteller or musician (Performance), the Den's dealer (Roguery), the Arena's brawlers (Athletics; captives fit), the Theatre's actors (Performance). The Arena overlaps the Colosseum (a Prestige building with captive fights).

**Entertainment settled** (designer, 2026-10-31: "tier 1: common room is good. arena: rename to brawling cage or something then. tier 4: i dont like fireworks, very weird and un lore fitting. lets just do theatre then. we're going to revisit the prestige thing anyways after this, i like the morale design so im going to look at prestige design again and see if it better to convert it to something similar to morale design instead. propose the entertainment tier agn"). Slots and inputs are Claude's draft:

| Tier (Lv) | Unlocks | Provided by (slot) | Consumes ("or" = alternative recipes) | Made at |
|---|---|---|---|---|
| 1 (→9) | Common Room | a storyteller or musician (Performance) | (none) | — |
| 2 (→14) | Den · Games | a dealer (Roguery) | (a room) · dice or cards (wood, bones or parchment) | — · Workshop |
| 3 (→18) | Brawling Cage | brawlers (Athletics; captives fit) | bandages | Tailor |
| 4 (→20) | Theatre · Magicians | actors (Performance) · a magician (requires Fire magic) | fine clothes (Clothing's tier 4 good) · (none) | Tailor · — |
| 5 (postgame) | luxury versions | — | to be designed | to be designed |

- **Tier 4 adds Magicians, and the Theatre consumes fine clothes, not costumes** (designer: "tier 4: also add magicians which requires fire:magic for the slot. instead of consuming costumes, it just consume fine clothes so we have less items"). Reusing one need's goods in another keeps the item count down.
- **Entertainment burns no gold** (designer: "ok remove tier 2 consumign gold. it felts too weird."). This reverses the earlier ruling that it can burn gold in a Gambling Den.
- Fireworks are dropped ("un lore fitting"). Tiers 3 and 4 have one unlock each, since three per tier is a target and Entertainment is mostly service.
- **Prestige will be revisited next,** possibly converted to work like the Morale design.

**Prestige works like Morale: a combination, one unified system** (designer, 2026-10-31, on revisiting Prestige: "im thinking combination works best. morale is combination too after all." Then: "in that way the syste for both morale and prestige are unified, which is good"):
- **Prestige buildings take the Morale design's shape:** built things (upgrades, rooms), services (worker slots), relics, and goods consumed from the production chains, combined. One system serves both Morale and Prestige.

Claude's notes, for the designer's ruling:
- **Each Prestige building gets tiers like a need,** each tier offering a few things of the four kinds. The U/W/R/M mix per building (same max, different mix) stays; consumption becomes its tiered M part.
- **Consumption ties each Prestige building to a workshop,** which gives it flavor in v5 without custom mechanics: Library (parchment, ink), Armory (steel, oil), Stage (fine clothes), Colosseum (captives, bandages), Zoo (meat), Garden (water, compost), Museum (relics only).
- **The production chains get a second sink,** so surplus is a real choice: feed the mercs (Morale) or feed the base's standing (Prestige).
- **Risk: a downward spiral.** A supply gap lowers Prestige, the newest research loses efficiency, and if that research is a workshop, supply falls further (E-0027 found the shortfall rule already a trap when the research is in use). Proposed dampers: built things and relics give a floor that never lapses, and consumed goods count stocked weeks (as Song of Syx's Food Days), so one bad week dents Prestige slowly.
- **Bootstrap:** tier 1 of each Prestige building consumes nothing, since the first Prestige must come before any need is unlocked.
- **Tier gating:** need tiers are gated by level anchors; Prestige building tiers are gated by Prestige itself (room upgrades already cost Prestige).

**Relics are free upkeep; the balance pass keeps them small** (designer, 2026-10-31: "im just concerned relic might be too broken since prestige / morale from relic has \"no upkeep cost\". so probably have to keep that in mind for balancer (ie make them proportionally small compared to the upkeep ones or somethign)"):
- **Morale and Prestige from relics cost no upkeep,** so the balancing pass makes them small next to the sources that consume goods.

Claude's note, for the designer's ruling: a relic still has costs: the quest that dropped it, and its sell value given up (E-0027's three uses). In the budget table its share can be priced as the upkeep it saves, discounted. This also covers the floor proposed above: the part that never lapses stays small.

**Prestige leans on people and relics; consumption is heavy for Morale, light for Prestige** (designer, 2026-10-31: "im thinking making prestige leans more heavily to merc/captive/relic while still have some consumption, e.g., library can have JOBS that consume parchment, similarly colosseum jobs can consume bandages, and garden consumes water. what do you think?" Then: "ok consumption should be HEAVY on morale side but generally lighter for prestige. what about that design? this way we can in testing later check if it works. if one works one doesnt we can adopt the better version for v6 later."):
- **Prestige comes mostly from mercs, captives and relics.** Its consumption comes through jobs: a Library job consumes parchment, a Colosseum job bandages, the Garden water.
- **Morale is consumption-heavy; Prestige is consumption-light.**
- **The two styles are a deliberate test.** v5 playtests check which works; v6 adopts the better one.

Claude's notes, for the designer's ruling:
- **A relic counts only while a worker tends it** (a Museum curator displays relics). The worker's week is the relic's upkeep, so relics multiply a job instead of giving free Prestige.
- **Each Prestige building has job slots.** A slot takes a merc, a captive or either. A job may consume one input and may have relic slots its worker tends. Upgrades add jobs and relic slots.
- **Merc-only skilled Prestige jobs** answer E-0028's open finding: captives held every labor slot and left mercs idle on home weeks.
- **For the test to decide anything, both systems need the same yardsticks,** set before playtesting: is the upkeep felt, does it make a real weekly choice, does it spiral, how much micromanagement does it take.

**The six proposed Prestige buildings are out** (designer, 2026-10-31: "i rule all of them bad for the ones waiting on your rulings."): Great Hall, Temple, Tournament Grounds, Mint, Chronicle Hall and Plaza are not kept. The eight kept Prestige buildings are to be revisited for overlap with the Morale buildings.

**Production and Prestige stay separate buildings** (designer, 2026-10-31, on Claude's overlap list: "raw material source should be Farm not garden so both are separate. same as zoo vs pasture. stage is problematic, pls suggest."):
- **The Farm is the raw-material source** (orchard, vineyard and apiary included). **The Garden is Prestige only.**
- **The Pasture is production; the Zoo is Prestige only.**
- **The Stage overlaps Entertainment's Theatre** and needs a replacement or a new role.

**The Atelier replaces the Stage** (designer, 2026-10-31, on Claude's options for the Stage (an Atelier, a Bardic College, or moving the Theatre): "atelier sounds good."): the Stage is dropped, and the Theatre stays in Entertainment. **The Atelier:** artists paint portraits and carve statues of the company's mercs. Claude's draft: finished masterworks are displayed as relics tended by a worker, it lightly consumes stone (Quarry) and paint (dye), and captives can sit as models. The Prestige buildings: Library, Garden, Zoo, Atelier, Colosseum, Museum, Armory, Guild Hall.

**Artistry is dropped** (designer, 2026-10-31: "im thinking to drop artistic actually. it overlaps with performance. yea actually drop it." Then: "drop in the ENTIRE docuemnt"). The Atelier stays; its skill is open.

**The Atelier is removed** (designer, 2026-10-31, on Claude's Crafting or Performance for the Atelier: "nah remove atelier and suggest"). The Prestige buildings: Library, Garden, Zoo, Colosseum, Museum, Armory, Guild Hall.

**The Salon is the Performance Prestige building** (designer, 2026-10-31, on Claude's Bard's College, Salon and Circus: "ok lets do Salon instead, seems best"): hosts and courtiers entertain nobles. Claude's draft: Performance, with Negotiation and Roguery; light consumption of wine and fine meals. The Prestige buildings: Library, Garden, Zoo, Colosseum, Museum, Armory, Guild Hall, Salon.

Claude's notes, for the designer's ruling: the Salon shares Negotiation with the Guild Hall; the Colosseum overlaps Entertainment's Brawling Cage (proposed split: the Cage is fights for the mercs, the Colosseum public games); the Library and the Museum both use Lore curators.

**Prestige buildings keep tiers; balance on a reference path** (designer, 2026-11-01, after Claude agreed tiers fit Morale's level anchors and not Prestige: "eh i think its fine actually. so you can balance them like this: the balancer should balance the game assuming the player plays by maxing a tier in all aspect before moving up. then in real when player jumps aorund it should still be alanced if we do this yea?"):
- **Prestige buildings have tiers like the needs.**
- **The balance pass balances one reference path:** the player maxes a tier in every aspect before moving up. Real players jump around, and the game should still be balanced.

Claude's notes, for the designer's ruling: jumping around stays balanced if (1) value per cost never rises with tier, so rushing a high tier is never a shortcut, only a different shape; (2) Morale and Prestige count totals, not completion, so order changes the path but not the budget; (3) the balance tests also run skewed paths (rush one building, spread wide, specialize one need) and check each lands within a set band of the reference path.

**Spreading is the most effective path, but not by too much** (designer, 2026-11-01, on Claude's band around the reference path: "it should actually be the opposite i think? spreading out should be the \"most effective way but not by TOO much."): the reference path (each tier maxed in every aspect) is the best path; skewed paths land a little below it, never above.

**The Library consumes parchment and ink only** (designer, 2026-11-01, on Claude's Library tiers draft: "ok for library i think we just want parchment and ink as consumption. also we havent decided how buidling upgrades work yea?"): Claude's gold leaf and fine ink are dropped. How building upgrades work is still open.

**The Library: one Head Librarian, then scribe slots** (designer, 2026-11-01, on Claude's Library tiers and one-off vs repeatable upgrades (one-offs add something new, repeatables add slots, never a flat +%): "ok i think for library just have the head librarian, then each unlocks a scribe slot. the head is merc rest is merc/captive?"):
- **The Library has one Head Librarian (a merc).** Each upgrade unlocks one more scribe slot (merc or captive).

Claude's notes, for the designer's ruling: scribes consume the parchment and ink; the Head Librarian tends the Library's relics. The same shape could be the template for every Prestige building: one merc head (the skilled, merc-only job that E-0028 asked for), then upgrades that each add a worker slot open to mercs or captives.

**One slot per tier; endgame roster 10–15 mercs and 10–15 captives** (designer, 2026-11-01, on Claude's Library with a scribe slot and a relic slot per tier: "i think thats too much. at MOST one relic or captive slot at each tier i think, so total is 4 per building. otherwise its just too much i think esp captives because i think target is like 10-15 mercs and 5-10 captives at end or something" Then: "ok maybe 10-15 mercs and 10-15 captives"):
- **Each Prestige building tier adds at most one slot, a worker or a relic:** four per building.
- **The endgame roster target is 10–15 mercs and 10–15 captives.**

Claude's notes, for the designer's ruling: eight Prestige buildings at four slots each is 32 slots, and eight heads would be merc-only. Add the Morale services, the workshops and the raw-material buildings, and the base has far more jobs than its 20–30 people, especially with a squad away on quests. That can be the intended choice (the player can't staff everything, as with the needs), but the balance pass needs a slot budget against the roster.

**Prestige buildings: four slots, the worker/relic mix varies** (designer, 2026-11-01, on Claude's labor concern: "ok in that case this should be like scribe (merc/captive) and then three relic slots?" Then, on Claude's two-workers-two-relics variant for the Colosseum, Salon and Garden: "ok design another" Then: "not all buildings, it depends. they should vary"):
- **Each building has its own mix of workers and relic slots** across its four slots. Workers are mercs or captives and consume the building's input. **The Library is one worker and three relics:** Scribe (parchment, ink), then Tome shelf, Map room, Archive vault.
- **Relics multiply the worker:** each relic tended raises the worker's Prestige; with no worker, the relics give nothing. The worker's week is the relics' upkeep.
Claude's draft, for the designer's ruling: the Colosseum, Salon and Garden at two workers and two relic slots.

**Three kinds of Prestige building** (designer, 2026-11-01, on Claude's Colosseum draft: "some are heavy on relics, some heavy on captives/mecs, some have neither and just have upgrades that are expesnive or have an ongoing cost"):
- **Relic-heavy, worker-heavy, or upgrade-only.** An upgrade-only building has no slots: its upgrades are expensive, or carry an ongoing cost.

**The Colosseum is captive slots only** (designer, 2026-11-01, on Claude's Colosseum (two fighters, two trophy relics): "colosseum should just be two/three captive slots"): two or three captive fighter slots, no mercs and no relics.

**The Colosseum's tiers** (designer, 2026-11-01, on Claude's draft: "sounds good. next"): 1 Sand pit (a captive fighter), 2 Second gate (a captive fighter), 3 Grandstand (a captive fighter); fighters consume bandages. 4 Beast fights: an upgrade with no slot, with meat as its ongoing cost. 5 postgame, to be designed.

**The Salon's tiers; a Prestige building's tier 1 consumes nothing** (designer, 2026-11-01, on Claude's Salon draft: "sounds good. as a general rule, tier 1 shoudl NOT have consumption. pls fix the rest."):
- **Tier 1 of every Prestige building consumes nothing.** Consumption starts at tier 2, as an upgrade that makes the existing workers consume an input for more Prestige.
- **Library:** 1 Scribe (merc or captive); 2 Tome shelf (relic) + Copying (the scribe consumes parchment and ink); 3 Map room (relic); 4 Archive vault (relic).
- **Colosseum:** 1 Sand pit (a captive fighter, bare-fisted); 2 Second gate (a captive fighter) + Armed bouts (fighters consume bandages); 3 Grandstand (a captive fighter); 4 Beast fights (meat, ongoing).
- **Salon:** 1 Parlor (a Host: merc, Performance or Negotiation); 2 Music corner (a Musician: merc or captive, Performance); 3 Card table (a Courtier: merc or captive, Roguery) + Wine service (wine); 4 Portrait wall (a relic) + Banquet (fine meals). The host is merc-only; wine and fine meals compete with the Morale needs.

**A Prestige tier consumes goods of its own tier or lower** (designer, 2026-11-01, on the Salon's wine at tier 2: "esp. since wine/fine meals are tier 3 products"). Claude's reading: a Prestige building's tier N consumes only goods from the needs' tier N or below; wine (Drink tier 3) moves to the Salon's tier 3, fine meals (Food tier 4) to its tier 4. The Colosseum fits (bandages: Medicine tier 2; meat: Food tier 2). The Library's parchment and ink need a tier of 2 or lower when the Resource production pass sets the material tiers.

**Consumption is a building toggle, not a job** (designer, 2026-11-01: "also consumption shouldnt be tied to jobs. it should be tied to the building as toggleable, as in \"you can toggle this on to increase prestige gain\""):
- **A Prestige building's consumption is a toggle on the building,** unlocked by an upgrade: switch it on and the building consumes the input for more Prestige. Workers don't consume. This replaces the scribe, fighters and courtiers consuming (above): Copying, Armed bouts, Wine service, Banquet and Beast fights are toggles.

Claude's notes, for the designer's ruling: a toggle's Prestige counts toward the held total, so running out of its input lowers Prestige like any other shortfall; the game could warn a week ahead when stock won't cover a toggle. Morale's production checklist is the same idea, so both systems switch consumption on per building.

**Every quantity is weekly** (designer, 2026-11-01: "while i rmb pls record prestige/work quantity: game is per week turn-based so everything is computed weekly."): Prestige, work, production, consumption and upkeep are all computed per week, the game's turn.

**Toggles per tier for the first three** (designer, 2026-11-01: "library. tier 2 adds parchment consumption. tier 3 adds ink. tier 4 adds dye maybe? or book? pls think. colosseum: tier 2: bandage. tier 3: ??. tier 4: beasts. salon: tier 2: games (like the ones used in entertainemtn). tier 3 wine. tier 4 fine meals"):
- **Library:** tier 2 parchment, tier 3 ink, tier 4 open (dye or books).
- **Colosseum:** tier 2 bandages, tier 3 open, tier 4 beasts.
- **Salon:** tier 2 games (dice or cards, as in Entertainment), tier 3 wine, tier 4 fine meals.

Claude's draft, for the designer's ruling: Library tier 4 **Illumination** consumes dye (already made for Clothing's fine clothes; no new chain); books would be a new Workshop good (parchment + ink + leather). Colosseum tier 3 **Arms**: blunted weapons from the Smithy, worn out weekly; or beer for the crowd.

**Library toggles: parchment, oil, ink** (designer, 2026-11-01, on Claude's Illumination (dye) or books for tier 4: "ok library tier 4: ink. tier 3: oil then?"): tier 2 parchment, tier 3 oil (lamp oil for study by night; the Farm's seed press), tier 4 ink. Dye and books are not used.

**Library toggles reordered: oil, parchment, ink** (designer, 2026-11-01: "or maybe tier 2 oil, tier 3 parchment, tier 4 ink"): tier 2 oil, tier 3 parchment, tier 4 ink. The order follows the chains: oil is pressed at the Farm; parchment is processed at the Workshop; ink comes from the Alchemy Lab. Parchment now needs to be tier 3 or lower.

**Colosseum tier 3 is Arms** (designer, 2026-11-01, on the table with Claude's Arms draft: "sounds good. draft the next"): the toggle consumes blunted weapons from the Smithy, worn out weekly. Toggles so far: Library oil, parchment, ink; Colosseum bandages, arms, beasts; Salon games, wine, fine meals.

**The Armory** (designer, 2026-11-01, on Claude's Armory draft: "instead of armorer it should be amerc/captive with smithing thats like maintainer. tier 2: oil. tier 3: belts (the same one from the clothing needs). tier 4: ??? pls suggest"):
- **Tier 1: a Maintainer** (merc or captive, Smithing). Tiers 2–4: relic slots (Claude's draft: Weapon rack, Armor stand, Hall of arms).
- **Toggles:** tier 2 oil, tier 3 belts (Clothing's belts and clasps), tier 4 open.

Claude's draft, for the designer's ruling: tier 4 **jewelry** (Clothing tier 4, Smithy) for ceremonial inlay on the display pieces; or fine clothes for dress uniforms on display.

**Armory toggles: oil, soap, belts** (designer, 2026-11-01, on Claude's reorder after "im thinking you should pick something thats used in hygiene, basically something used to wash theme. you can move around 2-4": "sounds good. next"): tier 2 oil (rust-proofing), tier 3 soap (washing), tier 4 belts (new straps and clasps). Each tier draws a more processed good.

**The Museum: four relic slots, no worker** (designer, 2026-11-01, on Claude's draft: "alls ounds good. next"): tier 1 Display case, tier 2 Gallery, tier 3 Specimen room, tier 4 Grand hall, each a relic slot. Toggles: tier 2 linen (display cloths), tier 3 spirits (preserving specimens), tier 4 glassware (cases and jars). The toggles stand in for a worker as the relics' upkeep; with them off, the Museum earns only a small static amount.

**Each tier names its upgrade; the Library settled** (designer, 2026-11-01: "so for each, you should ALSO specify what the upgrade name is eg \"map room\" or something", then on Claude's table: "ok its fine. next"):
- **Every tier is a named upgrade that unlocks its slot and its toggle.**
- **Library:** 1 Reading Room (Scribe, merc or captive); 2 Study Alcove (relic: Literature; toggle Lamplight: oil); 3 Long Hall (relic: Literature; toggle Copying: parchment); 4 Archive Vault (relic: Literature; toggle Annals: ink, the scribe writes the company's history).

**Slots never require a subtype** (designer, 2026-11-01, on the Library's slots fixed to Book, Map, Scroll or Tablet: "i dont like the literature specificying the subtype though. i think in the design we dont want subtyptes to be a requirement" Then: "ok go back to library and fix that"): the Library's relic slots require the Literature Type only, as D-0299 already rules (a slot never requires a subtype; wanting one is an optional bonus).

**Upgrade names don't imply a subtype** (designer, 2026-11-01: "the upgrade names should be changed then"): Tome Shelves and Map Room become Study Alcove and Long Hall.

**The Colosseum's upgrades named** (designer, 2026-11-01, on Claude's table: "replace second gate with Holding Cells"): 1 Sand Pit (a captive fighter, bare-fisted); 2 Holding Cells (a captive fighter; toggle Cutmen: bandages); 3 Grandstand (a captive fighter; toggle Armed Bouts: blunted arms from the Smithy); 4 Beast Pens (no slot; toggle Beast Fights: beasts).

**The Salon settled** (designer, 2026-11-01, on Claude's swap and Banquet Hall: "music corner and card room probably swapped? portrait wall is very unclear, bad, plse suggest something else that makes sense with banquet", then "good next"): 1 Parlor (Host: merc, Performance or Negotiation); 2 Card Room (Courtier: merc or captive, Roguery; toggle Gaming Tables: games); 3 Music Room (Musician: merc or captive, Performance; toggle Wine Service: wine); 4 Banquet Hall (relic: Baubles; toggle Banquet: fine meals).

**The Armory settled** (designer, 2026-11-01, on Claude's names: "arms is renamed to equipment afaik so fix it. upgrade names are bad though pls fix.", "still bad. im leaning towarsd: display cases, etc", "repair bench bad", then "good. next"): 1 Storeroom (Maintainer: merc or captive, Smithing); 2 Display Cases (relic: Equipment; toggle Oiling: oil); 3 Wall Mounts (relic: Equipment; toggle Scouring: soap); 4 Pedestals (relic: Equipment; toggle Refitting: belts). Upgrade names are plain fittings.

**The Museum's upgrades named** (designer, 2026-11-01: "good. next"): 1 Plinths (relic: any Type); 2 Glass Cases (relic; toggle Draping: linen); 3 Preserving Room (relic; toggle Preserving: spirits); 4 Grand Gallery (relic; toggle Vitrines: glassware).

**The Garden** (designer, 2026-11-01, on Claude's Garden: "consumption should be water, then fertizlier (charcoal), ten mineral mud. replace glasshouse and terrace, suggest something else. maybe hedge maze or smtn", then "good. next"): no worker. 1 Garden Paths (relic: Decor); 2 Fountain (no slot; toggle Running Water: water); 3 Hedge Maze (relic: Decor; toggle Fertilizing: charcoal); 4 Pavilion (relic: Decor; toggle Rich Soil: mineral mud). Greenery is an optional want, never required.

**The Zoo** (designer, 2026-11-01, on Claude's Zoo (vegetables, meat, sweets): "raw vegetables, then meat, then beasts"): 1 Keeper's Lodge (Keeper: merc or captive, Animal Handling); 2 Paddock (no slot; toggle Grazing: raw vegetables); 3 Predator Pit (no slot; toggle Feeding: meat); 4 Menagerie (no slot; toggle New Stock: beasts; renamed from Bear Garden, designer: "upgrad name pls fix then.").

Claude's notes, for the designer's ruling: beasts is a new good, live animals caught by the Hunter's Lodge (a capture upgrade). The Colosseum's Beast Fights could consume beasts too, instead of meat.

**Zoo upgrade names** (designer, 2026-11-01: "Keeper's lodge bad, pls change. im thinking first one is pathway, then herbivoer area, etc"): 1 Pathway (Keeper); 2 Herbivore Area (Grazing: raw vegetables); 3 Predator Area (Feeding: meat); 4 Exotic Area (New Stock: beasts). These replace Keeper's Lodge, Paddock, Predator Pit and Menagerie.

**The Colosseum's tier 4 consumes beasts** (designer, 2026-11-01: "colosseum consuem beasts already didnt it?"): the designer's tier 4 was beasts from the start; Claude's tables had turned it into meat. Fixed: Beast Fights consumes beasts, the same live animals as the Zoo's Exotic Area.

**The Guild Hall; all eight Prestige buildings settled; the building shape is the template** (designer, 2026-11-01, on Claude's Guild Hall: "guild hall shoudl definitely have relics like tapestries and the likes. upkeep should be: linen (for carpets/tapestries), some kind of drink for guests, and some kind of snack for guests", then on Claude's table: "ok all good. save and record, an in particular, save this \"shape\" for buildings. i think the same shape will be used in most places, e.g., for farm upgrades, etc."):
- **Guild Hall:** no worker. 1 Entrance Hall (relic: Decor); 2 Meeting Room (relic: Decor; toggle Carpets: linen); 3 Guest Gallery (relic: Decor; toggle Guest Ale: beer); 4 Council Chamber (relic: Decor; toggle Sweetmeats: sweets). Tapestries are an optional want.

**The building shape** (the template for most buildings, Prestige and beyond, e.g. the Farm's upgrades):
- **Tiers 1–4, plus tier 5 for the postgame** (requirements to be designed). Prestige opens each tier.
- **Each tier is one named upgrade.** Names are plain places or fittings (Display Cases, Herbivore Area) and never hint at a relic subtype.
- **An upgrade unlocks at most one slot:** a worker (merc, captive, or either, with a skill) or a relic (a required Type, never a subtype; a subtype can only be an optional want). Some upgrades unlock no slot.
- **An upgrade may unlock one toggle:** switched on, the building consumes one input each week for more output. **Tier 1 has no toggle.** A tier N toggle consumes goods of tier N or lower; higher tiers draw more processed goods.
- **The mix varies by building:** relic-heavy, worker-heavy, or upgrade-heavy.
- Every quantity is weekly.

**The eight Prestige buildings:**

| Building | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| Library | Reading Room: Scribe (merc/captive) | Study Alcove: relic (Literature); Lamplight (oil) | Long Hall: relic (Literature); Copying (parchment) | Archive Vault: relic (Literature); Annals (ink) |
| Colosseum | Sand Pit: captive fighter | Holding Cells: captive fighter; Cutmen (bandages) | Grandstand: captive fighter; Armed Bouts (blunted arms) | Beast Pens: no slot; Beast Fights (beasts) |
| Salon | Parlor: Host (merc; Performance or Negotiation) | Card Room: Courtier (merc/captive, Roguery); Gaming Tables (games) | Music Room: Musician (merc/captive, Performance); Wine Service (wine) | Banquet Hall: relic (Baubles); Banquet (fine meals) |
| Armory | Storeroom: Maintainer (merc/captive, Smithing) | Display Cases: relic (Equipment); Oiling (oil) | Wall Mounts: relic (Equipment); Scouring (soap) | Pedestals: relic (Equipment); Refitting (belts) |
| Museum | Plinths: relic (any) | Glass Cases: relic (any); Draping (linen) | Preserving Room: relic (any); Preserving (spirits) | Grand Gallery: relic (any); Vitrines (glassware) |
| Garden | Garden Paths: relic (Decor) | Fountain: no slot; Running Water (water) | Hedge Maze: relic (Decor); Fertilizing (charcoal) | Pavilion: relic (Decor); Rich Soil (mineral mud) |
| Zoo | Pathway: Keeper (merc/captive, Animal Handling) | Herbivore Area: no slot; Grazing (raw vegetables) | Predator Area: no slot; Feeding (meat) | Exotic Area: no slot; New Stock (beasts) |
| Guild Hall | Entrance Hall: relic (Decor) | Meeting Room: relic (Decor); Carpets (linen) | Guest Gallery: relic (Decor); Guest Ale (beer) | Council Chamber: relic (Decor); Sweetmeats (sweets) |

New goods these need: beasts (live animals; Claude's draft: a Hunter's Lodge capture upgrade), blunted arms (Smithy), parchment (Workshop), ink (Alchemy Lab). Where a building has no worker, its toggles carry the relics' upkeep.

**Next: a production chain document** (designer, same message: "after that i think we want to recap all the production chain thing and make a document / design on it and in paritcular to keep track what are all the chains/productiosn we have already"): one place listing every good, its recipe(s), its maker and its users.

**Gathering buildings merged; a Magic Workshop** (designer, 2026-11-01, on the production chain page: "ok fishery is bad i think, lets remove. too \"useless\". maybe put herb gatherer into hunter lodge (upgrade option?). should merge mine and quarry. there should be a magic workshop producing ice and healing scrolls."):
- **The Fishery is removed** ("too useless": one building for one good).
- **The Herb Gatherer folds into the Hunter's Lodge,** likely as an upgrade (the designer's lean). Both are Survival.
- **The Mine and the Quarry merge** into one Mining building. Claude's notes, for the designer's ruling: it keeps the name Mine, and yields ore, silver, gems, mineral mud, hot stones and sand.
- **A Magic Workshop makes ice and healing scrolls,** through magic worker slots (Ice for ice, Holy for scrolls). It replaces the Icemaker and the unplaced Holy magic slot, so the Icemaker's placement is settled.
- Claude's notes, for the designer's ruling: fish loses its maker. Either the Hunter's Lodge gets a fishing upgrade (Food tier 2 and the meal recipe keep fish), or fish is dropped (Food tier 2 becomes meat, wooden tableware and the Mess Hall; a meal is vegetables + meat). The Magic Workshop's name is open.

**The Woodcutter and the Well merge** (designer, 2026-11-01: "merge woodcutter and well, both are athletics. what do you suggest to name it? unclear if sand and mineral mud should go there too."). One Athletics building yields wood, charcoal (kiln) and water. Claude's notes, for the designer's ruling: name it the **Work Yard** (plain labor: chopping, hauling, drawing water; Labor Camp is the grimmer option, fitting captive workers). Sand and mineral mud move there too: both are dug with a shovel, not mined, and mud sits by water. The Mine keeps ore, silver, gems and hot stones.

**Coal from the Mine replaces charcoal** (designer, 2026-11-01: "i think charcoal should be replaced with coal from mine."). The Woodcutter's kiln goes; Hygiene tier 2's second bath fuel (the very hot bath) burns coal. Claude's notes, for the designer's ruling: the Garden's tier 3 toggle Fertilizing consumed charcoal, and coal makes a poor fertilizer; ash from the bath fires, or compost, could take its place.

**Sand to the Work Yard; salt and stones from the Mine** (designer, 2026-11-01: "move sand to wokr yard. rename mineral mud to salt and put in mines. delete hot stones and replace with stones in mine."). The designer uses Claude's name, the Work Yard; it yields wood, water and sand. The Mine yields ore, silver, gems, coal, salt and stones. Hygiene tier 4's Spa consumes salt, and the tier 3 Steam room consumes stones. Claude's notes, for the designer's ruling: the Garden's tier 4 toggle Rich Soil consumed mineral mud, and salt spoils soil; it needs another good.

**Ash for the Garden; the Pasture widens; furs and bones go** (designer, 2026-11-01, on Claude's ash and compost for the Garden: "yea garden should use ash. pasture can create ash, meat, hides too. remove furs (just fold it to hides). remove bones. move beastrs to pasture. fish in hunter lodge is good."):
- **The Garden's tier 3 toggle Fertilizing consumes ash.**
- **The Pasture yields milk, wool, meat, hides, ash and beasts.** Meat and hides also come from the Hunter's Lodge. Beasts move from the Hunter's Lodge to the Pasture.
- **Furs fold into hides** (a cloak is wool or hides) and **bones are removed** (games are wood or parchment).
- **Fish comes from a Hunter's Lodge fishing upgrade,** so Food tier 2 and the meal keep fish. The Hunter's Lodge yields meat, hides, herbs and fish.
- Claude's notes, for the designer's ruling: ash from a pasture reads oddly; manure fits both the Pasture and the Garden. The Garden's tier 4 toggle Rich Soil (salt) still needs another good.

**Poppy and cotton are removed** (designer, 2026-11-01: "remove poppy and cotton."). Bath robes are made from wool. Claude's notes, for the designer's ruling: Keep loses poppy (D-0299's first draft), and laudanum needs a new recipe; herbs + spirits at the Alchemy Lab keeps it, or it goes too.

**Straw bedding and grapes are removed; wine is made from fruit** (designer, 2026-11-01: "remove straw bedding and grapes (wine just make from \"fruits\")"). The Farm's vineyard goes with grapes. Keep (D-0299) is now gruel, water, rags, scraps and laudanum.

**The Tailor uses Tailoring** (designer, 2026-11-01; the skill is in D-0298). **Ash is renamed fertilizer** (designer, 2026-11-01: "ok rename ash to fertilizer"): the Pasture yields fertilizer, and the Garden's tier 3 toggle Fertilizing consumes it.

**Glassware and prosthetics move to the Smithy** (designer, 2026-11-01: "move glassware and prosthetics to smithy"). The Smithy's furnace melts sand into glassware; prosthetics are wood or steel, both made there.

**Wooden tableware and wooden drinkware are one good** (designer, 2026-11-01: "combine wooden tableware and wooden drinkware"). Claude's notes, for the designer's ruling: it keeps the name wooden tableware and counts in both Food tier 2 and Drink tier 2, as fine clothes serve both Clothing and the Theatre.

**Honey moves to the Pasture** (designer, 2026-11-01: "move honey to pasture i think?"). Beekeeping is animal work (Animal Handling); the Farm's apiary goes.

**Parchment is made from hides or flax** (designer, 2026-11-01, asking "parchment: made from either flax, hides, or wood maybe? what do u suggest?", then on Claude's hides or flax: "agree"). Two recipes at the Workshop: hides (true parchment) or flax (linen paper). Wood is left out, being already the most-used input.

**A cloak is wool only** (designer, 2026-11-01: "cloak should be wool only"). The hides recipe (furs folded into hides, above) is dropped.

**Steel is iron + coal** (designer, 2026-11-01: "steel should be iron + coal"), smelted at the Smithy.

**Razors are removed; the Barber uses iron tools or steel tools** (designer, 2026-11-01: "remove razors. use either iron tool or steel tool"). Hygiene tier 3's Barber consumes either tool good (alternatives, as with every recipe).

**Steel tableware is removed; Food tier 4 consumes steel tools** (designer, 2026-11-01: "remove steel tableware. replace with steel tools"). Steel tools now serve Food tier 4 (cutlery), the Barber, surgery and Discipline tier 4.

**Silver is removed** (designer, 2026-11-01: "remove silver"). Jewelry is made from gems only.

**Prosthetics are steel only** (designer, 2026-11-01: "prosthetics is steel only"), made at the Smithy.

**Blunted arms become practice weapons, made from wood + iron** (designer, 2026-11-01: "change blunted arms: its made from wood and iron. change its name to practice weapons"). They serve the Colosseum's tier 3 Armed Bouts and Discipline tier 3 (D-0299). Claude's notes, for the designer's ruling: still made at the Smithy.

**Prosthetics stop being a good; Medicine uses the tools** (designer, 2026-11-01: "remove prosthetics. change the medicine need to steel tools for prosthetics at t4 and iron tools for t3 instead"). Medicine tier 3's surgery consumes iron tools; tier 4's prosthetics (now a service) consume steel tools.

**Beasts consume cages** (designer, 2026-11-01: "beasts should consume cages"): the Pasture's beasts are made from cages (Smithy), so live animals sit at the end of the iron chain.

**Soap is oil + flowers** (designer, 2026-11-01: "soal should be oil + flowers"). Claude's notes, for the designer's ruling: made at the Alchemy Lab.

**Honey is made from flowers** (designer, 2026-11-01: "honey should be \"made\" from flowers"): the Pasture's beehives consume the Farm's flowers.

**Dye is flowers + salt** (designer, 2026-11-01, on Claude's herbs + salt or flowers + salt: "nah i think flower + salt good, do it"). Salt is the mordant. Claude's notes, for the designer's ruling: made at the Alchemy Lab.

**Massage oil is removed** (designer, 2026-11-01: "remove massage oil, then suggest what t4 hygiene can use instead"). Hygiene tier 4's Massage needs another input (open).

**Bath robes are removed; Hygiene tier 3 consumes cloaks** (designer, 2026-11-01: "remove bath robes, change to cloak").

**Hygiene tier 4 uses fine clothes in place of Massage** (designer, 2026-11-01: "t4 hygiene just use fine clothes then?"). Hygiene tier 4 is Spa (salt), Lotions (lotion) and fine clothes; no new good. Fine clothes now serve Clothing tier 4, the Theatre and Hygiene tier 4.

**The Steam room moves to tier 4 and burns fire stones; a herbal bath at tier 3** (designer, 2026-11-01: "alternatively, remove stones from t3, move the \"steam room\" to t4 there, and add a new requirement \"fire stones\" there constructed in magic workshop from stone with fire magic guy?", then on Claude's reading (the Steam room replaces fine clothes; a herbal bath fills tier 3): "ok do that"):

| Tier (Lv) | Hygiene |
|---|---|
| 3 (→18) | Barber (iron or steel tools) · cloaks · herbal bath (herbs) |
| 4 (→20) | Spa (salt) · Lotions (lotion) · Steam room (fire stones) |

- **Fire stones** are stones worked in the Magic Workshop's Fire magic slot, a second home job for Fire magic after the Magicians.
- Fine clothes leave Hygiene; they serve Clothing tier 4 and the Theatre.

**Lightning magic has no home job yet** (designer, 2026-11-01, after Claude's glass, storm-forged steel, storm lanterns and a renamed "electronic games": "nah sounds weird. lets skip it for now then its fine."). Fire (fire stones, Magicians), Frost (ice), Holy (healing scrolls) and Dark (obedience collars) have one; Lightning waits.

**Iced drinks consume ice only** (designer, 2026-11-01: "remove juice from T4 drink", then "its already in t2"). Juice stays in Drink tier 2 and Keep tier 3 (D-0299).

**Lotion, salve and tinctures become salve and potion** (designer, 2026-11-01: "theres 3 items thats kinda similar to each other: lotion, salve, and tinctures. i think you should change to two: potions and salves or something? suggest", then on Claude's split, rubbed on or drunk: "agree with your salve + potion"):
- **Salve** (herbs + oil, Alchemy Lab): Medicine tier 2, and Hygiene tier 4 in place of Lotions.
- **Potion** (herbs + spirits, Alchemy Lab): Medicine tier 3 in place of tinctures, and Keep tier 4 (D-0299). The word carries to Alchemy's quest consumables (D-0298).

**Medicines are bandages + salve + spirits** (designer, 2026-11-01: "meidcine should be: bandage + salve + spirits"), in place of herbs + bandages + spirits.

**Liqueur is spirits + juice + honey** (designer, 2026-11-01: "liquier should be spirits + fruit juice + honey"), in place of raw fruit.

**Ink is coal + oil** (designer, 2026-11-01, on Claude's carbon ink: "sounds good coal + oil"), made at the Alchemy Lab.

**A meal has several recipes: any two of vegetables, meat and fish** (designer, 2026-11-01: "meal should have several recipes", then on Claude's any-two rule (stew, fish stew, grill): "same with fine meal"). The fine meal gets several recipes too (open).

**A fine meal is a meal + bread, or a meal + dairy products** (designer, 2026-11-01, on Claude's meal + bread, dairy or honey: "not honey. so meal + dairy product or meal + bread is good"). It refines the meal (the surplus loop).

**Herbal drinks are herbs + water** (designer, 2026-11-01: "herbal drink should be herb + water").

**Sweet drinks have four recipes** (designer, 2026-11-01: "sweet drinks should have several recipes", then on Claude's honey + milk, water or juice: "milk + juice or honey + juice or herbl drink + honey or herbal drink + milk"): milk + juice, honey + juice, herbal drinks + honey, or herbal drinks + milk.

**Beer and wine also take wooden tableware, as the barrel** (designer, 2026-11-01: "beer and wine should beoth take wooden tableware (the \"barrel\")"): beer is grain + wooden tableware, wine is fruit + wooden tableware.

**A potion takes glassware, as the bottle** (designer, 2026-11-01: "potion should take glasware"): herbs + spirits + glassware. Glassware is then needed from Medicine tier 3, so its tier drops from 4 to 3.

**Fruit joins Food at tier 2** (designer, 2026-11-01: "food tier 1 should be vegetables and fruit", then on Claude's note that every other tier 1 has one item: "ok maybe put fruit in t2 then"). Food tier 1 stays raw vegetables; tier 2 is meat, fish, fruit, wooden tableware and the Mess Hall.

**The Pasture's animals eat vegetables or grain** (designer, 2026-11-01: "pasture: milk, wool, meat, hides should consume either vegetables or grain"). Milk, wool, meat and hides at the Pasture each consume vegetables or grain as feed. The Hunter's Lodge still hunts meat and hides with no input.

**Beasts also consume meat** (designer, 2026-11-01: "beasts should consume meat"). Claude's reading: beasts are cages + meat (predators are fed meat; the cages ruling stands).

**Practice weapons are wood + rope** (designer, 2026-11-01: "practice weapons should be wood + rope"). With no metal in them, Claude moves them to the Workshop (Claude's notes, for the designer's ruling).

**Cages are iron + rope** (designer, 2026-11-01: "cages is iron + ropes"), made at the Smithy.

**Both boots take rope** (designer, 2026-11-01: "boots should take ropes too (both boots)"): boots are leather + rope; fine boots are leather + steel + rope.

**Claude's pass over the goods** (designer, 2026-11-01, on Claude's five proposals: "(2) agree. (3) aagree. (4) yes because captive is already \"late game\". (5) sure."):
- **Wooden tableware is renamed woodenware** (plates, cups and the beer and wine barrels).
- **Glassware is sand + coal,** the Smithy's furnace burning coal as it does for steel.
- **The Mine's ore is iron ore.** The Garden-to-Farm fix is answered by "the Farm is the raw-material source" (above), so the Morale tables' Garden makers read as the Farm.
- The Garden's tier 4 toggle is still open (the designer asks for a Lightning magic idea).

**Strong fertilizer: Lightning magic's home job; the Garden's tier 4** (designer, 2026-11-01, on Claude's storm soil (lightning fixes nitrogen): "sounds good but instead rename it strong fertilizer or something, made with fertilizer + thunder magic"). **Strong fertilizer** is fertilizer worked in the Magic Workshop's Lightning slot. The Garden's tier 4 toggle Rich Soil consumes it, in place of salt. Every magic now has a home job: Fire (fire stones, Magicians), Frost (ice), Lightning (strong fertilizer), Holy (healing scrolls), Dark (obedience collars).

**Every building takes the building shape, with five tiers; a Buildings tab tracks it** (designer, 2026-11-01, on Claude's building list and gatherer tiers: "can you make that also contain building list and its prestiges etc as separate tab or something? and note which ones are finished and which ones arent. the goal is all buildings have 5 tiers like the designed ones."). The goods ledger page (docs/production-chains.html) gains a Buildings tab: every building, its tiers 1–5 on the shape, and its status (settled, Claude's draft, partly ruled, to design).

Claude's draft, for the designer's ruling: the building list is the eight Prestige buildings; five gatherers (Farm, Pasture, Hunter's Lodge, Work Yard, Mine); six workshops (Workshop, Tailor, Smithy, Alchemy Lab, Kitchen, Magic Workshop); one Morale building per need (Bathhouse, Mess Hall, Tavern, Laundry, Infirmary, Common Room with the Den, Brawling Cage and Theatre as upgrades) plus the Dormitory, where a Morale building's tier N is its need's tier N and its goods are ticked in the need tab, not run as toggles; Terror's Captives' Yard and Torture Chamber; and Recruiting Hall, Training Ground and Market. The gatherer tiers (each tier opens one worker slot):

| Building | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| Farm | Fields: vegetables, grain, flax | Orchard: fruit, flowers, oil (olives); Watering (water) | Irrigation Ditches; Fertilizing (fertilizer) | Greenhouse; Rich Soil (strong fertilizer) |
| Pasture | Pens: milk, meat, hides, fertilizer | Sheepfold: wool; Troughs (water) | Beehives: honey; Fattening (grain) | Cage Row: beasts; Salt Lick (salt) |
| Hunter's Lodge | Lodge: meat, hides, herbs | Fishing Dock: fish; Nets (rope) | Trapline; Iron Traps (iron) | Hunting Grounds; Provisions (meal) |
| Work Yard | Yard: wood, water | Sawpit; Hot Rations (gruel) | Sand Pit: sand; Iron Tools (iron tools) | Lumber Mill; Ale Rations (beer) |
| Mine | Shaft: iron ore, coal | Quarry: stones; Pit Props (wood) | Salt Gallery: salt; Lamps (oil) | Deep Vein: gems; Steel Tools (steel tools) |

**A building with worker slots needs a worker to work** (designer, 2026-11-01, a key design to try: "buildings WITH employee slots must: (1) unklock the employee slot at tier 1 / start, and (2) without any employee put it, it should just NOT work." Then: "i think the only buildings that sill work WITHOUT merc/captives are a subset of prestige buildings?"):
- A building with worker slots opens its first worker slot at tier 1.
- With no worker in it, the building does not work.
- Only some Prestige buildings work with no merc or captive: the Museum, Garden and Guild Hall (no worker slot). The other five Prestige buildings already open a worker at tier 1.
- Consequence, Claude's reading: every Morale, Terror, production and Quest building has a worker slot at tier 1, so the Bathhouse's attendant, the Mess Hall's cook and the Tavern's server move to tier 1. Open: whether the Dormitory needs a worker.

**Quest and other buildings, first pass** (designer, 2026-11-01, on Claude's Recruiting Hall, War Room, Training Ground and Market: "war room: quest stuffs are centralized here maybe? for example upgrades that allow you to target specific stuffs in quests? does not need to be staffed maybe. and \"how to unlock harder quests\" thing. training ground (and the captive version) needed. Market needed: for buying and selling stuffs and related upgrade. do we want this to be staffed or not? ie when not staffed no goods are being offered or soething? need a forge or something for creating gears for merc from materials, or reuse smithy? captive also need its \"dormitory\" with captive rooms. recruiting hall / captive prison unclear if we want."):
- **The War Room centralizes quests:** its upgrades target rewards and unlock harder quests. Maybe unstaffed (the designer's lean).
- **A Training Ground, and a captive version, are needed.**
- **A Market is needed,** for buying and selling, with its own upgrades. Open: staffed or not.
- **Gear needs a maker** (a Forge, or the Smithy reused): open.
- **Captives need their own dormitory,** with captive rooms.
- Open: the Recruiting Hall and a captive prison.

**Research: rooms from other games for the Quest and other buildings** (Claude, 2026-11-01, at the designer's request: "check other games like fort of chains building list, rimworld, etc if any particular room will be useful"). Sources: Fort of Chains' building templates (gitgud.io/obriere/fort-of-chains), and RimWorld, Battle Brothers (retinue and towns), Darkest Dungeon (hamlet) and Song of Syx from Claude's knowledge. Useful for us:
- **Scouting per region** (Fort of Chains' Scout Outposts; Battle Brothers' Agent): War Room upgrades that open quest regions, which is how harder quests unlock.
- **Rescue and insurance** (Fort of Chains' Rescuer and Insurer offices; Battle Brothers' Surgeon): War Room upgrades that soften failed or retreated quests.
- **Recruit pool size, quality and region** (Darkest Dungeon's Stagecoach; Battle Brothers' Recruiter; Fort of Chains' Hiring Square per region): the Recruiting Hall's upgrades.
- **Trait treatment** (Darkest Dungeon's Sanitarium; Fort of Chains' treatment rooms): reroll or lock a merc's trait, by RNG. A late Infirmary upgrade, or later.
- **Trader visits** (RimWorld's comms console; Fort of Chains' Bazaar): Market upgrades that bring traders.
- **Gear made from materials** (Darkest Dungeon's Blacksmith; Fort of Chains' Forge).
- **Captive training** (Fort of Chains' training rooms).
- **A memorial for fallen mercs** (Darkest Dungeon, RimWorld, Song of Syx): later, if mercs die.
- **Milestone buildings that require a set of earlier ones** (Fort of Chains' Great Hall): an idea for tier 5.
- Not needed: storage (no cap in v5), temples (faith comes after v5), research benches (research comes from Prestige).

**Quest buildings, second pass** (designer, 2026-11-01, on Claude's research and recommendations: "scouting by region is probably after v5. but yea its \"planned\". not for v5 though. for recruits we want to try two systems: darkest dungeon style where recruits are freely offered each week, or a system where recruit tickets are obtained from sources / buyable. unsure which one better pls think then propose. same for captives. memorial for dead mercs is after v5. milestone building is replaced with prestige building it hink. i actually think we want research building yea, its the FIRST thing you build. prestige unlocks are disabled until you build it. OR, make library that, so it doubles as prestige building. captive system is also ticket system though? i think the v4 system of material ticket getting converted to maaterial first then forged is not good. I think instead material ticket get directly into forge. the \"double rng\" part is kinda useless. the \"gear\" from the forge you choose either equip on the merc or sell."):
- **After v5 (planned):** scouting by region; a memorial for dead mercs.
- **Milestone buildings are the Prestige buildings.**
- **A research building is the first thing built;** Prestige unlocks stay disabled until it stands. Or the Library does this, doubling as a Prestige building (open).
- **Material tickets go straight into the Forge;** v4's step of pulling a material first is dropped (the "double RNG").
- **Forged gear is equipped on a merc or sold.** This widens D-0301's "only relics and captives sell": gear sells too.
- Open: recruits from a weekly free offer (Darkest Dungeon) or from tickets got from sources and bought; the same question for captives.

**One ticket system for recruits, captives, relics and materials** (designer, 2026-11-01, on Claude's tickets for recruits and direct captive drops: "eh ticket can have text though so both recruit/captive work i think. lets use ticket system for now. the reason: because recruit/etc are \"ai generated\" so ticket provides a clear entry point for the ai. should probably \"rename\" ticket though. relics also have tickets. material ticket is special because you forge it into merc gear. yea ofc only tier 1 is needed for library, not even tier 1. youc an unstaff it. HAVING it unlock prestige. you can \"skip\" it if u want (although till be slightly less effective). forge: just ticket. so the material ticket can be something like \"iron from deep beneath the ocean\" text-ed. the ticket should all share a system. have we designed gear system btw? or tickets? yard and captive quarters are two buildings. yard is like \"common room\". captive quarters is like their prison cells."):
- **Recruits, captives, relics and materials all come as tickets,** one shared system. A ticket carries text, which is the AI's entry point for what it generates. "Ticket" is to be renamed.
- **A material ticket is forged straight into merc gear** at the Forge, from the ticket alone (no goods); its text gives the material ("iron from deep beneath the ocean").
- **The Library unlocks Prestige just by standing,** with no tier and no worker needed. Claude's reading: this is the one exception to the worker rule, since the Library's Prestige output still needs its Scribe. Open: what "skip it, slightly less effective" means.
- **The Captives' Yard and the Captive Quarters are two buildings:** the Yard is the captives' common room; the Quarters are their prison cells.

**The Library: (a)** (designer, 2026-11-01, on Claude's question whether "skip it" means leaving the Library bare or never building it: "(a)"). The Library unlocks Prestige once built, even with no tier and no worker; staffing and upgrading it only add its own Prestige. **All buildings get similar tiers** (designer, same message: "ok update the building list. all buildings should hve similar \"tiers\"").

**Leadership and the Recruiting Hall** (designer, 2026-11-01, on Claude's skill-load table: "so thin ones are: leadership, roguery, lore imo. the rest are ok. doctor is important so its fine. so for things that are thin like \"doctor\" pls just rmb when we design the building tiers to put more slots there is all. so lore, roguery, and doctor are all ok. leadership is my concern. any suggestion?", then on Claude's Recruiting Hall (Leadership), squad captain, staffed War Room and more Training Ground slots: "yea recruiting hall should have workers then. if you assign worker there, itll generate recruit tickets at week end. i think this should nicely resolve the dilemma of whether we want darkest dsystme where recruits are offered for free or whether they all from quests. since you cant sell recruits it will not break economy either. the question is if we want the corresponding jobs for getting materials/captives/relic because you can sell them, and our principle is \"no passive gold\"."):
- **Skill load:** Leadership is the concern. Doctor, Lore and Roguery are fine; the thin ones (Doctor among them) get more slots when their buildings' tiers are designed.
- **The Recruiting Hall has workers (Leadership); each staffed week ends with recruit tickets.** This settles the Darkest Dungeon vs quest-only question: recruits come from both the Hall and quests. Recruits never sell, so the economy holds.
- Open: whether materials, captives and relics get similar home jobs, given they sell and the principle is "no passive gold".

**Materials, captives and relics: quests and the Market only** (designer, 2026-11-01, on Claude's quest-only with no home jobs, since they sell: "yea the three maybe can just use the merchant as where to \"buy\" them."). No home job makes material, captive or relic tickets; the Market sells them for gold (a sink). Recruit tickets come from the Recruiting Hall and quests. Claude's note for Balance: a bought ticket costs more than its expected sale, or buying and selling loops gold.

**The Market is staffed; housing has no worker; the Recruiting Hall becomes the Inn** (designer, 2026-11-01, on Claude's open points: "yes market should be staffed if u want the recruits/etc. yes dormitory/captive quarters run with no workers. maybe change recruiting hall to inn? recruiting hall feels weird."):
- **The Market needs a worker** (Negotiation) to offer tickets for sale. Claude's reading: it sells recruit tickets too, beside material, captive and relic tickets. Open: whether selling relics, captives and gear needs the worker too.
- **The Dormitory and the Captive Quarters run with no worker.**
- **The Recruiting Hall is renamed the Inn** (Leadership): its workers end each week with recruit tickets.

**Selling always works** (designer, 2026-11-01, on Claude's lean that selling relics, captives and gear needs no trader: "yes elling always work."). Only buying at the Market needs its worker.

**Oil is made at the Alchemy Lab, from flax or flowers** (designer, 2026-11-01, on Claude's options (keep oil a raw Farm good, or refine it at the Alchemy Lab): "nah move it to alch lab. oil is either flax or flowers"). The Farm's seed press goes, and so does Claude's olive oil from the Orchard. Oil gives Alchemy, a thin skill, more load.

**One relic slot per non-Prestige building** (designer, 2026-11-01, on Claude's workshop tiers with a relic slot every other tier: "im starting to dislike the relic system. it feels micro managey", then on Claude's options (no relics in production, simpler matching, auto-placement): "i feel we should standardize it. For example, make every non prestige buildings have exactly one relic slot unlocked at certain tier."). Every building outside Prestige has exactly one relic slot, opened at a set tier. The Prestige buildings keep their relic-heavy designs.

**Relic slots take any relic; Type and subtype are wants** (designer, 2026-11-01, on Claude's one Type per building group: "i feel we shouldnt restrict by type. the \"type\" or \"subtype\" should be a want"). A relic slot has no required Type: any relic fits, and a matching Type or subtype only raises its bonus, like the other wants. This changes D-0299's "a slot requires Types and wants qualities" (Claude's reading: for every relic slot, Prestige buildings included; to be confirmed).

**Relics are trinkets** (designer, 2026-11-01: "so basically they serve as \"trinkets\" in darkest dungeon word. an extra oomph for the buildings"). Outside the relic-heavy Prestige buildings, a relic is a building's trinket: a small extra boost, never what makes it run (D-0302 keeps relic bonuses small next to workers and toggles).

**Trinket slots: one global unlock; Prestige differs** (designer, 2026-11-01, on Claude's questions (Type as a want in Prestige buildings too; the relic slot at each building's tier 2): "(1) yes. (2) i think we want to standardize trinket first -- on Tier 2, you can BUY an upgrade to put a trinket on every building. Prestige is ecxeption since they can have multiple trinkets so unlock differently?"):
- **Type is a want in every relic slot,** Prestige buildings included.
- **One upgrade, bought at tier 2, gives every non-Prestige building its trinket slot.** Claude's reading: a single purchase once the base reaches tier 2, not a per-building upgrade; the trinket slot leaves the building tier lists.
- **Prestige buildings keep several trinket slots,** opened by their own tiers.

**Goods are the main Morale lever; one relic per room** (designer, 2026-11-01: "so early on, the reason we have the relic system is because we envision it to be the amin way to boost merc morale (by plaicng good relics in their rooms). but now with the new system of goods, i think this is no longer true. the main way to boost merc morale is using the goods mechanic. so i think we can simplify by just having each merc have exactly one relic slots in their room after the merc quarter is upgraded. same for captives."):
- **Morale comes mainly from goods,** no longer from relics in rooms (D-0291's original intent).
- **Each merc's room has exactly one relic slot,** opened by a Dormitory upgrade. **Each captive's cell has one too,** opened by a Captive Quarters upgrade.
- Relic slots in all: several per Prestige building (by its tiers), one per other building (the tier-2 global upgrade), one per merc room and one per captive cell. Type is a want everywhere.

**No relic auto-placement for now** (designer, 2026-11-01, on Claude's auto-placement for about 70 relic slots: "thats overcoding for now. we'll add later when needed."). The player places relics by hand; auto-placement is added later if play shows the need.

**Production buildings take any number of workers** (designer, 2026-11-01, on Claude's standard tiers with workers at tiers 1 and 3: "i think for most production buildings, you instead want to allow infinite number of workers. so in their upgrade tree, there is one branch, each unlocks a new worker slot."). Most production buildings (gatherers and workshops) have a worker branch in their upgrade tree: each upgrade on it adds one worker slot, with no cap. Their tiers then carry facilities, yields, recipes and toggles, not slots. Claude's reading: the first worker slot still comes with the building (the worker rule), and each further slot costs more (Balance).

**Throughput is not tier-locked** (designer, 2026-11-01: "so its not really \"tier locked\" -- if you are weak at farming you can just assign more farmers. if you have a strong farmer maybe 1 is enough"). A building's output is the sum of its workers' output, so several weak workers can stand in for one strong one; tiers lock only what a building can make (yields, recipes, toggles). Claude's note: every worker eats a full basket (D-0302), so three weak farmers cost three times the upkeep of one strong farmer, which keeps finding better recruits the itch.

**Capped output means custom slots** (designer, 2026-11-01: "ok so rulings so far: (1) prestige buildings are special, they have multiple relic slots and the worker slots are customized. reason: because their \"max prestige\" is capped, unlike production buidlings on which we dont really have a cap on how much production they want. (2) morale building is unclear. PROBABLY the same with prestige because they are similarly capped. (3) non production budilng unclear too?"):
- **Prestige buildings keep several relic slots and custom worker slots,** because their maximum Prestige is capped; production has no cap on how much it is wanted, so it gets the uncapped worker branch.
- Morale buildings probably follow Prestige (similarly capped); the other non-production buildings are open.

**Exactly one relic slot in every building, Prestige included** (designer, 2026-11-01, on Claude's one slot everywhere but a four-slot Museum: "nah i think lets keep oine relic slot for everything. feels more correct."). This replaces "Prestige buildings keep several trinket slots" above. Consequences, Claude's notes: the relic tiers of the Library, Armory, Museum, Garden and Guild Hall need new content (worker slots, toggles or costly upgrades); the Museum needs a new identity; whether Prestige buildings get their slot from the same tier-2 global upgrade is open.

**Slots by capped output; the Museum shows the company's history** (designer, 2026-11-01: "ok." on Claude's split, then on Claude's redraft of the five former relic buildings: "the museum can just say it displays the company history or smth"):
- **Only gatherers and workshops get the worker branch.** Capped buildings get custom slots in their tiers: the Mess Hall, Tavern, Laundry and Common Room are rooms with no worker; services get a fixed slot at their tier (the Bathhouse attendant, the Infirmary's doctor); the Inn has 1–3 recruiters; the Training Ground and Training Pit have trainee slots; the Market one trader; the Forge 1–2 smiths.
- **The Museum displays the company's history,** with a Curator (Lore) and costly toggles.
- Claude's draft, on the ledger page: the Library, Armory, Garden, Guild Hall and Salon lose their relic tiers to workers or plain upgrades (Library: Scribes and an Archivist; Armory: a second Maintainer; Guild Hall: two Stewards, Leadership; Garden: upgrade-heavy, no worker; Salon tier 4: no slot). The workshop and gatherer tiers carry yields, recipes and toggles; workers come from the worker branch.

**Each Prestige building gets a unique bonus** (designer, 2026-11-01: "since the prestige buildings are now kinda \"unified\", lets make each slightly unique. for example, library give extra prestige based on number of prestige spent. armory is based on the average quality of the merc's gears. guild hall is based on number of quests done by the company. what do you think? these bonuses should be noticable, soft-capped, but not the biggest one, eg maybe 20% of the total prestige of the building"):
- **Each Prestige building adds bonus Prestige from one company stat:** noticeable and soft-capped, about 20% of the building's total Prestige, never its biggest source.
- **Library:** Prestige spent. **Armory:** the average quality of the mercs' gear. **Guild Hall:** quests completed.
- Claude's draft, for the designer's ruling: **Colosseum:** the total level of the company's captives; **Salon:** the mercs' average Morale; **Museum:** distinct relics ever found (a codex, kept after selling); **Garden:** distinct goods produced each week; **Zoo:** distinct foe types defeated (a bestiary). Soft cap: bonus = 20% of the building's maximum × x / (x + k), with k the stat's value at about week 120 (half the bonus by mid-game).

**The unique Prestige bonuses, ruled** (designer, 2026-11-01, on Claude's five drafts: "colosseum bad. it should be average quality of captive gear. salon based on morale bad. museum: average quality of relics in use maybe -- empty relic slot counts as quality zero. garden: make it simple like total goods value produced or smth. salon and zoo just put nothing for now, when we do v5 and found something good we can put there."):

| Building | Bonus Prestige grows with |
|---|---|
| Library | Prestige spent |
| Armory | the average quality of the mercs' gear |
| Guild Hall | quests completed |
| Colosseum | the average quality of the captives' gear |
| Museum | the average quality of relics in use (an empty relic slot counts as zero) |
| Garden | the total value of goods produced |
| Salon, Zoo | none for now (found in v5 play) |

Claude's notes: the Colosseum's bonus implies captives wear gear (to design with gear, NOW item 9); the Museum's makes every building's one relic slot count, so filling slots with good relics is a Museum playstyle.

**Worker slots become Jobs** (designer, 2026-11-01: "so we also want to simplify merc/captive slots. lets call this JOBs. so library for example, unlocks the Scribe job. and then it tells how many slots it have. for example, farm unlcoks Farmer job and it has unlimited unlockable."). A building unlocks a **Job** (the Library's Scribe, the Farm's Farmer) and states how many slots it has: a set number for capped buildings (opened by its tiers), or unlimited unlockable for production buildings (the worker branch). Claude's reading: one Job per building, with one skill (to confirm).

**A building's theme shapes its Job, not each slot** (designer, 2026-11-01: "so themeing a building just affect the jobs, instead of needing ai to design for each \"slot\"."). The AI reads the player's theme once per building and shapes its Job; it no longer fills each slot's Asked fields. Claude's draft, for the designer's ruling: the theme sets the Job's title and flavor (a "candy" Kitchen's Cook becomes a Confectioner), its 0–2 wanted traits, and the Style its one relic slot wants; the skill and slot count stay fixed. This replaces D-0299's per-slot Fixed/Asked table.

**Prestige Jobs** (designer, 2026-11-01, on Claude's one-Job table, the Salon question and the theme split: "your list looks ok. salon roguery sounds good. museum should be 2. garden should have slots for Nature, maybe just 1."). One Job per building, one skill; the theme sets the Job's title and flavor, 0–2 wanted traits and its relic's wanted Style, while skill, slot count and output stay fixed.

| Building | Job (skill) | Slots (tiers) |
|---|---|---|
| Library | Scribe (Lore) | 4 (1–4) |
| Colosseum | Fighter (Athletics; captives only) | 3 (1–3) |
| Salon | Courtier (Roguery) | 3 (1–3) |
| Armory | Maintainer (Smithing) | 2 (1, 3) |
| Museum | Curator (Lore) | 2 (1, 3) |
| Garden | Gardener (Nature) | 1 (1) |
| Zoo | Keeper (Animal Handling) | 1 (1) |
| Guild Hall | Steward (Leadership) | 2 (1, 3) |

The Garden now needs its Gardener to work; the buildings that run with no worker are the War Room, the Dormitory, the Captive Quarters and the Library's Prestige unlock.

**Fewer Prestige slots** (designer, 2026-11-01: "ok i think in general tehs lots for prestige buildings should be less. i propose: library 2, colosseum 3, salon 2, armory 1, museum 1, garden 1, zoo 1, guild hall 1."). Slots: Library 2, Colosseum 3, Salon 2, Armory 1, Museum 1, Garden 1, Zoo 1, Guild Hall 1 (12 in all, replacing the table above). Claude's placement: the first slot at tier 1, a second at tier 3, the Colosseum's third at tier 2.

**The Magic Workshop splits into one workshop per magic** (designer, 2026-11-01: "btw with this \"one relic per building\" split, i think u need to split the magic workshop into individual workshops for each magic."). Claude's draft names, Jobs and toggles (each workshop makes one good, unlimited Job slots): **Icehouse** (Ice-binder, Frost: ice; Sawdust Packing (wood) T2, Salt Brine (salt) T4); **Chapel** (Priest, Holy: healing scrolls; Incense (herbs) T2, Holy Water (glassware) T3); **Dark Sanctum** (Warlock, Dark: obedience collars; Black Candles (oil) T2, Focus Gems (gems) T4); **Kiln** (Pyromancer, Fire: fire stones; Coal Bed (coal) T2, Bellows (iron tools) T3); **Storm Tower** (Stormcaller, Lightning: strong fertilizer; Lightning Rods (iron) T2, Copper Coils (steel tools) T3). The Magic Workshop's open name is settled by the split.

**The magic workshops are thin, endgame, and start at tier 2** (designer, 2026-11-01, on Claude's names and toggles: "dont design the toggles/tiers for this yet. anyways they probably start at tier 2, so no need tier 1s for this. its fine for this thin, they are really endgame products (tier 4 only)."). Their toggles and tiers wait; Claude's draft toggles are withdrawn. They open at tier 2 and make tier-4 goods only; being thin is fine.

**The magic workshops make generic essences** (designer, 2026-11-01: \"change the items produced by the workshops above to be more gneric, specifically, ice -> ice essence, fire -> fire essence, etc. for each, pick materials that make sense for those then propose to me what materials are to produce each essence.\"). Ice becomes frost essence, healing scrolls holy essence, obedience collars dark essence, fire stones fire essence, strong fertilizer lightning essence; every consumer (Steam room, Iced drinks, Ice Cellar, Medicine T4, Discipline T4, Rich Soil) now takes the essence. Claude's draft inputs, for the designer's ruling: frost essence from water + salt (brine); fire essence from stones + coal (keeps stones in use); holy essence from oil + honey (anointing oil, beeswax candles); dark essence from meat + herbs (blood and nightshade); lightning essence from iron + glassware (a charged jar).

**Essence inputs are hard goods** (designer, 2026-11-01, on Claude's draft inputs: \"holy should be sweets. frost is potion + water. dark is cage + ?. we want kinda harder items to make these\"). Holy essence from sweets; frost essence from potion + water; dark essence from cages + a second input. Claude's draft for the rest, for the designer's ruling: dark's second input is beasts (a caged beast); fire essence from spirits + stones; lightning essence from steel + gems.

**Dark, fire and lightning essence inputs** (designer, 2026-11-01: \"beasts already have cages. so just beasts + ?. spirits + stones is good. lightning iron + glassware was already good.\"). Dark essence from beasts + a second input (Claude's draft: ink, ritual writing); fire essence from spirits + stones; lightning essence from iron + glassware.

**Holy essence from sweets + oil** (designer, 2026-11-01: \"holy is sweets + oil\").

**Dark essence from beasts + ink** (designer, 2026-11-01: \"beasts + ink good\").

**Magic workshop names** (designer, 2026-11-01: \"holy change to Shrine. dark change to Ritual site. Lightning change to laboratory.\"). The Chapel is renamed the Shrine, the Dark Sanctum the Ritual Site, and the Storm Tower the Laboratory; the Icehouse and Kiln keep Claude's names.

**The Kiln is renamed the Incinerator** (designer, 2026-11-01: \"fire change to incinerator\").

**Each Morale need has one core building, unlocked at tier 1, that behaves like a Prestige building** (designer, 2026-11-01: \"previously entertainment concept was that it has one building per tier right? i think that was bad design. for the rest too because i think most buildings were unlocked at T2. instead, make it so for each of the 6 needs, the core building is always unlocked at T1. so it behaves the same as prestiges.\"). Entertainment's per-tier rooms (Den, Brawling Cage, Theatre) and the tier-2 room openings (Mess Hall, Tavern, Laundry, Infirmary) give way to one building per need, built at tier 1 and tiered up like a Prestige building; the old rooms become its upgrades. Job renames wait (designer: \"we'll rename jobs later\").

**Unlocking a need unlocks its core building first** (designer, 2026-11-01: \"so basicall unlocking the need via the Prestige research menu first will unlock the building first. eg before u unlock farm, u unlock mess hall first.\"). Clarified (designer, 2026-11-01: \"(in fact, farm and mess hall research \"tree\" should be unrelated. production research tree is in its own section (production) while the morale tree is different)\"): the Prestige research menu (D-0301) has separate sections. Morale holds each need's core building, unlocked with the need; Production holds the gatherers and workshops. The two trees are unrelated: the Mess Hall is no prerequisite for the Farm, nor the Farm for the Mess Hall.

**A need's goods are consumed only through its building** (designer, 2026-11-01: \"without the moral ebuilding, even if you have the goods the mercs just cant consume it\"). Without the need's core building, mercs cannot consume that need's goods, even when the goods are in stock.

**Every need good is a toggle bought as an upgrade; no tier cap** (designer, 2026-11-01, on Claude's draft that a building's tier caps its need: \"no. the resource that it can consume (toggleable) rule is always the same: u buy upgrade on that room to unlock the toggle.\"). Each good in a need's table is a toggle on the need's core building, unlocked by buying its upgrade at the good's need tier; the tier-1 goods come with the building. Claude's draft split (eaten goods in a basket, room goods as toggles) is rejected. The rooms that were need entries (Mess Hall, Tavern, Infirmary) are now the buildings; the Laundry entry becomes its Washing (water) toggle.

**Morale Jobs and Drink tier 3** (designer, 2026-11-01: \"bathhous attendant job should just b 1. doctor job set to one, rmb no unlimited for morales. doctor being thin is fine because later doctors can be used to heal injuries and the main way to do it, so players are already incentivized to have a doctor. remove herbal drinks and sweet drinks, probably should be combined to like uhh idk what the umbrella name for things like milk tea, boba tea, etc. entertainment comon room should have entertainer job x4 (performance) -- its main \"drawback\" is its heavy with workers, but it doesnt consume a lot of resources.\"). Morale Jobs always have a set max, never unlimited. Bathhouse Attendant: max 1. Infirmary Doctor: max 1 (Doctor stays thin; healing injuries already pulls players to keep one). Common Room Entertainer (Performance): max 4; the Common Room is heavy on workers and light on goods. Herbal drinks and sweet drinks merge into one Drink tier-3 good, named **tea** (designer: \"tea sounds good\"; Kitchen T3). Its recipe (designer, 2026-11-01: \"also it shoudl be herb + juice or herb + honey or herb + water + milk\"): herbs + juice, herbs + honey, or herbs + water + milk.

**Terror's dreads follow the Morale rule** (designer, 2026-11-01: \"so i think its the same thing. we want to move the \"building\" to first. so T1 for keep is captive yard. t1 for discpline is torture chamber. then t1 consumption for keep is water. T1 consuptionf ro dsicpline is rope.\"). Each dread has one core building at tier 1: Keep's is the Captives' Yard, Discipline's the Torture Chamber; every good is a toggle bought as an upgrade at its tier. Keep's tier-1 good is water (gruel leaves Keep tier 1); Discipline's is rope. Discipline's placeholder Upgrade and Relic slot rows are dropped (the relic slot is the global tier-2 upgrade).

**Gruel and leather in Terror** (designer, 2026-11-01: \"add gruel back to T2 in keep. change hides to leather for T2 discipline.\"). Gruel is a Keep tier-2 good; Discipline tier 2 takes leather instead of hides.

**Each dread is double a merc need** (designer, 2026-11-01, on Claude's question whether Keep's 5–6 goods per tier should be trimmed: \"we want this to be \"double\" the size of merc stuffs because it should give double the terror, since captives only have two need as opposted to merc 6\"). A dread has about twice a merc need's goods per tier and gives twice the Terror, since captives have two dreads to the mercs' six needs.

**Jewelry from gems + dye** (designer, 2026-11-01: \"jewelery should be gems + dye btw\").

**Captive Jobs** (designer, 2026-11-01, on Claude's draft to double Discipline's goods: \"nah instead, keep has zero workers. discipline have 4 merc slots.\"). The Captives' Yard has no Job. The Torture Chamber's Captive master Job has 4 slots, filled by mercs; Discipline keeps its 3 goods per tier and is heavy on workers instead. Claude's draft Discipline additions are rejected.

**Discipline has no tier-1 goods** (designer, 2026-11-01: \"move rope from T1 discipsline to T2, discpiline has no T1 needs. remove iron need from T2\"). Discipline tier 1 is the Torture Chamber alone; tier 2 is rope, meat and leather (iron is dropped).

**Effectiveness and the quest buildings' effects** (designer, 2026-11-01: \"no no. so we have a unified system for all buidlings right: a single number of EFFECTIVENESS, which then if it has worker will get multiplied by the worker or something?\" then \"for war room: it should not increase number of jobs offered, but rahter increase the \"quality\". inn same. training ground: need the trained merc to be on the \"Trainee\" job. so it has two job slots. same as training pit. market: no discounts. only increase quality of wares sold. forge: ok i think we should delete this building. instead, constructing the smity allows u to forge material into gear. forging material into gear should not require units because otherwise ull be incentivized to hoard until u find a good smith which is anoying\"). Every building has one Effectiveness number E (tiers, effectiveness upgrades, toggles, relic); output = E × workforce (Σ W of the staffed slots), or E alone without a Job; each card says what output does. **War Room:** output raises the quality of quests offered, not their number. **Inn:** output raises recruit quality, not their number. **Training Ground** and **Training Pit:** two Jobs, Trainer and Trainee; a merc (or captive) gains XP only while in the Trainee Job. **Market:** no discounts; output raises the quality of wares sold. **The Forge is deleted:** building the Smithy unlocks forging, which turns a material ticket into gear with no worker, so there is no reason to hoard materials for a good smith.

**Inn: one Recruiter** (designer, 2026-11-01: \"inn: one recruiter.\"). The Inn's Recruiter Job has max 1.

**Quest building slot counts** (designer, 2026-11-01, on Claude's draft counts: \"the rest looks good.\"). Market Trader max 1. Then (designer, 2026-11-01: \"i think it should be 1 trainer and 2 trainees for both\"): the Training Ground and the Training Pit each have Trainer max 1 and Trainee max 2.

**Quest buildings: KISS until v5 is done** (designer, 2026-11-01, on Claude's tier drafts: \"the benefits like harder quests etc just skip for now. stick to the important parts first. so for war room: just reward targeting. everything else just increase ffectiveness. if u want \"elite quests\" it should tie to effectiveness. dont have other metrics for now lets KISS until v5 is done. same as inn the \"role focus\" later after v5. same with the others. -- smithy is the same as the production smithy. -- now for consumption: war room should have no consumptions. remove all. -- inn: wood, beer, fine meal is good. training ground: parchment, practice weapons, steel tools. training pit: ropes, cages, beasts. market: linen, iron tools, glassware.\"). Specials are kept to the essentials; every other upgrade only raises effectiveness, and harder quests come from War Room effectiveness, not an unlock. **War Room:** reward targeting (T2) only; no consumption. **Inn:** wood T2, beer T3, fine meal T4. **Training Ground:** parchment T2, practice weapons T3, steel tools T4. **Training Pit:** rope T2, cages T3, beasts T4. **Market:** linen T2, iron tools T3, glassware T4; it sells every ticket kind from the start. Forging belongs to the production Smithy. Harder/elite quest unlocks, a second squad, the Inn's role focus, the Training Ground's skill focus and the Market's goods stall wait until after v5. Toggle names are Claude's.

**The Laundry gets a Job; the Mess Hall and Tavern do not** (designer, 2026-11-01: \"laundry should get one. rest no.\"). Claude's draft: Launderer (Crafting), max 1.

**Job names and every Morale building staffed** (designer, 2026-11-01: \"colosseum job should be gladiator. armory job should be quartermaster? pls pick a good name. ok morale for mess hall and tavern should add job each to make consistent.\"). The Colosseum's Job is Gladiator; the Armory's is Quartermaster (Claude keeps the designer's pick). The Mess Hall and Tavern get a Job each, so every Morale building has one (this replaces \"rest no\" and the earlier worker-free Morale rooms). Claude's draft: Mess Hall Cook (Cooking), Tavern Barkeep (Performance), max 1 each.

**Mess Hall Job: Server; Barkeep uses Lore** (designer, 2026-11-01: \"mess hall job should be server\", \"barkeep should be lore\").

**Tier progress needs a share of the Jobs filled, not everything** (designer, 2026-11-01: \"previously i rules something like \"to progrses to T2 u must have all T1 things done\" -- this should be re-ruled now that all of the need things have jobs. i think \"half\" is good enough. reason is becasue manpower will be the bottleneck now. so for example, T1 -> T2 for balancing purpose maybe 1/3 or half of the jobs filled. THen T2 -> T3 maybe 2/3. then 3 -> 4 is full or smth. its upt o balance r to decide these.\"). This replaces any earlier rule that a tier needs everything of the tier below done. Moving up a tier needs a share of the Jobs filled, rising by tier; manpower is the bottleneck now that every need building has a Job. The balancer sets the shares; the designer's starting guess: tier 1 → 2 about 1/3 to 1/2, 2 → 3 about 2/3, 3 → 4 about all. Clarified (designer, 2026-11-01, on Claude's question whether the gate is per building or company-wide: \"not that. the tiers are only there to help balancer. it DOESNT EXIST in the game actually\"): tiers are a balancing frame, not a game mechanic, so this is no gate the player meets. It is the balancer's assumption: when the company stands at a tier step, only that share of the Jobs is filled, because manpower is short. The reference roster (D-0302) budgets with it instead of assuming every Job of the tier below is staffed.

**Housing: rooms set the fort's caps** (designer, 2026-11-01: \"alright lets do dormitory and captive quarters next. so these are special: the key upgrades for each is adding rooms, which in turn add max merc / max captive slot for the entire fort.\"). The Dormitory's key upgrade is a room, each adding 1 to the fort's max mercs; the Captive Quarters' is a cell, each adding 1 to the fort's max captives. Each room and cell has one relic slot. Claude's draft, for the designer's ruling: no Job and no consumption; the Dormitory starts with 4 rooms (up to 6/10/14/18 by tier), the Captive Quarters with 2 cells (up to 3/6/9/12); room and cell prices rise with each one (balancer).

**Room relics are a housing upgrade; captives start around tier 2** (designer, 2026-11-01: \"each room should: allow relic (once a certain upgrade is unlocked in dorm/captive quarter, approximately Tier 2). (btw captives should only start from T2 i think? balancer decide later).\"). Rooms and cells get their relic slots from one upgrade in the Dormitory or Captive Quarters, around tier 2. Captives come into play around tier 2; the balancer decides.

**Housing has only slot upgrades** (designer, 2026-11-01: \"for now dormitory and captive quarters should not have any other upgrades. just slot count.\"). The Dormitory and Captive Quarters have no Job, no consumption and no effectiveness upgrades (an exception to D-0303's default); their upgrades are rooms or cells (the fort's caps) and the room-relic upgrade. The counts are the balancer's.

**Unlock order follows first use** (designer, 2026-11-01, on Claude's review that the Pasture, Mine, Workshop, Alchemy Lab, Kitchen and the Smithy's iron do nothing at tier 1 and the magic workshops' inputs are tier 3–4: \"(1) agree but thats basically just a prestige research \"tree\" unlock sequence or something. same for magic workshops.\"). A building comes in the research sequence around the tier its output is first used: the Pasture, Mine, Workshop, Alchemy Lab and Kitchen around tier 2, iron production around tier 3, the magic workshops around tier 4. This is the research tree's order, not a new rule.

**Production cards: one starting good, the rest yield upgrades; no math in design** (designer, 2026-11-01, on Claude's production cards: \"the \"better workers\" thing dont do that. its balancer job not yours. remove. same as any math related thing. it should be balancer job later. each new resource is a \"yeld\" upgrade right? for example farm starts with vegetable then can buy upgrade to do flax, correct?. the \"upgrade unlocks new stuffs\" thing pls remove. my concern is the same structure as the other buildings, i.e., workers names, then things to consume, if any, and special efecgs\"). Each production building starts with one good; every other good is a yield (or recipe) upgrade. Cards show the same structure as the other buildings: the Job, the goods consumed (toggles), and special effects. Formulas and worker math belong to the balancer, not the design cards.

**Production toggles** (designer, 2026-11-01: \"work yard inputs: boots, iron tools, fine boots. hunter lodge: rope, belt and clasps, cages. pasture: gruel (animal treats), salt, holy essence. Mine: oil, iron tools, steel tools. Workshop: parchment, iron tools, steel tools. Tailor: parchment, soap, steel tools. Smithy: stone, coal, fire essence. Alchemy: water, coal, glassware. Kitchen: wood, iron tools, frost essence\"; and \"the \"animals eat xxx\" is encoded in the recipes, e.g., it turns grain into meat\"). The goods each production building consumes: Farm water, fertilizer, lightning essence (unchanged); Work Yard boots, iron tools, fine boots; Hunter's Lodge rope, belts and clasps, cages; Pasture gruel (animal treats), salt, holy essence; Mine oil, iron tools, steel tools; Workshop parchment, iron tools, steel tools; Tailor parchment, soap, steel tools; Smithy stones, coal, fire essence; Alchemy Lab water, coal, glassware; Kitchen wood, iron tools, frost essence. The Pasture has no special: its feed is in its recipes (grain or vegetables into meat, milk and so on). Toggle names are Claude's.

**Production cards reviewed** (designer, 2026-11-01, after the tables of Job, starting good, yield upgrades, consumption and specials: \"ok update the artifact first.\"). The ten production cards are taken as reviewed: one starting good each, the yields Claude listed, the toggles the designer set, and the Smithy's forging as the only special. The Tailor uses Tailoring (designer: \"skill list have tailoring, it was added.\"; D-0298 added it on 2026-11-01). Claude's draft: the Laundry's Launderer uses Tailoring too.

**Strong fertilizer at the Laboratory** (designer, 2026-11-01: \"in laboratory add a recipe: ligthning essence + fertilizer = strong fertilizer. then change things that needs lightning essence into strong fertilizer.\"). The Laboratory also makes strong fertilizer from lightning essence + fertilizer; the Farm's and Garden's Rich Soil toggles consume strong fertilizer instead of lightning essence.

**Fish oil** (designer, 2026-11-01: \"make it so fish can also be turned to oil\", then \"oil should be flowers or fish only not flax\"). The Alchemy Lab makes oil from flowers or fish; flax no longer makes oil.

**Stones renamed stone** (designer, 2026-11-01: \"rename stones to stone\").

**Salt is made from stone at the Workshop** (designer, 2026-11-01: \"remove salt. add recipe stone -> salt (in workshop)\"). The Mine no longer yields salt; the Workshop makes salt from stone (a recipe upgrade).

**Fine clothes need gems** (designer, 2026-11-01: \"fine clothes should also need gems\"). Fine clothes: linen or wool, + dye + gems; then (designer: \"fine clothes shouldb e either linen + dye + gems + leather OR woold + dye + gems\") linen + dye + gems + leather, or wool + dye + gems. And (designer: \"fine boots also need dye\"): fine boots are leather + steel + rope + dye. And (designer: \"sweets also need dye\"): sweets are honey + bread + dairy products + dye.

**Fine meal renamed feast; one recipe** (designer, 2026-11-01: \"rename fine meal to feast. its requirement should be: meal + bread + dairy product instead of choice\"). Feast is meal + bread + dairy products (no alternatives); every use of fine meal (Food tier 4, the Salon's Banquet, the Inn's Fine Rooms) now takes feast.

**Towels removed** (designer, 2026-11-01: \"remove towels. use basic clothes in its place for hygiene\"). Towels leave the goods list (and the Tailor); Hygiene tier 2 takes basic clothes in their place. Keep tier 3 drops towels (it already has basic clothes at tier 2).

**Fine boots and belts and clasps recipes** (designer, 2026-11-01: \"fine boots should require: leather, belts and clasps, and dye instead. belt sand clasps should require leather, iron, and rope\"). Fine boots: leather + belts and clasps + dye. Belts and clasps: leather + iron + rope.

**Iron from iron ore + wood or coal** (designer, 2026-11-01: \"iron should be iron ore + wood\", then \"iron ore + wood OR iron ore + coal\").

**Tools need wooden handles** (designer, 2026-11-01: \"iron tools should be iron + splints, steel tools should be steel + splints. suggest new name for splints?\"). Iron tools: iron + splints; steel tools: steel + splints. Splints are renamed **planks** (designer: \"ok rename to planks\"); Medicine tier 2 keeps the label Splints and consumes planks. Practice weapons and games use planks in place of wood (designer: \"practice weapons should use plank\", \"games too\"): practice weapons are planks + rope; games are planks or parchment.

**Soap stays oil + flowers** (designer, 2026-11-01: \"soap should be oil + flowers or oil + herbs\", then \"WAIT undo that, oil + herbs is salve\"). Soap is oil + flowers at the Alchemy Lab; oil + herbs is salve.

**Meal takes three of four** (designer, 2026-11-01: \"meal should require three of: veggie, meat, fish, fruit\"). Meal is any three of vegetables, meat, fish and fruit.

**Dairy products renamed cheese** (designer, 2026-11-01: \"change dairy prouct to cheese\").

**Hair dye and the magicians' light show** (designer, 2026-11-01, on Claude's review of consumed goods: \"salve -> dye in hygienie is good. lightning essence in entertainment good.\"). Hygiene tier 4 takes hair dye (dye) in place of salve; Entertainment tier 4's Magicians consume lightning essence. Claude's other two swaps (honey scrub for Hygiene's cloaks, steel for the Armory's Refitting) are not taken.

**Each good has an approximate tier** (designer, 2026-11-01: \"ok all buildings now really done right? if so you can now tier the goods like before.\"). A good's tier is when it first comes into play: the lowest tier at which a need, dread, Prestige toggle or production toggle uses it, directly or through a good made from it (a balance frame; tiers are not in the game). T1 (6): vegetables, flax, herbs, wood, water, linen. T2 (22): grain, fruit, flowers, milk, meat, hides, fish, coal, woodenware, planks, rope, games, parchment, leather, basic clothes, boots, bandages, oil, soap, salve, juice, gruel. T3 (22): wool, honey, fertilizer, sand, iron ore, practice weapons, cloak, belts and clasps, iron, steel, iron tools, steel tools, glassware, cages, spirits, potion, meal, bread, cheese, tea, beer, wine. T4 (19): beasts, gems, stone, salt, fine clothes, fine boots, jewelry, dye, medicines, liqueur, ink, feast, sweets, the five essences, strong fertilizer. No recipe needs a later-tier input. The ledger holds these as GOOD_TIER, and its tier checks use them.

**Morale Job skills and the Torture Chamber's name** (designer, 2026-11-01: \"torture chamber name is fine. attendant doctor is good idea. server cooking good. alunderer tailoring good. captive timinig yea just ask balancer.\"). The Torture Chamber keeps its name. Bathhouse Attendant uses Doctor, Mess Hall Server Cooking, Laundry Launderer Tailoring. When captive content comes in (Captives' Yard, the Colosseum's Gladiators, the Training Pit) is the balancer's, now that captives arrive around tier 2.

**Building materials (Claude's draft, taken to show the tiers)** (designer, 2026-11-01: \"ok next: \"building materials\" -- things like stone, do we want to put earlier since they probably can be used as building cost for some?\", then \"first take the likely building materials then show me the tier distribution\"). Buildings cost goods and gold (D-0301); Claude's draft ladder of building materials: wood T1; planks and stone T2; iron T3; steel and glassware T4. Stone moves from tier 4 to tier 2 (the Mine yields it at tier 2, with coal). Whether every tier-N upgrade costs tier-N materials is open.

**Clay and pottery** (designer, 2026-11-01: \"ok i think i want u to add stone -> clay recipe, then clay -> pottery. then replace some of the needs with pottery -- in particular, beer and wine probably better with pottery than with woodenware. same as T4 food instead of stel tools maybe pottery\"). New goods: clay (from stone) and pottery (from clay), both about tier 3; The Workshop makes both (designer: \"its fine\"), under Crafting; no separate kiln. Beer is grain + pottery and wine is fruit + pottery (pottery replaces woodenware as the vessel); Food tier 4 takes pottery in place of steel tools (cutlery). Woodenware keeps Food tier 2, Drink tier 2 and Keep tier 3.

**Building materials are a rough guide, not a fixed rule** (designer, 2026-11-01: \"add clay to T3. btw make sure the ai understand these arent DEAD SET. for example, for upgrading laboratory at higher tiers you probably want glassworks. this is just for rough idea what the tier reqs look like\"). The ladder: wood T1; planks and stone T2; iron and clay T3; steel and glassware T4. It shows roughly what each tier's building costs look like. It is not a rule: each building's upgrades take whatever goods suit it (a Laboratory's upper tiers want glassware), and whoever sets costs (the balancer, or Claude later) picks per building.

**Last production drafts confirmed** (designer, 2026-11-01: \"(1) yes. (2) yes. (3) sure. -- wait u right lets do magic workshops now. room and cell count is balancer job.\"). The Alchemy Lab makes dye (flowers + salt); the Workshop makes rope from flax; the Training Pit keeps its name. Room and cell counts are the balancer's.

**Magic workshops have no toggles or upgrades** (designer, 2026-11-01, on Claude's draft toggles: \"i think just remove the consumes / upgrades for this. its a late game bulding that exclusively T4 goods only right?\"). The five magic workshops are late-game buildings that make tier-4 goods only: an unlimited Job on their magic skill, their essence, and nothing else (the Laboratory also keeps its strong fertilizer recipe, ruled earlier). Job names, Claude's (editable): Frostbinder (Icehouse), Priest (Shrine), Occultist (Ritual Site), Pyromancer (Incinerator), Artificer (Laboratory). Toggle names anywhere stay editable (designer: \"toggle name is whatever to edit\").

**The Comfort ladder is obsolete** (designer, 2026-11-01: \"comfort ladder is obsoolete i think? verify, then if so remove.\"). Claude verified it: Comfort is Morale (D-0298); the ladder's steps are the need tiers (each enough for Lv 9/14/18/20); new needs and goods unlock through Prestige, Anno-style. The item is removed from NOW.md, and D-0291's open \"Comfort ladder\" is answered here.

**Small points closed by Claude** (designer, 2026-11-01: "all the small points are up to u. unique bnus for salon/zoo is deferred for during playtesting and we got hit by a good idea."):
- **Magic workshop names:** Icehouse, Shrine, Ritual Site, Laboratory stand; the Incinerator is renamed the **Pyre** (fits the setting better).
- **Rope** stays a Workshop good (from flax); **soap and dye** stay Alchemy Lab goods.
- **Obedience collars** are dropped: no good uses them (Discipline runs on rope and the Torture Chamber).
- **The Salon's and the Zoo's unique bonuses** wait for playtesting.

## Consequences

- Open, Morale: whether captives have needs (Claude: no, only Terror); each need's goods (after Terror).
- Open, Prestige: tier 5 (postgame) for each building; the toggles' Prestige amounts (Balance).
- Open, Resource production and Quest buildings; material tiers (Claude: wood → stone → iron → a quest-only rare material); sub-buildings (Claude: none but the Dormitory); each building's upgrade tree and Fixed/Asked slot table (D-0299).

