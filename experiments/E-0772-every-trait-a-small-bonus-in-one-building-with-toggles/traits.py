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
Brave|arena|Never steps back in front of a crowd.|STR +1, DEX −1
Craven|guard|Hears every footstep in the dark.|DEX +1, STR −1
Calm|pens|Animals settle down around them.|CON +1, STR −1
Wrathful|whip|Puts their temper to use.|STR +1, CON −1
Humble|farm|No job is too muddy.|CON +1, CHA −1
Proud|armory|Nothing leaves their hands without a shine.|CHA +1, CON −1
Patient|garden|Can wait years for a tree.|CON +1, DEX −1
Reckless|alchemy|Tries the mixture nobody dared to.|DEX +1, CON −1
Gregarious|guild|Knows everybody by name.|CHA +1, INT −1
Quiet|library|Never has to be told to whisper.|INT +1, CHA −1
Kind|herbs|Asks where it hurts, and listens.|CHA +1, STR −1
Cruel|torture|Enjoys the work.|STR +1, CHA −1
Stubborn|quarry|The rock gives up first.|STR +1, INT −1
Fickle|sewing|Always wants to try a new style.|INT +1, STR −1
Zealous|shrine|Prays harder than anybody.|CON +1, INT −1
Cynical|obey|Falls for no excuse.|INT +1, CON −1
Chaste|scribe|Nothing distracts them from the page.|INT +1, DEX −1
Lustful|parlor|Flirts with every guest.|DEX +1, INT −1
Honest|envoy|Factions can trust what they say.|CHA +1, DEX −1
Deceitful|museum|Their fakes look better than the real thing.|DEX +1, CHA −1
Temperate|brew|Doesn’t drink the stock.|wage −20%, squad’s quest gold −5%
Greedy|museum|Can smell buried treasure.|wage +20%, squad’s quest gold +5%
Diligent|yard|First to start, last to leave.|+10% work everywhere, Morale −1
Lazy|pasture|The animals do most of the work.|−10% work everywhere, Morale +1''')
g('Mood','''
Depressive|studio|Paints beautiful, sad pictures.|Morale −2
Pessimist|wood|Measures everything three times.|Morale −1
Optimist|hunter|Sure that something is in the next trap.|Morale +1
Sanguine|cook|A happy cook makes a good soup.|Morale +2''')
g('Body','''
Strong|yard|Carries two loads at once.|STR +1
Weak|sewing|A needle weighs nothing.|STR −1
Tough|smithy|The heat doesn’t bother them.|CON +1
Frail|herbs|Has taken every medicine there is.|CON −1
Nimble|dock|Climbs a mast without a rope.|DEX +1
Clumsy|alchemy|Their best finds were accidents.|DEX −1
Clever|mage|Understands the spell the first time.|INT +1
Dim|pasture|Gets along well with cows.|INT −1
Handsome / Beautiful, also Very|parlor|Guests come back to see them.|CHA +1, Very: +2
Ugly, also Very|torture|One look and people start talking.|CHA −1, Very: −2
Tall|farm|Picks the high fruit without a ladder.|damage +5%, waits +5%
Short|quarry|Fits in the low tunnels.|damage −5%''')
g('Mark','''
Sharp-eyed|range|Sees the target better than anybody.|critical hits +5%
Scarred|train|Every scar is a lesson.|nothing''')
g('People','''
Northern human|brew|Grew up on mead.|nothing
Western human|armory|Comes from a land of knights and castles.|nothing
Eastern human|scribe|Learned fine brushwork early.|nothing
Southern human|dock|Grew up by the sea.|nothing
Wolfkin|hunter|Follows a trail by its smell.|DEX +1, INT −1
Catfolk|envoy|Charms everybody they meet.|CHA +1, CON −1
Elf|library|Reads the oldest books without help.|INT +1, STR −1
Dragonkin|smithy|At home beside a fire.|CON +1, DEX −1
Orc|arena|Loves a good fight.|STR +1, CHA −1''')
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
g('Fighting style','''
Two-handed heavy|wood|Swings an axe like nobody else.
Two-handed graceful|studio|Every stroke is beautiful.
Polearm|guard|Stands watch with a spear.
Weapon and shield|armory|Keeps both in perfect order.
Dual wield|whip|A whip in each hand.
Single weapon|arena|Fights a clean duel.
Unarmed|train|Can teach anybody, anywhere.
Natural weapons|hunter|Hunts with teeth and claws.
Beast form|pens|Speaks the animals’ language.
Bow|range|This is their weapon.
Crossbow|wood|Builds their own.
Throwing|parlor|Never loses at darts.
Firearm|quarry|Knows how to use powder.
Fire|smithy|Keeps the forge hot.
Frost|cook|Keeps the food fresh.
Lightning|dock|Calls the weather.
Dark|museum|Likes old bones and cursed things.
Elemental|mage|Knows a little of every element.
Blood|torture|Knows how much a body can take.
Fae|garden|Flowers open when they walk by.
Holy|shrine|This is their calling.
Nature|farm|Makes the crops grow.
Faith|obey|Preaches until people listen.
Draconic|guild|When they speak, the hall is silent.
Animal companion|pasture|Brings a good herding animal.
Unorthodox|brew|Brews from whatever is at hand.''')
NONE = [('Orientation','Straight, Bisexual, Gay, Asexual','Who somebody loves shouldn’t make them better at a job.'),('The avatar','Your own merc','Has +2 Morale already, and gets the bonuses of all their other traits.')]
STYLES = {'Melee':'Two-handed heavy,Two-handed graceful,Polearm,Weapon and shield,Dual wield,Single weapon,Unarmed,Natural weapons,Beast form,Unorthodox','Ranged':'Bow,Crossbow,Throwing,Firearm,Unorthodox','Magic':'Fire,Frost,Lightning,Dark,Elemental,Blood,Unorthodox','Spirit':'Fae,Holy,Nature,Faith,Draconic,Animal companion,Unorthodox'}
