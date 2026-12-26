"""The quest texts of v6 by place and asker (D-1103 points 2580, 2594, 2703; E-0673's way, on the final places): each place has one enemy; 2 texts each for a faction, 4 for nobody's. One Opus writer a voice, a chunk at a time, told what it has used before.
python3 quests.py pilot | all [voice ..]  -> raw/quests/<voice>.jsonl (resumes); python3 quests.py check | prompt VOICE"""
import json, os, re, sys, random, subprocess, tempfile, time, collections
from concurrent.futures import ThreadPoolExecutor
from core import CORE
H = os.path.dirname(os.path.abspath(__file__)); R = H + '/../../'; O = H + '/raw/quests/'
E553 = R + 'experiments/' + next(d for d in os.listdir(R + 'experiments') if d.startswith('E-0553'))
X = lambda i: R + 'experiments/' + next(d for d in os.listdir(R + 'experiments') if d.startswith(i))
F = json.load(open(X('E-0673') + '/raw/factions.json')); FN = {f['id']: f for f in F}; NAME = {f['name']: f['id'] for f in F}
LOC = [dict(dir=re.sub(r"[^a-z]+", '-', l['name'].lower().replace("'", '')).strip('-'), name=l['name'], biome=l['land'], enemies=[l['enemy']], look=l['concept']) for l in json.load(open(X('E-0676') + '/locations.json'))]
LOOK = {l['dir']: l['look'] for l in LOC}
FOE = {m[0].strip(): m[1].strip() for m in re.findall(r'^\| ([A-Z][^|]+) \| ([^|]{60,}) \|', open(R + 'docs/design/enemy-types.md').read(), re.M)}  # who each enemy is (pt 2689)
assert len(LOC) == len(LOOK) == 360 and len(FOE) == 36 and all(l['enemies'][0] in FOE for l in LOC)
KID = re.compile(r"\b(child\w*|kids?|bab(y|ies)|infants?|toddlers?|orphans?|cubs?|pup(s|py|pies)?|kittens?|boys?|girls?|lambs?|foals?|calf|calves|chicks?|ducklings?|goslings?|piglets?|fawns?|hatchlings?|little ones?|nursery|cradles?|grand(son|daughter)s?|dad|daddy|mummy)\b", re.I)  # no children anywhere, animals' young included (pt 2690)
VOICES = [f['id'] for f in F] + ['none']
def section(h):
    t = open(R + 'docs/design/prompts.md').read(); a = t.index('### ' + h); return t[a:re.compile(r'\n#{1,3} ').search(t, a + 5).start()]
GUIDE = section('The core tenet: it makes sense') + '\n\n' + section('What good writing is')
STORIES = collections.defaultdict(list)
for l in open(E553 + '/table/final/one.jsonl'):
    r = json.loads(l)
    if r['cat'].startswith('A faction does something'):
        t = r['cards'][0]['text'].replace('{cookhouse}', 'kitchen'); KID.search(t) or STORIES[NAME[r['thing'].split(' / ')[0]]].append(t)
def combos(v):  # places in one shuffled order for every voice; all of a place's enemies together
    L = LOC[:]; random.Random(2580).shuffle(L)
    return [(l, e) for l in L for e in l['enemies'] if NAME.get(e) != v]
MORE = {'kingdom': 'Who writes changes from text to text: about a third come from the King, the rest from the nobles of the kingdom, a different one each time: a duke, a baroness, an old count, a young lord, a widowed countess, a bishop, a knight with one small castle. Each noble writes about their own lands, house, pride, rivals or purse, says plainly who they are by title and never by name, and is as formal and grand as the King in their own way.'}  # the designer: "can also come from nobles inside"
def words(t): return len(t.replace(' / ', ' ').split())
def span(v):  # as long as the faction's own sample (the designer: "way longer than the sample")
    if v == 'none': return 12, 28
    s = words(FN[v]['line']); return max(7, round(s * .75)), round(s * 1.2) + 1
