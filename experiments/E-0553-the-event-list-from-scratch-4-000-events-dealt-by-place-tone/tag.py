# E-0553 (D-1103 point 1730): the variety tags, read after the writing by a zero-context reader (Opus low, text only), never dealt and never
# asked of the writer (the designer: "let writer has freedom. only deal vague tags like tone, etc"). python3 tag.py OUT.jsonl FILE.jsonl ...
# -> one line a telling: {"id","k","tags":{...}}; 40 events a call, 4 calls at once; skips what OUT has. check_variety.py counts them.
import json, sys, os, glob
from concurrent.futures import ThreadPoolExecutor
from llm import ask, lines
from check import D
src = open(os.path.dirname(os.path.abspath(__file__)) + '/deal.py').read(); _ns = {}; exec(src[src.index('TONES = '):src.index('\nFRAMES')], _ns); TONES, KINDS = _ns['TONES'], _ns['SHAPES'] + ['a slice of life']
LISTS = {
    'restraint': ['none', 'collar', 'cuffs or chains', 'rope', 'cage', 'stocks or yoke', 'gag, hood or muzzle'],  # every one that shows
    'marks': ['none', 'scars or lash marks', 'bruises or bandages', 'blood', 'dirt, soot or sweat'],
    'doing': ['work', 'fight', 'play or a game', 'eat or drink', 'rest or sleep', 'talk', 'travel', 'hunt or fish', 'care for someone', 'celebrate', 'sneak', 'punish', 'search', 'make or mend', 'trade'],
    'weapons': ['none shown', 'carried', 'drawn or used'],
    'animal': None,  # one word, or "none"
    'spark': ['an accident', 'a find', 'a visitor or stranger', 'the weather or season', 'a quarrel', 'a bet, dare or contest', 'a habit or custom', 'an order or a request', 'a theft or a trick', 'news or a rumour', 'a want (hunger, cold, boredom)', 'a job going on', 'a threat or attack', 'a gift'],
    'outcome': ['lost or spoiled', 'broken', 'stolen', 'given', 'found', 'made', 'won', 'learned', 'spent or used up', 'saved or rescued', 'hurt', 'nothing changes hands'],
    'ending': ['laughter', 'relief', 'pride', 'warmth', 'wonder', 'unease', 'fear', 'anger', 'sadness', 'triumph'],
    'tone': None, 'kind': None,  # as read (the designer: "youre missing the key tag: tone"); code compares them with the dealt ones
    'incident': None,  # what happens, 2-4 words
}
SYS = '''You tag short event stories from a fantasy mercenary-company game, so their variety can be counted. You know nothing else about the game. For each telling, read its title, text and picture scene, and tag what is there; never guess beyond the words.

Tags, each from its list exactly:
''' + '\n'.join(f'- {k}: ' + ('; '.join(f'"{x}"' for x in v) + (' (a list: every one that shows; "none" alone if none)' if k == 'restraint' else '') if v else {'animal': 'one word for the main animal, or "none"', 'incident': 'what happens, in 2-4 plain words (e.g. "goat eats the washing")', 'tone': 'the tone the telling has, one of ' + '; '.join(f'"{x}"' for x in TONES), 'kind': 'the kind of story it is, one of ' + '; '.join(f'"{x}"' for x in KINDS)}[k]) for k, v in LISTS.items()) + '''
`spark` is what sets the story off, `outcome` how its result comes about, `ending` the feeling it ends on.

Output: only JSON lines, one a telling, nothing else: {"id":"...","k":1,"tags":{"restraint":["none"],"marks":"none","doing":"work","weapons":"none shown","animal":"none","spark":"an accident","outcome":"broken","ending":"laughter","tone":"funny","kind":"a mishap","incident":"..."}}'''
def items(f):  # (id, k, dealt tone, dealt kind, title, text, scene)
    for e in map(json.loads, open(f)):
        if 'tellings' in e:
            for k, t in enumerate(e['tellings'], 1):
                if t: d = D.get(e['id'], {}).get('tellings', [{}] * 9)[k - 1]; yield e['id'], k, d.get('tone', '?'), d.get('kind', '?'), t['title'], t['text'], t['scene']
        else: yield e['id'], 1, '?', '?', e.get('t', ''), e.get('l', ''), e.get('scene', '')
def call(xs):
    q = '\n\n'.join(f'## {i} telling {k}\n{ti}: {tx}\nScene: {sc}' for i, k, tn, kd, ti, tx, sc in xs)
    for _ in range(3):
        try: text, _ = ask(SYS, q, effort='low'); break
        except Exception as x: print('waits', str(x)[:100], flush=True)
    else: return []
    want = {(i, k) for i, k, *_ in xs}
    return [x for x in lines(text) if (x.get('id'), x.get('k')) in want and isinstance(x.get('tags'), dict)]
if __name__ == '__main__':
    out = sys.argv[1]; have = {(x['id'], x['k']) for x in map(json.loads, open(out))} if os.path.exists(out) else set()
    xs = [x for f in sys.argv[2:] for x in items(f) if (x[0], x[1]) not in have]; groups = [xs[n:n + 160] for n in range(0, len(xs), 160)]
    with ThreadPoolExecutor(4) as ex:
        for r in ex.map(call, groups):
            with open(out, 'a') as f: f.write(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in r))
            print(len(r), 'tagged', flush=True)
