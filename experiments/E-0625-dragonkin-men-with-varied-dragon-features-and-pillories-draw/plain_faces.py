"""E-0625: every portrait line, all 18 tables, read for words that would draw something else (the designer: "slavic royal borzoi has tongue in one of his portraits without the dog", "nordic dock spokesman on angry one also have weird thing on his face"): "face licked", "tongue in cheek", "whistle stuck". One Opus low call a table and kind.
  python3 plain_faces.py [TABLE-KIND..]   -> raw/faces/TABLE-KIND.json {id: {place: [old, new]}}, written into the batches; resumes"""
import concurrent.futures as cf, glob, json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); A = sys.argv[1:]; sys.path.insert(0, glob.glob(H + '/../E-0621-*')[0]); sys.argv = ['x']; import cross as c
sys.argv = ['x', 'orc-man', 'merc']; sys.path.insert(0, c.W); import write as w; P = w.P; O = H + '/raw/faces'; os.makedirs(O, exist_ok=True); N = ('neutral', 'happy', 'angry', 'shocked')
def one(j):
    t, k = j; f = f'{O}/{t}-{k}.json'
    if os.path.exists(f): return j, json.load(open(f))
    R, L = c.rows(t), c.lines(t, k); g = t.rsplit('-', 1)[1]
    s = f'''Below are the four small portraits (neutral, happy, angry, shocked) of {len(L)} {t.rsplit('-', 1)[0]} {'women' if g == 'woman' else 'men'} in a game, one person a line. Each portrait shows ONLY that person's head and shoulders, alone, on a blank ground. A painter paints exactly the words he is given, and knows nothing else.
Leave every line alone that he can paint from the face itself: eyes, brows, mouth, teeth, tongue out, blush, sweat, tears, breath, hair, ears, horns, the tilt of the head, and what the person always wears on the head or neck.
Find only the lines that would put something wrong in the picture:
- another person or an animal acting on the face ("face licked" paints a stray tongue);
- a thing in the mouth, the hand or the air that nobody would see the reason for ("whistle stuck", "pie forgotten"); a hand with nothing to do;
- a saying he would paint literally ("tongue in cheek" paints a lump on the cheek, "jaw on the floor", "eyes pointing to floor");
- a story with no face in it ("offer accepted", "caught out"), if no words for the eyes, brows or mouth stand beside it.
Rewrite each: 3 to 6 plain words for the same feeling in this person's own way, shown by the eyes, brows, mouth or tilt of the head. When in doubt leave the line.
Reply with one JSON object per wrong line, each on one line: {{"id", "which": "neutral" | "happy" | "angry" | "shocked", "new"}}. If none is wrong, reply NONE.'''
    m = '\n'.join(f"{i} | {R[i]['personality']} | " + ' | '.join(f'{n}: {v}' for n, v in zip(N, x['faces'])) for i, x in L.items())
    def go():
        a = P.ask(s, m, effort='low', writes=False)[0]; r = [json.loads(q.rstrip(',')) for q in re.findall(r'^\s*(\{.*\},?)\s*$', a, re.M)]; assert (r or 'NONE' in a) and all(x['id'] in L and x['which'] in N and 2 <= len(x['new'].split()) <= 9 for x in r), a[:200]; return r
    r = P.tries(go, f'{t} {k}'); out = {}
    for x in r: out.setdefault(x['id'], {})[x['which']] = [L[x['id']]['faces'][N.index(x['which'])], x['new'].strip().rstrip('.')]
    for b in glob.glob(c.where(t, k) + '/batches/*.json'):
        B = json.load(open(b)); hit = False
        for x in B:
            for q, (_, v) in out.get(x['id'], {}).items(): x['faces'][N.index(q)] = v; hit = True
        if hit: json.dump(B, open(b, 'w'), indent=1, ensure_ascii=False)
    json.dump(out, open(f, 'w'), indent=1, ensure_ascii=False); return j, out
if __name__ == '__main__':
    J = [(f'{r}-{g}', k) for g in ('man', 'woman') for r in c.RACES for k in ('merc', 'thrall')]; J = [j for j in J if '-'.join(j) in A] if A else [j for j in J if j[0] != 'dragonkin-man']
    with cf.ThreadPoolExecutor(5) as e: Z = list(e.map(one, J))
    print(sum(len(v) for _, o in Z for v in o.values()), 'lines of', 4 * sum(len(c.lines(*j)) for j in J))
    for j, o in Z: print(*j, sum(map(len, o.values())), '|', ' | '.join(f'{a} -> {b}' for v in list(o.values())[:4] for a, b in v.values()))
