"""The 18 jobs the designer ticked (jobs2/picks.json; shopkeeper 3/3): 31 mercs. ROUND=picks -> picks/cast.json"""
import os; os.environ['ROUND'] = 'picks'
from cast import *
# job | men | women | skills that suit it (words of the id) | how a player knows it | the kind of person
JOBS = [l.split('|') for l in r"""sculptor|2|2|artistry|crafting|smithing||a marble figure half out of its block, mallet and chisel, stone dust to the elbows, a kerchief or an apron over bare strong arms|dreamy, vain about the work, tender with stone, a perfectionist
valkyrie|0|4|holy|polearm|weapon-and-shield|lightning||a winged helmet, bright mail or a breastplate, a spear and a shining shield; she picks the bravest off the battlefield|proud, thunderous, merry, or stern; tall, powerful or curvy
drunken master|1|2|unarmed|melee-unorthodox||a big gourd of wine, red cheeks, a swaying stance that never misses|a cheerful scoundrel, a sleepy genius, a sly teaser
shopkeeper|3|3|negotiation|roguery|lore||an apron over good clothes, a counter with mixed goods, a price for everything; each keeps another kind of shop (a general store at a dungeon gate, potions, curiosities, used armour, lucky charms, provisions)|warm, stingy, mysterious, motherly, slick, bone idle
bullfighter|1|0|animal-handling|single-weapon|two-handed-graceful|athletics||a tight embroidered jacket, a red cape, a thin sword, all pride|vain, brave, graceful
belly dancer|0|1|artistry|athletics|dual-wield||coins on the hips, a bare midriff, flowing veils|teasing, joyful, sure of herself
geisha|0|1|artistry|negotiation|fan||a white-painted face, ornate hairpins, an elegant kimono, a three-stringed lute or a fan|composed, witty, all manners
tea ceremony master|1|0|artistry|cooking|lore||plain fine robes, a tea bowl and a bamboo whisk, perfect calm|serene, exacting, quietly funny
court hairdresser|0|1|artistry|tailoring|negotiation||combs, pins and hot irons in a belt, a towering jewelled hairdo of their own making|gossipy, bossy, stylish
blood knight|1|0|blood||dark red plate and a sword that glows deep red with stolen strength|menacing, noble, hungry for battle
papermaker|1|0|crafting||a wide pulp screen dripping over a vat, white sheets hung to dry, rolled sleeves|patient, neat, gentle
firefighter|0|1|elemental|frost|polearm|athletics||a soot-streaked coat, a bucket, a long hook, a helmet, water at their command|bold, tireless, loud
item appraiser|0|1|lore|negotiation||a loupe in one eye, white gloves, a tray of glowing rings and odd amulets|sharp, sceptical, dramatic about fakes
arithmetician|0|1|magic-unorthodox|elemental|lore||a big abacus with glowing beads, rings of light and counting rods that strike far-off foes|cool, exact, smug or absent-minded
card mage|1|0|magic-unorthodox|ranged-unorthodox|throwing||a fan of glowing cards, sleeves full of more, a gambler's smile|a dashing risk-taker
fake hero|1|0|roguery|negotiation|single-weapon|leadership||a splendid cape and spotless golden armour that has never seen a fight, a big pose, a monster head somebody else cut off|vain, charming, cowardly, adored
saddler|0|1|tailoring|crafting||a fine padded saddle on a wooden stand, an awl, waxed thread, strong hands|down-to-earth, proud, dry-humoured
man-at-arms|1|0|weapon-and-shield|single-weapon|polearm||a plain steel helmet, mail and a padded coat, an arming sword and a scuffed shield; the honest soldier of every castle|steady, weary, loyal""".split('\n')]
def parse(l): j, m, w, *s, look, kind_ = l; return dict(job=j, men=int(m), women=int(w), skills=[x for x in s if x], look=look, who=kind_)
JB = [parse(l) for l in JOBS]; pk = J(ROOT + '/jobs2/picks.json'); assert sorted(x['job'] for x in JB) == sorted(x.lower() for x in pk['one'] + pk['more']); BY = {x['job']: x for x in JB}
PL = [(x['job'], s) for x in JB for s in ['man'] * x['men'] + ['woman'] * x['women']]; assert len(PL) == 31, len(PL)
ROUNDS = ['', '/mercs', '/mercs2', '/dk', '/more', '/more2']; FIRST = [x for r in ROUNDS for x in J(f'{ROOT}{r}/cast.json')]; taken = {i for r in ROUNDS for f in glob.glob(f'{ROOT}{r}/rows/*.json') for i in J(f)} | {x['id'] for x in FIRST}
sh = {tuple(k) for o in O if o['occ'] in ('shapeshifter', 'dragon rider') for k in o['ids']}; hold = {tuple(k) for q in F.values() if q['classic'] >= 2 and q['n'] <= 14 for k in q['ids']}; WHY = {x['id']: x['why'] for x in J(ROOT + '/jobs2/list.json')['in']}
KEYS = {k[1]: k for k in R}; sk = lambda i: i.split('/')[1].rsplit('-', 1)[0]; fits = lambda i, x: sk(i) in x['skills']
ok = lambda k: kind(k) == 'merc' and not drawn(k) and k[1] not in taken and k not in sh and k not in hold and not (k[1].startswith('dragonkin-man') and 'crocodile' in json.dumps(R[k]))
M = [k for k in A if ok(k) and any(fits(k[1], x) and x['men' if '-man/' in k[1] else 'women'] for x in JB)]; M = [k for k in M if k[1] in WHY] + random.Random(5).sample([k for k in M if k[1] not in WHY], min(330, sum(k[1] not in WHY for k in M)))
if __name__ == '__main__':
    have = {}
    for x in JB: have[x['job']] = [R[k]['name'] + ': ' + R[k]['twist'] for k in R if kind(k) == 'merc' and re.search({'drunken master': 'drunken', 'card mage': 'card mage', 'sculptor': 'sculptor', 'valkyrie': 'valkyrie'}.get(x['job'], x['job']), R[k]['name'], re.I)]
    print(len(PL), 'places', len(M), 'mercs,', sum(k[1] in WHY for k in M), 'marked as repeated;', {j: len(v) for j, v in have.items() if v}, collections.Counter(sk(k[1]) for k in M), flush=True)
    SY = 'You cast a medieval-fantasy mercenary-company game: hundreds of finished characters, each with a body, a face, a temper and a skill that stay as they are. You find the people who ought to have been a certain classic job all along.'
    ln = lambda k: f"{k[1]} | {R[k]['name']} | {R[k]['archetypeFamily']} | {R[k]['body']} | {R[k]['twist'][:130]} | {R[k]['kit'][:70]} | {WHY.get(k[1], '')}"
    msg = 'THE JOBS: job | how a player knows it | the kind of person it can be | the skills that suit it\n' + '\n'.join(f"{x['job']} | {x['look']} | {x['who']} | {', '.join(x['skills'])}" for x in JB) + '\n\nTHE PLACES, in order: number | job | man or woman\n' + '\n'.join(f'{n} | {j} | {s}' for n, (j, s) in enumerate(PL)) + '\n\nWHO IS NEAR THESE JOBS ALREADY; each new one is clearly another person with another story, race and look:\n' + '\n'.join(f'{j} | {t}' for j, v in have.items() for t in v[:4]) + '\n\nTHE MERCS: id | name | temper family | body | who they are | what they carry | why their present trade can go (empty: nobody has judged it)\n' + '\n'.join(map(ln, M)) + '''

Cast one mercenary for each place. Choose the one who would make the player say "of course": their temper, body, people and skill already lean that way, so that only their trade, clothes and gear have to be told anew. The id shows race, gender and skill or fighting style, and that stays; take only people whose skill stands in the job's list.
- Prefer people whose last column says why their trade can go. Leave a person who is already special, funny or attractive as they are.
- The people of one job differ in race, temper and story, and the 31 places together spread over all nine peoples, no people more than five times. A job may go to any people when it makes a better person; a geisha and a tea ceremony master come from the east.
- Muscular men ("bara" or "hunk") in about half of the men's places; handsome, powerful or curvy women.
- Each has one clear reason of their own, warm, funny or proud, that follows from who they are and makes sense. Nothing odd only to be different.
Reply with one JSON object on ONE line for each place, in order: {"n": number, "job": "...", "id": "...", "why": "in 5 to 15 words, why this person", "becomes": "the new person in one plain sentence, 12 to 25 words, the way the 'who they are' lines are written"}.'''
    ids = {k[1] for k in M}
    def go():
        q = [json.loads(l) for l in P.ask(SY, msg, effort='medium', writes=False)[0].split('\n') if l.strip().startswith('{')]; assert len(q) == len(PL), len(q)
        b = [(x['id'], p) for x, p in zip(q, PL) if x['job'] != p[0] or x['id'] not in ids or x['id'].split('/')[0].split('-')[1] != p[1] or not fits(x['id'], BY[p[0]])]; assert not b, b; assert len({x['id'] for x in q}) == len(q), 'twice'; c = collections.Counter(x['id'].split('-')[0] for x in q); assert max(c.values()) <= 6, c; return q
    q = P.tries(go, 'cast picks'); [x.update(note=BY[x['job']]['look']) for x in q]; json.dump(q, open(ME + '/cast.json', 'w'), indent=0, ensure_ascii=False); [json.dump([], open(f'{ME}/{f}.json', 'w')) for f in ('trades', 'bells')]
    print(collections.Counter(x['id'].split('-')[0] for x in q), sum(x['id'] in WHY for x in q), 'from the repeated')
    for x in q: print(f"{x['job']} | {x['id']} | was {R[KEYS[x['id']]]['name']} [{R[KEYS[x['id']]]['body']}] | {x['becomes']} | {x['why']}")
