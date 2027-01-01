"""The one final list, table/final/: python3 finalize.py (after finish.py and words.py; code only, a few seconds)
 four.jsonl   5,356 events with four stories: id, kind (drawn = the game draws it when its trigger is true; big = it comes at its moment), cat, row, thing, star, side, needs + when (the trigger in words and in parts), general, effect + does (the effect in words and in parts), cards [{v, who, title, text, sprites}]
 one.jsonl    the events that come at a moment of the game, all their tellings side by side: id, kind, cat, row, thing, star, does, cards [{who, title, text, sprites}]
 fame.jsonl   the 342 fame steps
The parts come from table/run/words.json, put right here where a name differs from the game's."""
import collections, glob, json, os, re
import words as W
from full import SPRITES
from four import sexes
rd = lambda f: [json.loads(l) for l in open(f)]; R = json.load(open(W.OUT)); D = 'table/run/'; OUT = 'table/final/'; os.makedirs(OUT, exist_ok=True); bad = []
key = lambda s: re.sub(r'[^a-z]', '', s.lower()).rstrip('s')
def names(row): return {tuple(map(key, s['thing'].split(': ', 1))): s['thing'].split(': ', 1) for s in W.DEAL if s['row'] == row}
SW, UM, UT = names('Each switch on a building'), names("Each thing the mercs' needs use"), names("Each thing the thralls' needs use")
SAME = {'newdoorsthatclosewithoutashove': None, 'towelsofwool': 'towel', 'breakstone': 'breakingstone', 'hotbath': 'hotbath'}
def near(p, T, need):  # the game's own name of a thing in use
    x = key(re.sub(r'\(.*?\)', '', p['is'])); x = SAME.get(x, x) or x; k = [v for (a, b), v in T.items() if b == x]; k = [v for v in k if key(v[0]) == need] or k
    return k[0] if k else None
def when(c, seed):
    l = c.lower()
    if m := re.fullmatch(r'the (.+?) (?:is|are) in an? (' + '|'.join(W.SHAPE) + r')(?: with another faction)?', l): return [dict(t='relation', f=m[1], **{'is': m[2]})]
    if l == 'any week': return []
    if m := re.fullmatch(r'the (.+?) (?:come|comes) first', l): return [dict(t='envoy', f=m[1])]
    if l == '{a} is a merc with a job': return [dict(t='kind', u='A', **{'is': 'merc'}), dict(t='life', u='A', **{'is': 'has a job'})]
    if 'grand hall' in l: return [dict(t='switch', b='guild hall', **{'is': 'Grand Hall'})]
    if 'doors that close without a shove' in l: return [dict(t='building', **{'is': 'gate'})]
    if m := re.fullmatch(r"this week's quest was at (.+)", c): return [dict(t='quest_at', **{'is': m[1]})]
    if c not in R['needs']: bad.append(('no words for the trigger', c)); return []
    P = [dict(p) for p in R['needs'][c]]
    for p in P:
        if p['t'] == 'switch':
            q = SW.get((key(p['b']), key(p['is']))) or (seed['thing'].split(': ', 1) if seed['row'] == 'Each switch on a building' and ': ' in seed['thing'] else None)
            if q: p.update(b=q[0].lower(), **{'is': q[1]})
            else: bad.append(('switch', c, p))
        if p['t'] == 'use':
            q = near(p, UM if p['who'] == 'mercs' else UT, dict(leisure='entertainment').get(p['need'], p['need'])) or (seed['thing'].split(': ', 1) if seed['row'].startswith('Each thing') and ': ' in seed['thing'] else None)
            if q: p.update(need=dict(entertainment='leisure').get(q[0], q[0]), **{'is': q[1]})
            else: bad.append(('use', c, p))
    return P
def does(c):
    if m := re.match(r'favour (up|down)\b.*\b(?:a|one|another) faction$|favour (up) with the faction whose land', c): return [dict(t='favour', f='any' if m[1] else 'of our land', by=m[1] or m[2])]
    if m := re.fullmatch(r'our (\w+?)s gain XP', c): return [dict(t='xp', who=m[1])] if m[1] in W.PEO else [dict(t='xp', who='mercs')]
    if c not in R['effects']: bad.append(('no words for the effect', c)); return []
    P = []
    for p in map(dict, R['effects'][c]):
        if p['t'] == 'none': continue
        if p['t'] == 'need' and p['who'] == 'thralls' and p['need'] not in ('food', 'discipline', 'care'): p.update(dict(need='care') if 'thrall' in c.lower() else dict(who='mercs'))
        if p['t'] == 'need' and p['who'] == 'thralls' and 'thrall' not in c.lower() and any(q['t'] == 'need' and q['who'] == 'mercs' for q in P): continue
        if p not in P: P.append(p)
    return P
