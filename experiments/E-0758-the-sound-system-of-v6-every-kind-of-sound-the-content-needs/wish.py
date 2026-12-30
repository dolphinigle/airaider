"""What must be heard? Haiku on things taken by chance from every table, in its own words, and how near today's lists come.  python3 -B wish.py  -> raw/wish/<set>.json (resumable)"""
import json, glob, os, random, re, shutil, subprocess, sys, time, concurrent.futures as cf
H = os.path.dirname(os.path.abspath(__file__)); X = os.path.dirname(H) + '/'; W = H + '/raw/wish'; os.makedirs(W, exist_ok=True)
one = lambda p: sorted(glob.glob(X + p))[0]; J = lambda p: json.load(open(p)); random.seed(58)
WEAPON = 'blade (sword, sabre, scythe); knife; axe; blunt (club, hammer, staff); spear; fists; claws; bite; whip (rope, chain, flail); slam (a shield or the whole body); bow; crossbow; gun; throw (a thing thrown); flask (a bottle that breaks); net; machine; spell; song'
WORK = 'hammer chop pick dig nail thump heave spar blade bow gun whip drum bell dishes coins snip slice glass chain splash magic holy saw scrub scrape grind crank stir cloth paper leaves write pour fire strings horn snore sob laugh sing eat drink growl sigh quiet'
PEOPLE = J(one('E-0737-*') + '/raw/people.json'); COL = {os.path.basename(f)[:-5]: f for f in glob.glob(one('E-0738-*') + '/raw/columns/*.json')}
def items():
    S = {}
    P = random.sample(sorted(PEOPLE), 460); a = lambda p, q: f"{p['name']}. Carries: {p['kit']}. Wind-up: {q['windup']} Attack: {q['attack']}"
    S['attack-people'] = [(k, a(PEOPLE[k], PEOPLE[k]['art'])) for k in P[:210]]
    E = [(k, v) for f in glob.glob(one('E-0654-*') + '/drawn/*.json') for k, v in J(f).items() if 'art' in v]; E = random.sample(sorted(E, key=lambda x: x[0]), 300)
    S['attack-enemy'] = [(k, f"{v['concept']['who']} Weapon: {v['concept']['weapon']}. Wind-up: {v['art']['windup']} Attack: {v['art']['attack']}") for k, v in E[:195]]
    S['body'] = [(k, f"{v['art']['who']} ({v['concept']['faction']})") for k, v in E[195:]]
    C = ['sad', 'leisure', 'rest', 'surprised', 'angry', 'talk', 'celebrate', 'work', 'work', 'work', 'leisure', 'rest']; O = []
    for i, k in enumerate(P[210:]):
        c = C[i % len(C)]; q = PEOPLE[k]['art']; O.append((k + ':' + c, f"{PEOPLE[k]['name']}, " + (f"at work: {q['a']} Then: {q['b']}" if c == 'work' else f"{c}: {q[c]}")))
    S['picture'] = O
    Q = [J(f) for f in glob.glob(one('E-0676-*') + '/final/*.json') if 'heights' not in f]; CU = [(d, c) for d in Q for c in d['curios']]; RO = [(d, r) for d in Q for r in d['rooms']]
    S['curio'] = [(f"{d['location']}/{c['name']}", f"{c['name']}. {c['concept']} | {s[0]}: {s[1]} | Afterwards: {c['after']}") for d, c in random.sample(CU, 180) for s in [random.choice(c['skills'])]]
    S['questroom'] = [(f"{d['location']}/{r['name']}", f"{r['name']} ({d['location']}, {d['enemy']}, {r['cover']}). {r['concept']} Ground: {r['ground']}.") for d, r in random.sample(RO, 120)]
    S['place'] = [(l['name'], f"{l['name']}, held by {l['enemy']}, {l['land']}. {l['concept']}") for l in random.sample(J(one('E-0676-*') + '/locations.json'), 60)]
    F = []; b = t = ''
    for l in open(H + '/../../docs/design/place-rooms.md'):
        if l.startswith('### '): b = l[4:].strip()
        m = re.match(r'(\d)\. \*\*(.+?)\*\*(.*)', l)
        if m: t = m[1]
        m = re.match(r'\s+- \*\*(Upper floors|Ground floor|Underground)\.\*\* (.+)', l)
        if m: F.append((f'{b}/{t}/{m[1]}', f"{b}, tier {t}, {m[1].lower()}. " + re.sub(r'\*(Space|Mood):\*[^*]*', '', m[2])))
    S['fortroom'] = random.sample(F, 105); D = J('/mnt/work/airaider/assets/v6/decorations/decorations.json')
    S['decoration'] = [(k, f"{v['name']}: {v['text']} Moves on it: {', '.join(sorted({e['type'] for e in v.get('effects', [])} | set(map(str, v.get('motion', [])))))}") for k, v in D.items() if isinstance(v, dict) and 'text' in v]
    return S
