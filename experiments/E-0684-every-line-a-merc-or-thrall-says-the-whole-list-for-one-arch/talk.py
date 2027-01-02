"""One writer = one voice, in ONE conversation (big-write): its fixed part, with the whole entry of docs/design/archetypes.md, is the system prompt and comes from the cache; each turn writes one pack of moments (lines.py PACK), his and hers.
nice -n 19 python3 -u talk.py TAG PACK,PACK [--voices "a;b"] [--lanes 7] [--dollars 500]   -> raw/TAG; resumes
A voice: its packs, a turn each; a turn for what code refused; then Opus (low) reads every line cold once, and what it fails is written again in the same conversation, three rounds at most.
Stops by itself (no new call) at 90% of the week, at more than $0.0035 a line kept, or at --dollars (raw/TAG/dollars, if it is there, counts instead and may be changed while it runs); touch raw/TAG/STOP stops it too. Then: left.py TAG PACK,PACK --packs PACK,PACK; final.py more TAG PACK,PACK"""
import sys
T, P = sys.argv[1], sys.argv[2]; sys.argv += ['--packs', P, '--base', 'final'] + [x for o, d in (('--effort', 'medium'), ('--cap', '14')) if o not in sys.argv for x in (o, d)]
import json, os, pathlib, re, time, uuid, subprocess, tempfile, collections, random
from concurrent.futures import ThreadPoolExecutor
import lines as L, write as W, read as R
V = [x for x in W.opt('--voices', '').split(';') if x] or L.SPEAK; LANES = int(W.opt('--lanes', 7)); DOLLARS = float(W.opt('--dollars', 1e9)); MODEL = 'claude-opus-5-6'; PK = P.split(',')
r = W.Run(T); d = r.d; (d / 'read').mkdir(exist_ok=True); (d / 'talk').mkdir(exist_ok=True); log = lambda f: [json.loads(l) for l in f.read_text().splitlines()] if f.exists() else []
spent = lambda: sum(x['usd'] for f in (d / 'calls.jsonl', d / 'read' / 'calls.log') for x in log(f))
done = {v: {(x['k'], x['t']) for x in log(d / 'read' / f'{W.slug(v)}.jsonl')} for v in V}; week = [0.0]; why = []
def over():
    if not why:
        u = spent(); n = sum(len(log(d / f'{W.slug(v)}.jsonl')) for v in V) if u > 15 else 0
        for bad, t in ((week[0] >= .90, f'the week is at {week[0]:.0%}'), (n and u / n > .0035, f'${u / max(1, n):.4f} a line'), (u > (float((d / 'dollars').read_text()) if (d / 'dollars').exists() else DOLLARS), f'${u:.0f} spent'), ((d / 'STOP').exists(), 'STOP')):
            if bad and not why: why.append(t); print('== STOPPED:', t, flush=True)
    return bool(why)
def fixed(v):
    s = W.system(v) + '\n\n=====\n\n' + W.voice(v) + '\n\n' + (W.who_both(v) if len(L.genders(v)) == 2 else W.who(v, L.genders(v)[0])); e = L.VOICES[v]
    assert all(x in s for x in (e['who'], e['talks'], e['apart'], *e['lines'].values(), *(x for x in e['voice'].values() if x))), v; return s
