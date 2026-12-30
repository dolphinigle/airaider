"""The table's columns read by Opus (D-1103 points 3925, 3927: reading text is never Haiku's work). The words, lists and checks are columns.py's; the sounds are left out (E-0758 reads them).
  EFFORT=low OUT=<folder> SET=cast|enemy|envoy SLOTS=4 python3 -B opus.py [names]     8 people a call, resumable; stop: raw/STOP-opus. No names: everybody"""
import os, sys, json, re, time, glob, subprocess, shutil, threading; from concurrent.futures import ThreadPoolExecutor as TX
HERE = os.path.dirname(os.path.abspath(__file__)); SET = os.environ.get('SET', 'cast'); EFF = os.environ.get('EFFORT', 'medium'); A, sys.argv = sys.argv[1:], sys.argv[:1]
if SET == 'cast': os.chdir(HERE); sys.path.insert(0, HERE); from fxlib import *; import columns, read; order = read.order
else: os.environ['SET'] = SET; sys.path.insert(0, glob.glob(HERE + '/../E-0744-*')[0]); import bulk_units as BU; columns = BU.Un.columns; ALL = BU.everyone(); BU.Un.setup(); order = lambda: ALL
PER = int(os.environ.get('PER', 12)); OUT = os.environ.get('OUT') or columns.OUT; os.makedirs(OUT, exist_ok=True); LOCK = threading.Lock(); SUM = dict(calls=0, people=0, usd=0., s=0., again=0)
cut = lambda t: t      # the sounds go out of the brief: their list, their two entries, the two words in the answer's form
def quiet(t):
    t = re.sub(r'\n- "weapon sound":[^\n]*', '', t); t = re.sub(r'\n- "sound":[^\n]*', '', t); t = re.sub(r'\n- (SOUNDS|WEAPONS): [^\n]*', '', t); t = t.replace(', and the sounds. Say', '. Say').replace(' and makes no sound', '')
    return t.replace(', "weapon sound": ""', '').replace(', "sound": "quiet"', '')
def ask(U):
    T = [columns.ask_text(u) for u in U]; mark = '\n\nThe character'; brief = quiet(T[0].split(mark, 1)[0]); tail = quiet(T[0].rsplit('\nAnswer with only JSON', 1)[1]); who = [mark.strip() + t.split(mark, 1)[1].rsplit('\nAnswer with only JSON', 1)[0].rstrip() for t in T]
    return brief + f'\n\nThere are {len(U)} characters. Judge each by its own texts alone.\n\n' + '\n\n'.join(f'### {i + 1}\n{w}' for i, w in enumerate(who)) + f'\n\nAnswer with one line of compact JSON for each character, in their order, nothing else: {{"n": 1, ...}}, each{tail.split(":", 1)[0].replace(", compact", "")} in this form: {quiet(columns.SHAPE)}. Name every picture, but leave out every field that is empty: a quiet picture is just {{}}.'
def call(q):
    env = {k: v for k, v in os.environ.items() if k not in ('ANTHROPIC_API_KEY', 'OPENAI_API_KEY') and not k.startswith('CLAUDE')}; t = time.time()
    p = subprocess.run(['nice', '-n', '19', shutil.which('claude') or '/home/irvan/.local/bin/claude', '-p', '--model', 'opus', '--effort', EFF, '--system-prompt', 'You read texts exactly and answer with only the JSON that is asked for.', '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands'], input=q, capture_output=True, text=True, timeout=600, env=env, cwd=HERE + '/raw')
    r = json.loads(p.stdout); r = r[-1] if isinstance(r, list) else r; s = str(r.get('result') or '')
    if r.get('is_error') or '{' not in s: raise (columns.Limit if columns.LIMIT.search(s[:400]) else RuntimeError)(s[:200])
    return s, r.get('total_cost_usd') or 0, time.time() - t, list(r.get('modelUsage') or {})
def batch(U):
    s, usd, sec, mod = call(ask(U)); G = {}; dec = json.JSONDecoder(); i = 0
    while (i := s.find('{', i)) >= 0:
        try: d, i = dec.raw_decode(s, i)
        except ValueError: i += 1; continue
        if isinstance(d, dict) and d.get('n') and 'cells' in d: G[int(d['n'])] = d
    ok = 0
    for k, u in enumerate(U, 1):
        try: d = columns.js(json.dumps(G[k])); d = columns.tidy(d); d['by'] = 'opus-' + EFF
        except Exception as e: print('  form', u, repr(e)[:120], flush=True); continue
        t = f'{OUT}/{u}.json.{os.getpid()}.{threading.get_ident()}'; json.dump(d, open(t, 'w'), ensure_ascii=False, separators=(',', ':')); os.replace(t, f'{OUT}/{u}.json'); ok += 1
    with LOCK: SUM['calls'] += 1; SUM['people'] += ok; SUM['usd'] += usd; SUM['s'] += sec; SUM['again'] += len(U) - ok; print(time.strftime('%H:%M'), SUM['people'], 'people', round(sec), 's', f"${SUM['usd']:.2f}", mod, flush=True)
def done(u):
    f = f'{OUT}/{u}.json'; return os.path.exists(f) and str(json.load(open(f)).get('by', '')).startswith('opus')
if __name__ == '__main__':
    for turn in range(3):
        U = [u for u in (A or order()) if not done(u)]; print(SET, EFF, len(U), 'to do', flush=True)
        if not U: break
        def one(b):
            for _ in range(60):
                if os.path.exists(HERE + '/raw/STOP-opus'): return
                try: return batch(b)
                except columns.Limit as e: print(time.strftime('%H:%M'), 'LIMIT', str(e)[:100], flush=True); time.sleep(600)
                except Exception as e: print('ERR', repr(e)[:160], flush=True); return
        with TX(int(os.environ.get('SLOTS', 4))) as ex: list(ex.map(one, [U[i:i + PER] for i in range(0, len(U), PER)]))
    print('END', SUM, flush=True)