HEAD = 'You are the sound designer of a 2D fantasy colony game, seen from the side, in painted pictures. For each numbered line say what the player should HEAR. Your own plain words, 2 to 6 for each sound, concrete enough to look up a recording ("wet rope snapping tight", never "magical sound"). Leave a field empty when nothing would be heard: silence is a good answer.\n'
FIT = ' "fit": "good", "near" or "bad": would a sound of that one word be right here?'
ASK = {
 'attack': HEAD + 'Each line is one attack. The damage type (fire, frost ...) is added by the game on top: leave it out unless the attack is nothing but magic. Fields: "launch": the swing, shot or cast; "travel": what is heard while it flies, if anything; "land": what is heard as it strikes a body, from the weapon alone; "word": the nearest of these: ' + WEAPON + '.' + FIT,
 'body': HEAD + 'Each line is an enemy that is struck by a plain club. Fields: "struck": what its body sounds like; "falls": how it sounds as it collapses, without its voice; "steps": how it moves over stone; "made of": the nearest of flesh, armour, bone, stone, metal, shell, plant, slime, spirit;' + FIT,
 'picture': HEAD + 'Each line is a picture of one of the player\'s people, seen close up. Fields: "sound": the one main thing heard, or empty; "how": "once", "each stroke", "there and back", "all the while" or "now and then"; "mouth": what comes from their own mouth, if anything; "word": the nearest of: ' + WORK + '.' + FIT,
 'curio': HEAD + 'Each line is a thing or person in the way on a quest, what somebody does to it with one skill, and how it looks afterwards. Fields: "waits": what it sounds like before anybody touches it; "act": the work itself; "how": "once", "each stroke" or "all the while"; "works": as it gives way; "fails": as it goes wrong; "after": what is heard from it afterwards.',
 'room': HEAD + 'Each line is a room. Fields: "step": a footstep on its ground (rooms with a ground only); "heard": a list of 0 to 3 sounds of the room itself, the most telling first, each as {"what": "", "how": "all the while" or "now and then"}; leave out the weather and what single workers do with their hands.',
 'place': HEAD + 'Each line is a whole place that the squad walks through. Fields: "air": the background that runs on; "life": what lives or works there, heard now and then; "far": something far off, now and then.',
 'decoration': HEAD + 'Each line is a decoration that stands in a room. Fields: "sound": what is heard from it close up, or empty; "how": "all the while" or "now and then".'}
WHICH = {'attack-people': 'attack', 'attack-enemy': 'attack', 'questroom': 'room', 'fortroom': 'room'}
def call(q):
    env = {k: v for k, v in os.environ.items() if k not in ('ANTHROPIC_API_KEY', 'OPENAI_API_KEY') and not k.startswith('CLAUDE')}
    p = subprocess.run(['nice', '-n', '19', shutil.which('claude'), '-p', '--model', 'haiku', '--effort', 'low', '--system-prompt', 'You answer with only the JSON that is asked for.', '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands'], input=q, capture_output=True, text=True, timeout=240, env=env, cwd=H + '/raw')
    r = json.loads(p.stdout); r = r[-1] if isinstance(r, list) else r; m = re.search(r'\[[\s\S]*\]', r['result']); return json.loads(m[0]), r.get('total_cost_usd') or 0
def go(j):
    s, n, B = j; f = f'{W}/{s}-{n}.json'
    if os.path.exists(f): return 0
    q = ASK[WHICH.get(s, s)] + '\n\nAnswer with only a JSON list, compact, one object a line, in order, each with "n".\n\n' + '\n'.join(f'{i}. {t}' for i, (_, t) in enumerate(B, 1))
    for _ in range(3):
        try:
            a, usd = call(q); a = {int(x['n']): x for x in a}; assert set(a) >= set(range(1, len(B) + 1)), 'lines missing'
            json.dump([dict(id=k, text=t, **{x: y for x, y in a[i].items() if x != 'n'}) for i, (k, t) in enumerate(B, 1)], open(f, 'w'), ensure_ascii=False, indent=0); return usd
        except Exception as e: err = e
    print(s, n, 'FAILED', str(err)[:160], flush=True); return 0
if __name__ == '__main__':
    S = items(); T = [(s, k // 15, v[k:k + 15]) for s, v in S.items() for k in range(0, len(v), 15)]; random.shuffle(T); print({s: len(v) for s, v in S.items()}, len(T), 'calls', flush=True); t = time.time()
    if len(sys.argv) > 1: T = [next(x for x in T if x[0] == s) for s in S]
    with cf.ThreadPoolExecutor(5) as ex: usd = sum(ex.map(go, T))
    print('done', round(time.time() - t), 's', round(usd, 2), 'USD')
