"""Every trait of v6 with all it does, from the settled rules: Units.md part 9 (attributes, wage, Morale, fights, the building), Relations.md part 10 (getting on, love), Captives.md part 9 (recovering). The flavor lines are Claude's. One source for build.py."""
import glob, sys, os
H = os.path.dirname(os.path.abspath(__file__)); R = H + '/../../../'
sys.path.insert(0, glob.glob(R + 'experiments/E-0772*')[0])
import traits as W   # B: buildings, T: trait -> building and why
WHERE = {t: (b, why) for _, t, b, why, _n in W.T}
# building -> its icon's name (E-0670), its carving (docs/img/concept-art/building-strips)
BI = dict(library=('Library', 'library'), arena=('Colosseum', 'colosseum'), parlor=('Salon', 'salon'), range=('Tournament Grounds', 'tournament'), museum=('Museum', 'museum'), garden=('Garden', 'garden'), pens=('Zoo', 'zoo'), guild=('Guild Hall', 'guildhall'), armory=('Armory', 'armory'), dock=('Port', 'port'), farm=('Farm', 'farm'), pasture=('Pasture', 'pasture'), hunter=("Hunter's Lodge", 'hunter'), yard=('Work Yard', 'workyard'), quarry=('Mine', 'mine'), wood=('Workshop', 'workshop'), sewing=('Tailor', 'tailor'), smithy=('Smithy', 'smithy'), alchemy=('Alchemy Lab', 'alchemy'), herbs=('Apothecary', 'apothecary'), cook=('Kitchen', 'kitchen'), brew=('Brewery', 'brewery'), shrine=('Shrine', 'shrine'), mage=('Mage Tower', 'magetower'), scribe=('Scriptorium', 'scriptorium'), studio=('Atelier', 'atelier'), torture=('Torture Chamber', 'torture'), whip=('Pillory Hall', 'pillory'), guard=('Watchtower', 'watchtower'), obey=('Captive Classroom', 'captiveyard'), train=('Training Ground', 'training'), envoy=('Embassy', 'embassy'))
AT = dict(STR='Strength', DEX='Dexterity', INT='Intelligence', CHA='Charisma', CON='Constitution')
PAIRS = 'Brave Craven,Calm Wrathful,Humble Proud,Patient Reckless,Gregarious Quiet,Kind Cruel,Stubborn Fickle,Zealous Cynical,Chaste Lustful,Honest Deceitful,Temperate Greedy,Diligent Lazy,Strong Weak,Tough Frail,Nimble Clumsy,Clever Dim,Tall Short'
OPP = {}
for p in PAIRS.split(','): a, b = p.split(); OPP[a] = b; OPP[b] = a
F = {}; KIND = {}; ORDER = []
def kind(name, text):
    ORDER.append([name, []])
    for l in text.strip().split('\n'):
        t, f = [x.strip() for x in l.split('|')]; KIND[t] = name; F[t] = f; ORDER[-1][1].append(t)
