"""Every trait of v6 and the one building where it gives +10% of its holder's own work (first suggestion, 2026-12-31). One source for sim.py and page.py."""
# key: v6 first name, later name, worker, skill
B = {'library':('Reading Room','Library','Librarian','Lore'),'arena':('Arena','Colosseum','Gladiator','Melee'),'parlor':('Parlor','Salon','Courtier','Roguery'),
'range':('Archery Range','Tournament Grounds','Marksman','Ranged'),'museum':('Exhibit Room','Museum','Archaeologist','Mining'),'garden':('Garden','Crystal Garden','Gardener','Nature'),
'pens':('Beast Pens','Menagerie','Keeper','Animal Handling'),'guild':('Guild Hall','Great Hall','Steward','Leadership'),'armory':('Weapon Room','Armory','Quartermaster','Smithing'),'dock':('Dock','Port','Shipwright','Crafting'),
'farm':('Farm','Farmstead','Farmer','Nature'),'pasture':('Pasture','Ranch','Herder','Animal Handling'),'hunter':('Hunter’s Hut','Hunter’s Lodge','Hunter','Survival'),'yard':('Work Yard','Supply Yard','Laborer','Athletics'),'quarry':('Quarry','Mine','Miner','Mining'),
'wood':('Woodshop','Workshop','Carpenter','Crafting'),'sewing':('Sewing Room','Tailor’s Shop','Tailor','Tailoring'),'smithy':('Smithy','Foundry','Smith','Smithing'),'alchemy':('Alchemy Lab','Laboratory','Alchemist','Alchemy'),
'herbs':('Herbalist','Apothecary','Apothecary','Doctor'),'cook':('Cookhouse','Kitchen','Cook','Cooking'),'brew':('Brewhouse','Brewery','Brewer','Roguery'),'shrine':('Shrine','Temple','Priest','Spirit'),
'mage':('Mage’s Study','Sanctum','Mage','Magic'),'scribe':('Scribe’s Room','Scriptorium','Scribe','Lore'),'studio':('Studio','Atelier','Artist','Artistry'),
'torture':('Torture Room','Torture Chamber','Torturer','Intimidation'),'whip':('Whipping Yard','Pillory Square','Punisher','Melee'),'guard':('Guard Post','Battlements','Overseer','Ranged'),
'obey':('Obedience Classroom','Obedience School','Handler','Intimidation'),'train':('Training Hall','War Academy','Trainer','any'),'envoy':('Envoy’s Office','Embassy','Envoy','Negotiation')}
CAT = [('Prestige','library arena parlor range museum garden pens guild armory dock'),('Gatherers','farm pasture hunter yard quarry'),('Workshops','wood sewing smithy alchemy herbs cook brew shrine mage scribe studio'),('Captives','torture whip guard obey'),('Other','train envoy')]
# (group, trait, building, why, what it does today)
T = []
def g(name, text):
    for l in text.strip().split('\n'):
        t, b, why, *now = [x.strip() for x in l.split('|')]; assert b in B, l; T.append((name, t, b, why, now[0] if now else ''))
