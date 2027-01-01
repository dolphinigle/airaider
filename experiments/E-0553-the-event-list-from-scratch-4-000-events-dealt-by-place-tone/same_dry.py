"""No crying in the pictures and stories of same-sex couples (D-1103 point 4309). RUN=1 python3 same_dry.py scenes | poses ; python3 same_dry.py put"""
import json, os, re, sys; from concurrent.futures import ThreadPoolExecutor; from llm import ask, lines
F = 'table/art/ritual/samples.json'; C = re.compile(r"\b(tears?|cry|cries|cried|crying|weep\w*|wept|sob\w*|sniff(s|ing|led|les)?|handkerchief|trembl\w*)\b|(wet|moist|brimming|watery|damp) eyes|eyes[^.;]{0,30}\b(wet|moist|brimming|glisten\w*|swim\w*)|cheeks? (are |is )?wet|wet cheeks?", re.I)
SCENE = '''You mend scenes for event pictures of a fantasy game: married couples on the day their baby comes, or on the first birthday, when the child leaves for a safe place and comes back in a few years. The designer: far too many people cry; remove that. In each scene change only what shows crying (tears, wet or brimming eyes, trembling lips, handkerchiefs for the eyes) and the mood if it is tearful; everything else stays word for word. In its place put a feeling that fits this story and this person, seen in face, hands or stance, and let it differ from scene to scene: pride with the chin up, a broad grin, blissful calm, open-mouthed wonder, laughter, holding the breath, deep concentration, relief, a teasing look, a confident wave, a firm hug, a quiet fond smile. At a goodbye they are warm, proud and hopeful, now and then a little wistful, never in tears. A dropped handkerchief may simply go; then the hand does something else. The baby is always hidden in its blanket or hood.
Answer with JSON lines only: {"id": "...", "scene": "the whole scene", "mood": "three words"}'''
POSE = '''Each story is a small event card of a game: a couple's child is one year old and leaves for a safe place, and comes back in a few years. Beside the text stand the two parents, {A} and {B}, each in one of these poses: talk, work (busy with the hands), celebrate (laughing, cheering), surprised, rest (calm, content or tired), leisure (at ease), walk, sad. Choose for each parent the pose that fits what that person does in the story. The designer finds the stories too tearful: sad only where the story itself is plainly about missing the child, for one of the two and never both, and in no more than one story in six.
Answer with JSON lines only: {"id": "1h", "poses": ["work", "talk"]}'''
def rows(): return [r for r in json.load(open(F)) if r['id'][0] == 's' and r['id'] not in ('s3w-birthday', 's36h-ritual', 's8w-ritual') and (C.search(r['scene']) or C.search(r['mood']))]
def scenes():
    R = rows(); P = [R[i:i + 21] for i in range(0, len(R), 21)]; print(len(R), 'scenes', len(P), 'parts', flush=True)
    def go(p): return lines(ask(SCENE, '\n\n'.join(f"{r['id']}\nstory: {r['title']} | {r['text']}\nscene: {r['scene']}\nmood: {r['mood']}" for r in p), 'low', writes=False)[0])
    with ThreadPoolExecutor(4) as ex: N = [x for p in ex.map(go, P) for x in p]
    json.dump(N, open('table/family/same-dry.json', 'w'), ensure_ascii=False, indent=1); print(len(N), 'back; still crying:', [x['id'] for x in N if C.search(x['scene'] + x['mood'])], 'missing:', sorted({r['id'] for r in R} - {x['id'] for x in N}))
def poses():
    L = [l.strip().split(' | ') for l in open('table/family/same-birthdays.txt') if l[0].isdigit()]
    N = lines(ask(POSE, '\n'.join(f'{x[0]} | {x[1]} | {x[2]}' for x in L), 'low', writes=False)[0]); json.dump(N, open('table/family/same-poses.json', 'w')); print(len(N), 'poses, sad', sum(x['poses'].count('sad') for x in N), 'odd', [x for x in N if set(x['poses']) - set('talk work celebrate surprised rest leisure walk sad'.split())])
def put():
    S = json.load(open(F)); N = {x['id']: x for x in json.load(open('table/family/same-dry.json'))}; Z = []
    for r in S:
        if r['id'] in N: r.update(scene=N[r['id']]['scene'], mood=N[r['id']]['mood'])
    json.dump(S, open(F, 'w'), ensure_ascii=False, indent=1)
    Q = {x['id']: x['poses'] for x in json.load(open('table/family/same-poses.json'))}; p = 'table/family/same-birthdays.txt'; L = open(p).read().split('\n')
    for k, l in enumerate(L):
        x = l.split(' | ')
        if x[0] in Q: x[3] = ', '.join(Q[x[0]]); L[k] = ' | '.join(x)
    open(p, 'w').write('\n'.join(L)); print(len(N), 'scenes,', len(Q), 'poses put in')
if __name__ == '__main__': globals()[sys.argv[1]]()
