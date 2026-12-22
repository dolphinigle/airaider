"""Is each event's trigger whole? Two questions to a fresh reader (the designer, 2026-12-23): does the story need something of ours that the trigger does not name, and is the trigger so loose that the event would be odd for just any unit? python3 trigger_check.py NAME (table/p100/NAME.jsonl)"""
import json, sys
from concurrent.futures import ThreadPoolExecutor
from llm import ask, lines
SYS = '''You check the triggers of events in a fantasy mercenary management game. An event comes only when its trigger is true; the game then puts any unit that fits in the place of {A} and {B}. Report an event only for one of these two faults:
1. "more": the story needs something about the PLAYER'S OWN state that the trigger does not promise: a season or its weather (snow, ice and frost need winter; a hot day needs summer; a harvest needs autumn; plain rain, wind or cold water needs nothing); a special building of ours or its worker (Shrine, Alchemy Lab, Infirmary, Brewery and so on); thralls or captives; the land around our fort; a quest; a trait, past, people, job or tie of {A} or {B}. Every fort has these and they need nothing: walls, a gate, a yard, a hall with tables, bunks, a cellar, storerooms, a well, a cook at a fire, horses and wagons, a captain, guards, a healer. What the story itself brings (a stranger, a village, a monster, a find) and what happens far away need nothing. A good that the effect takes away needs nothing.
2. "loose": the story is about {A} or {B}, and the trigger does not say what kind of unit it is, or the thing it says has nothing to do with what happens, so that it would feel odd for just any merc or thrall.
Answer with one JSON line for each faulty event and nothing else: {"n":12,"fault":"more","what":"winter","why":"at most 12 words"}. If there are none answer {"none":true}.'''
def check(E, parts=3):
    if not E: return {}  # a table of small news and big events has no drawn ones
    parts = min(parts, len(E))
    def one(k): return lines(ask(SYS, '\n'.join(f"{e['n']}. Trigger: {e['needs'] or 'none, any week'}. {e['title']}: {e['text']}" + (f" Effect: {e['effect']}" if e['effect'] else '') for e in E[k::parts]), effort='low', writes=False)[0])
    with ThreadPoolExecutor(parts) as X: return {x['n']: x for r in X.map(one, range(parts)) for x in r if 'fault' in x and 'n' in x}
if __name__ == '__main__':
    E = {e['n']: e for e in map(json.loads, open(f'table/p100/{sys.argv[1]}.jsonl'))}
    for n, x in sorted(check(list(E.values())).items()): print(n, x['fault'], x.get('what'), '|', x.get('why'), '|', E[n]['needs'], '|', E[n]['title'], '|', E[n]['text'])
