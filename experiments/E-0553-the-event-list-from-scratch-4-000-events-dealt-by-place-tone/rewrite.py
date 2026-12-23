"""Stories in which something the player can get attached to dies, written again so that nobody dies (D-1103 point 2075).
python3 rewrite.py NAME LISTFILE -> table/rewrite/NAME.jsonl {id, title, text, sprites, was}; the events' other stories stand and are shown to the writer"""
import json, os, sys, time
import guide, llm
from full import SPRITES
I = {}
for f in ('four', 'one'):
    for l in open(f'table/final/{f}.jsonl'): r = json.loads(l); I[r['id']] = r
def get(i): e, k = i.rsplit('-', 1); return I[e], int(k), I[e]['cards'][int(k) - 1]
SYS = 'You write the events of a fantasy RPG about a mercenary company, its mercs and its thralls.\n\n' + guide.text()
RULES = f'''The stories below are finished, but in each of them somebody or something the player can get attached to dies. Write each one again so that nobody dies.

- What is lost is lost another way that makes sense here: the animals break out and run off, are driven off or stolen, are carried away alive, follow somebody, or are hurt or sick and of no use for now. Hurt is fine. Say it so plainly that no player wonders whether they died.
- Choose what fits this story best, and vary it across the whole list. Not every herd runs away.
- Keep what is good in the old story: the same people, the same cause where it still works, the same size, and the feeling that suits it. It may still be a bad day. Where the death was the whole story, think of a new one for the same trigger and effect.
- Everything the trigger names is still the reason, and the last sentence still gives the effect. Beasts lost for good stay lost.
- Keep "who is in it" exactly: the sexes, and {{A}} and {{B}}, never named otherwise.
- The event's other stories stand. Yours is a different incident from each of them.
- A title of two to five words; two or three short sentences, 15 to 40 words.
- "sprites": the one that shows what each does or feels, for {{A}}, {{B}}, or "all" where the story names nobody: {', '.join(SPRITES)}.

One JSON line a story, in this order, and nothing else:
{{"id":"...","title":"...","text":"...","sprites":{{"A":"sad"}}}}

The stories:
'''
def show(i):
    e, k, c = get(i); o = [x for n, x in enumerate(e['cards'], 1) if n != k][:4]
    return f"\n{i} | trigger: {e.get('needs') or e['row'] + ': ' + e['thing']} | effect: {e.get('effect') or 'none beyond that'} | {e['star']} star | who is in it: {c['who']}\n  old: {c['title']}: {c['text']}\n" + ''.join(f"  another story of this event, it stands: {x['title']}: {x['text']}\n" for x in o)
if __name__ == '__main__':
    name, ids = sys.argv[1], open(sys.argv[2]).read().split(); t0 = time.time(); os.makedirs('table/rewrite', exist_ok=True)
    t, n = llm.ask(SYS, RULES + ''.join(map(show, ids)), 'medium'); R = [r for r in llm.lines(t) if r['id'] in ids]
    assert [r['id'] for r in R] == ids, [i for i in ids if i not in [r['id'] for r in R]]
    open(f'table/rewrite/{name}.jsonl', 'w').write(''.join(json.dumps({**r, 'was': {k: get(r['id'])[2][k] for k in ('title', 'text')}}, ensure_ascii=False) + '\n' for r in R)); print(len(R), n, 'tokens', round(time.time() - t0), 's')
    for r in R:
        c = get(r['id'])[2]; w = len(r['text'].split()); bad = [x for x in ('{A}', '{B}') if (x in r['text']) != (x in c['text'])] + ([f'{w} words'] if not 15 <= w <= 42 else []) + [f'sprite {v}' for v in r['sprites'].values() if v not in SPRITES]
        print(r['id'], bad or '', r['title'], ':', r['text'], r['sprites'])
