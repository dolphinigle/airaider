"""New stories where the readers found one told already (table/beast/read.json): four tries for each. RUN=1 python3 beast_new.py e5444-1 .. -> table/beast/new-tries.jsonl"""
import json, sys
import beast, guide, lands as L
from beast_in import rd, NEW
from llm import ask, lines
E = {e['id']: e for e in rd(NEW)}; X = sys.argv[1:]; whole = '\n'.join(f"{i} [when: {e['needs']}] [{e['star']}★ {e['side']}; {e['effect']}] {e['general']}\n" + '\n'.join(f"   {'OUT ' if i + '-' + str(c['v']) in X else ''}{i}-{c['v']} ({c['who']}) {c['title']}: {c['text']}" for c in e['cards']) for i, e in E.items())
near = L.nearest([E[x[:-2]]['cards'][int(x[-1]) - 1]['title'] + ' ' + E[x[:-2]]['cards'][int(x[-1]) - 1]['text'] for x in X], 5)
q = beast.LORE + '\n\nThe whole table of events, four stories each. The ones marked OUT are told already elsewhere in the game:\n' + whole + '\n\nWhat stands elsewhere, near the ones that are out:\n' + '\n'.join(f'{x}:\n' + '\n'.join('   ' + b for _, b in n) for x, n in zip(X, near)) + '\n\nFor each OUT story write four new ones, each another incident than all of these: a plain natural thing that happens because {A} or {B} was a beast handler, fits the trigger, the general line, the star, and leads honestly to that effect. The sexes stay as they are written there. 20 to 38 words, two or three short plain sentences; it is read alone, says the background and the other one\'s trait in its own words, and ends plainly on what came of it.\nOne JSON line each: {"id":"e5444-1","title":"two to five words","text":"..."}'
r, k = ask(guide.text(), q, 'medium'); R = lines(r); open('table/beast/new-tries.jsonl', 'w').write(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in R)); print(k)
for x, n in zip(R, L.nearest([x['title'] + ' ' + x['text'] for x in R], 1)): print(x['id'], x['title'], '|', x['text'], '\n        ~', n[0][1][:170])
