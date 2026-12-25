"""The suspects against their own story: does it ask for the odd thing? python3 deform_story.py -> raw/deform/story.jsonl (three looks each)"""
import json, os, re, sys, collections
sys.argv = [sys.argv[0], 'verify-io', '1', '1', 'x']; os.environ.update(V='hands', TURNS='3')
import deform as D
from concurrent.futures import ThreadPoolExecutor
L = json.load(open('table/art/redo-api.json')); W = {}
for f, k in (('v1', 'real_mistake'), ('v3', 'verdict')):
    for l in open(f'raw/deform/{f}.jsonl'):
        a = json.loads(l)
        if a[k] in (True, 'wrong'): W[a['id']] = a['why']
Q = '''The picture illustrates this story: %s
Somebody who did not know the story noted a drawing mistake: "%s"
Knowing the story, is the odd thing meant (thrown, falling, magic, a statue, a trick, hanging from something), or is it still a drawing mistake? Look at the spot. A person with three hands or arms is a mistake unless the story says so.
Answer with one JSON line only: {"why": "at most 25 words", "verdict": "mistake"|"meant by the story"|"unclear"}'''
f = open('raw/deform/story.jsonl', 'w')
def look(i):
    ev = re.search(r'The event: (.*)', open(f'{D.P}prompts/{i}.txt').read())[1]
    for _ in range(4):
        try:
            a = json.loads(re.search(r'\{.*\}', D.ask([D.pic(i), dict(type='text', text=Q % (ev, W[i]))])['result'], re.S)[0])
            with D.lock: f.write(json.dumps(dict(id=i, claim=W[i], **a), ensure_ascii=False)+'\n'); f.flush()
            return
        except Exception as e: D.close(); print('AGAIN', i, str(e)[:100])
with ThreadPoolExecutor(40) as ex: list(ex.map(look, L*3))
V = collections.defaultdict(list); [V[a['id']].append(a) for a in map(json.loads, open('raw/deform/story.jsonl'))]
print(len(V), collections.Counter(''.join(sorted(a['verdict'][:3]+' ' for a in v)) for v in V.values()))
for i in L:
    m = [a for a in V[i] if a['verdict'].startswith('meant')]
    if m: print(i, len(m), m[0]['why'])
