"""52 more events that depend on the land round the fort, so that each of v6's 14 lands has 10 (the designer, 2026-12-28; FT-158, D-1103 points 3181, 3182). The writers and checks of the full run (six.py, six_check.py), one table side by side;
only the deal is given here: the land, and a season where the land has no event in it yet. The peoples are cast in the art pass (art_lean.py, "The cast"), as for every other event: these stories name none.
EVD=table/run/ RUN=1 python3 lands.py deal | plan | read | cards N.. | check
 deal   table/run/l01-deal.json     plan   the 52 ideas, six incidents each (Opus medium, one call) -> l01-plan.jsonl
 read   two fresh readers over the ideas: sense, and what is told already -> printed"""
import collections, json, os, re, sys
D = 'table/run/'; NAME = 'l01'; rd = lambda f: [json.loads(l) for l in open(f)]
S4 = ['spring', 'summer', 'autumn', 'winter']
# land: (how many, the seasons it lacks)
NEW = dict(wasteland=(10, S4), volcanic=(6, S4), taiga=(6, S4), jungle=(5, S4), tundra=(5, S4[:3]), savanna=(5, S4), desert=(4, ['spring', 'autumn', 'winter']), riverlands=(3, ['spring', 'winter']), hills=(3, ['summer', 'winter']), marsh=(3, ['spring', 'winter']), mountains=(1, []), plains=(1, []))
NEEDS = dict(wasteland='our fort stands in the wasteland', volcanic='our fort stands in volcanic land', taiga='our fort stands in the taiga', jungle='our fort stands in the jungle', tundra='our fort stands on the tundra', savanna='our fort stands in the savanna', desert='our fort stands in the desert', riverlands='our fort stands in the riverlands', hills='our fort stands in the hills', marsh='our fort stands in the marsh', mountains='our fort stands in the mountains', plains='our fort stands on the plains')
# E-0700 lands.txt in short, and for the wasteland the two parts of the world map (E-0704 areas.py "dead" and "war"); the wasteland's seasons are Claude's
LOOK = dict(
 wasteland='dead grey land that nobody farms: a trampled old battlefield with trenches, rusty weapons, torn flags and broken siege towers, and beyond it grey fields, bare black trees and a closed city of grey tombs. The dead are old, and some of them do not lie still. Spring: grey mud, pools in the trenches, a first few red poppies. Summer: cracked earth, dust and heat haze. Autumn: cold fog. Winter: thin dirty snow on the broken towers. Weather: rain, thunderstorm, fog, dust storm. Who comes by: scavengers, gravediggers, old soldiers, pilgrims, deserters, people looking for somebody they lost.',
 volcanic='a smoking volcano, black lava fields, glowing streams of lava, hot springs, black gravel with tough red grass. Spring: green shoots and red flowers in the black. Summer: the lava at its brightest. Autumn: rust-red shrubs, grey smoke. Winter: grey-white snow, the lava glowing through it, warm ground. Weather: ashfall, thunderstorm, snow.',
 taiga='dark spruce forest to the horizon, a cold still lake, birches, moss and lichen. Spring: melting snow, fresh green birches. Summer: deep green, a blue lake, nights that stay light. Autumn: golden birches among the dark spruces. Winter: deep snow, the spruces bent under it. Weather: rain, fog, snow, blizzard.',
 jungle='giant trees hung with vines, a tall waterfall, red clay, an old stone pyramid far off. Spring: red and pink flowers in the treetops. Summer: deep green and steaming. Autumn: the rains, brown swollen water, mud. Winter: the dry season, paler leaves, a thin waterfall; it never snows. Weather: downpour, thunderstorm, fog.',
 tundra='bare rolling ground to white mountains, a bay with drifting ice, standing stones, frozen earth. Spring: patches of snow, small purple flowers. Summer: moss, white cotton grass, the sun hardly sets. Autumn: moss turned red and orange. Winter: everything white. Weather: fog, snow, blizzard.',
 savanna='endless golden grass with flat-topped trees, a watering hole, red table mountains far off, termite hills. Spring: the first rains, green shoots. Summer: tall green-gold grass. Autumn: orange grass, the watering hole low. Winter: the dry season, pale straw and bare trees; it never snows. Weather: downpour, thunderstorm, dust storm.',
 desert='golden dunes, red cliffs, a palm oasis, half-buried ruins. Spring: a few bright flowers on the sand. Summer: blazing heat. Autumn: ripe dates in the palms. Winter: pale sand, cold nights, frost on the dune tops. Weather: sandstorm, a rare downpour.',
 riverlands='a broad river between willows and water meadows, a stone bridge, reed banks, mills and ferries. Spring: the river high, yellow flowers. Winter: the river frozen pale blue. Weather: rain, thunderstorm, fog, snow.',
 hills='round green hills one behind the other, stone walls between the pastures, a lone old tower, chalk, shepherds. Summer: deep green, purple heather. Winter: snow, the stone walls as dark lines. Weather: rain, thunderstorm, fog, snow.',
 marsh='black pools and reed beds, crooked dead trees, a sunken ruin, low mist, planks over the wet, peat. Spring: yellow marsh flowers, bright reeds, frogs. Winter: frozen pools, frost on the reeds. Weather: rain, thunderstorm, fog, snow.',
 mountains='huge snow-topped peaks close by, pine slopes, cliffs, a pass, a rope bridge. Weather: rain, thunderstorm, fog, blizzard.',
 plains='wide grassland and wheat fields to a far flat horizon, a slow river, a few lone oaks, a windmill. Weather: rain, thunderstorm, fog, snow.')