def aim(v): return round(sum(words(x[2]) for x in CORE[v]) / len(CORE[v]))  # the accepted samples' own length
def system(v, n=0):
    lo, hi = span(v)
    n = n or (4 if v == 'none' else 2)
    if v == 'none':
        who = """Who asks: ordinary people of the land, a different one each time: a goatherd, a widow who keeps an inn, a miller, a priest, a trader, a ferryman. They have no lord or faction behind them. Each text is their own notice or their own words, as "I" or "we"; who they are shows in what they say. Give every one their own way of talking: worried, cross, proud, chatty, ashamed, polite, short. They talk like real people, plainly."""
        bar = '\n'.join(f'- {e}, {d}: "{x}"' for d, e, x in CORE[v])
    else:
        f = FN[v]; who = f"""Who asks: {f['name']}. {f['story']}
Its home: {f['home']}. Its leader: {f['leader']}. Who brings the request: {f['envoy'].lower()}.
How its work arrives: {f['form']}
How it talks: {f['voice']}
The approved sample: "{f['line']}"
{MORE.get(v, '')}
The tone is the faction's own, exactly as in that sample and as its people are in these stories from the game (told by the mercenaries, so copy who the people are, not the telling):
""" + '\n'.join('- ' + s for s in STORIES[v][:7])
        bar = f'- "{f["line"]}"\n' + '\n'.join(f'- {e}, {d}: "{x}"' for d, e, x in CORE[v])
    verse = ' Every text is two short rhymed lines, written "line one / line two", in an even beat that reads well aloud; it may be mysterious.' if v == 'woods' else ''
    return f"""You write the request texts on the quest cards of a finished fantasy RPG sold on Steam. The player runs a company of mercenaries in a fort. A card shows the place, the enemy and the pay as data; your text is the voice asking for help, read once, in a few seconds.

{who}

The job is always the same deed: go to that place and beat the enemy that is there. Your text gives the reason: what the enemy did, or what it stands in the way of, and why that matters to the one who asks.

{GUIDE}

For these texts:
- **The reason comes from three things together: who asks, what this enemy is like, and what this place is.** Swap the enemy or the place and the text should no longer fit. "Vampires in a rich man's old garden" and "bandits in that garden" are two different troubles.
- Who the enemy is stands above the jobs: know them before you write, and use what they are, want and do. The kinds it calls few turn up seldom.
- Speak of the place and the enemy in everyday words, as somebody who knows them ("the old garden on the hill", "the pale gentleman"), and name the enemy so plainly that a player knows what waits there. The card's own name for the place may be used or left out.
- Funny is welcome when it comes from who is talking and what they care about. The trouble itself is the funny part; never add a joke at the end. End on the request, the pay or the plain consequence, as this person really would. Some are serious, some angry, some sad, some proud. Mix them.
- **About {aim(v)} words; some shorter, down to {lo}, none over {min(hi, aim(v) + 3)}{"" if v == "none" else ": as long as the approved sample, built the same way, saying no more than it does"}.** One trouble, one reason, said the short way; leave out everything a player does not need.{verse}
- It must be true whenever the card turns up: any season, any weather, any hour. Say no number of enemies, no name of a person, no particular prize, no children and no animals' young; pay may be mentioned the way this voice would.
- An enemy that is another faction's own people means the two are at war: say so, and why this place matters in it.
- {"One text for each job" if n == 1 else f"{n} texts for each job, about {n} different troubles"}: another reason, another mood, another opening.
- Across everything you write, no two texts share a reason, a joke or an opening pattern. A job may name what others have said of the same place and enemy: give a different trouble, one that only this asker would have. A list of reasons and openings you used before may follow the jobs: find new ones.

Texts at the right level (never write these again):
{bar}

Answer with JSON lines only, {n} for each job, in the order of the jobs: {{"n": job number, "why": "the trouble in 4 to 8 plain words", "t": "the text"}}"""
def ask(s, u, effort='medium'):
    env = {k: x for k, x in os.environ.items() if k != 'ANTHROPIC_API_KEY' and not k.startswith('CLAUDE')}; env['CLAUDE_CODE_MAX_OUTPUT_TOKENS'] = '64000'
    for k in range(200):
        try:
            p = subprocess.run([os.path.expanduser('~/.local/bin/claude') if os.path.exists(os.path.expanduser('~/.local/bin/claude')) else 'claude', '-p', '--model', 'opus', '--effort', effort, '--system-prompt', s, '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands'], input=u, capture_output=True, text=True, timeout=1500, env=env, cwd=tempfile.gettempdir())
            j = json.loads(p.stdout)
            if not j.get('is_error'): return j['result'], j['usage'].get('output_tokens', 0)
            m = str(j.get('result'))
        except Exception as e: m = str(e)
        lim = re.search(r'limit|overload|quota|\b429\b|\b529\b', m[:500], re.I); print(time.strftime('%H:%M'), 'WAIT' if lim else 'AGAIN', m[:160], flush=True)
        if not lim and k > 3: raise RuntimeError(m[:300])
        time.sleep(600 if lim else 30)
def bad(t, v):  # what code can see
    w = words(t); lo, hi = span(v)
    if v == 'woods' and t.count(' / ') != 1: return 'verse'
    if w > hi + 1 or w < lo - 2: return 'length'
    if v != 'throne' and re.search(r'\d', t): return 'figure'
    if re.search(r'\{|\}|\*|quest\b|mercs?\b|Terror|Morale', t): return 'game word'
    if KID.search(t): return 'child'
    if re.search(r'Aldric|Hrolf|harbor\b|\bcolor|\bhonor', t): return 'name or spelling'
def said(v, d, part):  # the reasons the other voices gave for the same places and enemies
    want, out = {(l['dir'], e) for l, e, m in part}, collections.defaultdict(list)
    for o in VOICES:
        if o == v or not os.path.exists(O + d + o + '.jsonl'): continue
        for r in map(json.loads, open(O + d + o + '.jsonl').read().split('\n')[:-1]):
            if (r['dir'], r['foe']) in want: out[r['dir'], r['foe']].append(r['why'])
    return out
