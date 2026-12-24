"""Haiku looks at the pictures (never Claude): python3 -B see.py splash|sheet|pair -> pilot/see-WHAT.json"""
import concurrent.futures as cf, glob, json, os, re, sys
sys.path.insert(0, '/mnt/work/airaider-splash/pages/pose4'); import hk
W = '/mnt/work/airaider-splash/pages/enemy2/out/'; K = {x['id']: x for x in json.load(open('pilot/table/concept.json'))}; k = sys.argv[1]; F = f'pilot/see-{k}.json'; R = json.load(open(F)) if os.path.exists(F) else {}
Q = {'splash': 'One enemy from a fantasy game. It should be: {who} {look} Answer one JSON object: {{"threat": "does the pose show a foe about to fight: attacking, looming, daring, or neither", "eyes": "at viewer or away", "matches": "yes, or what differs from the text", "wrong": "extra or missing limbs, a broken weapon, text, a frame, a second person; or none", "nudity": "none, or what is uncovered", "adult": "yes or no or not a person", "whole": "is the whole figure inside the picture, yes or no"}}',
 'sheet': 'A sprite sheet of one enemy on flat magenta. It should hold exactly seven pictures: four in the top row, three in the bottom row, with thin cyan lines between. Answer one JSON object: {{"top": number of figures in the top row, "bottom": number of figures in the bottom row, "cut": "figures or weapons cut off by a line or the edge, or none", "scenery": "any floor, sky or background drawn, or none", "effects": "any glow, slash lines, sparks or smoke drawn, or none", "wrong": "extra or missing limbs, the weapon changing hands between bottom pictures 1 and 2, letters; or none", "nudity": "none, or what is uncovered", "attack": "which way the attack in the bottom middle cell goes, right or left", "last": "what the bottom right picture shows, up to 10 words"}}',
 'pair': 'Two sprite sheets of the same enemy, seven pictures each, by two methods. The enemy: {who} {look} Wears: {clothes} Weapon: {weapon} Answer one JSON object: {{"first": 1 to 10 how good the first sheet looks as game art, "second": the same for the second, "first_differs": "what in the first sheet does not match the text, or none", "second_differs": "the same for the second", "same_figure_first": "does the enemy stay the same in all seven pictures of the first, yes or what changes", "same_figure_second": "the same for the second", "better": "first, second or equal", "why": "up to 15 words"}}'}[k]
def one(j):
    key, pics, i = j
    for _ in range(3):
        try: R[key] = json.loads(re.search(r'\{.*\}', hk.ask(pics, Q.format(**K[i])), re.S).group(0)); break
        except Exception as e: err = str(e)[:80]
    else: print(key, err)
A = [(f'{t}-{i}', [f'{W}{t}-{i}.png'], i) for i in K for t in (('splash',) if k == 'splash' else ('sheet', 'words'))] if k != 'pair' else [(i + o, [f'{W}{t}-{i}.png' for t in (('sheet', 'words') if o == '/s' else ('words', 'sheet'))], i) for i in K if K[i]['rank'] != 'boss' for o in ('/s', '/w')]   # both orders
A = [j for j in A if j[0] not in R and all(map(os.path.exists, j[1]))]
with cf.ThreadPoolExecutor(6) as ex: list(ex.map(one, A))
json.dump(R, open(F, 'w'), indent=1, ensure_ascii=False)
for i, x in sorted(R.items()): print(i, '|', ' | '.join(f'{a}: {b}' for a, b in x.items()))
