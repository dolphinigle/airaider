"""Fresh readers on table/p100/all.jsonl, side by side: four parts read for sense (the card alone), one for twins among the 100 and everything told. -> table/p100/all-reads.json"""
import json, sys
from concurrent.futures import ThreadPoolExecutor
from llm import ask, lines
E = [json.loads(l) for l in open('table/p100/all.jsonl')]
TOLD = [json.loads(l) for f in ('ideas/pairs', 'ideas/mixed', 'ideas/families', 'ideas/tierpairs', 'p100/pilot', 'p100/favour', 'p100/samples', 'p100/small') for l in open(f'table/{f}.jsonl')]
def cards(i):
    q = ('You play a fantasy RPG for the first time. You run a mercenary company in a fort: mercs are its fighters and workers, thralls its captive workers (their Terror going up is good for you: they obey). An event card comes up: a title and a short text. A [news] card is only small news from the paper and never gives or costs anything. {A} and {B} stand for names. You know nothing else.\n\nFor each card: "clear" 1-5, is it plain on one reading what happened and why; "sense" 1-5, would such people do this for this reason; "fun" 1-5, are you glad you saw it; and "fault": "" or, under 20 words, whatever makes no sense, is not said, comes from nowhere, reads as a forced joke or a clever line, or does not lead to its effect. Be honest and strict. One JSON line for every card and nothing else: {"n":1,"clear":5,"sense":5,"fun":4,"fault":""}\n\n'
         + '\n'.join(f'{e["n"]}. ' + (f'[news: {e["row"]}] ' if e['kind'] == 'small' else f'[comes up when: {e["needs"]}] ') + f'{e["title"]}: {e["text"]}' + (f' Effect: {e["effect"]}' if e['effect'] else '') for e in E[i::4]))
    return lines(ask('You are a player and an honest reader. Answer only with JSON lines.', q, 'low', writes=False)[0])
def twins(_):
    q = 'Events of one game: new ones (N) and older ones (O). List every pair, with at least one N, that a player would feel is the same story again: the same thing done for the same reason, or the same moment. Not just the same subject. One JSON line each and nothing else: {"a":"N1","b":"O4","why":"under 15 words"}\n\n' + '\n'.join([f'N{e["n"]}. {e["title"]}: {e["text"]}' for e in E] + [f'O{i}. {e["title"]}: {e["text"]}' for i, e in enumerate(TOLD, 1)])
    return lines(ask('You are a careful editor. Answer only with JSON lines.', q, 'low', writes=False)[0])
with ThreadPoolExecutor(5) as ex: tw = ex.submit(twins, 0); R = sorted((r for p in ex.map(cards, range(4)) for r in p), key=lambda r: r['n']); W = tw.result()
json.dump(dict(cards=R, twins=W), open('table/p100/all-reads.json', 'w'), indent=0, ensure_ascii=False); t = {e['n']: e['title'] for e in E}
for k in ('clear', 'sense', 'fun'): print(k, sorted({v: sum(r[k] == v for r in R) for v in {r[k] for r in R}}.items()), end='  ')
print(len(R)); [print(r['n'], t[r['n']], r['clear'], r['sense'], r['fun'], r['fault']) for r in R if r['fault'] or min(r['clear'], r['sense'], r['fun']) < 4]
for w in W: print('TWIN', w['a'], t[int(w['a'][1:])], '|', w['b'], (TOLD[int(w['b'][1:]) - 1]['title'] if w['b'][0] == 'O' else t[int(w['b'][1:])]), '|', w['why'])
