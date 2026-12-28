"""do any splash poses ask for more hands than the enemy has (the elf sniper with three arms, D-1103 point 2905): a reader who does nothing else, on every splash not drawn yet: RUN=1 python3 -B hands.py N -> notes/hands.json; then hands.py mend N; `hands.py new N` reads versions c and d only"""
import concurrent.futures as cf, collections, json, os, re, sys, faction as F
P, J, H = F.P, F.J, F.HERE; D = set(__import__('drawn').load()); N = int(next((a for a in sys.argv[1:] if a.isdigit()), 6)); W = '/mnt/work/airaider-splash/pages/enemy2-rest/out/splash-'
Q = '''Each line is one enemy of a fantasy game: what it is, its weapon and the pose it will be painted in. Count hands, and nothing else. A person or a person-shaped creature has two (more only if its line says so). Write down for each hand what it does in the pose, then name every line where the pose needs more hands than there are, or where a painter would be led to draw an extra arm: a bow or crossbow drawn or aimed while another hand hangs, climbs, points or holds something else; a two-handed weapon in use while a third thing is held, lifted or beckoned with; a weapon plus two other things carried in hands; both hands busy and an arm doing something besides. A thing worn, slung, strapped, floating, held in the teeth or by a tail needs no hand, and one hand may hold two small things. Beasts and shapeless things without hands are fine.
If none, reply NONE. Else one JSON object per fault, each on ONE line: {"id", "wrong": which things need the hands, under 15 words}.'''
ARMS = '''Each line is one enemy of a fantasy game: what it is, its weapon and the pose it will be painted in. Look at one thing: people and person-shaped creatures who hold ONE weapon in BOTH hands (greatsword, falx, maul, long axe, polearm, staff, heavy club) up behind or over their own head, shoulder or back, so that an arm disappears behind the head or body. A painter gets such arms wrong. Name every such line. A two-handed weapon in front of the body, at the side, low, level, planted, resting on a shoulder with the arms in front, or straight up overhead with both arms seen, is fine; so is anything held in one hand.
If none, reply NONE. Else one JSON object per line, each on ONE line: {"id", "wrong": which arm is hidden by what, under 12 words}.'''
if 'arms' in sys.argv: Q = ARMS   # the elven heavyweight with the falx behind his head, D-1103: `hands.py arms N`, then `hands.py arms mend N`
def rd(i):
    T = {x['id']: x for x in J(f'{H}/table/{i}.json')}; S = [s for s in J(f'{H}/splash/{i}.json') if ('new' not in sys.argv or s['id'][-9:] in ('-normal-c', '-normal-d')) and f"{i}-{s['id']}" not in D and not os.path.exists(W + f"{i}-{s['id']}.png")]; o = []
    for c in range(0, len(S), 45):
        b = S[c:c + 45]; t = '\n'.join(f"{s['id']} | {T[s['id']]['who']} {T[s['id']]['look']} | {T[s['id']]['weapon']} | {s['pose']}" for s in b)
        def go(): a = P.ask(Q, t, effort='low', writes=False)[0]; r = [json.loads(m.rstrip(',')) for m in re.findall(r'(?m)^\s*(\{.*\},?)\s*$', a)]; assert r or 'NONE' in a, a[:200]; return [z for z in r if z.get('id') in {s['id'] for s in b}]
        o += P.tries(go, f'{i} hands {c}')
    return i, len(S), o
if __name__ == '__main__' and 'mend' not in sys.argv:
    with cf.ThreadPoolExecutor(N) as e: R = list(e.map(rd, sorted(F.D)))
    F.save({i: o for i, _, o in R if o}, 'notes/hands.json'); print(sum(n for _, n, _ in R), 'read,', sum(len(o) for *_, o in R), 'named')
    for i, _, o in R:
        S = {s['id']: s for s in J(f'{H}/splash/{i}.json')}; [print(i, z['id'], '|', S[z['id']]['pose'], '|', z['wrong']) for z in o]
elif __name__ == '__main__':
    import splashes as L; Z = J(H + '/notes/hands.json')
    with cf.ThreadPoolExecutor(N) as e: print(sum(e.map(lambda i: L.mend(i, [{'id': z['id'], 'wrong': ('needs more hands than it has: ' if Q is not ARMS else 'both hands on one weapon behind the head or back, an arm would be hidden and painted wrong: ') + z['wrong'], 'instead': 'the same idea with only what two hands can do' if Q is not ARMS else 'the same force with the weapon in front or at the side, both arms in plain view'} for z in Z[i]], i + ' hands-mend'), Z)), 'written again')
