"""Events for the five new thrall dispositions (the designer 2026-12-29: "just have like 4 per disposition", "protector can have 9"): 3 normal + 1 small news each, Protector 7 + 1 beside e2127.
RUN=1 python3 dispo_new.py write [names]   one writer a disposition, three events, two stories a cast -> table/dispo/raw.jsonl ; read = fresh readers -> read.jsonl ; show"""
import collections, json, os, re, sys
from concurrent.futures import ThreadPoolExecutor
import guide
from llm import ask, lines
O = 'table/dispo/'; rd = lambda f: [json.loads(l) for l in open(f)]
CORE = '../../docs/design/archetypes.md'
def core(n): t = open(CORE).read(); return re.search(r'### ' + n + r'\n(.*?)(?=\n##|\Z)', t, re.S)[1].strip()
SAY = {'Protector': 'protects the other thralls, always speaks up for the others, looks after the others', 'Snitch': 'a snitch, tells on the other thralls, always has a name for the guards', 'Oathbound': 'gave their word, bound by an oath, keeps the promise', 'Repentant': 'repents what they once did, is making up for it, believes they deserve it', 'Seasoned': 'has been a thrall for half a lifetime, knows every trick of a thrall\'s life, an old hand at this'}
NEAR = {'Protector': ('enduring', 'devoted', 'defiant'), 'Snitch': ('schemer', 'blind loyalty', 'devoted'), 'Oathbound': ('resigned', 'enduring', 'blind loyalty'), 'Repentant': ('resigned', 'masochistic', 'serene'), 'Seasoned': ('content in slavery', 'perfectly trained', 'resigned')}
ONE, TWO = 'One thrall, by disposition', "A merc and a thrall, by the thrall's disposition"
PLAN = [(ONE, 'good'), (ONE, 'bad'), (TWO, 'good')]
CAST = {ONE: ['{A} is a man; everybody else in the story is a man', '{A} is a woman; everybody else in the story is a woman', '{A} is a man; the others in the story are women', '{A} is a woman; the others in the story are men'],
        TWO: ['{A} and {B} are men', '{A} and {B} are women', '{A} is a man, {B} is a woman', '{A} is a woman, {B} is a man']}
F4 = lambda: rd('table/final/four.jsonl')
def tell(e): return f"[{e['needs']}] {e['star']}★ {e['side']}, {e['effect']}: {e['general']}\n" + '\n'.join(f"   {c['title']}: {c['text']}" for c in e['cards'])
def effects(row):
    n = collections.Counter(e['effect'] for e in F4() if e['row'] == row and e['star'] < 3); return ' | '.join(k for k, _ in n.most_common(45))