class Talk:
    def __init__(s, v): s.v = v; s.f = d / 'talk' / f'{W.slug(v)}.json'; s.__dict__.update(json.loads(s.f.read_text()) if s.f.exists() else dict(id=None, usd=0.0, told=[]))
    def save(s): s.f.write_text(json.dumps(dict(id=s.id, usd=s.usd, told=s.told)))
    def drop(s):
        """the voice is through: its conversation leaves the disk (half a megabyte each), a later turn tells everything again"""
        if s.id: pathlib.Path(os.path.expanduser(f"~/.claude/projects/{re.sub('[^a-zA-Z0-9]', '-', W.EMPTY)}/{s.id}.jsonl")).unlink(missing_ok=True); s.id = None; s.usd = 0.0; s.told = []; s.save()
    def say(s, u):
        """one turn -> answer, tokens, seconds, dollars of this turn"""
        env = {k: x for k, x in os.environ.items() if k != 'ANTHROPIC_API_KEY' and not k.startswith('CLAUDE')} | dict(CLAUDE_CODE_MAX_OUTPUT_TOKENS='32000', FORCE_PROMPT_CACHING_5M='1')
        for k in range(400):
            new = s.id is None; i = s.id or str(uuid.uuid4()); t = time.time(); m = ''
            try:
                p = subprocess.run(['nice', os.path.expanduser('~/.local/bin/claude'), '-p', '--model', MODEL, '--effort', W.opt('--effort'), '--system-prompt', fixed(s.v), '--output-format', 'stream-json', '--verbose', '--tools', '', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands', *(['--session-id', i] if new else ['--resume', i])], input=u, capture_output=True, text=True, timeout=1200, env=env, cwd=W.EMPTY)
                J = [json.loads(l) for l in p.stdout.splitlines() if l.startswith('{')]; j = next((x for x in J if x['type'] == 'result'), None) or {'is_error': 1, 'result': (p.stdout[-200:] + p.stderr[-300:]) or 'no answer'}
                for x in J:
                    if x['type'] == 'rate_limit_event':
                        w = {a: b.get('utilization') for a, b in (x['rate_limit_info'].get('unifiedWindows') or {}).items()}; week[0] = w.get('seven_day') or week[0]
                        with open(W.RAW / 'meter.jsonl', 'a') as h: h.write(json.dumps([round(time.time()), w, x['rate_limit_info'].get('status')]) + '\n')
                if not j.get('is_error'):
                    q = j['usage']; W.ASKED.inp = [q.get(x) or 0 for x in ('input_tokens', 'cache_creation_input_tokens', 'cache_read_input_tokens')]; c = j.get('total_cost_usd', 0); usd = c - s.usd if not new and c >= s.usd else c
                    s.id = j.get('session_id', i); s.usd = c; s.save(); return j['result'], q.get('output_tokens', 0), time.time() - t, usd
                m = str(j.get('result'))
            except Exception as e: m = str(e)
            lim = re.search(r'limit|overload|quota|\b429\b|\b529\b', m[:500], re.I); print(time.strftime('%H:%M'), 'WAIT' if lim else 'AGAIN', s.v, m[:160], flush=True)
            if re.search('No conversation found', m): s.id = None; s.usd = 0.0; s.told = []; raise LookupError(m[:100])
            if not lim and k > 3: raise RuntimeError(m[:300])
            time.sleep((120 if re.search(r'limit reached|usage limit|hit your|resets', m, re.I) else 20 + 40 * random.random()) if lim else 20)
def short(v, keys): c = collections.Counter(x['k'] for x in r.rows[v]); return [k for k in keys if c[k] < L.wants(k)]
def reason(x):
    w = x['why']
    return 'too like a line there is: ' + w.split(': ', 2)[-1] if w.startswith('too like') else 'many others of the company say that here' if w.startswith('everybody') else w.removeprefix('reader, ')
def write(t, ks):
    """a turn: one pack"""
    body, head = W.pair_text(t.v, ks, r.rows[t.v], r.jokes); gs = list(dict.fromkeys(k.split('/')[0] for k in ks))
    u = ('The next moments, for the same two people. None of the thoughts above comes again.\n\n' if t.id else '') + body + W.worn([x for x in r.rows[t.v] if gs[0] not in ('leave', 'check', 'building') or x['k'].split('/')[0] in gs], t.v) + W.last(t.v, L.genders(t.v), gs); o, tok, sec, usd = t.say(u); t.told += [x for x in PK if set(L.pack(x, t.v)) & set(ks)]; t.save(); r.take(t.v, ks, head, o, tok, sec, usd, MODEL)
def mend(t, ks):
    """a turn: what is short, each with what was refused"""
    v = t.v; new = [k for k in ks if not any(k in L.pack(pk, v) for pk in t.told)]
    if new: return write(t, ks)  # the conversation is gone: the moments are told again
    c = collections.Counter(x['k'] for x in r.rows[v]); head = {}; out = ['Some of the lines could not be used, so these are short. Write new ones: other thoughts, not the refused ones in other words, and as much this person as the best of those above. The same rules hold, and the same way of answering, with the numbers given here.', '']
    for i, k in enumerate(ks, 1):
        g, b = L.base(k).split('/', 1); head[f'{i}{L.sex(k)}'] = head[str(i)] = k; x = [f"{q['t']} ({reason(q)})" for q in r.out.get((v, k), [])][-6:]
        out.append(f"{i}. {L.name(g, b)}, the {L.sex(k)}: {W.ask_n(k, c[k])} lines." + (' Refused: ' + ' / '.join(x) if x else ''))
    o, tok, sec, usd = t.say('\n'.join(out) + '\n\nThe headers are the numbers: # 1'); r.take(v, ks, head, o, tok, sec, usd, MODEL)
class Pool(dict):  # a moment -> what other voices say there: one of them is planted
    def __missing__(s, b): s[b] = [(v, x['t']) for v in L.SPEAK for x in r.rows[v] if L.base(x['k']) == b][:3000]; return s[b]
    def get(s, b, o=None): return s[b]
pool = Pool()
def read(v, keys, no):
    p = d / f'{W.slug(v)}.jsonl'; new = [(x['k'], x['t']) for x in log(p) if x['k'] in keys and (x['k'], x['t']) not in done[v]]
    if not new: return 0
    R.OLD.update({(v, k): [x['t'] for x in r.rows[v] if x['k'] == k and (k, x['t']) not in new] for k in {k for k, _ in new}}); by = collections.OrderedDict(); [by.setdefault(L.base(q[0]), []).append(q) for q in new]; part = []
    for i, x in enumerate([*by.values(), None]):  # a moment is never cut in two
        if part and (x is None or len(part) + len(x) > 210): R.pack(d, [v], {v: part}, f'{no}.{i}', MODEL, pool); part = []
        part += x or []
    F = {(x['k'], x['t']): x for x in log(d / 'read' / f'{W.slug(v)}.jsonl') if (x['k'], x['t']) in set(new)}; done[v] |= set(F); bad = {q: x for q, x in F.items() if x['fault']}
    for q, x in bad.items(): o = dict(v=v, k=q[0], t=q[1], why=f"reader, {x['fault']}: {x['why']}"); r.log('dropped.jsonl', o); r.out[v, q[0]].append(o)
    if bad: r.rows[v] = [x for x in r.rows[v] if (x['k'], x['t']) not in bad]; keep = [x for x in log(p) if (x['k'], x['t']) not in bad]; q = p.with_suffix('.tmp'); q.write_text(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in keep)); q.replace(p)
    return len(bad)
def one(v):
    t = Talk(v); keys = [k for pk in PK for k in L.pack(pk, v)]
    for pk in PK:
        K = L.pack(pk, v); ks = short(v, K)
        if K and len(ks) > len(K) / 2 and not over(): write(t, ks)
    for n in range(4):
        ks = short(v, keys)
        if ks: r.back({v: ks}, 24 if n else 14); ks = short(v, keys)  # refused lines come back before new ones are written
        if ks and not over(): mend(t, ks)
        if over(): return
        if not read(v, set(keys), n) and not short(v, keys): break
    t.drop()
def safe(v):
    for _ in range(2):
        if over(): return
        try: return one(v)
        except LookupError: continue
        except Exception as e: print('FAILED', v, repr(e)[:300], flush=True); return
if __name__ == '__main__':
    print('==', time.strftime('%H:%M'), T, P, len(V), 'voices', flush=True); todo = [v for v in V if short(v, [k for pk in PK for k in L.pack(pk, v)]) or any((x['k'], x['t']) not in done[v] for x in log(d / f'{W.slug(v)}.jsonl'))]
    with ThreadPoolExecutor(LANES) as ex: list(ex.map(safe, todo))
    n = sum(len(log(d / f'{W.slug(v)}.jsonl')) for v in V); R.tally(d); print('== done', time.strftime('%H:%M'), *why, 'short', sum(len(short(v, [k for pk in PK for k in L.pack(pk, v)])) for v in V), f'lines {n} ${spent():.2f} ${spent() / max(1, n):.5f} a line', flush=True)
