"""E-0627: the large-bulge men held out of E-0626, drawn with the agreed bulge line (unit-art.md section 3, D-0838) put after the lower garment of the finished splash line.
Its own data folder (/mnt/work/airaider-bulge) and its own prompt copies, so it never touches the E-0626 run of another folder.
  python3 -B bulge.py lower TABLE/ID..     one Opus low call a table: the lower garment's words exactly as they stand in the splash line's "out" -> lower.json
  python3 -B bulge.py prompts TABLE/ID..   the prompts, through the same writer as E-0626 (E-0620 write.py, E-0614/E-0619 for the wolfkin men)
  python3 -B bulge.py draw N [TABLE/ID..]  on the Codex subscription, N at once (run.py's draw, own folder); no ids: all 603. Stop: touch /mnt/work/airaider-bulge/STOP
  python3 -B bulge.py state | key TABLE/ID..
  python3 -B bulge.py pilot                 the ten pilot ids"""
import collections, glob, importlib.util, json, os, re, shutil, subprocess, sys, tempfile, threading, time
HERE = os.path.dirname(os.path.abspath(__file__)); X = HERE + '/..'; D = '/mnt/work/airaider-bulge'; g = lambda p: glob.glob(f'{X}/{p}')[0]
HELD = [tuple(h) for h in json.load(open(g('E-0626-*') + '/held.json'))]
ALL = [f'{t}/{i}' for t, i in HELD]  # all 603; the stone-axe warlord, first left to E-0626 (drawn there without the line), has no picture there now and is drawn here too
PILOT = ['catkin-man/negotiation-1', 'dragonkin-man/mining-2', 'easterner-man/faith-3', 'elf-man/thrall-roguery-5', 'northerner-man/intimidation-2', 'orc-man/two-handed-heavy-2', 'southerner-man/thrall-nature-3', 'westerner-man/thrall-cooking-3', 'wolfkin-man/intimidation-2', 'wolfkin-man/holy-1']
def load(name, f, argv):
    A = sys.argv; sys.argv = ['x'] + argv; s = importlib.util.spec_from_file_location(name, f); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); sys.argv = A; return m
def writer(t, k):
    """the E-0626 writer of this table and kind, its output pointed into this experiment"""
    if t == 'wolfkin-man': m = load(f'w{k}', g('E-0614-*/write.py' if k == 'merc' else 'E-0619-*/write.py'), [])
    else: m = load(f'w{t}{k}', g('E-0620-*/write.py'), [t, k])
    L = m.lines(); m.lines = lambda *a: L  # read where E-0626 wrote them; write only here
    m.HERE = f'{HERE}/raw/{t}-{k}'; m.O = m.HERE; os.makedirs(m.HERE + '/prompts', exist_ok=True); return m
def split(ids):
    W = collections.defaultdict(list)
    for s in ids:
        t, i = s.split('/'); assert (t, i) in HELD, s; W[t].append(i)
    return W
def rowsof(t): return {x['id']: x for f in sorted(glob.glob(g('E-0564-*') + f'/tables/{t}/rows/*.json')) for x in json.load(open(f))}
def lower(ids):
    L = json.load(open(HERE + '/lower.json')) if os.path.exists(HERE + '/lower.json') else {}
    for t, I in split(ids).items():
        R = rowsof(t); by = collections.defaultdict(list)
        for i in I: by[R[i]['kind']].append(i)
        for k, J in by.items():
            m = writer(t, k); S = m.lines(); P = m.P
            sysm = 'Each line is a character\'s outfit, as written for a picture. Copy out the lower garment (trousers, breeches, loincloth, kilt or the like) with the words that belong to it, exactly as they stand in the line, letter for letter, so that a program finds them once in it. Leave out the belt and anything worn over it. Reply with one JSON object per line, in order, each on ONE line: {"id", "lower"}.'
            msg = '\n'.join(f'{i} | {S[i]["out"]}' for i in J)
            def go():
                r = P.lastjson(P.ask(sysm, msg, effort='low', writes=False)[0], len(J)); assert [x['id'] for x in r] == J
                for x in r: assert x['lower'] and S[x['id']]['out'].count(x['lower']) == 1, x
                return r
            for x in P.tries(go, f'lower {t} {k}'): L[f"{t}/{x['id']}"] = x['lower']; print(t, x['id'], '|', x['lower'], '|', S[x['id']]['out'])
    json.dump(L, open(HERE + '/lower.json', 'w'), indent=1, ensure_ascii=False)