def write(names):
    L = F4()
    def go(n):
        near = [e for e in L if any(x.get('t') == 'disposition' and x['is'] in NEAR[n] for x in e['when']) and e['row'] in (ONE, TWO)]
        voice = [next(e for e in near if e['row'] == ONE and e['side'] == 'good'), next(e for e in near if e['row'] == ONE and e['side'] == 'bad'), next(e for e in near if e['row'] == TWO)]
        plan = '\n'.join(f"{i}. " + ('one thrall; the trigger is "{A} is a thrall, ' + n.lower() + '"' if r == ONE else 'a merc and a thrall; the trigger is "{A} is a merc <one plain thing about the merc: a personality such as kind, greedy, strict, lazy, or a former trade such as cook, soldier, healer>; {B} is a thrall, ' + n.lower() + '"') + f'; {s} for us' for i, (r, s) in enumerate(PLAN, 1))
        q = f'''Think up and write three events that come because of one thrall's disposition: {n.upper()}.

What the disposition is (from the core document, for you; do not copy its lines):
{core(n)}
Natural words for it, so that the player connects the story with "{n}": {SAY[n]}. Every story says it in the text, as the reason for what the thrall does; vary the words.

We are a mercenary company in a fort, and thralls work for us; guards and an overseer watch them, a captain leads. Terror is how much the thralls fear us: up is good for us, down is bad.

The three events:
{plan}

Each event is ONE general happening that this disposition causes, with ONE effect, told in EIGHT separate stories: the same general happening and the same effect, eight different incidents, at different places and over different things. The casts, two stories for each:
one thrall: {'; '.join(f'cast {i}: {c}' for i, c in enumerate(CAST[ONE], 1))}
a merc and a thrall: {'; '.join(f'cast {i}: {c}' for i, c in enumerate(CAST[TWO], 1))}
- The happening comes from what somebody like this would really do, and could not happen with another disposition in its place. Take the most natural situations of a thrall's life with us.
- Every story makes sense at once: each step follows plainly from the one before, and the effect comes out of it honestly. It needs no season, no building of ours and nothing that the trigger does not name. Nobody but {{A}} and {{B}} has a name, and everybody is a grown adult.
- 24 to 38 words, two to four short plain sentences. It is read alone, so it says that {{A}} (or {{B}}) is a thrall, and what the merc is like. The last sentence says plainly what came of it.
- Use the slots {{A}} and {{B}} for the names, always with the braces, and he or she as the cast says.
- The title: two to five words, what happened.
- "sprites": how each stands in the picture strip, one of: idle, walk, talk, work, attack, rest, leisure, celebrate, sad, angry, surprised.
- The star is 1 or 2. The three events have three different effects.
The effect is one of these, word for word (or the same with another good of the game). For one thrall: {effects(ONE)}. For a merc and a thrall: {effects(TWO)}

Three events of the game, for the length and the plain voice:
{chr(10).join(map(tell, voice))}

Happenings the game tells already about dispositions near this one; yours are others:
{chr(10).join('- ' + e['general'] for e in near)}

One JSON line for each event, nothing else:
{{"n":1,"star":1,"side":"good","needs":"the trigger in the words above","general":"one plain sentence for the whole event, with nobody's sex in it","effect":"...","cards":[{{"cast":1,"title":"...","text":"...","sprites":{{"A":"work"}}}}]}}'''
        return [dict(d=n, **{**x, 'n': i}) for i, x in enumerate(lines(ask(guide.text(), q, 'medium')[0]), 1)]
    with ThreadPoolExecutor(5) as ex: R = [x for r in ex.map(go, names) for x in r]
    old = [x for x in rd(O + 'raw.jsonl') if x['d'] not in names] if os.path.exists(O + 'raw.jsonl') else []
    open(O + 'raw.jsonl', 'w').writelines(json.dumps(x, ensure_ascii=False) + '\n' for x in old + R); print([(x['d'], x['n'], len(x['cards'])) for x in R])
def read(names):
    R = [x for x in rd(O + 'raw.jsonl') if x['d'] in names]
    def go(n):
        q = f'You read stories for a game for the first time, as a player would. We are a mercenary company in a fort; thralls work for us. "Terror" is how much the thralls fear us (up is good for us). Each story is one event card. The trigger is that a thrall has the disposition {n}: {core(n).split("**Talks")[0].strip()}\nJudge every story strictly by itself:\n- "sense": 1 to 5. 5 = I read it once and believed it, each step follows; 3 = I had to think or doubt a link; 1 = nonsense.\n- "who": 1 to 5, how plainly the disposition {n} is said and is the reason for what happens (5 = without it the story could not happen; 2 = any thrall would do).\n- "effect": true when what comes of it follows honestly from the story.\n- "worse": anything silly, a gag, cruel without need, odd English, unclear who is meant, or the wrong he or she; else "".\n- "good": 1 to 5, how much you liked it.\nOne JSON line each: {{"id":"...","sense":5,"who":5,"effect":true,"worse":"","good":4}}\n\n' + '\n'.join(f"{n}.{x['n']}.{i} [{x['effect']}] ({CAST[TWO if '{B}' in x['needs'] else ONE][c['cast'] - 1]}) {c['title']}: {c['text']}" for x in R if x['d'] == n for i, c in enumerate(x['cards'], 1))
        return lines(ask('You are a careful first-time reader of a fantasy game. JSON lines only.', q, 'medium', writes=False)[0])
    with ThreadPoolExecutor(5) as ex: V = [x for r in ex.map(go, names) for x in r]
    old = [x for x in rd(O + 'read.jsonl') if x['id'].split('.')[0] not in names] if os.path.exists(O + 'read.jsonl') else []
    open(O + 'read.jsonl', 'w').writelines(json.dumps(x, ensure_ascii=False) + '\n' for x in old + V); print(len(V), 'read')