kind('Personality', '''Brave | Runs toward trouble, not away from it
Craven | Always knows the fastest way out
Calm | Hard to upset, even on the worst days
Wrathful | Quick to shout, slow to forgive
Humble | Never brags, even when they could
Proud | Knows their worth, and tells everybody
Patient | In no hurry, ever
Reckless | Jumps first and looks later
Gregarious | Loves company, the more the better
Quiet | Says little and hears everything
Kind | Shares their last piece of bread
Cruel | Likes to see others squirm
Stubborn | Never changes their mind
Fickle | Wants one thing today, another tomorrow
Zealous | Believes in it with all their heart
Cynical | Expects the worst, and is often right
Chaste | Has no eyes for romance
Lustful | Has eyes for nearly everybody
Honest | Tells the truth, even when it hurts
Deceitful | Lies as easily as they breathe
Temperate | Needs little and wastes nothing
Greedy | Never has enough gold
Diligent | First to start, last to stop
Lazy | Never stands when they can sit''')
kind('Background', '''Soldier | Marched in the ranks, or stood guard
Officer | Led troops, and still sounds like it
Knight | Swore an oath, and may have kept it
Mercenary | Fought for whoever paid
Fighter | Fought for sport, fame and applause
Outlaw | Lived by force, outside the law
Thief | Lived by quick fingers and tricks
Assassin | Killed or spied in secret
Jailer | Kept others behind bars
Farmer | Grew food from the land
Hunter | Caught prey on land, in water, or worse
Beast Handler | Lived with animals, big and small
Nomad | Never slept long in one place
Traveler | Has seen more roads than anybody
Sailor | Lived on ships and in harbors
Laborer | Dug, hauled and carried for a living
Freed Thrall | Wore chains once, and got rid of them
Smith | Worked metal at the forge
Craftsman | Made useful things with their hands
Engineer | Built machines, bridges and traps
Tailor | Made clothes for rich and poor
Cook | Fed hungry people for a living
Attendant | Served in somebody else’s house
Merchant | Bought cheap and sold dear
Scholar | Lived among books
Scientist | Tested everything, and wrote it down
Healer | Looked after the sick and wounded
Apprentice | Still learning from a master
Wizard | Studied magic for years
Witch | Learned magic far from any school
Priest | Served a god
Monk | Lived by strict rules, far from the world
Shaman | Spoke with the spirits for their tribe
Noble | Born with a title
Official | Ran an office for somebody important
Courtier | Lived by charm at a rich court
Entertainer | Sang, danced or joked for a crowd
Artist | Lived for their art''')
kind('Body', '''Strong | Lifts what others can’t
Weak | Struggles with a full bucket
Tough | Shrugs off cold and bruises
Frail | Catches every cold
Nimble | Light on their feet
Clumsy | Trips over nothing
Clever | Learns everything fast
Dim | Needs things explained twice
Handsome | A good-looking man
Beautiful | A good-looking woman
Very Handsome | Turns every head in the room
Very Beautiful | Turns every head in the room
Ugly | Not much to look at
Very Ugly | Scares small dogs
Tall | Has to duck under every door
Short | Can’t reach the top shelf''')
kind('Mark', '''Sharp-eyed | Sees a coin at the far end of a field
Scarred | Every scar has a story''')
kind('Mood', '''Depressive | Finds little joy in anything
Pessimist | Sure that it will rain
Optimist | Sure that the sun will come out
Sanguine | Nothing gets them down''')
kind('People', '''Northern human | From the cold north, snow and all
Western human | From the lands of castles and kings
Eastern human | From the great empire in the east
Southern human | From warm coasts, deserts and islands
Wolfkin | Wolf ears, a tail and a good nose
Catfolk | Cat ears, a tail and nine lives
Elf | Pointed ears and a very long life
Dragonkin | Horns, scales and a dragon’s blood
Orc | Green skin, tusks and big muscles''')
STY = {'Melee': '''Two-handed, heavy | Great axes and hammers, swung with full force
Two-handed, graceful | Long blades that move like a dance
Polearm | Spears and halberds that keep foes away
Weapon and shield | A shield in one hand, a weapon in the other
Dual wield | A weapon in each hand
Single weapon | One good blade is enough
Unarmed | Fists and feet, nothing else
Natural weapons | Fights with claws, teeth and tail
Beast form | Turns into a beast to fight''', 'Ranged': '''Bow | Arrows from far away
Crossbow | Slow to load, hits hard
Throwing | Knives, axes, whatever flies
Firearm | Loud, smoky and very effective''', 'Magic': '''Fire | Burns everything in sight
Frost | Ice, snow and frozen feet
Lightning | One bright flash and it’s over
Dark | Shadows, curses and worse
Elemental | Earth, wind and water obey
Blood | Pays for every spell in blood''', 'Spirit': '''Fae | Tricks learned from the fairies
Holy | Light sent from above
Nature | Roots, thorns and swarms of bees
Faith | Prayers that hit surprisingly hard
Draconic | Calls on the power of dragons
Animal companion | Never fights without their animal''', '': 'Unorthodox | Nobody knows what they’ll do next'}
SK = {}
for s, x in STY.items():
    for l in x.split('\n'): SK[l.split(' | ')[0]] = s
