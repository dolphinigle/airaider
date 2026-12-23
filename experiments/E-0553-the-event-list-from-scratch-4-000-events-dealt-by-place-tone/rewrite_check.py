# two fresh readers on the rewritten stories: does anybody or any animal die, and does each make sense for its trigger and effect
import glob, json, llm, rewrite as W
from concurrent.futures import ThreadPoolExecutor
ids=[json.loads(l)['id'] for f in sorted(glob.glob('table/rewrite/*.jsonl')) for l in open(f)]
def row(i): e,k,c=W.get(i); return f"{i} | when: {e.get('needs') or e['row']+': '+e['thing']} | what the player gets: {e.get('effect') or e['thing']} | in it: {c['who']} | {c['title']}: {c['text']}"
S='You read short event stories of a fantasy game as an ordinary player, once each. Flag a story only for a real fault: an animal or person dies or a player would think so; it does not make sense; what the player gets does not follow from it; the "when" is not in it; a sentence is unclear. Answer with one JSON line per faulty story: {"id":"...","fault":"..."}; if none, NONE.'
with ThreadPoolExecutor(2) as ex:
    for t,_ in ex.map(lambda k: llm.ask(S,'\n'.join(map(row,ids[::k])),effort='low',writes=False),(1,-1)): print(t,'\n--')