def show(names):
    V = {v['id']: v for v in rd(O + 'read.jsonl')} if os.path.exists(O + 'read.jsonl') else {}
    for x in rd(O + 'raw.jsonl'):
        if x['d'] not in names: continue
        print(f"\n## {x['d']}.{x['n']} {x['star']}★ {x['side']} | {x['needs']} | [{x['effect']}] {x['general']}")
        for i, c in enumerate(x['cards'], 1): v = V.get(f"{x['d']}.{x['n']}.{i}", {}); print(f"  {i}. cast {c['cast']} {v.get('sense')}/{v.get('who')}/{v.get('good')}{'' if v.get('effect', True) else ' NOEFFECT'} {c['title']}: {c['text']} {c['sprites']}", ('| ' + v['worse']) if v.get('worse') else '')
PICK = {'Protector': (1, 2, 4, 6, 8), 'Snitch': (2, 2, 4, 6, 8), 'Oathbound': (1, 1, 4, 5, 8), 'Repentant': (3, 1, 3, 5, 8), 'Seasoned': (2, 2, 3, 6, 7)}  # the pilot: event, then its four stories (cast 1 to 4)
MEND = {'Seasoned-2': 'The new guard did not know our thralls yet, so {A}, an old hand after thirty years as a thrall, told her about the bad knee that no other guard believes in. {A} was allowed to sit all week, and hardly worked.',
 'Snitch-2': 'Two thralls lost their supper because {A}, the snitch in their cell, had told on them. Now they take turns to sing beside her bed all night. She falls asleep over her work, and gets little done.',
 'Snitch-3': '{A}, a thrall and a snitch, got two women whipped. The next day they carried a heavy beam with him, and both let go. His foot is swollen, and he can hardly work this week.',
 'Oathbound-4': 'A trader bet our captain gold that the thrall {A} would run if the gate stood open all night. But she had given her word to stay, and in the morning she was still there. The trader had to pay up.',
 'Repentant-1': "{A}, a cynical merc who trusts nobody, found {B}'s cell open in the morning. The thrall was still inside, and said that he had not paid for his past yet. {A} stopped guarding him, and gets much more done.",
 'Repentant-2': '{A}, a cynical merc who thinks the worst of everybody, dropped her keys beside the thrall {B}. {B} gave them back, and said that she deserved to be locked up for her past. Now {A} no longer watches her, and works more.',
 'Repentant-3': '{A}, a cynical merc, left the gate open and hid, sure that the thrall {B} would run. She shut it, because she still had wrongs to make up for. Now he works instead of watching her.',
 'Repentant-4': 'The cart tipped over and trapped {A}, and the thrall {B} could have run. But he believes that he belongs here for what he once did, so he stayed and freed her. Now even cynical {A} works instead of watching him.'}
