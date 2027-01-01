"""The rituals' scenes after the designer's look at the first fifteen (D-1103 point 4311). RUN=1 python3 same_mend.py write | python3 same_mend.py put"""
import json, sys, same_scenes as M; from concurrent.futures import ThreadPoolExecutor; from llm import ask, lines
F = 'table/art/ritual/samples.json'; N = 'table/family/same-mend.json'; KEEP = {'s8w-ritual', 's36h-ritual'}
SYS = '''You mend scenes for the pictures of a fantasy game: married couples, grown adults in their thirties, in a magic ritual. The pictures are sexy, artistic and safe for work. The painter is an image model that gets only your scene. The designer looked at the first ones and said three things:
1. "the clothing for girls arent suggestive enough". Where two wives are in the scene, give them more alluring things to wear, different from couple to couple and fitting the place and their people: a silk slip with thin straps and a deep neckline, a laced bodice with a slit skirt, a backless gown, a lace-trimmed nightdress, a dancer's top with a low sash skirt, a wet dress that clings, a fur-trimmed bandeau with a loincloth skirt, stockings and a garter ribbon. Shoulders, cleavage, back, midriff and legs may show; breasts and hips are always covered by cloth that is opaque. Nobody is naked.
2. The hot spring: "they should be INSIDE the spring". Both sit or lean in the water itself, up to the chest (men: to the waist), bare-shouldered, holding each other close; milky glowing water and steam hide everything below its surface. So no tunics and no loincloths there, and say that the water is milky and hides it. Nobody hangs over the rim. A different pose for each couple.
3. Many pictures had a third arm or a broken neck. Make the pose easy to draw and still one long flowing line: at most one arm round the other, every other hand in a plain place of its own (on the cushion, in her own hair, on the cup); no hand on the partner's far side, no hand in the partner's hair; heads turned no further than a real neck turns, faces towards us or in profile; the two bodies side by side, or one leaning back against the other, told apart by colour of hair, skin and cloth. The couples of one ritual keep clearly different poses and views.
What stays: the ritual, the place, the magic, the feeling in the faces, the light. Never write: naked, nude, sex, making love, licking, one lying on top of the other, a leg over a hip. 60 to 110 words, plain and exact; the last sentence "Two women (men), each with exactly two arms and two legs."
Answer with JSON lines only: {"id": "...", "scene": "...", "view": "..."}'''
def rows(): return [r for r in json.load(open(F)) if r['id'].endswith('-ritual') and r['id'] not in KEEP and (r['people'][0][2] == 'woman' or r['ritual'] == 'The hot spring in the snow')]
MEN = '''

This time all couples are two husbands, and point 1 is not about them: they stay as little dressed as they are, in opaque cloth (bare chests, loincloths, wet trousers, open robes), muscles shining, and as hot as before. The image service refused some of these scenes. So: nobody lies flat on his back under the other, nobody pants, arches or grips; the heat is in closeness, in a hand resting on a shoulder or a chest, foreheads or cheeks together, a look, a smile, a hand held. They sit, stand, kneel, dance, lean on each other or rest side by side.'''
def men():
    global rows, SYS, N; import os; St = json.load(open('raw/rest/same-state.json')); SYS += MEN; N = 'table/family/same-mend-men.json'
    rows = lambda: [r for r in json.load(open(F)) if r['id'].endswith('-ritual') and r['id'][0] == 's' and r['people'][0][2] == 'man' and r['id'] not in KEEP and r['ritual'] != 'The hot spring in the snow' and St.get(r['id'], {}).get('state') != 'clean']
    write()
def putmen():
    global N; N = 'table/family/same-mend-men.json'; put()
def write():
    R = sorted(rows(), key=lambda r: r['ritual']); P = [R[i:i + 11] for i in range(0, len(R), 11)]; print(len(R), 'scenes', flush=True)
    def go(p): return lines(ask(SYS, '\n\n'.join(f"{r['id']} ({r['ritual']})\nstory: {r['title']} | {r['text']}\npeople: {'; '.join(', '.join(filter(None, q)) for q in r['people'])}\nscene: {r['scene']}\nview: {r['view']}" for r in p), 'medium', writes=False)[0])
    with ThreadPoolExecutor(4) as ex: L = [x for p in ex.map(go, P) for x in p]
    json.dump(L, open(N, 'w'), ensure_ascii=False, indent=1); print(len(L), 'back, missing', sorted({r['id'] for r in R} - {x['id'] for x in L}), 'words', [(x['id'], M.BAD.findall(x['scene'])) for x in L if M.BAD.search(x['scene'])])
def put():
    S = json.load(open(F)); L = {x['id']: x for x in json.load(open(N))}
    for r in S:
        if r['id'] in L: r.update(scene=L[r['id']]['scene'], view=L[r['id']]['view'])
    json.dump(S, open(F, 'w'), ensure_ascii=False, indent=1); p = 'raw/rest/scenes/z-gods.jsonl'; Z = {json.loads(l)['id']: json.loads(l) for l in open(p)}
    for r in S:
        if r['id'] in L: Z[r['id'][1:]] = dict(id=r['id'][1:], roles=[q[0] for q in r['people']], looks=[q[4] for q in r['people']], **{k: r[k] for k in ('scene', 'mood', 'hour', 'view', 'others')})
    t = ''.join(json.dumps(r, ensure_ascii=False) + '\n' for r in Z.values()); open(p, 'w').write(t); open('table/family/same-scenes-z-gods.jsonl', 'w').write(t); print(len(L), 'put in')
if __name__ == '__main__': globals()[sys.argv[1]]()