def ring(v, k=0, of=1):  # every voice starts at another place, so that two never write the same place at once and each sees what was said there before
    c = combos(v); a = len(c) * VOICES.index(v) // len(VOICES); c = c[a:] + c[:a]; return c[len(c) * k // of:len(c) * (k + 1) // of]
def worn(rows):  # openings and phrases used too often
    n = max(3, len(rows) // 100); w = collections.Counter(' '.join(r['t'].split()[:3]) for r in rows); f = collections.Counter(' '.join(x[i:i+4]) for r in rows for x in [re.findall(r"[a-z’']+", r['t'].lower())] for i in range(len(x) - 3))
    return [x for x, k in w.most_common(30) if k >= n], [x for x, k in f.most_common(25) if k >= n]
def voice(v, todo, size, n=0, d='all/'):
    n = n or (4 if v == 'none' else 2); no = []; os.makedirs(O + d, exist_ok=True); p = O + d + v + '.jsonl'; rows = [json.loads(l) for l in open(p)] if os.path.exists(p) else []
    c = collections.Counter((r['dir'], r['foe']) for r in rows); todo = [(l, e, n - c[l['dir'], e]) for l, e in todo if c[l['dir'], e] < n]
    while todo:
        part, k = [], 0
        while todo and k < size: part.append(todo.pop(0)); k += part[-1][2]
        if os.path.exists(p): rows = [json.loads(l) for l in open(p).read().split('\n')[:-1]]  # another lane may write here too
        S = said(v, d, part)
        u = 'The enemies, who they are:\n' + '\n'.join(f'- {e}: {FOE[e]}' for e in sorted({e for l, e, m in part})) + '\n\nThe jobs:\n' + '\n'.join(f"{i+1}. {l['name']} ({l['biome']}): {LOOK[l['dir']]} THE ENEMY THERE: {e}." + (f' AT WAR with {"us" if v != "none" else "the land"}.' if e in NAME else '') + (f' (only {m} more)' if m < n else '') + (f' Others have said of it: {"; ".join(o)}.' if (o := S[l['dir'], e]) else '') for i, (l, e, m) in enumerate(part))
        w, f = worn(rows)
        if w: u += '\n\nOpenings used too often already (start another way): ' + '; '.join(w)
        if f: u += '\n\nPhrases used too often already (say it another way): ' + '; '.join(f)
        if rows: u += '\n\nReasons used before:\n' + '; '.join(r['why'] for r in rows)
        if no: u += '\n\nRefused last time, for the reason given; do not repeat the fault: ' + '; '.join(no[:12]); no = []
        t = time.time(); out, tok = ask(system(v, n), u); got = collections.Counter(); drop = collections.Counter(); seen = {r['t'] for r in rows}
        with open(p, 'a') as fh:
            for l in out.splitlines():
                try: j = json.loads(l.strip().rstrip(',')); i = int(j['n']) - 1; tx = j['t'].strip(); loc, e, m = part[i]
                except Exception: continue
                b = bad(tx, v) or ('twice' if tx in seen else None)
                if b: drop[b] += 1; no.append(f'"{tx}" ({words(tx)} words: {b})'); continue
                if got[i] >= m: continue
                got[i] += 1; seen.add(tx); r = dict(dir=loc['dir'], foe=e, why=j.get('why', ''), t=tx); rows.append(r); fh.write(json.dumps(r, ensure_ascii=False) + '\n')
        left = [(l, e, m - got[i]) for i, (l, e, m) in enumerate(part) if got[i] < m]
        print(time.strftime('%H:%M:%S'), v, sum(got.values()), 'texts', tok, 'tokens', f'{time.time()-t:.0f}s', dict(drop), 'left', sum(x[2] for x in todo) + sum(x[2] for x in left), flush=True)
        todo = left + todo if got else todo + left
if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'prompt': print(system(a[1])); sys.exit()
    if a[0] == 'check':
        for v in VOICES:
            r = [json.loads(l) for l in open(O + 'all/' + v + '.jsonl')] if os.path.exists(O + 'all/' + v + '.jsonl') else []; w = collections.Counter(' '.join(x['t'].split()[:3]) for x in r)
            print(v, len(r), 'of', len(combos(v)) * (4 if v == 'none' else 2), 'openings', w.most_common(4), 'mean words', sum(len(x['t'].split()) for x in r) // max(1, len(r)))
        sys.exit()
    V = a[1:] or VOICES; LN = int(os.environ.get('LANES', 3))
    def pilot(v):  # the same four pairs for everybody, dealt at random, and one held by a faction that is not theirs
        g = random.Random(7); A = [(l, e) for l in LOC for e in l['enemies']]; W = [c for c in A if c[1] in NAME and NAME[c[1]] != v]
        return g.sample([c for c in A if c[1] not in NAME], 4) + [random.Random('war' + v).choice(W)]
    with ThreadPoolExecutor(LN) as ex: [f.result() for f in [ex.submit(voice, v, pilot(v), 5, 1, 'pilot/') if a[0] == 'pilot' else ex.submit(voice, v, ring(v, k, of)[:int(os.environ.get('HEAD', 999))], 48) for v in V for of in [2 if v == 'none' else 1] for k in range(of)]]
