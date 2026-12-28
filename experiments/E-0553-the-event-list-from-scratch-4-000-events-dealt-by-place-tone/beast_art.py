"""The pictures of the Beast Handler events: one of each event's mixed stories (3 or 4). python3 beast_art.py build E5444=3 ..  -> table/art/beast-in.json, -note.txt ; RUN=1 python3 art_lean.py write beast ;
RUN=1 python3 beast_art.py read (fresh readers) ; beast_art.py table -> table/beast/art-table.json (what tools/art-gate.mjs reads) ; beast_art.py prompts -> raw/beast/prompts ; beast_draw.sh ID.. ; beast_look.sh ID.."""
import json, os, sys
import art_lean as A, art_run as RU
NEW = [json.loads(l) for l in open('table/beast/new.jsonl')] if os.path.exists('table/beast/new.jsonl') else []; BY = {e['id']: e for e in NEW}
NOTE = '''About this table. Every event has one person who was a beast handler: somebody who lived by handling animals (a herder, a horse breaker, a falconer, a keeper of a menagerie, a tamer). They are one of our mercs or thralls now.
- Paint the moment the story turns on, the thing that happens in it. When an animal is what the story is about, it is in the picture, large and plain to see, and "view" makes room for it; it is a grown animal and a real animal, never a person of the beast peoples.
- In a story without an animal there is none in the picture.
- A beast handler is dressed as the merc or thrall they are now: practical clothes, now and then one thing from the old trade (a leather arm guard, a coiled rope, a whistle on a cord). Not a costume, never the same thing twice.
- A thrall wears plain worn clothes and an iron collar and is never "hot". A merc wears no collar and no chains.
- Animals bite, kick and scratch in some stories: no blood, no wound seen open.
- The beast handlers are of all nine peoples; a people is not chosen for its animal ears or its horns.
- No season and no snow. Our fort has stone rooms, a yard, walls and a gate; no stable full of beasts, no special land.
'''
def build(*P):
    out = []
    for p in P:
        i, v = p.lower().split('='); e = BY[i]; c = e['cards'][int(v) - 1]; assert v in '34'; out.append(dict(id=f'{i}-{v}', why=f"{e['row']}. {e['needs']}", v=int(v), who=c['who'] + ', the others men and women', title=c['title'], text=c['text']))
    A.save('beast', out); open(A.D + 'beast-note.txt', 'w').write(NOTE); print(len(out))
IN = lambda: {r['id']: r for r in json.load(open(A.D + 'beast-in.json'))}
person = lambda p: f"{p[0]}: {p[1]} {p[2]}, {p[3]}" + (f" ({p[4]})" if p[4] else '')
around = lambda r: r['behind'] + (' (' + ', '.join(o if isinstance(o, str) else f'{o[0]}: {o[1]}' for o in r['others']) + ')' if r['others'] else '')
def table():
    S = IN(); R = A.load(A.D + 'beast.jsonl'); [print(r['id'], RU.fault(r, S[r['id']])) for r in R if RU.fault(r, S[r['id']])]
    json.dump([dict(id=r['id'], concept=S[r['id']]['title'] + ': ' + S[r['id']]['text'], artConcept='; '.join(person([A.who_is(p[0], r['names']), *p[1:]]) for p in r['people']) + f". {r['place']}; {r['hour']}; {r['mood']}; {r['view']}. Behind them: {around(r)}.") for r in R], open('table/beast/art-table.json', 'w'), ensure_ascii=False, indent=1); print(len(R), 'rows')
def show():
    S = IN()
    for r in A.load(A.D + 'beast.jsonl'): print('\n' + r['id'], S[r['id']]['title'], '|', S[r['id']]['text'], '\n   ', '; '.join(person(p) for p in r['people']), '|', r['place'], '|', r['hour'], '|', r['mood'], '|', r['view'], '|', r['tone'], '| behind', around(r))
def read():
    import concurrent.futures as cf, llm
    S = IN(); R = A.load(A.D + 'beast.jsonl'); row = lambda r: json.dumps(dict(id=r['id'], story=S[r['id']]['title'] + ': ' + S[r['id']]['text'], **{k: w for k, w in r.items() if k not in ('id', 'tone')}), ensure_ascii=False)
    SYS = 'You check picture plans for a fantasy game about a mercenary fort. All people are adults. Answer only with JSON lines, one for each fault, nothing for a row that is fine.'
    one = 'Each row is a story and the plan of its picture: the main people, how many stand behind, place, hour, mood, view. The painter reads the whole story too, so "the animal is not named" is no fault unless the view or the place leaves no room for it. Report a row when the picture would contradict its story (wrong place, hour, person, man or woman, too many or too few people), when the one thing the story or its joke turns on could not be seen, or when the moment cannot be drawn as one clear picture. {"id":..,"fault":..,"better":..,"serious":1-5}\n\n'
    side = 'These are the plans of one set of pictures, seen side by side by the player. Report pictures that would look alike (the same place, view and action), and any place, hour or kind of figure used far too often. {"ids":[..],"alike":..,"serious":1-5}\n\n'
    jobs = [('row', one + '\n'.join(map(row, R[k::2]))) for k in range(2)] + [('side', side + '\n'.join(map(row, R)))]
    with cf.ThreadPoolExecutor(3) as ex: out = list(ex.map(lambda j: (j[0], llm.lines(llm.ask(SYS, j[1], effort='low', writes=False)[0])), jobs))
    for k, L in out: print(k, len(L)); [print('  ', json.dumps(x, ensure_ascii=False)) for x in L]
def prompts(): A.prompts('beast', '', [r['id'] for r in A.load(A.D + 'beast.jsonl')], 'raw/beast/prompts/{id}.txt'); print(len(os.listdir('raw/beast/prompts')))
if __name__ == '__main__': dict(build=build, table=table, show=show, read=read, prompts=prompts)[sys.argv[1]](*sys.argv[2:])
