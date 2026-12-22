"""E-0621: the third face must read as ANGER at a glance (the designer, 2026-12-23: "after the table finish writing, have it do a pass on all the portrait instructions on the angry to correct the wrong ones"). One Opus low call per table and kind reads every angry face and rewrites only the wrong ones. All 18 tables. Resumes.
  python3 angry.py            -> raw/angry/TABLE-KIND.json {id: [old, new]}, written into the batches"""
import concurrent.futures as cf, glob, json, os, re, sys
import cross as c
sys.argv = ['x', 'orc-man', 'merc']; sys.path.insert(0, c.W); import write as w; P = w.P; O = c.H + '/raw/angry'; os.makedirs(O, exist_ok=True)
def one(j):
    t, k = j; f = f'{O}/{t}-{k}.json'
    if os.path.exists(f): return j, json.load(open(f))
    R, L = c.rows(t), c.lines(t, k); race, g = t.rsplit('-', 1); fur = g == 'man' and race in ('wolfkin', 'catkin', 'dragonkin')
    s = f'''A game shows each character's four small portraits: neutral, happy, angry, shocked. Below is the ANGRY portrait of {len(L)} {race} {'women' if g == 'woman' else 'men'}, one a line: id | temperament; personality | neutral face | angry face. A painter paints it from these words alone, small, and a player must see at a glance that this person is angry right now.
Find the wrong ones: words that would paint something else than anger. Wrong is calm, blank, tired, sad, hurt, worried, weeping with no anger, disappointed, bored, amused, smiling pleasantly, merely stern or merely focused, or a face you could take for the person's neutral one. Right is any anger a painter can show, in this person's own way: a roar, a snarl, a scowl, bared teeth, flushed puffed cheeks, a cold narrow glare with a tight jaw, a smile gone thin over furious eyes. Quiet people may be quietly angry, as long as the eyes, brows or mouth plainly show it. Leave every right one alone.
Rewrite each wrong one: 3 to 6 plain words, starting from what was there and from who they are, with the anger plain in the {'eyes, brow, fangs, snout or ears' if fur else 'eyes, brows or mouth'}. No two rewrites alike. Never a beaten or bruised face. Everyone is a grown adult.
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
    J = [(f'{r}-{g}', k) for g in ('man', 'woman') for r in c.RACES for k in ('merc', 'thrall')]
    with cf.ThreadPoolExecutor(8) as e: A = list(e.map(one, J))
    print(sum(len(o) for _, o in A), 'rewritten of', sum(len(c.lines(*j)) for j in J))
    for j, o in A: print(*j, len(o), '|', ' | '.join(f'{a} -> {b}' for a, b in list(o.values())[:3]))
