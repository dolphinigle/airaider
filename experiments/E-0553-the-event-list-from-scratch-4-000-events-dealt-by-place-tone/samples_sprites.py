"""Each sample's concept and sprites (the designer, 2026-12-22: "for each evnet, the table should generate the concept, and if units are involved, what sprite to use (eg leisure? walking? etc)").
python3 samples_sprites.py -> table/p100/samples-sprites.jsonl"""
import json, sys
from concurrent.futures import ThreadPoolExecutor
sys.argv = ['x', 'none']; import plan
from llm import ask, lines
SPRITES = {'idle': 'stands, breathing, looking on', 'walk': 'walks on the spot', 'work': 'does their own trade with its tool', 'leisure': 'their own off-duty pleasure, held', 'rest': 'sits or lies down, dozing or relaxing', 'celebrate': 'cheers in triumph', 'attack': 'strikes with their weapon', 'hurt': 'struck, or badly shocked; never for sadness (that is serious or rest)', 'serious': 'a hard, held pose: grim, angry or stern'}
ALL = [t for v in plan.SHOW.values() for t in v] + [t for _, v in plan.SHOW2 for t in v]
SYS = 'You finish the rows of an event table for a fantasy RPG about a mercenary company. An event is a card: a picture, a title and a short text. In front of the picture stand the small animated sprites of the units it is about.'
def part(P):
    q = 'For each event write two things.\n1. "concept": the event in one plain sentence of 10 to 20 words, as an art director needs it: who does what, where, and the one thing to see.\n2. "sprites": for each unit the text names ({A}, {B}), the one sprite that best shows what that unit does or feels in this story. Where the text names no unit but our mercs or thralls are in it, use "all" for them. Where none of ours are in it, use {}. Two units in one event usually need two different sprites. The sprites, and there are no others:\n' + '\n'.join(f'- {k}: {v}' for k, v in SPRITES.items()) + '\n\nThe events:\n' + '\n'.join(f'{i}. {t}: {plan.CARD[t]["text"]}' for i, t in P) + '\n\nOne JSON line an event and nothing else: {"n":1,"concept":"...","sprites":{"A":"work"}}'
    t, n = ask(SYS, q, 'low', writes=False); return lines(t)
if __name__ == '__main__':
    N = list(enumerate(ALL, 1))
    with ThreadPoolExecutor(2) as ex: E = sorted((e for p in ex.map(part, (N[::2], N[1::2])) for e in p), key=lambda e: e['n'])
    assert [e['n'] for e in E] == list(range(1, len(ALL) + 1))
    for e in E:
        e['title'] = ALL[e['n'] - 1]; x = plan.CARD[e['title']]['text']; want = {k for k in 'AB' if '{%s}' % k in x}; got = set(e['sprites'])
        bad = [v for v in e['sprites'].values() if v not in SPRITES] + ([f'cast {got} wants {want}'] if (want and got != want) or (not want and got - {'all'}) else [])
        print(e['title'], '|', e['concept'], '|', e['sprites'], bad or '')
    open('table/p100/samples-sprites.jsonl', 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in E))
