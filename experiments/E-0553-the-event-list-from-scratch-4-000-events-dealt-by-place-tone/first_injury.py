"""The first injury, one event for each kind of injury (D-1103, "firs injury should have 5 variants dpeending on the injury type"): five events, four variants each.
RUN=1 EVD=table/run/ python3 first_injury.py -> table/memories/injury/{raw,read,pick}.jsonl; memories.py puts them into the list"""
import collections, json, os
from concurrent.futures import ThreadPoolExecutor
import memories as M
O = 'table/memories/injury/'; PARTS = ['arm', 'leg', 'head', 'face', 'chest']
FACT = '''The event: The first injury. Once a game: for the first time one of our mercs, {A}, is wounded, and has to rest for a while. Until now everybody always came home whole. {A} is the lead. There are five events of it, one for each kind of injury: ''' + ', '.join(PARTS) + '''. Each story says plainly that {A} is the first of our mercs who ever got wounded, and which part is hurt ("her arm", "his face"). The little moment comes from that part being hurt: what {A} cannot do, what others do for {A}, how it looks; it would make no sense for another part. The wound is not grave: {A} will be fine. Never how it was got in detail, no blood, no body part lost, nothing disgusting.'''
J = '{"part":"arm","v":1,"title":"...","text":"...","pose":"idle|talk|angry|surprised|sad|walk|work|rest|leisure"}'
def say(L): return '\n'.join(f"{x['id']} [{x['pose']}] {x['title']}: {x['text']}" for x in L)
def save(f, L): open(O + f, 'w').write(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in L))
def main():
    from llm import ask, lines; import guide; os.makedirs(O, exist_ok=True); N = M.near(); SY = guide.text() + '\n\n---\n' + M.SHAPE
    def w(k): return [dict(x, id=f"{x['part']}{k}-{x['v']}") for x in lines(ask(SY, f'These stand already; tell none of them again:\n{N}\n\n{FACT}\nWrite two events for each of the five parts, four variants each: 40 stories. No two of the 40 share a plot or a joke. {["Begin with the leg.", "Begin with the face."][k]}\nOne JSON line a story, nothing else:\n{J}', 'medium')[0])]
    with ThreadPoolExecutor(2) as ex: L = [x for r in ex.map(w, range(2)) for x in r]
    n = collections.Counter()
    for x in L: n[x['id']] += 1; x['id'] += 'ab'[n[x['id']] - 1]
    save('raw.jsonl', L); print(len(L), 'written', flush=True); S = 'You read little stories for a fantasy game. Answer only with JSON lines, one for each fault, nothing for a story that is fine.'
    Q = ['A stranger reads each once. Report a story when something is unclear, contradicts itself or the fact it tells, is not what people would do, would fit any other wound just as well, has a joke that needs explaining, or when its end does not follow. {"id":"..","fault":"..","serious":1-5}\nThe facts:\n' + FACT + '\n\n' + say(L), 'The first list stands already, the second is new. Report every new story that tells the same little plot or joke as another one, old or new. {"id":"new one that should go","fault":"same as ..","serious":1-5}\nSTANDING:\n' + N + '\n\nNEW:\n' + say(L)]
    with ThreadPoolExecutor(2) as ex: R = [x for r in ex.map(lambda q: lines(ask(S, q, 'medium', writes=False)[0]), Q) for x in r]
    save('read.jsonl', R); print(len(R), 'marks', flush=True); F = collections.defaultdict(list); [F[x['id']].append(f"{x['fault']} ({x['serious']})") for x in R]
    P = lines(ask(SY, f'{FACT}\nReaders marked some of these candidates. Choose the best story for each part and each variant (1 men only, 2 women only, 3 a man leads and a woman has a part, 4 a woman leads and a man has a part): 20 stories. Mend what the readers marked, or leave the story out. No two of the 20 may share a plot or a joke.\n\n' + '\n'.join(say([x]) + (f"\n    READERS: {'; '.join(F[x['id']])}" if x['id'] in F else '') for x in L) + f'\n\nOne JSON line a story, nothing else, with "from":"the id" added:\n{J}', 'medium')[0])
    save('pick.jsonl', P); print(len(P), 'chosen')
if __name__ == '__main__': main()
