"""Haiku on every drawn heartwarming picture with a freed thrall in it: does he or she still wear a collar, cuffs or chains?  python3 free_look.py -> raw/heart/free.json"""
import json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import warm_art as T
from final_pic import final
ok, *_ = T.rows(); D = T.J(T.A.D + 'drawn.json'); F = 'raw/heart/free.json'; got = json.load(open(F)) if os.path.exists(F) else {}
L = [(r, s, w) for r, s in ok if (w := T.free(r, s))]; print(len(L), 'with a freed thrall,', sum(r['id'] in D for r, *_ in L), 'drawn')
def one(x):
    r, s, w = x; who = next((', '.join(filter(None, p)) for p in r['people'] if w in p[0]), w); t = s['text'].replace('{A}', r['names'].get('A') or 'A').replace('{B}', r['names'].get('B') or 'B')
    q = f"Read the picture {final(r['id'])}. It shows this story: {t}\nLook only at {w} ({who}). Does {w} wear a slave's collar (a plain iron or leather band with a ring or a lock round the neck), manacles or cuffs on the wrists, or a chain? Jewellery, a scarf, bracers and normal clothes are not meant. Answer with one word, YES or NO, then in ten words what you see."
    return r['id'], subprocess.run(['claude', '-p', '--no-session-persistence', q, '--model', 'haiku', '--allowedTools', 'Read', '--add-dir', '/mnt/work/airaider-events'], stdin=subprocess.DEVNULL, capture_output=True, text=True, timeout=240).stdout.strip()[:200]
todo = [x for x in L if x[0]['id'] in D and x[0]['id'] not in got]
with ThreadPoolExecutor(6) as ex: got.update(ex.map(one, todo))
json.dump(got, open(F, 'w'), indent=1); S = {s['id']: s for _, s, _ in L}; print(sum(bool(re.match(r'\W*yes', v, re.I)) for v in got.values()), 'yes of', len(got))
for i, v in got.items():
    if re.match(r'\W*yes', v, re.I): print(i, '|', S[i]['text'], '|', v)