def prompts(ids):
    L = json.load(open(HERE + '/lower.json')); os.makedirs(D + '/prompts', exist_ok=True)
    for t, I in split(ids).items():
        R = rowsof(t); by = collections.defaultdict(list)
        for i in I: by[R[i]['kind']].append(i)
        for k, J in by.items():
            m = writer(t, k); m.R = {i: dict(r, bulge='none') for i, r in m.R.items()}  # the writer's own check: E-0626 drew only the plain looks; the table rows the prompt reads keep "large"
            orig = m.M.lean
            def lean(path, ids, orig=orig, m=m, t=t):
                a = m.M.ask; m.M.ask = lambda *x, **kw: ('\n'.join(json.dumps(d | {'lower': L[f"{t}/{d['id']}"]}, ensure_ascii=False) for d in map(json.loads, a(*x, **kw)[0].split('\n'))), 0)
                return orig(path, ids)
            m.M.lean = lean; m.prompts(J); m.M.lean = orig
            for i in J:
                p = open(f'{m.O}/prompts/{i}.txt').read(); assert p.count('whose crotch area bulges') == 1, (t, i); os.makedirs(f'{D}/prompts/{t}', exist_ok=True); open(f'{D}/prompts/{t}/{i}.txt', 'w').write(p)
                print(t, i, '|', re.search(r'He wears (.*?)\.', p).group(1)[:400])
# drawing: run.py's draw (faces cut by E-0619 facekey.py, usage limits waited out, refusals never tried again, failures three times), in this experiment's own folder
GEN = os.path.expanduser('~/.codex/generated_images'); mu = threading.Lock(); STOP = D + '/STOP'; K = g('E-0619-*') + '/facekey.py'
def log(j, what, **k):
    with mu: open(D + '/log.jsonl', 'a').write(json.dumps(dict(id=j, what=what, t=int(time.time()), **k)) + '\n'); print(time.strftime('%H:%M'), '/'.join(j), what, k.get('s', ''), k.get('why', ''), flush=True)
def logged(): return [json.loads(l) for l in open(D + '/log.jsonl')] if os.path.exists(D + '/log.jsonl') else []
def key(j):
    o = f'{D}/pics/{j[0]}/{j[1]}.png'; os.makedirs(f'{D}/keyed/{j[0]}', exist_ok=True)
    k = subprocess.run(['nice', '-n', '15', 'python3', '-B', K, o, f'{D}/keyed/{j[0]}/{j[1]}.png'], capture_output=True, text=True); m = re.search(r"\{.*\}", k.stdout); return m.group(0)[:160] if k.returncode == 0 and m else ''
def draw1(j):
    o = f'{D}/pics/{j[0]}/{j[1]}.png'; os.makedirs(os.path.dirname(o), exist_ok=True); os.makedirs(D + '/logs', exist_ok=True); w = tempfile.mkdtemp(prefix='bulge-'); tmp = w + '/out.png'; t = time.time()
    b = f'Use the built-in Codex image tool once on the ChatGPT subscription. Read "{D}/prompts/{j[0]}/{j[1]}.txt" and pass its whole text verbatim as the prompt. Set transparent_background false. Pass no referenced images. Locate the generated PNG from output_hint and copy its unmodified bytes to "{tmp}". Report the saved path or the exact provider error.'
    try: p = subprocess.run(['timeout', '-k', '30', '900', 'codex', 'exec', '--ignore-user-config', '--ignore-rules', '--skip-git-repo-check', '--ephemeral', '--enable', 'code_mode', '--enable', 'image_generation', '-m', 'gpt-6.2-sol', '-c', 'model_reasoning_effort="low"', '-c', 'forced_login_method="chatgpt"', '-c', 'model_provider="openai"', '-s', 'danger-full-access', '--', b], cwd=w, stdin=subprocess.DEVNULL, capture_output=True, text=True, errors='replace'); out, err = p.stdout, p.stderr
    except Exception as e: out, err = '', str(e)
    s = int(time.time() - t); ok = os.path.exists(tmp) and os.path.getsize(tmp) > 300000 and open(tmp, 'rb').read(8) == b'\x89PNG\r\n\x1a\n'; r = 'ok'
    if ok:
        shutil.move(tmp, o + '.part'); os.rename(o + '.part', o); log(j, 'ok', s=s, key=key(j))
        for d in set(re.findall(re.escape(GEN) + r'/[0-9a-f-]{36}(?=/)', err + out)):
            f = glob.glob(d + '/*')
            if len(f) == 1 and os.path.getsize(f[0]) == os.path.getsize(o) and open(f[0], 'rb').read() == open(o, 'rb').read(): os.remove(f[0]); os.rmdir(d)
    else:
        e = out[-1500:] + err[-3000:]; open(f'{D}/logs/{j[0]}-{j[1]}.txt', 'w').write(out[-1500:] + '\n----\n' + err[-6000:])
        r = 'refused' if re.search(r'moderation_blocked|safety system|safety_violations', e) else 'limit' if re.search(r'usage limit|rate.?limit|too many requests|\b429\b|quota|try again (?:at|in)', e, re.I) else 'failed'
        log(j, r, s=s, why=(re.search(r'safety_violations=\[([^\]]*)', e) or [0, out[-160:].replace('\n', ' ')])[1] if r != 'limit' else (re.search(r'[^\n]*(?:usage limit|rate.?limit|too many requests|\b429\b|quota|try again)[^\n]*', e, re.I) or [''])[0][:200])
    shutil.rmtree(w, ignore_errors=True); return r
