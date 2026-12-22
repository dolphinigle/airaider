"""The 342 Prestige tier-ups rewritten to prompts.md "Prestige tier-ups" (D-1103 point 1970): first the ideas, side by side, then the texts.
The pilot (the designer, 2026-12-22: "please pilot 100 events spread across the things first then check yourself if its ok"): every tier, every
land, both kinds. python3 tiers.py ideas -> table/tiers/ideas.jsonl; python3 tiers.py texts -> table/tiers/raw.jsonl"""
import json, os, re, sys
from concurrent.futures import ThreadPoolExecutor
from llm import ask, lines
import guide
D = 'table/tiers/'; os.makedirs(D, exist_ok=True)
POT, REC, CAP, REL = 'a healing potion', 'a recruit', 'a captive', 'a relic'
T = {}  # tier -> name, how well known, gift: read from the guide's own table, the one copy
for m in re.finditer(r'^\| (\d+) \| ([^|]+) \| ([^|]+) \| ([^|]+) \|$', guide.text(), re.M): T[int(m[1])] = (m[2], m[3], m[4])
assert sorted(T) == list(range(2, 21))
F = re.compile(r"name: '([^']+)', race: '([^']+)', home: '([^']+)',\s+leader: '([^']+)', envoy: '([^']+)',\s+story: '((?:[^'\\]|\\.)*)'")
FAC = {m[1]: m.groups() for m in F.finditer(open('../../v5/src/engine/data/factions.ts').read())}
LAND = {'NW': ('Wolfkin Tribes', 'a deep, cold forest'), 'NO': ('Northern Jarldom', 'snowy mountains'), 'NE': ('Elven Woods', 'a vast green forest of huge trees'),
 'WE': ('Western Kingdom', 'green farmland, rivers and small towns'), 'CE': ('Dragon Throne', 'high red mountains, some of them smoking'), 'EA': ('Eastern Empire', 'misty hills and rice fields'),
 'SW': ('Orc Horde', 'wide dry plains'), 'SO': ('Southern Isles', 'a tropical coast and islands'), 'SE': ('Catfolk Bazaar', 'a hot desert')}
assert all(f in FAC for f, _ in LAND.values()), FAC.keys()
KEY = {f: k for k, (f, _) in LAND.items()}
SHOWN = [json.loads(l) for l in open('table/ideas/tierpairs.jsonl')]
for e in SHOWN: e['land'] = KEY[e['faction'].replace('the ', '', 1)]
def pilot():  # three lands a tier, each land as often as the others and as far apart as can be
    S, n, last = [], {k: 0 for k in LAND}, {k: -9 for k in LAND}
    for t in sorted(T):
        have = [e['land'] for e in SHOWN if e['tier'] == t][:1]
        for k in have: n[k] += 1; last[k] = t
        for k in sorted((k for k in LAND if k not in have), key=lambda k: (n[k], last[k], (list(LAND).index(k) * 4 + t) % 9))[:3 - len(have)]:
            n[k] += 1; last[k] = t; S += [(t, k, 'faction'), (t, k, 'other')]
    return S
SYS = 'You write events for a fantasy RPG in which the player runs a mercenary company in a fort. The mercs are its fighters and workers; the thralls are captives it owns and puts to work. Each week one event comes up as a card: a picture, a title and a short text.\n\n' + guide.text()
LANDS = '\n'.join(f'- {k}: {l}. The faction: the {f} ({FAC[f][1]}; home: {FAC[f][2]}; leader: the {FAC[f][3]}). {FAC[f][5]}' for k, (f, l) in LAND.items())
STEPS = '\n'.join(f'- {t} {n}: {w}. We get {g}.' for t, (n, w, g) in T.items())
RULES = ('Fame is the climb of the whole game. Each time the company reaches a new step, one event shows what comes of it: something that happens because we are now that famous. The question to ask is always: what would really happen to a company like that, here?\n\n'
 f'The steps:\n{STEPS}\n\nThe nine lands (the fort stands in the land of the event):\n{LANDS}\n\nTwo kinds. "faction": it comes from the faction that rules the land, out of who they are, what they do and how they are led. "other": it happens in the same land and the faction, its leader and its people as a faction have no part in it; it comes from anybody else.')
def do_ideas():
    S = pilot(); assert not os.path.exists(D + 'ideas.jsonl')
    q = (RULES + '\n\nThese are told already; none of their moments comes again:\n' + '\n'.join(f'- {e["tier"]} {e["land"]} {e["kind"]}: {e["title"]}: {e["text"]}' for e in SHOWN)
     + f'\n\nPlan the ideas for these {len(S)} events, side by side, before any of them is written. An idea is one plain sentence: who does what because we are that famous, and how the gift comes out of it.\n' + '\n'.join(f'- {t} {k} {x}' for t, k, x in S)
     + '\n\nFor each idea, check three things. Take the fame away: if it could still happen, it is the wrong idea. Move it three steps down or up the climb: if it fits there just as well, it is the wrong idea. Ask why this person would give or lose that: the gift is a natural part of what happened (a share, a payment, something left behind, something they caught), and most relics are not simply handed over by an admirer. For a captive, somebody is caught or beaten, or handed to us, and we see why. For a recruit, somebody has a reason to come to us.\n\nAcross the whole list no two ideas share a moment, a kind of giver or a way the gift comes. Everything is simple enough to picture at once and to tell in two sentences, and it is the kind of story a classic fantasy RPG would have. The top steps are truly big.'
     + '\n\nOne JSON line an idea, in the order of the list, and nothing else:\n{"tier":2,"land":"NW","kind":"faction","idea":"one sentence, 15 to 30 words","without":"why it could not happen to a company one or two steps less known, under 12 words"}')
    t, n = ask(SYS, q, 'medium'); E = lines(t); print(len(E), 'of', len(S), n, 'tokens; missing', set(S) - {(e['tier'], e['land'], e['kind']) for e in E})
    open(D + 'ideas.jsonl', 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in E))
    for e in E: print(f'{e["tier"]} {e["land"]} {e["kind"][:3]} | {e["idea"]} || {e["without"]}')
