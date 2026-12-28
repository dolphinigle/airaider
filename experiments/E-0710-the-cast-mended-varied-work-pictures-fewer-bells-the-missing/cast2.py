"""The second casting (the designer, points 3275 and 3276): every new job has a merc too, a man and a woman where it suits. ROUND=mercs python3 -B cast2.py -> mercs/cast.json"""
import os; os.environ['ROUND'] = 'mercs'
import cast as C0
from cast import *
SAY = {w[0]: w for w in WANT}; FIRST = J(ROOT + '/cast.json'); G = collections.defaultdict(set)
for x in FIRST:
    if '/thrall-' not in x['id']: G[x['job']].add(x['id'].split('/')[0].split('-')[1])
WOMEN = {'witch', 'valkyrie', 'amazon', 'shrine maiden'}; NOT = {'werewolf'}; NEED = []
for w in WANT:
    j = w[0]
    if j in NOT: continue
    for s in ('woman',) if j in WOMEN else ('man', 'woman'):
        if s not in G[j]: NEED.append((j, s))
taken = {i for f in glob.glob(ROOT + '/rows/*.json') for i in J(f)}
free, _ = pool(); sh = {tuple(k) for o in O if o['occ'] in ('shapeshifter', 'dragon rider') for k in o['ids']}; hold = {tuple(k) for q in F.values() if q['classic'] >= 1 and q['n'] <= 14 for k in q['ids']}
M = [k for k in A if kind(k) == 'merc' and not drawn(k) and k[1] not in taken and k not in sh and k not in hold and not (k[1].startswith('dragonkin-man') and 'crocodile' in json.dumps(R[k]))]
jobs = {'lore', 'leadership', 'negotiation', 'roguery', 'intimidation', 'survival', 'alchemy', 'faith'}
reaps = lambda k: k[1].split('/')[0] in ('catkin-man', 'wolfkin-man') and R[k]['body'] == 'bara' and re.search('two-handed|polearm', k[1])
L = [k for k in M if trade(k) in BUILD or trade(k) in jobs]; random.Random(22).shuffle(L); L = [k for k in L if reaps(k)] + [k for k in L if not reaps(k)][:1100]
if __name__ == '__main__':
    print(len(NEED), 'places', len(M), 'mercs can change', len(L), 'read', sum(map(bool, map(reaps, L))), 'reapers possible', flush=True)
    SY = 'You cast a medieval-fantasy mercenary-company game: hundreds of finished mercenaries, each with a body, a face, a temper and a skill that stay as they are. You find the people who ought to have been a classic role-playing-game job all along.'
    ln = lambda k: f"{k[1]} | {R[k]['name']} | {R[k]['archetypeFamily']} | {R[k]['body']} | {R[k]['twist'][:120]} | {R[k]['kit'][:70]}"
    msg = 'THE PLACES: job | man or woman | how a player knows it | the kind of person it usually is\n' + '\n'.join(f'{j} | {s} | {SAY[j][2]} | {SAY[j][3]}' for j, s in NEED) + '\n\nWHO HAS THESE JOBS ALREADY (mercs and captives); the new ones differ clearly from them in race, temper or look:\n' + '\n'.join(f"{x['job']} | {x['id']} | {x['becomes']}" for x in FIRST) + '\n\nTHE MERCS: id | name | temper family | body | who they are | what they carry\n' + '\n'.join(map(ln, L)) + '''\n\nCast a mercenary for each place. Choose the one person who would make the player say "of course": their temper, body, people and fighting style already lean that way, so that only their trade, clothes and gear have to be told anew. The id shows race, gender and fighting style or work skill, and the style stays: a person with a bow can become an arcane archer, never a reaper with a scythe.
- The male reaper is a huge, muscular ("bara") furry man, a catkin or a wolfkin, with a polearm or a two-handed weapon. The female reaper has a scythe too: polearm or two-handed.
- Every place marked with a job that no mercenary has yet must be filled by at least one of the two. The other places: leave one empty rather than force somebody who does not suit.
- Spread the races: the new people together look like the whole cast. The people of one job differ from each other in race and temper. Muscular men, curvy women and handsome or pretty faces are what players love, where the job allows it.
- Prefer people whose present trade is the most ordinary or the most repeated; leave a person who is already special as they are.
Reply with one JSON object on ONE line for each place, in order: {"job": "...", "sex": "man|woman", "id": "...", "why": "in 5 to 15 words, why this person", "becomes": "the new person in one plain sentence, 12 to 25 words, the way the 'who they are' lines are written"}.'''
    ids = {k[1] for k in L}
    def go():
        q = [json.loads(l) for l in P.ask(SY, msg, effort='medium', writes=False)[0].split('\n') if l.strip().startswith('{')]; print('left empty', [(x['job'], x.get('sex')) for x in q if not x.get('id')]); q = [x for x in q if x.get('id')]; b = [x['id'] for x in q if x['id'] not in ids]; assert len(b) < 3, b[:5]; q = [x for x in q if x['id'] in ids]; assert len({x['id'] for x in q}) == len(q), 'twice'
        miss = {j for j, s in NEED if j not in G} - {x['job'] for x in q}; assert not miss, miss; assert all(x['sex'] == x['id'].split('/')[0].split('-')[1] for x in q), 'sex'
        r = [x for x in q if x['job'] == 'reaper']; K = {k[1]: k for k in L}; assert len(r) == 2 and all(re.search('two-handed|polearm', x['id']) for x in r) and any(reaps(K[x['id']]) for x in r), r; return q
    q = P.tries(go, 'cast mercs'); json.dump(q, open(ME + '/cast.json', 'w'), indent=0, ensure_ascii=False); [json.dump([], open(f'{ME}/{f}.json', 'w')) for f in ('trades', 'bells')]
    for x in q: print(f"{x['job']} | {x['id']} | {x['becomes']} | {x['why']}")