def theirs():
    """E-0626 (folder 4) is the designer's main run: while its latest result is a usage limit within the last 40 minutes, this one waits (read only)"""
    try:
        with open('/mnt/work/airaider-splash/log.jsonl', 'rb') as f: f.seek(max(0, os.path.getsize(f.name) - 60000)); t = f.read().decode(errors='replace').splitlines()[1:]
        R = [json.loads(l) for l in t if l.strip()]; lim = max((r['t'] for r in R if r['what'] == 'limit'), default=0); ok = max((r['t'] for r in R if r['what'] == 'ok'), default=0)
        return lim > time.time() - 2400 and lim > ok   # their latest word is a limit, not a drawn picture since
    except Exception: return False
def draw(n, ids):
    for p in ('OPENAI_API_KEY', 'CODEX_API_KEY', 'OPENAI_BASE_URL', 'CODEX_THREAD_ID'): os.environ.pop(p, None)   # never the paid API
    no = {tuple(r['id']) for r in logged() if r['what'] == 'refused'}
    Q = [tuple(s.split('/')) for s in ids if not os.path.exists(f'{D}/pics/{s}.png') and tuple(s.split('/')) not in no]; tries = collections.Counter(); wait = [0]; print(len(Q), 'to draw,', n, 'at once', flush=True)
    def worker(k):
        time.sleep(k * 4)
        while not os.path.exists(STOP):
            if time.time() < wait[0] or theirs(): time.sleep(20); continue
            if shutil.disk_usage(D).free < 20 << 30: print('disk is low, stopping'); return
            with mu: j = Q.pop(0) if Q else None
            if not j: return
            r = draw1(j)
            with mu:
                if r == 'limit': wait[0] = max(wait[0], time.time() + 2400); Q.append(j)  # longer than E-0626's 20 minutes, so the main run goes first
                elif r == 'failed':
                    tries[j] += 1
                    if tries[j] < 3: Q.append(j)
    W = [threading.Thread(target=worker, args=(k,)) for k in range(n)]; [w.start() for w in W]; [w.join() for w in W]; state(ids)
def state(ids):
    R = logged(); no = {'/'.join(r['id']) for r in R if r['what'] == 'refused'}; got = [s for s in ids if os.path.exists(f'{D}/pics/{s}.png')]
    print(f"{len(got)} of {len(ids)} drawn, {len([s for s in no if s in ids and s not in got])} refused, faces not cut: {sum(1 for s in got if not os.path.exists(f'{D}/keyed/{s}.png'))}, {collections.Counter(r['what'] for r in R)}")
if __name__ == '__main__':
    c, a = sys.argv[1], sys.argv[2:]
    if c == 'pilot': print(' '.join(PILOT))
    elif c == 'lower': lower(a)
    elif c == 'prompts': prompts(a)
    elif c == 'draw': draw(int(a[0]), a[1:] or ALL)
    elif c == 'state': state(ALL)
    elif c == 'key':
        for s in a: print(s, key(tuple(s.split('/'))))