def write(I, parts):  # texts for settled ideas, a few parts at once
    def part(i):
        P = I[i::parts]
        q = (RULES + '\n\nEvents of this set that the designer and we agree on, for the level:\n' + '\n'.join(f'- {e["tier"]} {e["land"]} {e["kind"]}: {e["title"]}: {e["text"]}' for e in SHOWN)
         + '\n\nWrite these events; the ideas are settled, and yours is to tell them well:\n' + '\n'.join(f'- {e["tier"]} {T[e["tier"]][0]}, {e["land"]}, {e["kind"]}: {e["idea"]}' for e in P)
         + '\n\nHow famous we are is said in plain words, as the reason for what happens, and differently in each: sometimes first, sometimes in the middle, sometimes through what somebody does. The faction is named once by its full name in a "faction" event, and never in an "other" one. The last sentence says what we got: the gift by its plain name (a healing potion, a relic, a recruit, a prisoner). Vary how they begin. Everyone is an adult. The King and the Prince are men and the Empress is a woman; the other leaders are named by title, never he or she. A recruit or a prisoner is never he or she.'
         + '\n\nOne JSON line an event and nothing else:\n{"tier":2,"land":"NW","kind":"faction","title":"two to five words, what happened","text":"25 to 40 words, two or three short sentences","mood":"one word"}')
        t, n = ask(SYS, q, 'medium'); E = lines(t); print('part', i, len(E), 'of', len(P), n, flush=True); return E
    with ThreadPoolExecutor(parts) as ex: E = [e for p in ex.map(part, range(parts)) for e in p]
    print('missing', {(e['tier'], e['land'], e['kind']) for e in I} - {(e['tier'], e['land'], e['kind']) for e in E}); return sorted(E, key=lambda e: (e['tier'], e['land'], e['kind']))
def save(f, E): open(f, 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in E))
def do_texts():
    assert not os.path.exists(D + 'raw.jsonl'); save(D + 'raw.jsonl', write([json.loads(l) for l in open(D + 'ideas.jsonl')], 6))
def do_resttexts():
    assert not os.path.exists(D + 'raw-rest.jsonl'); save(D + 'raw-rest.jsonl', write([json.loads(l) for b in range(4) for l in open(D + f'ideas-rest-{b}.jsonl')], 8))
LESSONS = ('What the first hundred taught:\n- One player sees one land, from the bottom of its climb to the top, so a land never repeats itself: its enemies, places, creatures and ways of getting the gift all differ from step to step.\n'
 '- Within a step the eighteen events take different roads: how people talk, buy and sell, build, name things, travel, commit crimes, make laws, quarrel, hire, make art, gamble, treat our things. At Celebrated not every one is a song or a play. For a captive, not every one is a villain who comes for us and loses, or a thief we catch.\n'
 '- The giver would really own a relic and really part with it. The relic belongs to the story from its first sentence, never pure luck at the end.\n- A recruit or a prisoner could be anybody: no job, family, sex or people is given that the game could contradict. Everyone is an adult; no children.\n- Nobody is imprisoned for losing a fair fight or for being a fan: we see why they are a prisoner.')
BANDS = [range(2, 7), range(7, 12), range(12, 16), range(16, 21)]
def told(): return SHOWN + [json.loads(l) for l in open(D + 'pilot.jsonl')]
def rest(b):
    have = {(e['tier'], e['land'], e['kind']) for e in told()}
    return [(t, k, x) for t in BANDS[b] for k in LAND for x in ('faction', 'other') if (t, k, x) not in have]
def do_rest():  # the ideas of the other 228, a band of steps a call
    b = int(sys.argv[2]); S = rest(b); f = D + f'ideas-rest-{b}.jsonl'; assert not os.path.exists(f)
    A = sorted(told(), key=lambda e: (list(LAND).index(e['land']), e['tier']))
    q = (RULES + '\n\nThese are told already, land by land; none of their moments comes again:\n' + '\n'.join(f'- {e["land"]} {e["tier"]} {e["kind"]}: ' + (f'{e["title"]}: {e["text"]}' if e['tier'] in BANDS[b] else e['title']) for e in A) + '\n\n' + LESSONS
     + f'\n\nPlan the ideas for these {len(S)} events, side by side, before any of them is written. An idea is one plain sentence: who does what because we are that famous, and how the gift comes out of it.\n' + '\n'.join(f'- {t} {k} {x}' for t, k, x in S)
     + '\n\nFor each idea, check three things. Take the fame away: if it could still happen, it is the wrong idea. Move it three steps down or up the climb: if it fits there just as well, it is the wrong idea. Ask why this person would give or lose that.\n\nEverything is simple enough to picture at once and to tell in two sentences, and it is the kind of story a classic fantasy RPG would have. The top steps are truly big.'
     + '\n\nOne JSON line an idea, in the order of the list, and nothing else:\n{"tier":2,"land":"NW","kind":"faction","idea":"one sentence, 15 to 30 words"}')
    t, n = ask(SYS, q, 'medium'); E = lines(t); print(b, len(E), 'of', len(S), n, 'tokens; missing', set(S) - {(e['tier'], e['land'], e['kind']) for e in E})
    open(f, 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in E))
if __name__ == '__main__': {'rest': do_rest, 'resttexts': do_resttexts, 'ideas': do_ideas, 'texts': do_texts, 'list': lambda: print(len(pilot()), pilot())}[sys.argv[1]]()