TITLE = {'Snitch-1': 'The Ladder Slipped', 'Oathbound-4': 'An Open Gate All Night', 'Repentant-4': 'He Freed Her First', 'Seasoned-2': 'A Very Bad Knee'}  # the writer's were taken
WHEN = {'Repentant': ('{A} is a cynical merc; {B} is a thrall, repentant', [{'t': 'kind', 'u': 'A', 'is': 'merc'}, {'t': 'personality', 'u': 'A', 'is': 'cynical'}])}
GEN = {'Repentant': 'A cynical merc sees that a repentant thrall will not run away even with the chance, and spends the time on work instead of keeping watch.'}
def pick():
    R = {(x['d'], x['n']): x for x in rd(O + 'raw.jsonl')}; L = F4(); DO = {}; [DO.setdefault(e['effect'], e['does']) for e in L]; old = {c['title'].lower() for f in ('four', 'one') for e in rd(f'table/final/{f}.jsonl') for c in e['cards']}; out = []
    for d, (n, *S) in PICK.items():
        x = R[d, n]; two = n == 3; u = 'B' if two else 'A'; needs, more = WHEN.get(d, (x['needs'], [])); who = [c.replace(' is a', ' a') for c in ('{A} is a man, {B} is a man', '{A} is a woman, {B} is a woman', '{A} is a man, {B} is a woman', '{A} is a woman, {B} is a man')] if two else ['{A} a man', '{A} a woman'] * 2
        C = [dict(v=v, who=who[v - 1], title=TITLE.get(f'{d}-{v}', x['cards'][i - 1]['title']), text=MEND.get(f'{d}-{v}', x['cards'][i - 1]['text']), sprites=x['cards'][i - 1]['sprites']) for v, i in enumerate(S, 1)]
        assert [x['cards'][i - 1]['cast'] for i in S] == [1, 2, 3, 4], d
        out.append(dict(id='d' + d, src='dispo/' + d, kind='drawn', cat='The thralls', row=TWO if two else ONE, thing=d, star=x['star'], side=x['side'], needs=needs, when=more + [{'t': 'kind', 'u': u, 'is': 'thrall'}, {'t': 'disposition', 'u': u, 'is': d.lower()}], general=GEN.get(d, x['general']), effect=x['effect'], does=DO[x['effect']], cards=C, slot='random'))
        for c in C:
            m = re.search(r'\d|—|\b(child\w*|kids?|boys?|girls?|bab(y|ies)|giants?|spring|summer|autumn|winter|snow\w*|harvest)\b', c['title'] + ' ' + c['text'], re.I)
            for bad in filter(None, [m and m[0], c['title'].lower() in old and 'title is taken', not 18 <= len(c['text'].split()) <= 42 and f"{len(c['text'].split())} words"]): print('  !', d, c['v'], bad)
    open(O + 'new.jsonl', 'w').writelines(json.dumps(e, ensure_ascii=False) + '\n' for e in out); print(len(out), 'events'); [print(e['id'], e['star'], e['side'], e['needs'], '|', e['effect'], [(c['title'], c['who']) for c in e['cards']]) for e in out]
ART = {'Protector': 3, 'Snitch': 4, 'Oathbound': 3, 'Repentant': 3, 'Seasoned': 4}  # the story drawn of each
def art():
    import art_lean as A
    A.save('dispo1', [A.row(e, ART[e['thing']] - 1) for e in rd(O + 'new.jsonl')])
def gate(name='dispo1'):  # the prompts, and the gate's own small table
    import art_lean as A
    R = A.load(A.D + name + '.jsonl'); S = {e['id']: e for e in json.load(open(A.D + name + '-in.json'))}; [os.makedirs('raw/dispo/' + d, exist_ok=True) for d in ('prompts', 'pics')]
    T = [dict(id=r['id'], concept=S[r['id']]['title'] + ': ' + S[r['id']]['text'], artConcept='; '.join(', '.join(filter(None, p)) for p in r['people']) + f". {r['place']}; {r['hour']}; {r['mood']}; {r['view']}; behind: {r['behind']} {r['others']}") for r in R]
    json.dump(T, open(O + 'table.json', 'w'), ensure_ascii=False, indent=1); json.dump(dict(table='table.json', reader='', pilot=dict(ids=[t['id'] for t in T], point=3820, words='just have like 4')), open(O + 'art-table.json', 'w'), indent=1)
    A.prompts(name, '', [r['id'] for r in R], 'raw/dispo/prompts/{id}.txt'); [print(t['id'], '|', t['concept'], '\n   ', t['artConcept'], '|', r['tone']) for t, r in zip(T, R)]
if __name__ == '__main__' and sys.argv[1] in ('pick', 'art', 'gate'): globals()[sys.argv[1]]()
elif __name__ == '__main__': dict(write=write, read=read, show=show)[sys.argv[1]](sys.argv[2:] or list(SAY))
