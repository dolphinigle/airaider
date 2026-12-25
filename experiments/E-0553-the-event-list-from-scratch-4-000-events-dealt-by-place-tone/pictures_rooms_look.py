"""Does each redrawn picture show the right place, people and moment? Haiku, one picture a call. python3 pictures_rooms_look.py RUN ID .. -> raw/deform/RUN.jsonl"""
import json, os, re, sys, time
A = sys.argv; sys.argv = [A[0], 'verify-io', '1', '1', 'x']; os.environ.update(PICS='redraw', TURNS='3')
import deform as D
from concurrent.futures import ThreadPoolExecutor
B = '/mnt/work/airaider/airaider-events/redraw/prompts/'
Q = '''This picture was painted for a game's story card. The painter was told:
%s
Look first, then compare. Answer with one JSON line only:
{"place": "what place you see and what shows it is indoors or outdoors, at most 20 words", "people": ["each main person: people, man or woman, clothes, what they do"], "wrong": ["each clear mismatch a player would notice: the place indoors instead of outdoors or the other way round, a main person missing or of another kind or sex, captives or thralls without plain ragged clothes, the story's key moment not shown or contradicted, readable writing, anybody who looks like a child, nudity"], "serious": 0-10}
"wrong" is [] when the card and the picture fit; small details, and people behind who differ a little, are no mismatch.'''
f = open(f'raw/deform/{A[1]}.jsonl', 'w')
def look(i):
    t = open(f'{B}{i}.txt').read(); t = t[t.index('The event:'):t.index('\nStyle:')]; t = re.sub(r' Everyone is drawn as.*?right now\.', '', t)
    for _ in range(4):
        try: a = json.loads(re.search(r'\{.*\}', D.ask([D.pic(i), dict(type='text', text=Q % t)])['result'], re.S)[0]); break
        except Exception as e: D.close(); print('AGAIN', i, str(e)[:120], flush=True); time.sleep(3)
    else: return print('UNSEEN', i)
    with D.lock: f.write(json.dumps(dict(id=i, **a), ensure_ascii=False) + '\n'); f.flush()
T = time.time()
with ThreadPoolExecutor(8) as ex: list(ex.map(look, A[2:]))
f.close(); R = [json.loads(l) for l in open(f'raw/deform/{A[1]}.jsonl')]; print(len(R), 'looked at in', round(time.time() - T), 's')
for a in sorted(R, key=lambda a: -float(a['serious'])):
    if a['wrong']: print(a['id'], a['serious'], '|', a['place'], '|', a['wrong'])