# tables.md "Every classic is there": what a player expects of the land and its list lacks; a help for the writer, never an order
CLASSIC = dict(
 wasteland='a treasure or a relic in the old trenches; scrap iron and old armour lying about; skeletons that get up at night; ghosts of soldiers still on watch; crows; a tomb robber; fog on the battlefield; the first flower in dead ground; a deserter; bad water; nothing grows',
 volcanic='obsidian; ash that makes rich soil; sulphur; the warm ground in winter; meat or bread baked in the hot earth; a fire creature seen far off; the volcano rumbling at night; a new vent',
 taiga='wolves; a bear asleep for the winter; fur trappers; resin and pine honey; berries; the frozen lake; the white nights; the northern lights; mosquitoes; a hut in the woods',
 jungle='snakes; quicksand; a lost temple; hunters with blowpipes; poison plants and healing plants; rain that will not stop; ants on the march; orchids; a big cat',
 tundra='the midnight sun; a caribou march; a mammoth tusk; the ice breaking up; whales or seals in the bay; mosquitoes; seal hunters; standing stones; berries',
 savanna='lions; the great herds on the move; the first rain after the drought; termite hills; vultures; honey birds; a dust storm; a hunt; the last water',
 desert='scorpions; nomads; dates; frost at night; glass and salt; a camel race; an old tomb', riverlands='the spring flood; skating on the river; a ferry; the watermill; ice blocks; eels; barges',
 hills='a hidden old grave mound; heather honey; sledging; shepherds and wool; a hermit in the old tower; cheese', marsh='will-o-the-wisps; peat; frogs; quicksand; a marsh witch; sunken things; skating',
 mountains='an avalanche; an eagle; a hermit; a griffin; an echo; a snowed-in pass; mountain cheese', plains='a whirlwind; the wheat harvest; a windmill; locusts; a wagon train; knights at practice')
def deal():
    S = []
    for l, (n, seasons) in NEW.items():
        for i in range(n):
            s = seasons[i] if i < len(seasons) else ''
            S.append(dict(kind='drawn', cat='The whole company', row='The land around the fort', star=1, side='good', cast='nobody named', seed=f'Our fort stands in this land: {l}.' + (f' It is {s} there, and the story needs {s}.' if s else ' Any week: the story needs no season.'), pick='any star', own='', thing=l, season=s))
    order = sorted(range(len(S)), key=lambda i: (i * 23) % 53)  # the lands mixed, so that no writer tells one land in a row
    S = [{**S[i], 'n': k} for k, i in enumerate(order, 1)]; assert len(S) == 52
    json.dump(S, open(f'{D}{NAME}-deal.json', 'w'), indent=0, ensure_ascii=False); print(len(S), collections.Counter(s['season'] or 'any week' for s in S), sum(NEW[l][0] for l in NEW))
needs = lambda s: '; '.join(filter(None, [s['season'], NEEDS[s['thing']]]))
def old(): return [e for e in rd('table/final/four.jsonl') if any(w['t'] == 'land' for w in e['when']) and not e['src'].startswith(NAME)]
def before(name):
    """in place of full.before: every story of the land events there are, whole"""
    L = collections.defaultdict(list)
    for e in old(): L[[w['is'] for w in e['when'] if w['t'] == 'land'][0]].append(f"  [{e['needs']}] [{e['star']}★ {e['side']}, {e['effect']}] " + ' / '.join(f"{c['title']}: {c['text']}" for c in e['cards']))
    return '\n\nThe lands have these events already. Yours are other ones: none of these moments comes again, in its own land or in another. A loose likeness is no fault, and a plain natural story is worth more than an unusual one.\n' + '\n'.join(f'{l}:\n' + '\n'.join(v) for l, v in L.items())