g('Personality','''
Brave|quarry|First into the dark tunnel.|STR +1, DEX −1
Craven|hunter|Hears every twig snap.|DEX +1, STR −1
Calm|cook|Stays calm when ten pots boil over.|CON +1, STR −1
Wrathful|smithy|Takes it out on the anvil.|STR +1, CON −1
Humble|farm|No job is too muddy.|CON +1, CHA −1
Proud|studio|Signs every piece.|CHA +1, CON −1
Patient|farm|Never digs up a seed to look at it.|CON +1, DEX −1
Reckless|wood|Saws fast, and still has ten fingers.|DEX +1, CON −1
Gregarious|studio|Paints everybody they meet.|CHA +1, INT −1
Quiet|mage|Can study one spell all day.|INT +1, CHA −1
Kind|pasture|Animals trust them.|CHA +1, STR −1
Cruel|smithy|Likes to make things that hurt.|STR +1, CHA −1
Stubborn|quarry|The rock gives up first.|STR +1, INT −1
Fickle|alchemy|Always wants to try something new.|INT +1, STR −1
Zealous|yard|Works until they drop.|CON +1, INT −1
Cynical|herbs|Believes in no cure they haven’t tested.|INT +1, CON −1
Chaste|scribe|Nothing distracts them from the page.|INT +1, DEX −1
Lustful|sewing|Knows what looks good on a body.|DEX +1, INT −1
Honest|shrine|Means every prayer.|CHA +1, DEX −1
Deceitful|brew|Nobody knows what is really in the barrel.|DEX +1, CHA −1
Temperate|brew|Doesn’t drink the stock.|wage −20%, squad’s quest gold −5%
Greedy|alchemy|Is still trying to make gold.|wage +20%, squad’s quest gold +5%
Diligent|sewing|Never skips a stitch.|+10% work everywhere, Morale −1
Lazy|pasture|The animals do most of the work.|−10% work everywhere, Morale +1''')
g('Mood','''
Depressive|studio|Paints beautiful, sad pictures.|Morale −2
Pessimist|wood|Measures everything three times.|Morale −1
Optimist|hunter|Sure that something is in the next trap.|Morale +1
Sanguine|shrine|Gives everybody hope.|Morale +2''')
g('Mark','''
Sharp-eyed|range|Sees the target better than anybody.|critical hits +5%
Scarred|train|Every scar is a lesson.|nothing''')
g('Background','''
Soldier|guard|Stood guard for years.
Officer|obey|Used to being obeyed.
Knight|armory|Always cared for their own arms.
Mercenary|whip|Does the job and asks no questions.
Fighter|arena|This is their trade.
Outlaw|range|Lived by the bow in the woods.
Thief|brew|Knows how to smuggle a barrel.
Assassin|parlor|Hears everything, and nobody notices.
Jailer|torture|Has done this before.
Farmer|farm|This is their trade.
Hunter|hunter|This is their trade.
Beast Handler|pens|This is their trade.
Nomad|pasture|Moved with the herds all their life.
Traveler|museum|Knows where old things lie buried.
Sailor|dock|Knows what a ship needs.
Laborer|yard|This is their trade.
Freed Thrall|quarry|Swung a pick for years, now for themselves.
Smith|smithy|This is their trade.
Craftsman|wood|This is their trade.
Engineer|quarry|Knows how to hold up a tunnel.
Tailor|sewing|This is their trade.
Cook|cook|This is their trade.
Attendant|sewing|Mended the whole household’s clothes.
Merchant|envoy|Knows how to close a deal.
Scholar|library|This is their trade.
Scientist|alchemy|This is their trade.
Healer|herbs|This is their trade.
Apprentice|scribe|Has copied a hundred pages for a master.
Wizard|mage|This is their trade.
Witch|alchemy|Brought their own cauldron.
Priest|shrine|This is their trade.
Monk|train|Teaches body and mind.
Shaman|garden|Talks to the plants.
Noble|guild|Born to run a great hall.
Official|scribe|Has filled in every form there is.
Courtier|parlor|This is their trade.
Entertainer|pens|Teaches the animals tricks.
Artist|studio|This is their trade.''')
NONE = [('Body','Strong, Weak, Tough, Frail, Nimble, Clumsy, Clever, Dim, Handsome or Beautiful, Ugly, Tall, Short','Your call.'),('Race','Northern, Western, Eastern and Southern human, wolfkin, catfolk, elf, dragonkin, orc','Your call.'),('Fighting style','All 26, such as Polearm, Bow, Fire, Holy','Your call.'),('Orientation','Straight, Bisexual, Gay, Asexual','Who somebody loves shouldn’t make them better at a job.'),('The avatar','Your own merc','Has +2 Morale already, and gets the bonuses of all their other traits.')]
FIGHT = ['Melee','Ranged','Magic','Spirit']
ATTR = {**dict.fromkeys(['Melee','Mining','Intimidation','Smithing'],'STR'),**dict.fromkeys(['Ranged','Crafting','Tailoring','Survival','Roguery'],'DEX'),**dict.fromkeys(['Magic','Lore','Doctor','Alchemy'],'INT'),**dict.fromkeys(['Spirit','Artistry','Negotiation','Leadership','Animal Handling'],'CHA'),**dict.fromkeys(['Nature','Athletics','Cooking'],'CON')}
PROD = [b for c, ks in CAT if c in ('Gatherers', 'Workshops') for b in ks.split()]
# the designer, 2026-12-31: a personality's building always uses the attribute it raises; the personalities are spread across the production buildings (one or two each)
for g_, t, b, w, now in T:
    if g_ == 'Personality':
        a = ATTR.get(B[b][3]); up = [x[:3] for x in now.split(', ') if x[3:5] == ' +' and x[:3].isupper()]
        assert b in PROD and (not up or a in up), (t, B[b][0], a, now)
for b in PROD: assert 1 <= sum(t[2] == b and t[0] == 'Personality' for t in T) <= 2, b
for b in B: assert any(t[2] == b and t[0] == 'Background' for t in T), b