kind('Fighting style', '\n'.join(STY.values()))
kind('Orientation', '''Straight | Falls for the other sex
Bisexual | Falls for women and men
Gay | Falls for their own sex
Asexual | Rarely falls for anybody''')
kind('Yourself', 'Avatar | This one is you')
# ---- what each does. A row: icon, title, small words, value, 1 good / -1 bad / 0 neither
SHIFT = {t: now for g, t, b, w, now in W.T if g == 'Personality'}
SHIFT.update({'Strong': 'STR +1', 'Weak': 'STR −1', 'Tough': 'CON +1', 'Frail': 'CON −1', 'Nimble': 'DEX +1', 'Clumsy': 'DEX −1', 'Clever': 'INT +1', 'Dim': 'INT −1', 'Handsome': 'CHA +1', 'Beautiful': 'CHA +1', 'Very Handsome': 'CHA +2', 'Very Beautiful': 'CHA +2', 'Ugly': 'CHA −1', 'Very Ugly': 'CHA −2',
 'Wolfkin': 'DEX +1, INT −1', 'Catfolk': 'CHA +1, CON −1', 'Elf': 'INT +1, STR −1', 'Dragonkin': 'CON +1, DEX −1', 'Orc': 'STR +1, CHA −1'})
gd = lambda v: 1 if v[0] == '+' else -1
MOR = dict(Depressive=-10, Pessimist=-5, Optimist=5, Sanguine=10, Diligent=-5, Lazy=5, Avatar=10)
pc = lambda n: f'+{n}%' if n > 0 else f'−{-n}%'
WEEKS = dict(Stubborn=(50, 50), Fickle=(-50, -50), Proud=(25, 50), Humble=(-25, -50), Zealous=(25, 25), Cynical=(-25, -25))
LOST = dict(Lazy=50, Diligent=-50, Deceitful=25, Honest=-25, Reckless=25, Patient=-25)
MOOD = dict(Wrathful=(50, 25), Calm=(-50, -25), Craven=(25, -50), Brave=(-25, 50), Cruel=(25, 25), Kind=(-25, -25))
LOOK = {'Handsome': 10, 'Beautiful': 10, 'Very Handsome': 20, 'Very Beautiful': 20, 'Ugly': -10, 'Very Ugly': -20}
BREAK = dict(Fickle=50, Wrathful=50, Lustful=50, Deceitful=50, Patient=-33, Calm=-33, Honest=-33, Chaste=-33)
def rows(t):
    o = []; add = lambda sec, *r: (o.append([sec, [list(r)]]) if not o or o[-1][0] != sec else o[-1][1].append(list(r)))
    k = KIND[t]
    for s in [x for x in SHIFT.get(t, '').split(', ') if x[:3] in AT]: add('Attributes', 'at-' + s[:3].lower(), AT[s[:3]], '', s[4:], gd(s[4:]))
    if t in ('Diligent', 'Lazy'): v = '+10%' if t == 'Diligent' else '−10%'; add('Work', 'work', 'Every job', '', v, gd(v))
    if t in WHERE: b, why = WHERE[t]; add('Work', 'b-' + b, W.B[b][0], '' if why == 'This is their trade.' else why, '+10%', 1, 'b')
    if t in MOR: add('Morale and gold', 'morale', 'Morale', 'of what their next level needs', pc(MOR[t]), gd(pc(MOR[t])))
    if t == 'Temperate': add('Morale and gold', 'wage', 'Wage', '', '−20%', 1); add('Morale and gold', 'gold', 'Gold from quests', 'for the whole squad', '−5%', -1)
    if t == 'Greedy': add('Morale and gold', 'wage', 'Wage', '', '+20%', -1); add('Morale and gold', 'gold', 'Gold from quests', 'for the whole squad', '+5%', 1)
    if t == 'Avatar': add('Morale and gold', 'wage', 'Wage', '', 'none', 1); add('In the company', 'merc', 'Never leaves', 'and can’t be sent away', '', 0); add('In the company', 'lovers', 'Marries only when you say so', '', '', 0)
    if t == 'Tall': add('In a fight', 'damage', 'Damage', '', '+5%', 1); add('In a fight', 'weeks', 'Wait between attacks', '', '+5%', -1)
    if t == 'Short': add('In a fight', 'damage', 'Damage', '', '−5%', -1)
    if t == 'Sharp-eyed': add('In a fight', 'crit', 'Critical hits', '', '+5%', 1)
    if k == 'Fighting style': s = SK[t]; add('In a fight', 'sk-' + s.lower() if s else 'damage', f'A style of {s}' if s else 'A style of every fighting skill', 'how they fight; no bonus', '', 0)
    if t == 'Scarred': add('In a fight', 'damage', 'No effect', 'only looks', '', 0)
    if t == 'Kind': add('With others', 'friends', 'Everybody likes them more', '', '+5', 1)
    if t == 'Cruel': add('With others', 'rivals', 'Everybody likes them less', '', '−5', -1)
    if t in LOOK: v = f'{LOOK[t]:+d}'.replace('-', '−'); add('With others', 'lovers', 'Liked ' + ('more' if LOOK[t] > 0 else 'less'), 'by everybody who could fall for them', v, gd(v))
    if t == 'Lustful': add('With others', 'lovers', 'Falls in love', '', '2 × as often', 0)
    if t == 'Chaste': add('With others', 'lovers', 'Falls in love', '', '¼ as often', 0)
    if t == 'Asexual': add('With others', 'lovers', 'Falls in love', '', '⅒ as often', 0)
    if t in ('Straight', 'Gay', 'Bisexual'): add('With others', 'lovers', 'Falls in love with', '', {'Straight': 'the other sex', 'Gay': 'their own sex', 'Bisexual': 'women and men'}[t], 0)
    if t in BREAK: add('With others', 'broke', 'Breaks up', '', f'{abs(BREAK[t])}% ' + ('more' if BREAK[t] > 0 else 'less') + ' often', -gd(pc(BREAK[t])))
    if k == 'Personality': add('With others', 'friends', 'Gets on with', '', '', 0, 't', t); add('With others', 'rivals', 'Clashes with', '', '', 0, 't', OPP[t])
    if k in ('Background', 'People'): add('With others', 'friends', 'Gets on a little better with', '', '', 0, 't', t)
    two = lambda a, b: [[pc(a), -gd(pc(a))], [pc(b), -gd(pc(b))]]
    if t in WEEKS: add('Won over or made a thrall', 'weeks', 'Weeks to recover', '', two(*WEEKS[t]), 0, '2')
    if t in LOST: add('Won over or made a thrall', 'work', 'Work lost', 'at first', two(LOST[t], LOST[t]), 0, '2')
    if t in MOOD: add('Won over or made a thrall', 'morale', 'Morale or Terror lost', 'at first', two(*MOOD[t]), 0, '2')
    return o
ALL = {t: dict(k=KIND[t], f=F[t], b=WHERE[t][0] if t in WHERE else '', o=OPP.get(t, ''), R=rows(t)) for t in KIND}
if __name__ == '__main__':
    print(len(ALL), 'traits;', max((sum(len(s[1]) for s in x['R']), t) for t, x in ALL.items()), [t for t, x in ALL.items() if not x['R']])
    assert set(WHERE) == {t for t in KIND if KIND[t] in ('Personality', 'Background')}