def flat(ps): return [q for p in ps for q in p]
def uniq(P): return [p for i, p in enumerate(P) if p not in P[:i]]
def main():
    four, one, fame = [], [], []; EV = [('six', e, e['cards'], s) for e, s in zip(rd('table/p100/six-final.jsonl'), json.load(open('table/p100/six-deal.json')))]
    for f in sorted(glob.glob(D + 'f??-events.jsonl')):
        t = f[len(D):][:3]; S = {s['n']: s for s in json.load(open(f'{D}{t}-deal.json'))}; C = collections.defaultdict(list)
        for c in rd(f'{D}{t}-cards.jsonl'): C[c['n']].append(c)
        EV += [(t, e, C[e['n']], S[e['n']]) for e in rd(f)]
    for t, e, C, s in EV:
        s = {'thing': '', **s}; w = uniq(flat(when(c, s) for c in W.split(e['needs']))); d = uniq(flat(does(c) for c in W.split(e['effect']))); C = sorted(C, key=lambda c: c['v']); sx = sexes(s)
        if e['kind'] == 'drawn' and not d and e['side'] != '': bad.append(('no effect', t, e['n'], e['effect']))
        for u in 'AB':
            if any('{%s}' % u in c['text'] for c in C) and not any(p.get('u') == u or p['t'] == 'bond' for p in w): bad.append(('{%s} is not in the trigger' % u, t, e['n'], e['needs']))
        four.append(dict(id='', src=f"{t}/{e['n']}", kind=e['kind'], cat=e['cat'], row=e['row'], thing=s['thing'], star=e['star'], side=e['side'], needs=e['needs'], when=w, general=e['general'], effect=e['effect'], does=d, cards=[dict(v=c['v'], who=sx[c['v'] - 1], title=c['title'], text=c['text'], sprites=c['sprites']) for c in C]))
    T = []  # one card each
    def moments(fs): return [(S[e['n']], e, f"{t}/{e['n']}") for t in (f[len(D):][:3] for f in fs) for S in [{s['n']: s for s in json.load(open(f'{D}{t}-deal.json'))}] for e in rd(f'{D}{t}.jsonl')]
    ALL = sorted(glob.glob(D + 'o??.jsonl')); LATE = [f for f in ALL if f[len(D):][:3] > 'o19']; T += moments([f for f in ALL if f not in LATE])  # later tables go last: the ids are places in the list, and the pictures are filed by id
    F5 = {}; [F5.setdefault((e['row'], e['news'] or e['needs']), e) for e in rd('table/p100/five-final.jsonl') if e['kind'] != 'drawn']; SM = {e['title']: e for e in rd('table/p100/small.jsonl')}; order = ['Queue for the Hot Water', 'Our Very First Cheese', 'The Same Watch Again', 'She Told Him First', 'Awake Before Everyone', 'She Ordered the Smith', 'The Sick Ask for Him', 'She Asked for Soup', 'How Long Is a Dragon', 'Hungry Mercs at the Gate', 'The Load Stayed Dry', 'Our Table Was Taken', "The Jarl's Rider Passed By", 'Stacking the Firewood', 'One Onion for Everyone']; A = json.load(open(D + 'approved-things.json')); CAT = {s['row']: (s['kind'], s['cat']) for s, *_ in T}
    for i, a in enumerate(A): e = F5[a['row'], a['words']] if i < 36 else SM[order[i - 36]]; T.append((dict(kind=CAT[a['row']][0], cat=CAT[a['row']][1], row=a['row'], thing=a['thing'], cast=a['cast'] or 'nobody named', star=e['star']), e, f'approved/{i}'))
    from favour import X as FX
    r = 'A faction does something for us for the first time'
    for i, e in enumerate(rd('table/p100/favour.jsonl')): T.append((dict(kind='big', cat=r, row=r, thing=f"{FX[e['faction']]['name']} / {e['what']}", cast=e['who'], star=None), {**e, 'effect': ''}, f'favour/{i}'))
    for e in rd('table/p100/five-final.jsonl'):
        if e['row'] == r and e['kind'] != 'drawn': m = 'recruit320' if 'Southern Isles' in e['needs'] + e['text'] else 'recruit80'; T.append((dict(kind='big', cat=r, row=r, thing=('Southern Isles' if m == 'recruit320' else 'Orc Horde') + ' / ' + m, cast='nobody named', star=e['star']), e, f"approved/five-{e['n']}"))
    T.append((dict(kind='small', cat='The year and the stores', row='The first autumn: how winter works', thing='', cast='nobody named', star=1), SM['Getting Ready for Winter'], 'approved/autumn')); T += moments(LATE); G = collections.OrderedDict()
    for s, e, src in T: G.setdefault((s['row'], s.get('thing') or ''), []).append((s, e, src))
    for (row, thing), L in G.items():
        s = L[0][0]; st = collections.Counter(x[1].get('star') or x[0]['star'] for x in L if x[1].get('star') or x[0]['star'])
        one.append(dict(id='', kind=s['kind'], cat=s['cat'], row=row, thing=thing, star=st.most_common(1)[0][0], does=uniq(flat(does(c) for _, e, _ in L for c in W.split(e.get('effect')))), cards=[dict(src=src, who=s['cast'], title=e['title'], text=e['text'], sprites=e.get('sprites') or {}) for s, e, src in L]))
    for e in rd('table/tiers/full.jsonl'): fame.append({'id': '', **e})
    for pre, L in (('e', four), ('n', one), ('p', fame)):
        for i, e in enumerate(L, 1): e['id'] = f'{pre}{i:04d}'
        name = dict(e='four', n='one', p='fame')[pre]; open(f'{OUT}{name}.jsonl', 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in L))
    cards = [c for e in four + one for c in e['cards']] + fame; print(len(four), 'events with four stories,', len(one), 'moments with', sum(len(e['cards']) for e in one), 'tellings,', len(fame), 'fame steps:', len(cards), 'stories')
    for c in cards:
        if set(c['sprites'].values()) - set(SPRITES) or set(c['sprites']) - {'A', 'B', 'all'}: bad.append(('sprite', c['title'], c['sprites']))
        if re.search(r'\d', c['text'] + c['title']): bad.append(('digit', c['title']))
        if re.search(r'\b(child|children|kids?|boy|girl|baby)\b', c['text'], re.I): bad.append(('look: somebody young', c['title'], c['text']))
        if re.search(r'\bgiants?\b(?! (rat|spider|insect|beetle|toad|crab|worm|squid|snake|wasp|ant|bat|mushroom))', c['text']): bad.append(('look: a giant', c['title'], c['text']))
        u = set(re.findall(r'\{([AB])\}', c['text'])) - set(c['sprites'])
        if u: bad.append(('no sprite for', sorted(u), c['title'], c['sprites']))
    n = collections.Counter(c['title'].lower() for c in cards); print(sum(v - 1 for v in n.values()), 'titles used twice'); n = collections.Counter(c['text'] for c in cards); print(sum(v - 1 for v in n.values()), 'texts twice'); print('stars', sorted(collections.Counter(e['star'] for e in four).items()), 'sides', collections.Counter(e['side'] for e in four))
    print(len(bad), 'to look at', collections.Counter(b[0] for b in bad)); open('raw/final-look.txt', 'w').write('\n'.join(map(str, bad)))
