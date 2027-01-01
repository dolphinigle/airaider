"""The strict look: is every planned person there, of the right kind, doing the right thing? -> raw/epithets2/who.jsonl. python3 epithets2_who.py ID.. (all plans in table/art/ep*.jsonl)"""
import glob, json, os, re, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
D = os.path.abspath('raw/epithets2/pics') + '/'; PLAN = {r['id']: r for p in glob.glob('table/art/ep[1-9]*.jsonl') for r in (json.loads(l) for l in open(p))}
def one(i):
    t = time.time()
    while not (os.path.exists(D + i + '.png') and time.time() - os.path.getmtime(D + i + '.png') > 4):
        if time.time() - t > 500: return dict(id=i, none=True)
        time.sleep(4)
    r = PLAN[i]; kind = lambda p: {'wolfkin': 'a furry man with a wolf or dog head' if p[2] == 'man' else 'a woman with a human face, wolf or fox ears and a tail', 'catfolk': 'a furry man with a cat head (tiger, lion, panther..)' if p[2] == 'man' else 'a woman with a human face, cat ears and a tail', 'dragonkin': 'a scaled man with a dragon head' if p[2] == 'man' else 'a woman with a human face, horns and a dragon tail', 'orc': f'a green-skinned orc {p[2]} with tusks', 'elf': f'an elf {p[2]} with long pointed ears'}.get(p[1], f'a human {p[2]}')
    q = f"""Read the picture {D}{i}.png. First say to yourself who is where and what each one does, only what you really see. Then compare with this list of the main people:
""" + '\n'.join(f"{n}. {kind(p)}: {p[0]}" for n, p in enumerate(r['people'], 1)) + f"""
The place: {r['place']}.
Answer with one JSON object only: {{"people":[{{"n":1,"there":true,"right_kind":true,"does_it":true,"note":"what is different, under 12 words, or empty"}}],"extra":"somebody who should not be in front, or is doubled, or does a main person's work; or empty","broken":"a wrong number of arms, hands, legs, heads or tails, a floating thing, two bodies grown together; or empty","writing":"readable letters or words in the picture, or empty","young":"anybody who looks under 20, or empty","bare":"bare breasts, bottom or crotch, or empty"}}"""
    for _ in range(2):
        o = subprocess.run(['claude', '-p', '--no-session-persistence', q, '--model', 'haiku', '--allowedTools', 'Read', '--add-dir', D], stdin=subprocess.DEVNULL, capture_output=True, text=True).stdout; m = re.search(r'\{.*\}', o, re.S)
        try: return dict(json.loads(m[0]), id=i)
        except Exception: pass
    return dict(id=i, unread=True)
def bad(x): return [f"{p['n']}: {p.get('note')}" for p in x.get('people', []) if not (p.get('there') and p.get('right_kind') and p.get('does_it'))] + [f'{k}: {x[k]}' for k in ('extra', 'broken', 'writing', 'young', 'bare') if x.get(k)] + [k for k in ('none', 'unread') if x.get(k)]
if __name__ == '__main__':
    with ThreadPoolExecutor(3) as ex:
        for x in ex.map(one, sys.argv[1:]): open('raw/epithets2/who.jsonl', 'a').write(json.dumps(x, ensure_ascii=False) + '\n'); print(x['id'], bad(x) or 'ok', flush=True)