LORE = lambda S: ('\n\nEvery event of this table comes up because of the land our fort stands in: the land, or the land in its season, is the cause, plain in the words, and in another land the story could not happen. What the lands look like:\n' + '\n'.join(f'- {l}: {LOOK[l]}' for l in dict.fromkeys(s['thing'] for s in S))
    + '\n\nWhat a player may expect of these lands, and their lists do not have yet. It only shows where to look: take what makes a good natural event, leave the rest.\n' + '\n'.join(f'- {l}: {CLASSIC[l]}' for l in dict.fromkeys(s['thing'] for s in S))
    + '\n\nThe mix, as a guide for the whole table: about 28 events of 1★, 19 of 2★ and 5 of 3★; about two in three to three in four are good. The lands have many quiet views with nothing but Morale already, so vary what these bring: at most about ten of the 52 are Morale alone, also among the ones with a season, and the others bring or cost goods, gold, work, XP, a need, the quest\'s pay, a recruit, a captive, a relic. A good comes out of this land and this story, and no good comes more than twice in the table. The events of one land differ in what they are about.'
    + '\nNo young animals, no children, and nobody and nothing we could be fond of dies. Other people in a story are named by what they are (a trapper, two pilgrims), never by their people or by he or she where it can be left out. The trigger is only the land, and the season where the seed names one: a story of an event without a season has no snow, no harvest and no blossom. Winter in the jungle, the savanna and the desert has no snow.')
def setup():
    import full, six, six_check, four_check as K
    from llm import lines
    S = json.load(open(f'{D}{NAME}-deal.json')); W = {s['n']: s for s in S}; full.before = before; six.WHAT = six_check.WHAT = six.WHAT + LORE(S); plan0 = six.plan
    def plan(S, name):
        t, k = plan0(S, name); out = []
        for p in lines(t):
            if p.get('n') in W: p['needs'] = [needs(W[p['n']])]; out.append(json.dumps(p, ensure_ascii=False))
        return '\n'.join(out), k
    six.plan = plan; return S, W, six, six_check, K
def make_plan():
    S, W, six, *_ = setup(); from llm import lines
    for again in range(3):
        t, k = six.plan(S, NAME); L = {p['n']: p for p in lines(t) if len(p.get('i') or []) >= 6 and all(p.get(q) for q in ('star', 'side', 'general', 'effect'))}; print(len(L), 'of', len(S), k, 'tokens', flush=True)
        if len(L) == len(S): break
    else: raise SystemExit('the plan is not whole')
    for p in L.values(): p['needs'] = six.join(p['needs'])
    open(f'{D}{NAME}-plan.jsonl', 'w').write(''.join(json.dumps(L[n], ensure_ascii=False) + '\n' for n in sorted(L)))
def show():
    W = {s['n']: s for s in json.load(open(f'{D}{NAME}-deal.json'))}; L = rd(f'{D}{NAME}-plan.jsonl')
    print(collections.Counter(p['star'] for p in L), collections.Counter(p['side'] for p in L), 'Morale alone:', sum(bool(re.search('morale', p['effect'], re.I)) for p in L)); print(collections.Counter(p['effect'] for p in L).most_common())
    for p in sorted(L, key=lambda p: (list(NEW).index(W[p['n']]['thing']), p['n'])): print(f"\n{p['n']}. [{p['needs']}] {p['star']}★ {p['side']} [{p['effect']}] {p['general']}\n" + '\n'.join(f"   {'abcdef'[i]}. {x}" for i, x in enumerate(p['i'][:6])))
def nearest(texts, k=7):
    """for each new idea the k older stories that share the most rare words with it, out of the whole list"""
    import math
    W = lambda t: set(re.findall(r'[a-z]{4,}', t.lower())); L = [(f"{e['id']}-{c.get('v') or i + 1}", c['title'] + ': ' + c['text']) for f in ('four', 'one') for e in rd(f'table/final/{f}.jsonl') if not e.get('src', '').startswith(NAME) for i, c in enumerate(e['cards'])]
    B = [W(t) for _, t in L]; df = collections.Counter(w for b in B for w in b); idf = {w: math.log(len(B) / n) for w, n in df.items()}; size = [math.sqrt(sum(idf[w] ** 2 for w in b)) or 1 for b in B]; out = []
    for t in texts:
        q = W(t); out.append([L[i] for _, i in sorted(((sum(idf[w] ** 2 for w in q & b) / z, i) for i, (b, z) in enumerate(zip(B, size))), reverse=True)[:k]])
    return out