if __name__ == '__main__':
    main(); import rewrite_apply; rewrite_apply.main(); import subprocess, sys
    for f in ('embassy_cut.py', 'need_thralls.py'): subprocess.run([sys.executable, f], check=True, stdout=subprocess.DEVNULL)  # done by hand until 2026-12-25; left out, a new run lost them
    import buildings, shutil; os.makedirs('raw/before-buildings', exist_ok=True); [shutil.copy(f'{OUT}{n}.jsonl', 'raw/before-buildings/') for n in ('four', 'one', 'fame')]; buildings.main()  # the buildings' v6 names (E-0666)
    import event_places; event_places.put_in()  # the v6 locations (D-1103 point 2742)
    p = OUT + 'one.jsonl'; L = [l for l in open(p) if 'The first autumn: how winter works' not in l]; open(p, 'w').writelines(L)  # n0859 is dropped, the goal "The first winter" explains winter (D-1103 point 3186); taken out here, so that no id moves
    import both; both.put_in()  # the Colosseum and the Guild Hall take mercs and thralls (D-1103 point 2876); after everything else
    import lands_in; lands_in.put_in()  # the lands' and the regions' 70 events, e5374 to e5443 (D-1103 points 3187, 3191)
    import tiers4_in; tiers4_in.put_in()  # the 159 tier-ups in, the old step rows and the older nickname events out (D-1103 point 3322); last
    import beast_in; beast_in.put_in()  # the 36 events of the background Beast Handler, e5444 on (D-1103 point 3374)
    import renames; renames.put_in()  # Thug and Bandit are Outlaw, Wanderer is Traveler (D-1103 points 3375, 3379); after everything else
    import first_loss; first_loss.put_in()  # the first lost quest, n0864 (D-1103 point 3433)
    import memories; memories.put_in()  # the important memories' 18 events, n0865 on (D-1103 points 3432, 3436)
    import first_sale; first_sale.put_in()  # the first 5★ captive sold through a request, n0887 (D-1103 point 3509)
    import epithets_in; epithets_in.put_in()  # the 271 epithet events, e5480 on, and their four small news, n0888 on (D-1103 points 3491, 3498, 3522)
    import body_new; body_new.put_in()  # the eight new body type events, e5751 on
    import dispo_new; dispo_new.put_in()  # the 19 events and 5 small news of the new dispositions, e5759 on and n0892 on (D-1103 points 3820, 3821, 3832)
    import warm_final; warm_final.put_in()  # the 760 heartwarming events, e5778 to e6537 (D-1103 points 3853, 3862)
    import cat_last; cat_last.put_in()  # the 578 category events, e6538 to e7115 (D-1103 points 3995, 4020)
    import family_events; family_events.put_in()  # the 171 family events, e7116 to e7286 (D-1103 points 4011, 4017)
    import dispositions; dispositions.put_in()  # Willing and Captured noble are out, Still in charge and Protector are in (D-1103 point 3820)
    import slots; slots.put_in()  # when each comes: must, queued, random, minor (D-1103 point 3433); last
    import envoys; envoys.put_in()  # an envoy is they, a man or a woman (D-1103 point 3497)
    import body_events; body_events.put_in()  # the women's new body types: Toned, Muscular, Plump, Thick (D-1103 points 3574, 3587)
    import titles; titles.put_in()  # a men-only story never says She in its title, a women-only one never He
    import heads; heads.put_in()  # the fixed words before a minor event's title (D-1103 point 3439); last
    subprocess.run([sys.executable, 'retro_apply.py', 'apply'], check=True, stdout=subprocess.DEVNULL)  # 785 goods events give something else (D-1103 points 3979, 3984); left out until 2026-12-31, a new run lost them
    import brainwashed; brainwashed.put_in()  # Brainwashed is a spell (D-1103 point 4045)
    import cruel; cruel.put_in()  # the cruelty tags, and the stories taken out (the designer, 2026-12-31)
    import gentle_in; gentle_in.put_in()  # the new stories in their place (D-1103 points 4066 to 4070)
    import late_in; late_in.put_in()  # the first-win stories and the avatar's two (D-1103 point 3964)
    import disasters_in; disasters_in.put_in()  # the 69 big disasters take a whole need's or building's goods (D-1103 point 4084)
    import pairs_in; pairs_in.put_in()  # the 215 small pair events, e7873 to e8087 (D-1103 point 4136)
    import rooms_in; rooms_in.put_in()  # the Holiday Room's and the Mail Room's events, e8088 on (D-1103 point 4164)
    import homes_in; homes_in.put_in()  # one for each home of a retired merc, e8099 on (D-1103 point 4199)
    import past_in; past_in.put_in()  # 30 for the backgrounds Mercenary and Shaman, e8142 on (D-1103 point 4225)
    import raids_in; raids_in.put_in()  # raiders are coming, five more a kind, e8172 on (D-1103 point 4238)
    import admirers_in; admirers_in.put_in()  # admirers of our mercs, e8202 and e8203 (point 4313)
    import rpg_in; rpg_in.put_in()  # the 92 classic RPG events, e8204 to e8295 (D-1103 point 4334)
    import same_in; same_in.put_in()  # couples of one sex: ritual, birth, first birthday, e8296 to e8430 (D-1103 points 4257 to 4285)
    import opening_in; opening_in.put_in()  # the openings of Hostel, Prison and Warehouse, e8431 to e8455, Prestige tier 1, p0343 to p0360 (D-1103 point 4420)
    import barn_in; barn_in.all_()  # the Pasture is a barn, and a captive waits for the Prison (D-1103 points 4414, 4429, 4430, 4434)
    import poses; poses.put_in()  # every named person has a sprite pose (D-1103 point 4080)
    subprocess.run([sys.executable, 'weights.py'], check=True, stdout=subprocess.DEVNULL)  # how likely each random event is (points 3984, 3985)
    import marks; marks.put_in()  # a card whose picture is filed is no longer `new`; last
