"""The two sample companies: 36 people in the middle of the game, and a late one that fills every workplace -> window.CO. Skill levels, who works where, who is away. python3 mock/people.py is called by assets.py"""
import json, re, glob
# id, race-gender, thrall, rarity 1-5, star of the best skill, skills (best first), place
M = '''ama southerner-woman 0 3 3 Nature:9,Cooking:3 farm
wren wolfkin-woman 0 2 2 Nature:6,Survival:5 farm
ursa orc-woman 1 1 1.5 Nature:5,Athletics:4 farm
oda easterner-man 0 2 2 Athletics:8,Mining:3 work-yard
torvi northerner-woman 1 2 2 Athletics:8,Nature:3 work-yard
rusk northerner-man 0 2 2.5 Survival:7,Athletics:5 hunter-s-lodge
sefa southerner-woman 0 3 3 Survival:8,Negotiation:6 hunter-s-lodge/away
suri elf-woman 0 2 2 Animal_Handling:6,Nature:5 pasture
kell southerner-man 0 2 1.5 Mining:13,Athletics:6 mine
dorn orc-man 1 2 2 Mining:8,Smithing:4 mine
rakh dragonkin-man 1 3 2.5 Mining:9,Intimidation:3 mine
hesk orc-man 0 4 4 Smithing:12,Mining:6 smithy
dagny northerner-woman 0 3 3 Smithing:10,Crafting:4 smithy
kesh southerner-man 0 2 2 Smithing:7,Athletics:6 smithy/away
gurda orc-woman 0 2 2.5 Cooking:8,Nature:4 kitchen
jaro catkin-man 1 1 1.5 Cooking:6,Roguery:3 kitchen
mirel westerner-woman 0 3 3 Tailoring:9,Artistry:5 tailor
nox catkin-man 0 3 3 Roguery:7,Negotiation:4 brewery
sylas elf-man 1 2 1 Lore:12,Artistry:4 scriptorium
bram westerner-man 0 1 1.5 Cooking:7,Athletics:4 mess-hall
yuna easterner-woman 0 4 4 Negotiation:12,Lore:5 tavern
lark catkin-woman 0 3 2.5 Artistry:8,Roguery:5 common-room
tilda westerner-woman 0 1 1.5 Athletics:5,Mining:5 dormitory
ilen elf-man 0 4 3.5 Doctor:9,Alchemy:5 infirmary
rurik wolfkin-man 0 2 2 Smithing:6,Survival:4 infirmary/bed
pavo easterner-man 0 1 2 Nature:8,Animal_Handling:3 garden
thea southerner-woman 0 3 3 Lore:10,Leadership:4 library
jorun northerner-woman 0 2 2 Mining:6,Nature:4 museum
marek westerner-man 0 5 4.5 Leadership:11,Negotiation:7 guild-hall/away
grisa westerner-woman 0 3 3 Intimidation:10,Roguery:4 torture-chamber
ulf northerner-man 0 2 2 Intimidation:7,Mining:2 torture-chamber
zorai dragonkin-man 0 3 3 Intimidation:8,Smithing:5 broker-s-hall
brannoc northerner-man 0 3 3 Smithing:9,Mining:7,Athletics:5
liss westerner-woman 0 2 2.5 Tailoring:5,Smithing:4
fenn wolfkin-man 1 1 1.5 Alchemy:4,Tailoring:3
vashti dragonkin-woman 0 2 2 Alchemy:7,Roguery:3'''
OPEN = {'farm': 1, 'smithy': 1, 'mine': 1, 'tailor': 1, 'pasture': 1, 'work-yard': 1, 'bathhouse': 1, 'infirmary': 0}  # free places
TIER = {'farm': 2, 'smithy': 2, 'mess-hall': 2, 'dormitory': 2, 'tavern': 2, 'mine': 2, 'gate': 2, 'library': 2, 'war-room': 1}
POOL = 'aldis berit cato delia edda falk greta hanno isolde jasper katla lorne maeve nils orla petra quill rhea stellan tamsin ulla viggo willa xanthe yorick zelda arlo birgit corin dessa eamon freya gorm hild ivar juna kasim leif mina noor osric pia roan signe tariq una vera wido ysolt adela basil cilla doran elske finn gilda hector ivo jorah kaisa leopold mirte nikola olin petronel ralf selma tibor ursel valko wenda yann zora agnes bjarke clement dorit egon frida gustav hanne ilse jarek kirsi ludo magda nestor odile piet rosalind sigurd tilde ulrich vilma waldo ylva zeno albin brida casper dinah ewald flora gunnar hedda ingo jutta zane anselm bettina conrad dagmar emeric fiora gareth helka imre janna kurt lysa milo nerys otto ragna soren tova udo vesna warin yrsa'.split()
RG = [f'{r}-{g}' for r in 'northerner westerner elf southerner orc easterner wolfkin dragonkin catkin'.split() for g in ('woman', 'man')]
FILE = lambda s, t: ('thrall-' if t else '') + ({'melee': 'two-handed-heavy', 'ranged': 'bow', 'magic': 'fire-magic', 'spirit': 'holy'}.get(s, s) if not t else s)
def company(B):
    U, S = {}, {k: [] for k in B if B[k]['skill']}
    for l in M.split('\n'):
        i, rg, t, r, st, sk, *p = l.split(); p, _, x = (p[0] if p else '').partition('/'); s = [[a.split(':')[0].replace('_', ' '), int(a.split(':')[1])] for a in sk.split(',')]
        U[i] = dict(n=i.title(), pic=f'{rg}/{FILE(s[0][0].lower().replace(" ", "-"), int(t))}', t=int(t), r=int(r), st=float(st), sk=s, away=int(x == 'away'), hurt=int(x == 'bed'))
        if p and x != 'bed': S[p].append(i)
    built = [k for k in S if S[k] or k in OPEN]
    mid = dict(tier={k: TIER.get(k, 1) for k in B}, seats={k: S[k] + [None] * OPEN.get(k, 0) for k in built}, beds={'infirmary': ['rurik', None]}, idle=[i for i in U if not any(i in v for v in S.values()) and i != 'rurik'])
    # late: every workplace, three or four in each of the makers, one in each post
    L, n = {}, 0; one = lambda k: B[k]['cat'] in ('Morale', 'Prestige') or k == 'embassy'
    two = {'training-ground': 2, 'training-pit': 2, 'broker-s-hall': 3, 'torture-chamber': 8}
    for q, k in enumerate(S):
        m = 1 if one(k) else two.get(k, 5); L[k] = []; T = {'armory': 3, 'colosseum': 2}.get(k, 4 - (q * 7 % 3 == 0))
        for j in range(m):
            if (q * 5 + j * 3) % 23 == 4 and m > 1: L[k].append(None); continue
            i = POOL[n % len(POOL)] + ('' if n < len(POOL) else '2'); t = int(B[k]['who'] == 'thrall' or B[k]['who'] == 'any' and (n * 5) % 7 < 2 and not one(k)); st = [2, 3, 3.5, 4, 5, 2.5][n % 6]; lv = 10 + (n * 7) % 7 + (st > 3) * 2; sl = B[k]['skill']; second = ['Nature', 'Athletics', 'Mining', 'Lore', 'Cooking', 'Roguery'][n % 6]
            U[i] = dict(n=re.sub('2$', '', i).title(), pic=f'{RG[(n * 5) % 18]}/{FILE(sl.lower().replace(" ", "-"), t)}', t=t, r=min(5, max(1, round(st))), st=st, sk=[[sl, lv]] + ([[second, 4 + n % 5]] if second != sl else []), away=int(n in (9, 31, 50)), hurt=0); L[k].append(i); n += 1
    # seven without a job, Brannoc with the smithy and the mine in hand
    spare = [('Brannoc', 'northerner-man', 0, 3, 3, [['Smithing', 15], ['Mining', 12], ['Athletics', 8]]), ('Liss', 'westerner-woman', 0, 2, 2.5, [['Tailoring', 12], ['Smithing', 7]]), ('Fenn', 'wolfkin-man', 1, 1, 1.5, [['Alchemy', 10], ['Tailoring', 5]]), ('Vashti', 'dragonkin-woman', 0, 2, 2, [['Alchemy', 13], ['Roguery', 6]]), ('Hodge', 'westerner-man', 1, 2, 2, [['Mining', 11], ['Athletics', 9]]), ('Ione', 'elf-woman', 0, 4, 4, [['Lore', 16], ['Spirit', 9]])]
    for nme, rg, t, r, st, sk in spare: U['z' + nme.lower()] = dict(n=nme, pic=f'{rg}/{FILE(sk[0][0].lower().replace(" ", "-"), t)}', t=t, r=r, st=st, sk=sk, away=0, hurt=0)
    late = dict(tier={k: {'armory': 3, 'colosseum': 2}.get(k, 4 if i % 3 else 3) for i, k in enumerate(B)}, seats=L, beds={'infirmary': [None, None]}, idle=['z' + x[0].lower() for x in spare])
    return U, dict(mid=mid, late=late)
