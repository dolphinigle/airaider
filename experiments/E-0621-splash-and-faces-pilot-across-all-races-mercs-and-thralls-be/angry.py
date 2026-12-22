"""E-0621: the third face is angry, or simply serious on a calm person (the designer, 2026-12-23: "after the table finish writing, have it do a pass on all the portrait instructions on the angry to correct the wrong ones", "angry/serious is fine, eg a calm merc is just a serious face right"). One Opus low call per table and kind reads every angry face and rewrites only the wrong ones. All 18 tables. Resumes.
  python3 angry.py [cross-N.json: only those rewritten since]            -> raw/angry/TABLE-KIND.json {id: [old, new]}, written into the batches"""
import concurrent.futures as cf, glob, json, os, re, sys
import cross as c
ONLY_ARG = sys.argv[1:]; sys.argv = ['x', 'orc-man', 'merc']; sys.path.insert(0, c.W); import write as w; P = w.P; ONLY = json.load(open(c.H + '/' + ONLY_ARG[0])) if ONLY_ARG else None; O = c.H + '/raw/angry' + ('-again' if ONLY else ''); os.makedirs(O, exist_ok=True)
def one(j):
    t, k = j; f = f'{O}/{t}-{k}.json'
    if os.path.exists(f): return j, json.load(open(f))
    R, L = c.rows(t), c.lines(t, k); L = {i: x for i, x in L.items() if not ONLY or i in ONLY[f'{t}-{k}']}; race, g = t.rsplit('-', 1); fur = g == 'man' and race in ('wolfkin', 'catkin', 'dragonkin')
    s = f'''A game shows each character's four small portraits: neutral, happy, angry, shocked. Below is the ANGRY portrait of {len(L)} {race} {'women' if g == 'woman' else 'men'}, one a line: id | temperament; personality | neutral face | angry face. A painter paints it from these words alone, small.
This face is ANGRY OR SERIOUS, by who the person is: a hot-head roars, snarls or puffs their cheeks; a calm, cold or gentle one simply turns serious, with a hard stare, a set jaw, lowered brows, a thin mouth, a smile gone cold. All of those are right. Leave every right one alone, and when in doubt leave it.
Find only the wrong ones: words that would paint neither anger nor seriousness. Wrong is sad, hurt, frightened, sleepy or bored, amused or smiling pleasantly, flustered with no anger, blank, or a face you could not tell from this person's own neutral one.
Rewrite each wrong one: 3 to 6 plain words, starting from what was there and from who they are, with the anger or the seriousness plain in the {'eyes, brow, fangs, snout or ears' if fur else 'eyes, brows or mouth'}. No two rewrites alike. Never a beaten or bruised face. Everyone is a grown adult.
Reply with one JSON object per wrong one, each on one line: {{"id", "angry"}}. If none is wrong, reply NONE.'''
    m = '\n'.join(f"{i} | {R[i].get('disposition') or R[i]['archetypeFamily']}; {R[i]['personality']} | {x['faces'][0]} | {x['faces'][2]}" for i, x in L.items())
    def go():
        a = P.ask(s, m, effort='low', writes=False)[0]; r = [json.loads(q.rstrip(',')) for q in re.findall(r'^\s*(\{.*\},?)\s*$', a, re.M)]; assert (r or 'NONE' in a) and all(x['id'] in L and 2 <= len(x['angry'].split()) <= 9 for x in r), a[:200]; return {x['id']: x['angry'].strip().rstrip('.') for x in r}
    new = P.tries(go, f'{t} {k}')
    for b in glob.glob(c.where(t, k) + '/batches/*.json'):
        B = json.load(open(b))
        for x in B:
            if x['id'] in new: x['faces'][2] = new[x['id']]
        json.dump(B, open(b, 'w'), indent=1, ensure_ascii=False)
    out = {i: [L[i]['faces'][2], v] for i, v in new.items()}; json.dump(out, open(f, 'w'), indent=1, ensure_ascii=False); return j, out
if __name__ == '__main__':
    J = [(f'{r}-{g}', k) for g in ('man', 'woman') for r in c.RACES for k in ('merc', 'thrall') if not ONLY or f'{r}-{g}-{k}' in ONLY]
    with cf.ThreadPoolExecutor(8) as e: A = list(e.map(one, J))
    print(sum(len(o) for _, o in A), 'rewritten of', sum(len(c.lines(*j)) for j in J))
    for j, o in A: print(*j, len(o), '|', ' | '.join(f'{a} -> {b}' for a, b in list(o.values())[:3]))
