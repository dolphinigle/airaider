"""Brainwashed is magic now: a spell or mind control, no longer training or breaking (D-1103, the designer, 2026-12-31). RUN=1 python3 brainwashed.py -> table/dispo/brainwashed.json {story: title, text}, put in by dispositions.py. The pictures stay, so what they show stays."""
import json, re
import guide
from llm import ask, lines
E = [e for f in ('four', 'one') for e in map(json.loads, open(f'table/final/{f}.jsonl')) if e.get('thing', '').lower() == 'brainwashed' or any(w.get('is') == 'brainwashed' for w in e.get('when') or [])]
S = {f"{e['id']}-{c.get('v') or k}": (e, c) for e in E for k, c in enumerate(e['cards'], 1)}
Q = '''These stories are about a thrall of ours who is brainwashed. What that means has changed. It is magic now: a spell sits on the thrall's mind and controls it (an enchantment, a charm, a hypnotic amulet, a potion, a witch's or a sorcerer's work, a voice in the head that gives the orders). It is no longer psychological: nobody was trained, broken, taught or beaten into it, and nobody stopped thinking for himself out of habit.

Change each story so that a reader sees at once that magic does it, with as few changed words as that takes:
- The incident, who is in it, where it happens and how it ends all stay, because the picture is drawn already and the outcome is fixed by the game. A small sign of the magic may be told if a picture without it is still right (what the spell makes the thrall say or do; that the spell takes every word for an order).
- One plain mention of the magic in every story, worded differently from story to story: under a spell, enchanted, bewitched, the charm on her mind, the spell that controls him. Where the word "brainwashed" stands, it may stay beside it, or go.
- We did not have to cast it ourselves; where it does not matter, leave open who did.
- 25 to 42 words, the last sentence with the outcome as it is. The title stays unless it no longer fits. {A} and {B} stay as they are.

One JSON line a story, all of them, nothing else: {"id":"e0181-1","title":"...","text":"..."}

'''
def put_in():  # called by finalize.py after retro_apply.py, which writes e3880 anew
    N = json.load(open('table/dispo/brainwashed.json')); p = 'table/final/four.jsonl'; L = [json.loads(l) for l in open(p)]; n = 0
    for e in L:
        for c in e['cards']: n += bool(x := N.get(f"{e['id']}-{c['v']}")); c.update(x or {})
    open(p, 'w').writelines(json.dumps(e, ensure_ascii=False) + '\n' for e in L); print(n, 'stories of the brainwashed are magic')
if __name__ == '__main__':
    t, _ = ask('You write the events of a fantasy game about a company of mercenaries. They are read once on a small card, by players for whom English may be a second language.\n\n' + guide.text(), Q + '\n'.join(f"{i} | outcome: {e.get('effect') or 'the captive becomes our thrall today'} | {c['title']}: {c['text']}" for i, (e, c) in S.items()), 'medium')
    N = {x['id']: {'title': x['title'], 'text': x['text']} for x in lines(t) if x.get('id') in S}
    for i, x in N.items():
        a, b = (set(re.findall(r'\{\w+\}', y)) for y in (S[i][1]['text'], x['text'])); n = len(x['text'].split()); print(i, x['title'], ':', x['text'], '' if a == b else f'NAMES {a} {b}', '' if n < 50 else f'{n} words')
    json.dump(N, open('table/dispo/brainwashed.json', 'w'), ensure_ascii=False, indent=1); print(len(N), 'of', len(S))