def read():
    """fresh readers over the ideas, side by side: sense (two), the same moment inside the table (one), told already in the whole list (four)"""
    from concurrent.futures import ThreadPoolExecutor
    from llm import ask, lines
    W = {s['n']: s for s in json.load(open(f'{D}{NAME}-deal.json'))}; L = rd(f'{D}{NAME}-plan.jsonl'); I = [(f"{p['n']}{'abcdef'[i]}", p, x) for p in L for i, x in enumerate(p['i'][:6])]
    whole = '\n\n'.join(f"{p['n']}. [comes up when: {p['needs']}] [{p['star']}★ {p['side']}] {p['general']} [Effect: {p['effect']}]\n" + '\n'.join(f"   {p['n']}{'abcdef'[i]}. {x}" for i, x in enumerate(p['i'][:6])) for p in L); SYS = 'You read the plan of story events for a fantasy RPG in which the player runs a mercenary company in a fort. Be strict and fair. Answer only with JSON lines.'
    sense = 'Each event has one cause (what "comes up when" says), one effect and six different ideas for how it comes about. What the lands or the peoples are like:\n' + '\n'.join(f'- {l}: {x}' for l, x in LOOK.items()) + '\n\nReport every idea that has a fault, and no other: people would not really do that for that reason; the thing does not work so in nature or in a simple fantasy world; it does not lead to its effect, or the effect is far too big or small for it; what "comes up when" says is not why it happens; it needs snow, harvest, blossom or a building that "comes up when" does not name; a reader would not get it in one reading; it is odd only to be odd. {"id":"12c","fault":"under 20 words","serious":1-5}\n\n' + whole
    same = 'Name the ideas that are really the same moment as another one: two ideas of one event that could be summed up in the same six words, or two events in different lands that tell the same thing. The same animal, good or season is no fault by itself. {"ids":["3a","17d"],"alike":"under 15 words","serious":1-5}\n\n' + whole
    N = nearest([x for *_, x in I]); pair = [f'NEW {i} [{p["needs"]}; {p["effect"]}] {x}\n' + '\n'.join(f'   old {a} {b}' for a, b in n) for (i, p, x), n in zip(I, N)]
    told = 'Each NEW idea stands beside the nearest OLD stories of the same game. Name every NEW one whose moment is really told already by an old one: the same thing happens for the same reason, so that a player would say "I have read this". The same place, animal or good is not enough. {"new":"12c","old":"e0123-2","same":"under 15 words","serious":1-5}\n\n'
    jobs = [('sense', sense), ('sense', sense), ('same', same)] + [('told', told + '\n\n'.join(pair[k::4])) for k in range(4)]
    with ThreadPoolExecutor(7) as ex: R = list(ex.map(lambda j: (j[0], lines(ask(SYS, j[1], 'medium', writes=False)[0])), jobs))
    json.dump(R, open(f'{D}{NAME}-read.json', 'w'), ensure_ascii=False, indent=0)
    for k, r in R: print('==', k, len(r)); [print('  ', json.dumps(x, ensure_ascii=False)) for x in r if x.get('serious', 5) >= 2]
def reread():
    """the new incidents of plan2 only: sense, and told already (in the whole list or in this table)"""
    from concurrent.futures import ThreadPoolExecutor
    from llm import ask, lines
    L = rd(f'{D}{NAME}-plan2.jsonl'); I = [(f"{p['n']}{'abcdef'[p['i'].index(x)]}", p, x) for p in L for x in p['new']]; SYS = 'You read the plan of story events for a fantasy RPG in which the player runs a mercenary company in a fort. Be strict and fair. Answer only with JSON lines.'
    stand = [(f"{p['n']}{'abcdef'[i]}", x) for p in L for i, x in enumerate(p['i']) if x not in p['new']]
    sense = 'Each idea has a cause (what "comes up when" says) and an effect. Report every idea that has a fault, and no other: people would not really do that for that reason; the thing does not work so in nature or in a simple fantasy world; it does not lead to its effect, or the effect is far too big or small for it; what "comes up when" says is not why it happens; a reader would not get it in one reading. {"id":"12c","fault":"under 20 words","serious":1-5}\n\n' + '\n'.join(f"{i}. [comes up when: {p['needs']}] [{p['effect']}] {x}" for i, p, x in I)
    pair = [f'NEW {i} [{p["needs"]}; {p["effect"]}] {x}\n' + '\n'.join(f'   old {a} {b}' for a, b in n) for (i, p, x), n in zip(I, nearest([x for *_, x in I]))]
    told = 'Each NEW idea stands beside the nearest OLD stories of the same game. Name every NEW one whose moment is really told already by an old one: the same thing happens for the same reason, so that a player would say "I have read this". The same place, animal or good is not enough. {"new":"12c","old":"e0123-2","same":"under 15 words","serious":1-5}\n\n'
    same = 'Name every NEW idea that is really the same moment as a STANDING one or another new one. The same animal, good or season is no fault by itself. {"new":"12c","old":"3a","same":"under 15 words","serious":1-5}\n\nNEW:\n' + '\n'.join(f'{i} {x}' for i, p, x in I) + '\n\nSTANDING:\n' + '\n'.join(f'{i} {x}' for i, x in stand)
    jobs = [('sense', sense), ('same', same), ('told', told + '\n\n'.join(pair[::2])), ('told', told + '\n\n'.join(pair[1::2]))]
    with ThreadPoolExecutor(4) as ex: R = list(ex.map(lambda j: (j[0], lines(ask(SYS, j[1], 'medium', writes=False)[0])), jobs))
    for k, r in R: print('==', k, len(r)); [print('  ', json.dumps(x, ensure_ascii=False)) for x in r if x.get('serious', 5) >= 2]
