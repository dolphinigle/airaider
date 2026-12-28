"""The small news of the four epithets that several people can earn: the two mixed variants beside the pilot's two (points 3305, 3345). RUN=1 python3 epithets2_news.py -> table/epithets2/news-raw.jsonl"""
import json
import epithets as E, epithets2 as X, guide
from llm import ask, lines
D = json.load(open('table/epithets/final.json')); K = [k for k in D if k.startswith('news:')]
q = 'SMALL NEWS: one little line in the newspaper, for somebody after the first who earns this nickname; {A} may be a merc or a thrall, so say neither, and nothing that is wrong for one of them (no pay, no collar). 15 to 28 words, a title of two to five words. Celebratory and fun; the twenty years one is about who {A} is, never about age.\n\n' + '\n\n'.join(f'"{k}": {E.event(k)}\nStanding already, never their moments again:\n' + '\n'.join(f"  {c['title']}: {c['text']}" for c in D[k]) for k in K) + '\n\nFor each write three stories for cast 3 ({A} is a man, and a woman has a part) and three for cast 4 ({A} is a woman, and a man has a part).\nOne JSON line a story, nothing else:\n{"key":"news:the Genius","cast":3,"title":"...","text":"..."}'
R = lines(ask(guide.text() + '\n\n---\n' + X.RULES, q, 'medium')[0]); X.put('news-raw.jsonl', R)
for r in R: print(r['key'], r['cast'], len(r['text'].split()), r['title'] + ':', r['text'])
