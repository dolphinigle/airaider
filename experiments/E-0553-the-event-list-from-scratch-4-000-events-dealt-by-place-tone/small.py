"""The small news: events that surely follow from what happened, one line in the paper, a click opens the card (the designer, 2026-12-22, D-1103 point 2002:
"new deterministic events, e.g., "forge has been built", "xxx becomes lovers / friends / etc" ... shown in the newspaper in small news, clickable, when clicked the
image / event is shown"; "listing ALL minor events, what they should be. take inspiration from v5: anything on the newspaper currently and end of week things").
Read by plan.py. Each row: group, what, things x events each, tellings, where v5 says it today (paper / report / no), ideas, a note."""
import json
V5 = '/home/irvan/airaider/4/v5/src/engine/data/ledger.json'; D = json.load(open(V5))
START = ['Gate', 'Dormitory', 'Work Yard', 'War Room']; BIG = ['Inn', 'Warehouse', 'Prison', 'Embassy']
ALLB = [b['name'] for b in D['buildings']]; BUILT = [b for b in ALLB if b not in START + BIG]; MADE = [g['name'] for g in D['goods'] if not g.get('raw')]
SKILLS = 'Melee, Ranged, Magic, Spirit, Nature, Athletics, Cooking, Crafting, Tailoring, Mining, Artistry, Negotiation, Leadership, Intimidation, Lore, Smithing, Roguery, Animal Handling, Doctor, Alchemy, Survival'
S = []
def rows(P):
    PERS, BACK, DISP, FAC, PEO, FOES = P['PERS'], P['BACK'], P['DISP'], P['FAC'], P['PEO'], P['FOES']; RAID = 'bandits, slavers, rogue soldiers, tribal raiders, wild beasts'
    def small(cat, what, things, unit, each, tell, v5, ideas, note=''):
        T = things.split(', ') if isinstance(things, str) else things if isinstance(things, list) else None; n = len(T) if T else things
        S.append(dict(cat=cat, what=what, names=T, unit=unit, count=n, each=each, total=n * each, versions=tell, texts=n * each * tell, v5=v5, ideas=ideas, note=note))
    C = 'The fort grows'
    small(C, 'A new building stands', BUILT, 'buildings', 1, 2, 'week report', ['Smithy: the smith lights the forge for the first time, and half the company is already waiting with blunt swords.', 'Bathhouse: nobody has had a hot bath since they joined us. The queue goes all the way round the yard.'], 'The Inn, Warehouse, Prison and Embassy are not here: they have their bigger opening events. Four more stand from the start.')
    small(C, 'A building grows a step', ALLB, 'buildings', 3, 1, 'week report', ['Infirmary to Surgery: the healer has a proper table now, with straps on it. Nobody wants to be the first on it.', 'Farm to Orchard Farm: the whole company goes out to plant the first apple trees.'], 'v5 already has a name for every step: Tavern, Taproom, Alehouse, Grand Inn Bar.')
    small(C, 'We make something for the first time', MADE, 'goods', 1, 1, 'week report', ['Cheese: the first wheel is cut open at supper, and everybody gets a slice.', 'Armour: the first breastplate goes round the hall, and everyone wants to try it on.'])
    C = 'Between two units'
    small(C, 'The two that happen most', 'friends, rivals', 'turns', 8, 4, 'paper', ['Friends: {A} and {B} came off the night watch together, and were still sitting at the gate talking when the sun came up.', 'Rivals: {A} and {B} both want to lead the squad. Now they race each other to every job in the fort.'])
    small(C, 'The other ties', 'good friends, best friends, sworn enemies, drifting apart, making peace, falling in love, engaged, the wedding, trouble, breaking up', 'turns', 5, 4, 'paper', ['Falling in love: {A} and {B} walked into the Mess Hall hand in hand, and the whole table went quiet.', 'Making peace: {A} carried {B} home from the quest on his back. They have not argued since.'])
    small(C, 'The rare ones', 'divorced, back together, lost family found, family in chains', 'turns', 3, 4, 'paper', ['Lost family found: {A} and {B} find out at supper that they have the same grandmother.'], 'These three rows replace the 64 on the older list. A tie that happens more often gets more events.')
    C = 'People come and go'
    small(C, 'A merc joins, by what they were before', BACK, 'backgrounds', 1, 2, 'paper', ['Farmer: {A} arrives with a hen under each arm, and asks where the fields are.', 'Knight: {A} rides in on a warhorse in full armour, and asks who will be looking after the horse.'])
    small(C, 'A merc joins, by people', PEO, 'peoples', 2, 2, 'paper', ['Orc: the bed is far too short for {A}. The first night, {A} sleeps on the floor and is perfectly happy.', 'Wolfkin: {A} goes round the hall and sniffs everybody once, to know us all in the dark.'])
    small(C, 'Somebody rare joins (4★ or 5★)', 1, '', 6, 2, 'week report', ['{A} beats our three best in the yard one after another, and only then asks about the pay.'])
    small(C, 'A captive agrees to join us as a merc', 1, '', 8, 2, 'paper', ['The guard takes off the chains and hands {A} a sword. Everybody at supper keeps an eye on that sword.'], 'About the new merc, not the captive.')
    small(C, 'A captive becomes a thrall, by disposition', DISP, 'dispositions', 1, 2, 'paper', ['Defiant: it takes four guards to close the collar on {A}, and {A} fights them to the very end.', 'Cheerful survivor: {A} gets the collar, looks round the quarters, and asks which blanket is free.'], 'The first day as a thrall, not the capture.')
    small(C, 'A merc leaves', 'too long without food, too long without drink, sent away by us', 'reasons', 4, 2, 'paper', ['Without food: {A} has gone hungry for weeks. This morning {A} packed, and walked out through the gate.'])
    small(C, 'A thrall is sold', 1, '', 6, 2, 'week report', ["{A} climbs into the trader's wagon. The other thralls stop working and watch it go."])
    small(C, 'How an escape ended', 'brought back, got away for good', 'endings', 4, 2, 'paper', ['Brought back: they found {A} asleep in a barn, two villages away.', 'Got away: the dogs lost the trail at the river. {A} is gone for good.'], 'It follows the escape event.')
    small(C, 'A merc comes back from a loan', 1, '', 8, 2, 'week report', ['{A} comes home from the loan with a smoked ham, a present from the people there.'])
    C = 'One unit'
    small(C, 'A skill gains a star', SKILLS, 'skills', 3, 2, 'paper', ['Cooking: {A} made the stew today, and for once nobody left any in the bowl.', 'Smithing: {A} tests a new blade on an old one, and cuts it in two.'])
    small(C, 'A skill is mastered (level 20)', SKILLS, 'skills', 1, 2, 'the Chronicle', ['Doctor: healers from three towns have come to stand behind {A} and watch.'], 'v5 gives the unit a nickname for this. The card can show it.')
    small(C, 'Somebody comes home hurt', 'arm, leg, head, face, chest', 'wounds', 6, 2, 'week report', ['Leg, light: {A} comes home hopping, with an arm around a friend.', "Arm, terrible: the healer works on {A}'s arm all night, while two friends hold the lamps."], 'Two light, two bad and two terrible for each.')
    small(C, 'A wound has healed', 'arm, leg, head, face, chest', 'wounds', 2, 2, 'week report', ['Leg: {A} throws the crutch on the fire, and runs once round the yard.'])
    small(C, 'News from home', 'a good letter, a bad letter, homesick, an old comrade, worried for home', 'kinds', 2, 4, 'paper', ['A bad letter: see "The Flood Took the House" below.'], 'Moved here from the older list, not changed.')
    small(C, 'Years with us', 'one year or more, ten years', 'times', 4, 4, 'paper', ['One year: the cook remembers the day {A} joined, and saves {A} the best piece of the roast.', 'Ten years: the newest recruits ask {A} what the fort looked like in the beginning.'], 'The one-year events are moved here from the older list. The ten-year ones are new.')
    C = 'Quests and raids'
    small(C, 'Our first win, and the first at each difficulty', 'the very first, medium, hard, nightmare', 'firsts', 1, 2, 'the Chronicle', ['The very first: nobody goes to bed. The squad has to tell the whole quest twice.'])
    small(C, 'The first time we beat each enemy', FOES, 'enemies', 1, 2, 'not shown', ['Dragons: it takes six of us to carry the skull home. It hangs over the gate now.', 'Slimes: the squad comes home barefoot. The slime ate their boots.'], 'My own idea: v5 has no line for it. The player sees each once.')
    small(C, 'The squad brings home something rare', 'a relic, an item, a lootbox, news of a recruit', 'finds', 4, 2, 'week report', ['A relic: the squad puts a wet, heavy bundle on the table, and nobody wants to be the one to open it.'])
    small(C, 'The raiders attack this week', RAID, 'raiders', 1, 2, 'paper', ['Bandits: our scouts lie on the ridge and count their fires. It is the last night to stop them.'], 'The warning in the last week. It is shown out in the country, not at our gate.')
    small(C, 'We beat the raiders', RAID, 'raiders', 3, 2, 'not shown', ["Rogue soldiers: the squad rides home on the soldiers' own horses, with their banner on the saddle."], 'My own idea: today only a raid we lose gets an event.')
    small(C, 'A request is delivered', 1, '', 8, 2, 'week report', ['The buyer opens every crate and counts everything twice, finds nothing wrong, and pays.'])
    C = 'The factions'
    small(C, 'A conflict or an alliance ends', FAC, 'factions', 6, 1, 'paper', ['Orc Horde wins its war: the drums go on all night, and the warriors march home under the banners they took.', "Eastern Empire's trade alliance ends: the customs men are back on the bridge, and open every cart."], 'One for each of the 6 kinds. In a conflict it is the winner that we see. The older list only had how they start.')
    small(C, 'A gift, again', FAC, 'factions', 3, 1, 'paper', ['Catfolk Bazaar: a caravan stops at our gate just long enough for a recruit to jump down.'], 'The first gifts are in the older list. These are the ones that keep coming.')
    small(C, 'They stop giving us work', FAC, 'factions', 1, 2, 'paper', ['Northern Jarldom: the rider who always brings us their work goes past our gate without stopping.'])
    small(C, 'Our debt is settled', FAC, 'factions', 1, 4, 'paper', ['Dragon Throne: a priest strikes our name out of the great book of debts, and bows to us for the first time.'], 'Moved here from the older list, not changed.')
    C = 'The year and the stores'
    small(C, 'Spring returns, and the new year', 'spring returns, the new year', 'days', 10, 4, 'paper', ['Spring: see "The Hens Lay Again" below.'], 'Moved here from the older list, not changed. Winter stays a bigger event, because it stops the food.')
    small(C, 'Summer and autumn begin', 'summer, autumn', 'seasons', 5, 4, 'week report', ['Autumn: the first cold morning. The blankets come out of the chests, and everyone wants the bed by the fire.'])
    small(C, 'A week without food or drink', 'food, drink', 'needs', 4, 2, 'week report', ['Food: the cook boils the same bones for the third day, and nobody asks what is for supper.'])
    return S
PLAIN = [('Seen every week', 'A quest won or lost, the best fighter of the quest, gold earned, XP, ordinary level ups, Morale going up or down.'), ('Something to fix', 'No Job, a building that made nothing, a stock running low, a need not met, a unit that lost work levels, who is still in bed.'), ('Your own click', 'Things bought at the Market, new goods for sale there, a relic given to somebody, a finished lesson.'), ('About a captive', 'A captive taken, sold or handed over to a buyer. Your rule: the escape is the only event about captives.'), ('Told another way already', 'The moment of the week (it plays with the sprites in their room), a faction liking us more (the first times have their own events), a new fame step, a long event ending.')]
SHOWN = ['Halfway Through the Vows', 'The Bed at the Other End', 'The Flood Took the House', 'A Feast for One', 'One of the Veterans', 'A Sword of Her Own', 'The Hens Lay Again', 'Up Early This Year']