def left(extra=''):
    """the ideas that stand after the readers: out goes what one calls senseless (3+) or told already (4+), and the second of two alike (4+); extra = by hand"""
    R = json.load(open(f'{D}{NAME}-read.json')); out = {i: 'by hand' for i in extra.split()}
    for k, r in R:
        for x in r:
            s = x.get('serious', 5)
            if k == 'sense' and s >= 3: out[x['id']] = x['fault']
            if k == 'told' and s >= 4: out[x['new']] = 'told already: ' + x['same']
    for k, r in R:
        for x in r:
            if k == 'same' and x.get('serious', 5) >= 4:
                on = [i for i in x['ids'] if i not in out]
                for i in on[1:]: out[i] = f"the same as {on[0]}: {x['alike']}"
    return out
def refill(extra=''):
    """new incidents where fewer than five of the six stand; one call, with the whole table and what fell out and why -> the plan has the standing ones first"""
    S, W, six, *_ = setup(); from full import base, tale, VARY; from four import WHAT; import pilot100 as P; from llm import ask, lines
    L = rd(f'{D}{NAME}-plan.jsonl'); out = left(extra); F = {p['n']: [(f"{p['n']}{'abcdef'[i]}", x) for i, x in enumerate(p['i'][:6])] for p in L}; ok = {n: [x for i, x in v if i not in out] for n, v in F.items()}; need = {n: 5 - len(v) for n, v in ok.items() if len(v) < 5}; print(len(out), 'out;', sum(need.values()), 'new ones for', len(need), 'events', flush=True)
    q = (base(S) + six.WHAT + six.RULE + tale(NAME) + '\n\nThe table is planned. Fresh readers struck out some incidents. By event: the trigger, the star, the side, the effect, the general line; the incidents that stand; the ones struck out and why.\n' + '\n'.join(f"{p['n']}. [when: {p['needs']}] [{p['star']}★ {p['side']}] [{p['effect']}] {p['general']}\n" + '\n'.join(f'   stands: {x}' for x in ok[p['n']]) + ''.join(f'\n   OUT ({out[i]}): {x}' for i, x in F[p['n']] if i in out) for p in L)
         + '\n\nToday you write new incidents for these events only: ' + ', '.join(f'{n} ({k})' for n, k in need.items()) + '. Each is one plain sentence of 10 to 26 words: who does what, why, and how it comes to the effect. It fits the trigger, the star, the side, the effect and the general line as they stand, and is another story than all that stand or are struck out in the whole table. '
         + VARY + ' Ask of every incident: would these people really do this, for this reason, and does it honestly lead to that effect?\n\nOne JSON line an event and nothing else:\n{"n":event number,"i":["incident", ...]}')
    t, k = ask(P.SYS, q, 'medium'); N = {x['n']: x['i'] for x in lines(t)}; assert not set(need) - set(N), set(need) - set(N)
    for p in L: p['was'] = p['i']; p['new'] = N[p['n']][:need[p['n']]] if p['n'] in need else []; p['i'] = ok[p['n']] + p['new']
    open(f'{D}{NAME}-plan2.jsonl', 'w').write(''.join(json.dumps(p, ensure_ascii=False) + '\n' for p in L)); [print(p['n'], p['needs'], p['effect'], '\n   ' + '\n   '.join(p['new'])) for p in L if p['new']]
if __name__ == '__main__': dict(reread=reread, refill=lambda: refill(' '.join(sys.argv[2:])), deal=deal, plan=make_plan, show=show, read=read)[sys.argv[1]]()
