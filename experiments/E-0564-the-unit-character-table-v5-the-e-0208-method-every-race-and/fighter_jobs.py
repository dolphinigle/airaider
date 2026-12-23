"""A combat thrall's work is a different job from the fighting (the designer, 2026-12-23: "for combat mercs/thralls, their work sprite is a DIFFERENT JOB entirely", "you can invent them", "pick from the list of jobs"). Opus low picks one job of the game's list for each of the 360 and writes the `work` line; code checks and counts.
  python3 -B fighter_jobs.py write | apply"""
import collections, concurrent.futures as cf, glob, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, glob.glob(HERE + '/../E-0628-*')[0]); import sheet as S
P = S.P; O = HERE + '/raw/fighter-jobs'; os.makedirs(O, exist_ok=True)
JOBS = {'Farmer': 'Nature', 'Gardener': 'Nature', 'Herder': 'Animal Handling', 'Keeper': 'Animal Handling', 'Hunter': 'Survival', 'Launderer': 'Survival', 'Laborer': 'Athletics', 'Maid': 'Athletics', 'Miner': 'Mining', 'Archaeologist': 'Mining', 'Carpenter': 'Crafting', 'Shipwright': 'Crafting', 'Tailor': 'Tailoring', 'Smith': 'Smithing', 'Quartermaster': 'Smithing', 'Alchemist': 'Alchemy', 'Attendant': 'Alchemy', 'Apothecary': 'Doctor', 'Doctor': 'Doctor', 'Cook': 'Cooking', 'Server': 'Cooking', 'Brewer': 'Roguery', 'Courtier': 'Roguery', 'Barkeep': 'Negotiation', 'Scribe': 'Lore', 'Librarian': 'Lore', 'Artist': 'Artistry', 'Entertainer': 'Artistry'}
FILES = sorted(glob.glob(HERE + '/tables/*/rows/*.json')); T = lambda f: f.split('/tables/')[1].split('/')[0]
def rows(): return [dict(x, s=T(f) + '/' + x['id']) for f in FILES for x in json.load(open(f)) if 'combat thrall' in x['job']]
SYS = '''You give the arena fighters of airaider, a turn-based medieval-fantasy mercenary-company management game, their day job. Each is a captive (a thrall) who fights for show in the arena; between fights they work in the company's fort like everyone else, at a job that has nothing to do with fighting. Players see it as their work picture: the person at a work station, mid-job.
The jobs of the fort: Farmer (vegetables, grain, flax, fruit), Gardener (flowers, hedges), Herder (cattle, sheep, goats), Keeper (strange beasts at the zoo), Hunter (skins hides, dries herbs and fish), Launderer (washes and wrings sheets), Laborer (chops wood, digs sand), Maid (makes beds, sweeps the dormitory), Miner (stone, ore, coal), Archaeologist (cleans old finds at the museum), Carpenter (planks, stools, bowls), Shipwright (hulls, oars, sails at the port), Tailor (weaves, sews), Smith (iron, tools), Quartermaster (sharpens and oils the armoury's arms), Alchemist (oils, soaps, potions), Attendant (heats and scents the baths), Apothecary (grinds herbs into medicine), Doctor (bandages the hurt), Cook, Server (in the mess hall), Brewer (beer, wine), Courtier (pours and plays cards for noble guests), Barkeep (the tavern counter), Scribe (copies books), Librarian (keeps the shelves), Artist (paints, carves), Entertainer (plays, sings, juggles).
For each person pick the job that fits who they are, or that makes a good surprise beside the fighting (a raging berserker who tends seedlings tenderly). Spread them over the whole list: no job more than four times in this batch. "work": what they do there, 6 to 14 plain words, starting with a verb, something with a clear movement at a station; now and then a touch of them. No fighting, no weapon, no hauling crates. The clothes and restraints they already have stay on them.'''
def one(k, R):
    m = '\n'.join(json.dumps({'id': r['s'], **{q: r[q] for q in ('name', 'twist', 'personality', 'body', 'before', 'disposition', 'kit', 'clothes')}}, ensure_ascii=False) for r in R) + '\n\nReply with one JSON object per person, in this order, each on ONE line: {"id", "job", "work"}.'
    def go():
        L = P.lastjson(P.ask(SYS, m, effort='low', writes=False)[0], len(R)); assert [x['id'] for x in L] == [r['s'] for r in R], 'ids'
        bad = [x for x in L if x['job'] not in JOBS or re.search(r'gladiat|\barena|\bspar(s|ring)?\b|\bfights?\b|\bdrill', x['work'], re.I)]; assert not bad, bad[:3]; return L
    json.dump(P.tries(go, f'jobs {k}'), open(f'{O}/{k}.json', 'w'), indent=1, ensure_ascii=False)
def write():
    R = rows(); print(len(R)); B = {k: R[k::6] for k in range(6)}
    with cf.ThreadPoolExecutor(3) as e: list(e.map(lambda k: one(k, B[k]), [k for k in B if not os.path.exists(f'{O}/{k}.json')]))
    L = [x for f in sorted(glob.glob(O + '/[0-9].json')) for x in json.load(open(f))]; print(len(L), collections.Counter(x['job'] for x in L).most_common()); print(collections.Counter(JOBS[x['job']] for x in L).most_common()); D = {r['s']: r for r in R}
    for x in L[::30]: print(x['id'], '|', D[x['id']]['twist'], '|', x['job'], '|', x['work'])
def apply():
    L = {x['id']: x for f in glob.glob(O + '/[0-9].json') for x in json.load(open(f))}; n = 0; assert len(L) == 360
    for f in FILES:
        A = open(f).read(); R = json.loads(A); hit = 0
        for x in R:
            if 'combat thrall' in x['job']: y = L[T(f) + '/' + x['id']]; x['work'] = f"{JOBS[y['job']]}: {y['job'].lower()}, {y['work'].strip().rstrip('.')}"; x['work'] = x['work'].replace(', ' + y['work'][:1], ', ' + y['work'][:1].lower(), 1); x['job'] = x['job'].replace('; its work is gladiator drills', ''); hit += 1
        if hit:
            i = 1 if A.startswith('[\n {') else None; new = json.dumps(R, indent=i, ensure_ascii=False) + ('\n' if A.endswith('\n') else ''); open(f, 'w').write(new); n += hit
    print(n, 'rows')
if __name__ == '__main__': {'write': write, 'apply': apply}[sys.argv[1]]()
