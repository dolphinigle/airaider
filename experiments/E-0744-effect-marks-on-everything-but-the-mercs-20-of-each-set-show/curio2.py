"""The curios' marks, strict (D-1103 point 3811: "many are forced and make no sense"). An effect stays only when the text says so in words that can be quoted (code looks the quote up), or when it is plainly painted; then one strict look at the picture throws out what is forced.
  python3 -B curio2.py N [SEED]   -> raw/curio2.json      curio2.mark(o) is what bulk.py calls"""
from mark import *; import subprocess, shutil
SAY = """Each line tells of a painted, still picture in a fantasy game: a thing, an animal or a person found on a quest, first as it is found, then after somebody has dealt with it. The game can lay one small moving effect on such a picture. Most of them are simply still, and [] is the right answer. For each line give:
- "before": what the first text says goes on all the time by itself: fire burning, smoke or steam rising, water running or dripping, a light glowing, insects circling, somebody asleep. Each {{"kind": a word of the list, "on": the thing, 1 to 4 words, "says": the exact words of the text that say it}}. The words must name the fire, smoke, steam, water, light or whatever it is; what one could merely imagine there stays out. A person or an animal that moves, snaps, shouts or breathes is still a still picture.
- "after": the same, from the text after "AFTER".
- "skills": for each skill, what is seen flying off at the moment of the deed: only when the deed itself strikes, cuts, digs, breaks, burns, pours out or casts a spell on the thing, and the bits are really of that stuff (sparks from struck metal, wood chips from sawn wood, earth from digging, magic from a spell). One word of the list, or "" for every other deed: talking, feeding, cooking, healing, tying, opening, playing, knowing.
The list:
{l}

{t}

Answer with only JSON: {{"1": {{"before": [], "after": [], "skills": {{"Mining": ""}}}}, "2": ...}}, every line."""
JUDGE = """A picture from a fantasy game, painted and still: "{name}". {text}
The game wants to lay moving effects on it:
{t}
Be the strict art director. For each number answer "yes" only when a player would find it natural at first glance: it is plainly painted there (a real flame, real smoke, a real shine of its own) or the text says it in so many words, and the picture has the thing it comes from. Answer "no" when a player would ask why it is there. When in doubt, "no": a still picture is fine.
Answer with only JSON: {{"1": "yes", ...}}"""
flat = lambda s: re.sub(r'[^a-z0-9 ]', '', re.sub(r'\s+', ' ', str(s).lower())).strip()
def opus(p):
    """texts are read by Opus, never by Haiku (points 3925, 3927)"""
    env = {k: v for k, v in os.environ.items() if k not in ('ANTHROPIC_API_KEY', 'OPENAI_API_KEY') and not k.startswith('CLAUDE')}
    r = subprocess.run(['nice', '-n', '19', shutil.which('claude') or '/home/irvan/.local/bin/claude', '-p', '--model', 'opus', '--effort', 'medium', '--system-prompt', 'You read texts exactly and answer with only the JSON that is asked for.', '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands'], input=p, capture_output=True, text=True, timeout=600, env=env, cwd=H + '/raw')
    r = json.loads(r.stdout); r = r[-1] if isinstance(r, list) else r; s = str(r.get('result') or ''); assert not r.get('is_error') and '{' in s, s[:200]; return s
def say(O):
    def ten(g):
        t = '\n'.join(f"{n}. {o['name']}: {o['text']} AFTER: {o['after']} SKILLS: " + '; '.join(f'{a} ({b})' for a, b in o['skills']) for n, o in enumerate(g, 1)); p = SAY.format(l=LIST, t=t)
        for _ in range(3):
            try: r = js(opus(p)); assert all(str(n) in r for n in range(1, len(g) + 1)); return r
            except Exception as e: err = e
        raise err
    G = [O[i:i + 10] for i in range(0, len(O), 10)]
    with X(4) as ex: R = list(ex.map(lambda g: keep('s-' + hashlib.md5(('opus|' + '|'.join(o['id'] for o in g)).encode()).hexdigest()[:12], lambda: ten(g)), G))
    for g, r in zip(G, R):
        for n, o in enumerate(g, 1):
            v = r[str(n)]; o['unsaid'] = []; T = {}
            for side, txt in (('before', o['text']), ('after', o['after'])):
                T[side] = []
                for q in v.get(side) or []:
                    if not isinstance(q, dict) or not isinstance(q.get('kind'), str): continue
                    k = OLD.get(q.get('kind'), q.get('kind')); w = flat(q.get('says')); ok = k in K and K[k]['plays'] != 'burst' and len(w) > 3 and w in flat(txt) and (k not in VOC or bool(re.search(VOC[k], str(q.get('says')).lower() + ' '))); (T[side] if ok else o['unsaid']).append(dict(q, kind=k))
            o['told'] = {'effects': T['before'], 'after': T['after'], 'skills': {a: b for a, b in (v.get('skills') or {}).items() if isinstance(b, str) and b in K}}
