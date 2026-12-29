"""Fresh readers over the picture plans of dispo2: RUN=1 python3 dispo_plan_read.py"""
import json
from concurrent.futures import ThreadPoolExecutor
from llm import ask, lines
S = {e['id']: e for e in json.load(open('table/art/dispo2-in.json'))}; R = [json.loads(l) for l in open('table/art/dispo2.jsonl')]
def go(P): return lines(ask('You check picture plans for a game. JSON lines only.', 'Each line: a story, who is in it, and the plan for its one picture. Thralls wear a plain iron collar; mercs, guards and overseers do not. Report only real faults: the plan contradicts the story (wrong sex, wrong moment, somebody needed is missing, a thing the story denies is there), a pose no body can take, somebody who could look like a child, a thrall shown whipped, bleeding or sexy, a place where it could not happen, "behind" that breaks the story. One JSON line each: {"id":"..","fault":"..","mend":"the smallest change"}; if none {"id":"none"}.\n\n' + '\n'.join(f"{r['id']} ({S[r['id']]['who']}) {S[r['id']]['title']}: {S[r['id']]['text']}\n   PLAN {json.dumps({k: v for k, v in r.items() if k != 'id'}, ensure_ascii=False)}" for r in P), 'medium', writes=False)[0])
with ThreadPoolExecutor(4) as ex: [print(x) for r in ex.map(go, [R[i::4] for i in range(4)]) for x in r]
