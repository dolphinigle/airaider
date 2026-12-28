"""The epithet events, chosen: python3 epithets_art.py final -> table/epithets/final.json (key -> its stories, with a real written nickname of E-0714 each)
python3 epithets_art.py build NAME KEY=V ... -> table/art/NAME-in.json, NAME-note.txt ; RUN=1 python3 art_lean.py write NAME ; epithets_art.py check NAME ; epithets_art.py prompts NAME -> raw/epithets/prompts"""
import glob, json, os, re, sys
import art_lean as A, art_run as RU, epithets as E
O = 'table/epithets/'; WHO = {1: '{A} a man, everybody else a man', 2: '{A} a woman, everybody else a woman', 3: '{A} a man, the others men and women', 4: '{A} a woman, the others men and women'}
slug = lambda k: 'ep-' + re.sub(r'[^a-z]+', '-', k.lower().replace('news:', 'news-')).strip('-')
NICK = {'the Whole Army': ['Every Last Drop', 'Emptied The Hall', 'No Man Left', 'Army Of None'], 'Butterfingers': ['Wrong Wrong Wrong', 'Double Miss', 'Bent Nail', 'Oops'], 'Could Have Run': ['Not Leaving Yet', 'Stayed Put', 'Why Would I Go', "Could've Run"],
 'Frying Pan': ['Horseshoe Hero', 'Whoops Boulder', 'Screamed First', 'Pointed Politely'], 'Late Bloomer': ['Sheep No More', 'Weed Turned Rose', 'Slow Acorn', 'Tortoise'], 'stubborn': ['Hard Rock', 'Too Much Salt', 'Bear With Sore Head', 'Stiff Back'],
 'craven': ['Creaky Door', 'Behind The Big One', 'Must I', 'Nail Biter'], 'cruel': ['Nice And Slow', 'Sweetly Sinister', 'Smiles In The Dark', 'Pokes The Bruise'], 'lazy': ['Must We Run', 'Old Cat', 'Folded Arms', 'Breakfast in Bed'], 'chaste': ['Mind Your Manners', 'Gentle Gospel', 'Good Sport', 'Still Waters'],
 'orc': ['Come On Then', 'Good Hit Friend', 'Big Ha', 'Shield Drummer'], 'elf': ['Prince of Shade', 'Took The Scenic Way', 'Warm Underneath', 'Hold Still'], 'dragonkin': ['Warm Glow', 'Where Is My Cushion', 'Sparkles', 'Curtsey First'], 'catfolk': ['Skips and Slips', 'Made You Jump', "Butter Wouldn't Melt", 'Run For It'], 'northerner': ['Tall Tales', 'No Sugar', 'Big Boots Big Voice', 'Barn In A Storm'],
 'news:Master of a skill': ['Iron Uncle', 'Steady Cannon'], 'news:Late Bloomer': ['Laughed At Once', 'Rag To Silk'], 'news:the Genius': ['Twice Blessed', 'Two Strings'], 'news:twenty years': ['No Manners', 'Honest To God']}
def final():
    R = {r['id']: r for f in glob.glob(O + '*.jsonl') if not f.endswith('-read.jsonl') for r in E.rd(f)}; F = json.load(open(O + 'fix.json')); T = json.load(open(O + 'titles.json')); out = {}
    written = {v for g in glob.glob('../E-0714*/raw/all/*.json') for v in json.load(open(g))['names'].values()}
    for l in open(O + 'choice.txt'):
        if l[0] == '#' or '|' not in l: continue
        k, p = [x.strip() for x in l.split('|')]; out[k] = []
        for n, x in enumerate(p.split(), 1):
            i = f'{k}/{x}'; t = F.get(i, R[i]['text']); w = len(t.split()); assert int(x[0]) == n and w <= 40 and t.count('{nickname}') == 1, (i, w); nick = NICK[k][n - 1]; assert nick in written, nick
            out[k].append(dict(id=f'{slug(k)}-{n}', v=n, title=T.get(i, R[i]['title']), text=t, nick=nick))
    json.dump(out, open(O + 'final.json', 'w'), ensure_ascii=False, indent=1); print(len(out), 'events', sum(map(len, out.values())), 'stories'); t = [r['title'] for v in out.values() for r in v]; print('title twice', {x for x in t if t.count(x) > 1})
NOTE = '''About this table. In every story {A}, one of our people, gets a nickname, for a deed or for who they are after twenty years with us. The event is about {A}: {A} is the first of the main people and easy to pick out.
- Paint the moment that makes the story worth telling, the thing that happens in it, never people standing and naming somebody.
- A deed on a quest is over: paint the moment at home or on the way back. If the moment is on the quest itself, the enemy is out of the picture; nobody knows what it was.
- Where the story does not say that {A} is a thrall, {A} wears ordinary clothes, no collar, no chains and no costly gear. A thrall wears plain worn clothes and an iron collar and is never "hot".
- Somebody with twenty years with us is between forty and fifty-five, strong and good-looking, never frail or white-bearded; an elf looks about thirty. Say the age in "who they are". Everybody else is given an age from twenty-five up.
- "who is in it" is strict: with men only every single person is a man, with women only a woman; otherwise both are there.
- No season and no snow. Our fort has stone rooms, a yard, walls and a gate; no special land.
'''
def build(name, *P):
    X = json.load(open(O + 'final.json')); out = []
    for p in P:
        k, v = p.rsplit('=', 1); r = X[k][int(v) - 1]; out.append(dict(id=r['id'], why=re.sub(r'^(MAIN|SMALL NEWS)\. ', '', E.event(k)), v=r['v'], who=WHO[r['v']], title=r['title'], text=r['text'].replace('{nickname}', 'Lucky')))
    A.save(name, out); open(A.D + name + '-note.txt', 'w').write(NOTE)
def check(name):
    S = {r['id']: r for r in json.load(open(A.D + name + '-in.json'))}
    for r in A.load(A.D + name + '.jsonl'): print('\n' + r['id'], RU.fault(r, S[r['id']]) or 'ok', '|', S[r['id']]['title'], '|', r['names'], r['place'], '|', '; '.join(', '.join(filter(None, p)) for p in r['people']), '|', r['behind'], r['others'], '|', r['tone'], '|', r['mood'], '|', r['hour'], '|', r['view'])
def prompts(name): os.makedirs('raw/epithets/prompts', exist_ok=True); os.makedirs('raw/epithets/pics', exist_ok=True); A.prompts(name, '', [r['id'] for r in A.load(A.D + name + '.jsonl')], 'raw/epithets/prompts/{id}.txt'); print(len(os.listdir('raw/epithets/prompts')))
if __name__ == '__main__': dict(final=final, build=build, check=check, prompts=prompts)[sys.argv[1]](*sys.argv[2:])
