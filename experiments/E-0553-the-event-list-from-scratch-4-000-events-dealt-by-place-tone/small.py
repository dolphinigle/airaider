"""The small news: events that surely follow from what happened, one line in the paper, a click opens the card (the designer, 2026-12-22, D-1103 point 2002:
"new deterministic events, e.g., "forge has been built", "xxx becomes lovers / friends / etc" ... shown in the newspaper in small news, clickable, when clicked the
image / event is shown"; "listing ALL minor events, what they should be. take inspiration from v5: anything on the newspaper currently and end of week things").
Read by plan.py. Each row: group, what, things x variations each, pictures a variation (2: a man and a woman where one unit is named; 4 for two units; else 1), its rarity
(the paper puts the rarest on top), ideas, a note. Reworked to the designer's rulings (point 2005)."""
import json
V5 = '/home/irvan/airaider/4/v5/src/engine/data/ledger.json'; D = json.load(open(V5))
START = ['Gate', 'Dormitory', 'Work Yard', 'War Room']; BIG = ['Inn', 'Warehouse', 'Prison', 'Embassy']
ALLB = [b['name'] for b in D['buildings']]; BUILT = [b for b in ALLB if b not in START + BIG]; MADE = [g['name'] for g in D['goods'] if not g.get('raw')]
SKILLS = 'Melee, Ranged, Magic, Spirit, Nature, Athletics, Cooking, Crafting, Tailoring, Mining, Artistry, Negotiation, Leadership, Intimidation, Lore, Smithing, Roguery, Animal Handling, Doctor, Alchemy, Survival'
S = []
def rows(P):
    PERS, BACK, DISP, FAC, PEO, FOES = P['PERS'], P['BACK'], P['DISP'], P['FAC'], P['PEO'], P['FOES']; RAID = 'bandits, slavers, rogue soldiers, tribal raiders, wild beasts'
    def small(cat, what, things, unit, each, tell, star, ideas, note=''):
        T = things.split(', ') if isinstance(things, str) else things if isinstance(things, list) else None; n = len(T) if T else things
        S.append(dict(cat=cat, what=what, names=T, unit=unit, count=n, each=each, total=n * each, versions=tell, texts=n * each * tell, star=star, ideas=ideas, note=note))
    U = "the unit's own"
    C = 'The fort grows'
    small(C, 'A new building stands', BUILT, 'buildings', 1, 1, '3★', ['Smithy: the smith lights the forge for the first time, and half the company is already waiting with blunt swords.', 'Bathhouse: nobody has had a hot bath since they joined us. The queue goes all the way round the yard.'], 'The Inn, Warehouse, Prison and Embassy have their bigger opening events. Four more stand from the start.')
    small(C, 'A building grows a step', ALLB, 'buildings', 3, 1, '1★, 2★, 3★ by the step', ['Infirmary to Surgery: the healer has a proper table now, with straps on it. Nobody wants to be the first on it.', 'Farm to Orchard Farm: the whole company goes out to plant the first apple trees.'])
    small(C, 'We make something for the first time', MADE, 'goods', 2, 1, "the good's tier, 1★ to 4★", ['Cheese: the first wheel is cut open at supper, and everybody gets a slice.', 'Armour: the first breastplate goes round the hall, and everyone wants to try it on.'])
    C = 'Between two units'
    small(C, 'The two that happen most', 'friends, rivals', 'turns', 8, 4, '2★', ['Friends: {A} and {B} came off the night watch together, and were still sitting at the gate talking when the sun came up.', 'Rivals: {A} and {B} both want to lead the squad. Now they race each other to every job in the fort.'])
    small(C, 'The other ties', 'good friends, best friends, sworn enemies, drifting apart, making peace, falling in love, engaged, the wedding, trouble, breaking up', 'turns', 5, 4, '1★ for trouble, up to 5★ for the wedding', ['Falling in love: {A} and {B} walked into the Mess Hall hand in hand, and the whole table went quiet.', 'Making peace: {A} carried {B} home from the quest on his back. They have not argued since.'])
    small(C, 'The rare ones', 'divorced, back together, lost family found, family in chains', 'turns', 3, 4, '2★ to 4★', ['Lost family found: {A} and {B} find out at supper that they have the same grandmother.'])
    C = 'People come and go'
    small(C, 'A merc joins, by what they were before', BACK, 'backgrounds', 1, 2, U, ['Farmer: {A} arrives with a hen under each arm, and asks where the fields are.', 'Knight: {A} rides in on a warhorse in full armour, and asks who will be looking after the horse.'], 'The game picks at random between this row and the next.')
    small(C, 'A merc joins, by people', PEO, 'peoples', 2, 2, U, ['Orc: the bed is far too short for {A}. The first night, {A} sleeps on the floor and is perfectly happy.', 'Wolfkin: {A} goes round the hall and sniffs everybody once, to know us all in the dark.'])
    small(C, 'Somebody rare joins (4★ or 5★)', 1, '', 6, 2, '4★, 5★', ['{A} beats our three best in the yard one after another, and only then asks about the pay.'])
    small(C, 'A captive agrees to join us as a merc', 1, '', 8, 2, U, ['The guard takes off the chains and hands {A} a sword. Everybody at supper keeps an eye on that sword.'])
    small(C, 'A captive becomes a thrall, by disposition', DISP, 'dispositions', 1, 2, U, ['Defiant: it takes four guards to close the collar on {A}, and {A} fights them to the very end.', 'Cheerful survivor: {A} gets the collar, looks round the quarters, and asks which blanket is free.'])
    small(C, 'We send a merc away', 1, '', 4, 2, U, ['{A} goes down the whole table shaking hands, and takes the longest with the cook.'])
    small(C, 'A merc walks out', 'no food, no drink', 'reasons', 1, 2, U, ['No food: {A} has gone hungry for weeks. This morning {A} packed, and walked out through the gate.'], 'Rare, so one is enough.')
    small(C, 'How an escape ended', 'brought back, got away for good', 'endings', 4, 2, U, ['Brought back: they found {A} asleep in a barn, two villages away.', 'Got away: the dogs lost the trail at the river. {A} is gone for good.'])
    C = 'One unit'
    small(C, 'A nickname for mastering a skill (level 20)', SKILLS, 'skills', 1, 2, '5★', ['Doctor: healers from three towns have come to stand behind {A} and watch. The nickname came from them.'])
    small(C, 'A nickname for a 5★ skill', SKILLS, 'skills', 1, 2, '4★', ['Melee: {A} beat the whole yard this morning, one after another. By supper everybody was using the new name.'])
    small(C, 'A nickname for 20 years with us', 1, '', 3, 2, '5★', ['The newest recruits ask {A} what the fort looked like in the beginning, and {A} is the only one who knows.'], 'It was 10 years.')
    small(C, 'Somebody comes home hurt', '2★, 3★, 4★, 5★', 'wound tiers', 3, 2, "the wound's own", ['2★: {A} comes home leaning on a friend, and says it is nothing.', '5★: the healer works on {A} all night, while two friends hold the lamps.'], 'A wound under 2★ uses the 2★ ones. The text never says which part of the body, so it fits every wound.')
    small(C, 'A wound has healed', 'arm, leg, head, face, chest', 'wounds', 2, 2, '1★', ['Leg: {A} throws the crutch on the fire, and runs once round the yard.'])
    C = 'Quests and raids'
    small(C, 'The quest we did last week, by location', 360, 'locations', 1, 0, '1★', ['The war camp in the woods: our squad went in before sunrise, while the camp was still asleep. They came out on the other side with the whole forest awake behind them.', 'The river crossing: our squad had to fight for every step of the ford, up to the waist in cold water.'], "No new pictures: it shows a random room background from that location, with our squad's sprites in front. The game adds whether we won or lost, so the text fits both. The text is about the whole place, never one room.")
    small(C, 'The first win at each difficulty', 'easy, medium, hard, nightmare', 'difficulties', 2, 1, '2★, 3★, 4★, 5★', ['Easy: nobody goes to bed. The squad has to tell the whole quest twice.'])
    small(C, 'The first time we beat each enemy', FOES, 'enemies', 1, 1, '3★', ['Dragons: it takes six of us to carry the skull home. It hangs over the gate now.', 'Slimes: the squad comes home barefoot. The slime ate their boots.'])
    small(C, 'The squad brings home something rare (4★ and 5★ only)', 'a relic, an item, a lootbox, news of a recruit', 'finds', 4, 1, "the find's own", ['A relic: the squad puts a wet, heavy bundle on the table, and nobody wants to be the one to open it.'])
    small(C, 'The raiders attack this week', RAID, 'raiders', 1, 1, '3★', ['Bandits: our scouts lie on the ridge and count their fires. It is the last night to stop them.'])
    small(C, 'We beat the raiders', RAID, 'raiders', 3, 1, '3★', ["Rogue soldiers: the squad rides home on the soldiers' own horses, with their banner on the saddle."])
    C = 'Side quests done'
    small(C, 'A merc or a thrall comes home from a loan, by the skill they were asked for', SKILLS, 'skills', 2, 2, '2★', ['Cooking: {A} cooked for a wedding all week, and comes home with a whole ham as thanks.', 'Doctor: {A} spent the week in a village where half the people had a fever. Every one of them is up again.'])
    small(C, 'We deliver the goods somebody needed, by who made them', "Farm, Pasture, Hunter's Lodge, Work Yard, Mine, Workshop, Tailor, Smithy, Alchemy Lab, Apothecary, Kitchen, Brewery, Shrine, Mage Tower, Scriptorium, Atelier", 'workplaces', 2, 1, '2★', ['Smithy: the buyer opens every crate, counts everything twice, finds nothing wrong, and pays.', 'Brewery: our barrels go down into the cellar of a new tavern, and the owner opens the first one before we have left.'], 'The game names the buyer and the goods.')
    small(C, 'A captive is handed over to a buyer', 1, '', 10, 2, "the captive's own", ['The buyer walks round {A} once, asks the guard two questions, and counts out the gold on the table.'], 'Only for a side quest. A plain sale stays out of the paper.')
    C = 'Our name and the factions'
    small(C, 'Our fame slips, but our name still holds (grace left)', 1, '', 3, 1, '2★', ['The innkeeper in the village still gives us the good table. But this week, for the first time, somebody asked who we are.'])
    small(C, 'Our fame drops a step (no grace left)', 1, '', 3, 1, '4★', ['The innkeeper has given our table to another company, and put their banner up on the wall where ours used to hang.'])
    small(C, 'A gift, again', FAC, 'factions', 3, 1, "the gift's own", ['Catfolk Bazaar: a caravan stops at our gate just long enough for a recruit to jump down.'])
    small(C, 'Favour falls under 10: no more work from them', FAC, 'factions', 1, 1, '2★', ['Northern Jarldom: the rider who always brings us their work goes past our gate without stopping.'])
    small(C, 'Favour is back over 10: they give us work again', FAC, 'factions', 1, 1, '2★', ['Northern Jarldom: the rider stops at our gate again, and stays for a beer.'], 'New. The very first time over 10 has its own bigger event.')
    small(C, 'Favour falls under −10 again: they may raid us', FAC, 'factions', 1, 1, '4★', ['Orc Horde: their warriors have painted our mark on a shield, and are using it to practise.'], 'New. The first time is a bigger event, one for each faction.')
    small(C, 'Favour is back over −10: the debt is settled', FAC, 'factions', 1, 1, '3★', ['Dragon Throne: a priest strikes our name out of the great book of debts, and bows to us for the first time.'])
    C = 'The year and the stores'
    small(C, 'Winter arrives, spring arrives', 'winter, spring', 'seasons', 10, 1, '3★ winter, 2★ spring', ['Winter: see "Moths in the Winter Coats" below.', 'Spring: see "The Hens Lay Again" below.'], 'The same number for both.')
    small(C, 'The new year', 1, '', 10, 1, '2★', ['See "Up Early This Year" below.'])
    small(C, 'Summer and autumn begin', 'summer, autumn', 'seasons', 5, 1, '1★', ['Autumn: the first cold morning. The blankets come out of the chests, and everyone wants the bed by the fire.'])
    small(C, 'A week without food or drink', 'food, drink', 'needs', 4, 1, '3★', ['Food: the cook boils the same bones for the third day, and nobody asks what is for supper.'])
    return S
PLAIN = [('Seen every week', 'The best fighter of the quest, gold earned, XP, ordinary level ups, a skill gaining a star, Morale going up or down.'), ('Something to fix', 'No Job, a building that made nothing, a stock running low, a unit that lost work levels, who is still in bed.'), ('Your own click', 'Things bought at the Market, new goods for sale there, a relic given to somebody, a finished lesson, a thrall or a captive sold.'), ('Told another way already', 'The moment of the week (it plays with the sprites in their room), a faction liking us more (the first times have their own events), a new fame step, a long event ending, a captive taken.')]
SHOWN = ['Halfway Through the Vows', 'The Bed at the Other End', 'Moths in the Winter Coats', 'Ice on the Well', 'The Hens Lay Again', 'Up Early This Year']
