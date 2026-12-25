"""The variety read, once for the men and once for the women (as unit-art.md section 9).
  python3 review.py read man|woman [ROUND]    Opus at low reads all nine races side by side -> table/notes/GENDER-ROUND.json: the weaker row of each repeat, and rows that make no sense
  python3 review.py fix TABLE..  the rows noted against a table are written again (Opus at medium), seeing the rest of the table and the same job elsewhere"""
import collections, concurrent.futures as cf, glob, json, os, sys
import table as Q
os.makedirs('table/notes', exist_ok=True); J = Q.J
READ = '''You check the plan for a fantasy game's woodcut drawings: one drawing for each race and job, an animal with the thing of the job. A player meets many of them and must never think "that is the same picture again".

You get the plans job by job, all nine races side by side. Find:
- "same": two drawings that would look alike: the same action with the same or a like thing, whatever the animal, in one job; or the same idea or joke used again and again across the jobs of one race. A thing that belongs to the job may come back, if the picture is another.
- "sense": a picture that makes no sense at a glance, does not show its job, cannot be drawn as one simple scene, or makes the animal wear or handle things as a person would.

Name only clear cases; most drawings are fine. Of two alike, name the weaker one. Answer with one JSON object a line and nothing else: {"id": the id, "why": "same" or "sense", "note": what is wrong, under 20 words}'''
def read(g, n='1'):
    A = {t: {x['job']: x for x in J(f'table/{t}.json')} for t in Q.TABLES if t.endswith('-' + g)}; L = []
    for k in list(next(iter(A.values()))): L.append(f'\n## {k}'); L += [f'{t}/{k}: {d[k]["picture"]}' for t, d in A.items()]
    a, tok = ask(READ, '\n'.join(L), 'low'); ids = {f'{t}/{k}' for t in A for k in A[t]}; R = [json.loads(l) for l in a.splitlines() if l.strip().startswith('{')]; bad = [r for r in R if r['id'] not in ids]; R = [r for r in R if r['id'] in ids]
    json.dump(R, open(f'table/notes/{g}-{n}.json', 'w'), ensure_ascii=False, indent=1); print(g, len(R), 'notes', collections.Counter(r['why'] for r in R), 'unknown ids', len(bad), tok, 'tokens')
def ask(s, u, e):
    import subprocess; old = subprocess.run
    def run(c, **k): c = list(c); c[c.index('--effort') + 1] = e; return old(c, **k)
    subprocess.run = run
    try: return Q.ask(s, u)
    finally: subprocess.run = old
def fix(t, n='1'):
    N = [r for r in J(f'table/notes/{t.split("-")[1]}-{n}.json') if r['id'].startswith(t + '/')]
    if not N: return
    R = J(f'table/{t}.json'); G = Q.groups(t); ks = [r['id'].split('/')[1] for r in N]; L = [f'The table of the {t} is written. A reader found faults in some rows. Write those again as new pictures, each different from every other row here and from the same job elsewhere. The animals to choose from: {", ".join(Q.animals(t))}.\n\nThe whole table now:'] + [f'{x["job"]}: {x["picture"]}' for x in R] + ['\nTo write again:']
    for r, k in zip(N, ks):
        L.append(f'\n## {k}: {Q.job(G[k])}\nThe fault: {r["note"]}'); L += [f'- {x["name"]}: {x["kit"]}' for x in G[k]]; L.append('The same job elsewhere: ' + ' / '.join(x['picture'] for o in Q.TABLES if o != t and os.path.exists(f'table/{o}.json') for x in J(f'table/{o}.json') if x['job'] == k))
    L.append(f'\nAnswer with {len(ks)} lines and nothing else, one JSON object each: {{"job": .., "animal": .., "thing": .., "plants": .., "picture": ..}}')
    a, tok = Q.ask(open('brief.md').read(), '\n'.join(L)); W = {x['job']: x for x in (json.loads(l.strip().rstrip(',')) for l in a.splitlines() if l.strip().startswith('{'))}; assert set(W) == set(ks), (t, set(ks) ^ set(W))
    json.dump([W.get(x['job'], x) for x in R], open(f'table/{t}.json', 'w'), ensure_ascii=False, indent=1); print(t, len(W), 'rows new', flush=True)
if __name__ == '__main__':
    if sys.argv[1] == 'read': read(*sys.argv[2:])
    else:
        n = next((a for a in sys.argv[2:] if a.isdigit()), '1')
        with cf.ThreadPoolExecutor(4) as ex: list(ex.map(lambda t: fix(t, n), [a for a in sys.argv[2:] if not a.isdigit()]))