PAINTED = 'flame embers smoke steam lava glow'.split()     # an old mark of these may stay unnamed, if the strict look sees it painted
VOC = dict(flame='flam|fire|burn|blaz|torch|candle|lit |alight', embers='ember|coal|glowing|hot |fire|burn|spark', smoke='smok|fum|burn|fire', steam='steam|boil|hot ', glow='glow|shin|light|lit |gleam|radian|lamp|lantern|bright', lava='lava|molten', drips='drip|drop|rain|wring|wet|leak|soak', ripples='water|puddle|pool|basin|ripple|pond', flow='pour|flow|stream|running|waterfall|gush', spray='spray|splash|fountain|spout', bubbles='bubbl|boil|foam|fizz', flies='flies|fly|bee|mosquit|swarm|gnat|wasp', fireflies='firefl|glowworm', sleep='sleep|asleep|snor|nap|doz', tears='cry|weep|tear|sob', music='sing|play|music|song|drum|tune|melod', wisps='ghost|spirit|see-through|soul|wisp', lightning='lightning|spark|crackl|electric', magic='magic|enchant|spell|rune', dust='dust', sand='sand', frost='frost|ice|icy|frozen|cold', mist='mist|fog|steam', snow='snow', petals='petal|blossom', leaves='leaves|leaf', spores='spore|puff', poison='poison|toxic|fume|stink|gas', heat='hot|heat|glowing|burn', glint='sparkl|glitter|twinkl', rays='ray|beam|shaft of', butterflies='butterfl|moth', birds='birds|gull|pigeon|crow', feathers='feathers fly|feathers drift')     # the words that really say it
def mark(o):
    out = {}
    for side, k, t, txt in (('before', 'pic', o['told']['effects'], o['text']), ('after', 'pic2', o['told']['after'], o['after'])):
        old = [dict(kind=OLD.get(q['type'], q['type']), **{a: q[a] for a in ('x', 'y', 'w', 'h', 'color', 'strength')}) for q in o['marks'][side]['sources']]; want = list(dict.fromkeys(q['kind'] for q in t)); E = [q for q in old if q['kind'] in want or q['kind'] in PAINTED or q['kind'] in ('ripples', 'flow', 'spray', 'drips', 'bubbles', 'flies') and re.search(VOC[q['kind']], txt.lower())]; drop = [(q['kind'], 'neither said nor painted') for q in old if q not in E]
        if not os.path.exists(o[k]): out[side] = {'effects': [], 'dropped': drop}; continue
        if E: a = np.asarray(scene(o, k)).astype(float); L, A = a[..., :3].max(2), a[..., 3]; bad = [q for q in E if K[q['kind']]['light'] and (lambda i, m: not m.any() or np.percentile(i[m], 92) < 105)(cutout(L, q), cutout(A, q) > 60)]; E = [q for q in E if q not in bad]; drop += [(q['kind'], 'no light there') for q in bad]
        miss = [w for w in want if w not in {q['kind'] for q in E}]
        if miss: r = keep('m-' + o['id'] + k[3:], lambda: ask('curio', o, k, t)); assert not r.get('failed'), o['id']; c = check(o, r, k); E += [q for q in c['effects'] if q['kind'] in miss]; drop += c['dropped']
        if any(q['kind'] not in want for q in E):
            Q = list(dict.fromkeys((q['kind'], q.get('on') or next((z.get('on') for z in t if z['kind'] == q['kind']), '')) for q in E if q['kind'] not in want)); g = grid(scene(o, k), f"j{o['id']}{k[3:]}", 900)
            def judge():
                p = JUDGE.format(name=o['name'], text=txt, t='\n'.join(f"{i}. {a} ({K[a]['hint']})" + (f' on {b}' if b else '') + f": round x {round(100 * np.mean([q['x'] for q in E if q['kind'] == a]))}, y {round(100 * np.mean([q['y'] for q in E if q['kind'] == a]))} percent on the grid" for i, (a, b) in enumerate(Q, 1)))
                for _ in range(3):
                    try: r = json.loads(re.search(r'\{.*\}', read_haiku([g], p, 'You are a strict art director.'), re.S)[0]); return {f'{a}|{b}': str(r[str(i)]).lower()[:3] for i, (a, b) in enumerate(Q, 1)}
                    except Exception as e: err = e
                return {'failed': 1}
            V = keep('j-' + o['id'] + k[3:] + '-' + hashlib.md5(str(Q).encode()).hexdigest()[:6], judge); os.path.exists(g) and os.remove(g); assert not V.get('failed'), o['id']; F = lambda q: q['kind'] in want or V.get(f"{q['kind']}|{q.get('on') or next((z.get('on') for z in t if z['kind'] == q['kind']), '')}") == 'yes'; drop += [(q['kind'], 'forced') for q in E if not F(q)]; E = [q for q in E if F(q)]
        out[side] = {'effects': E, 'dropped': drop}
    out['hits'] = [dict(skill=h['skill'], x=h['x'], y=h['y'], burst=o['told']['skills'].get(h['skill'], '')) for h in o['marks']['before'].get('hits', [])]; return out
if __name__ == '__main__':
    O = pick(os.environ.get('SET', 'curio'), int(sys.argv[1]), int(sys.argv[2]) if len(sys.argv) > 2 else 17); say(O)
    with X(7) as ex: R = list(ex.map(mark, O))
    for o, r in zip(O, R): o['marks'] = r
    json.dump(O, open(f'{H}/raw/curio2.json', 'w'), indent=1, ensure_ascii=False); n = sum(bool(r['before']['effects'] or r['after']['effects']) for r in R); print(len(O), 'with something:', n, 'with a skill burst:', sum(any(h['burst'] for h in r['hits']) for r in R))
    for o in O:
        m = o['marks']; f = lambda s: [f"{q['kind']}" for q in m[s]['effects']]; print('*' if f('before') or f('after') else ' ', o['name'], '|', o['text'][:130], '|', f('before'), '>', f('after'), '| out', sorted({f'{a}:{b}' for s in ('before', 'after') for a, b in m[s]['dropped']}), '| skills', {b[:40]: o['told']['skills'].get(a) for a, b in o['skills'] if o['told']['skills'].get(a)}, '| unsaid', [(q['kind'], q.get('says')) for q in o['unsaid']])
