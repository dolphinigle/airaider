"""The writer (E-0684 BRIEF.md): one voice and one gender a call, a group of moments at a time, told what is worn. Local claude CLI, Opus thinks first (D-1103; --fast tells it not to plan, which alone stops it: cheaper, a little weaker); one spare line a moment; resumes; waits out a usage limit.
python3 write.py run TAG [--top: only what is short, one call a voice] [--model opus] [--group a,b] [--skills "a;b"] [--voices "a;b"] [--lanes 4] [--fast]   -> raw/TAG/<voice>.jsonl, dropped.jsonl, calls.jsonl
python3 write.py prompt VOICE GROUP [--skills "a;b"]    the whole prompt of the first call"""
import json, os, re, sys, time, random, collections, subprocess, tempfile, threading, hashlib
from concurrent.futures import ThreadPoolExecutor
import lines as L, rules as Q
RAW = L.H / 'raw'; A = sys.argv; opt = lambda f, d=None: A[A.index(f) + 1] if f in A else d
slug = lambda v: re.sub(r'[^a-z0-9]+', '-', v.lower()).strip('-')
SYSTEM = """You write the spoken lines of a finished fantasy game sold on Steam. The player leads a company of mercenaries who live together in a fort, work there, and go out on jobs with a squad. Each of them is one of about two hundred kinds of person, and every kind has its own lines for every moment of the game. You write one kind at a time.

A line is shown in a small speech bubble over the speaker's head, alone, for a few seconds. The player hears the person in it, understands it at once and believes it.

What makes a line good, in this order:

1. IT IS THIS PERSON. Start from who they are: what would only somebody like this feel, notice, want, fear or do at this moment? Somebody who knows the kinds can tell who speaks without being told. The way they talk is in every line; their signature words are in about one line in three.
2. IT MAKES SENSE, every time it is shown. The same line is shown in many different games, whenever its moment comes, so the only facts it rests on are those the moment gives. What the moment calls "not known" stays open: "it", "this", "that one". Everything that is the speaker's own is free: feelings, opinions, habits, wishes, plans for tonight, small things from their life before (family comes up seldom, in one line in fifty at most, and then as "my brother", never counted, for another line would count it otherwise; whether they are married or have children is the game's to say, so it is not known; nor is what they look like, for every game draws them anew: big or small, pale or dark, which race, what they wear) or their own corner of the fort, as long as nothing on the screen could prove it wrong.
3. IT IS SPOKEN. Plain everyday words that a real person says aloud, in one or two short sentences, with contractions where this person would use them. Every word means what it says. The bar is the dialogue of Animal Crossing: warm, clear, particular, never written-sounding. When it is funny, it is because this person means it. People do not talk in sayings: a line that sums life up neatly, or would look good carved over a door, is not speech. Say the small, true, particular thing instead. A line is heard alone: it never goes on from one the player has not heard.
4. THE LINES OF ONE MOMENT ARE DIFFERENT THOUGHTS, never one thought in other words: one feels something, one wants something, one speaks to somebody, one does or plans something small, one notices something, one remembers. They also open differently: a question, an order, a single word, a name for what they see, a half thought.

For every line:
- As short as this person's own lines, whose length is given with them; never over 14 words. Say one thing and stop.
- British spelling. Numbers as words. Only the words the people of that world would use: a "job", never a quest; no word for how the game counts things.
- {n} stands for the other person's name, and the game fills it in. A moment that speaks of {n} has {n} in every line; no other moment has it. {n} may be a man or a woman, so {n} is "you", "{n}" or "they". So may leaders of enemies, newcomers, captives, and whoever cooks, forges or stands guard in the fort: "the cook" and "they", never "the lad". Everybody in the company is a grown adult and is spoken to as one, never as "child" or "children", however old or motherly the speaker is.
- Nobody else gets a name. The leader is "you".
- Adult and safe for work.
- A comma, a full stop, a question mark, an exclamation mark or three dots; no quotation marks, dashes or stage directions.

Write each moment as its number after a #, then its lines, one to a row, and nothing else:
# 1
(line)
(line)
# 2
(line)"""
THRALL = """
THIS SPEAKER IS A THRALL: a captive who was made to work for the company. They sleep in a cell, work at the fort, and sometimes go out with the squad. They know what they are and speak from that place, whatever they feel about it: the leader decides, and they are told, not asked. Wishes and memories of home are fine; asking for freedom or pay never comes up, and nobody mentions the chains or other gear on them. When the company does well or badly, or has guests, gold or a feast, they see it from where they stand: below, beside, through the bars, carrying the plates. Their lines are said straight, without wit. They are in the fort at Prestige and the paper's news like everybody else."""
OTHER = dict(man='woman', woman='man'); HE = dict(man=('he', 'him', 'his'), woman=('she', 'her', 'her'))
def who(v, sex):
    """which of the two this call writes for: point 2801. Tried and left out: a life of small things dealt into each call (it pulled people out of their voice)"""
    he, him, his = HE[sex]; n = L.called(v, sex)
    return f"THIS ONE IS A {sex.upper()}, and every line is {his} own." + (f" The {OTHER[sex]} of this kind has another set of lines: two different people of the same nature, who talk alike. {he.capitalize()} has lived something else and notices other things, and so {his} lines are other thoughts." if len(L.genders(v)) == 2 else '') + f" {he.capitalize()} is the {n} first: whoever knows the kind hears the kind in every line, and only then, here and there, the {sex}. That comes from living as one, seen through the eyes of a person of exactly this kind: how people treat {him}, what was expected of {him}, what {he} gets teased for or told, whom {he} measures {him}self against, what {he} is proud of. Seldom in the word \"{sex}\" itself, and only where {he} would truly say it. Housework, clothes, drink and shaving are what any writer thinks of first, so they show nothing about this one. In this land women fight, trade and lead, and men cook, sew and cry, and nobody remarks on it, so nobody is surprised at {him} for being a {sex}. {he.capitalize()} is a real {sex} somebody could know, and most lines need no sign of it. {{n}}, the leader and everybody else stay as open as before."
DOSE = {'outsider': "HOW OFTEN: an English saying taken literally is this person's best known joke, and it stays fresh by being one of many: about one line in eighteen, so five or six in a hundred, never two at one moment. All the rest is their other sides: the careful, slightly wrong English, politeness that goes too far, how things are done in their country, honest puzzlement at what people here do, the notebook, small worries and joys.",
    'bard': "HOW OFTEN: a run of rhyming words is this person's best known trick, and it stays fresh by being one of many: about one line in thirteen, so seven or eight in a hundred, never two at one moment. All the rest is their other sides: making everything grander than it was, worrying about the ending, listening to how things sound, vanity, gossip, plain good company."}
HABIT = {'outsider': (re.compile(r"\b(?:you|they|people|somebody|the cook)(?: here| all)? (?:said|say|says|call|calls|told me|called)\b|\bthe saying|\bit is called|'\w[^']* [^']*'", re.I), .06), 'bard': (re.compile(r"\b\w+, \w+(?:, |\.\.\.|,? and | )\w+(?:\.\.\.|!|\.|\?)|\b\w+, \w+\.\.\."), .085)}
def rhymes(t):  # a run of words that end alike
    w = [x.lower() for x in re.findall(r"[A-Za-z]+(?=(?:,|\.\.\.|!|\?|\.| and|$))", t)]; return any(a != b and (a[-2:] == b[-2:] or a[-1] == b[-1] and len({*a[-3:]} & {*b[-3:]}) > 1) for a, b in zip(w, w[1:])) and bool(HABIT['bard'][0].search(t))
habit = lambda v, t: rhymes(t) if v == 'bard' else bool(v in HABIT and HABIT[v][0].search(t))
def length(v):  # as long as the entry's own six lines (a writer fills whatever limit it is given: prompts.md, "As long as its sample")
    a = round(sum(Q.words(x) for x in L.VOICES[v]['lines'].values()) / 6); return f"THEIR LENGTH: about {a} words a line; every third one is shorter, down to {max(Q.LOW[v], a // 2)}, and none is over {min(14, a + 3)}." if a > 3 else "THEIR LENGTH: one to three words a line, never a whole sentence."
def voice(v, writer=True, sex=None):
    e = L.VOICES[v]; n = L.called(v, sex)
    return '\n'.join([f"THE KIND OF PERSON: {n}" + ('' if e['gender'] == 'any' else f" (always a {e['gender']})" if e['gender'] in ('man', 'woman') else ' (an elf or a dragonkin, so a very long life)') + '.', f"Who they are: {e['who']}", f"How they talk: {e['talks']}", *([f"Apart from their neighbours: {e['apart']}"] if e['apart'] else []),
        'How they sound at other moments. This is the bar for voice and length; the lines and their ideas are taken, so find others:', *(f'- {k}: {x}' for k, x in e['lines'].items()), *([length(v)] if writer else []), *([DOSE[v]] if writer and v in DOSE else [])] + ([THRALL.replace(' at Prestige and the paper\'s news', ' for good news and bad')] if L.thrall(v) else []))
FAST = '--fast' in A
def last(v, xs):
    """said last, where the writer still hears it: the four faults the reader found most in the first twenty voices of the bulk"""
    n = L.called(v, xs[0] if len(xs) == 1 else None)
    return f"\n\nIN EVERY LINE: it is the {n} who speaks, with the {n}'s way of talking and the {n}'s own view of what happens; if any good-humoured person could say it, it is not yet theirs. They mean what they say: most lines are a plain feeling, wish, question, offer, order or worry, with no joke in them, and none is built as a set-up and a punchline. What a picture shows, what is on the table and what somebody is doing at that moment is not known, so no line states it. The player understands the line with nothing before it. It answers this very moment: somebody who hears it could tell which moment it is." + ("\n\nWrite the lines straight away. Do not plan, draft or check anything first." if FAST else '')
SPARE = int(opt('--spare', 1))  # one line more a moment than the game needs: what the reader fails is replaced from it
def ask_n(k, had=0): return L.wants(k) + SPARE if not had else L.wants(k) - had + 1  # a key written again gets one to spare
def worn(rows, v):
    n = len(rows)
    if n < 40: return ''
    op = collections.Counter(' '.join(Q.W(r['t'])[:2]) for r in rows); ph = collections.Counter(p for r in rows for p in {' '.join(x) for x in Q.grams(r['t'], 4)} if p.count(' ') == 3); c = collections.Counter(w for r in rows for w in set(Q.W(r['t'])) if len(w) > 3 and w not in STOP)
    o = [x for x, m in op.most_common(16) if m >= max(3, .02 * n) and x.count(' ')]; p = [x for x, m in ph.most_common(20) if m >= max(3, .004 * n)]; s = [x for x, m in c.most_common(24) if m >= max(4, .015 * n)]
    return ''.join(f'\n\n{h}: ' + '; '.join(x) + '.' for h, x in [('This person has opened too many lines this way already; open otherwise', o), ('Said too often already; say something else', p), ('These words have come up a lot already; leave most of them alone now and find other things to speak of', s)] if x)
STOP = set("that this with have your from what they them their will just been were more some about like when then than here there very much only good never always would could should come came back know want into over must need make made take said look that's it's don't can't i'll i'm i've you're we're they're everyone somebody nobody something nothing think going again still being where which even also down does doesn't didn't isn't won't well".split())
def group_text(v, part, had, again):
    """part: the keys of this call -> the user text and the header each key answers to"""
    out, head = [], {}
    if part[0].startswith('own/'):
        th = L.thrall(v); by = collections.OrderedDict()
        for k in part: _, s, g, m = k.split('/', 3); by.setdefault(s, collections.OrderedDict()).setdefault(g, []).append(k)
        letters = {m: 'ABCDEF'[i] for i, m in enumerate(L.OWN)}; used = [m for m in L.OWN if any(k.endswith('/' + m) for k in part)]
        out.append('THE MOMENTS, all between the speaker and the leader. These lines are about what the speaker is good at, in this person\'s voice: what a cook of this kind says is about pots and hungry people, what an archer says is about the wind. The trade changes what they talk about, never how they talk.\n' + '\n'.join(f"{letters[m]}. {m.split(' | ')[0]}: {L.S['own'][1][m]}" for m in used))
        out.append('THE SPEAKERS. ' + ('Each number is another person of this kind.' if len(L.genders(v)) == 1 else 'Each number is another person of this kind.'))
        i = 0
        for s, gs in by.items():
            for g, ks in gs.items():
                TW = {k: [r['t'] for r in had if L.base(r['k']) == L.base(k) and r['k'] != k] for k in ks}; i += 1; H = {k: [r['t'] for r in had if r['k'] == k] for k in ks}; main = [k for k in ks if not k.endswith('/' + L.JOBM)]; job = [k for k in ks if k.endswith('/' + L.JOBM)]
                b = [f'{i}. A {g}.'] + ([f"Good at: {s.replace(':', ', ').lower()}. {L.S['main'][1][s]}"] if main else []) + ([f"The work given at {letters[L.JOBM]}: " + L.text(job[0], v).split(' THE WORK: ')[1]] if job else [])
                out.append(' '.join(b) + ' Write: ' + ', '.join(f"{letters[k.split('/', 3)[3]]} {ask_n(k, len(H[k]))}" + (f" (already there: {' / '.join(H[k])})" if H[k] else '') for k in ks) + '.' + (f" The {OTHER[g]}'s set has these, so none of their thoughts or jokes again: " + ' / '.join(t for k in ks for t in TW[k]) if any(TW.values()) else '') + (' Others have used these ideas up here, so think of something only this person would: ' + ' / '.join(u) if again and (u := [x for k in ks for x in again.worn(k, v, 2)]) else ''))
                for k in ks: head[f"{i}{letters[k.split('/', 3)[3]]}"] = k
        out.append('How many lines each moment needs stands after its letter. The headers are the number and the letter: # 1A')
    else:
        g0 = None; i = m = 0; both = len({L.sex(k) for k in part}) == 2; many = {ask_n(k, sum(r['k'] == k for r in had)) for k in part if not k.startswith('curio')}
        for k in part:
            g, t = k.split('/', 1)
            if g != g0: out.append('WHERE THEY ARE. ' + L.M[g][0]); g0 = g
            i += 1; head[str(i)] = k; twin = [r['t'] for r in had if L.base(r['k']) == L.base(k) and r['k'] != k]; t = t.split('/', 1)[1]; a = [r['t'] for r in had if r['k'] == k]; m = max(m, ask_n(k, len(a)))
            tt = re.sub(r'\bTorv\b', '{n}', t.split(' | ')[0]) if g != 'prestige' else 'The step'
            out.append(f"{i}. {tt}: {L.M[g][1][t]}" + (f' (said by the {L.sex(k)})' if both else '') + (' (one line)' if g == 'curio' else f' ({ask_n(k, len(a))} lines)' if len(many) > 1 else '') + (' Already there, so think of something else: ' + ' / '.join(a) if a else '') + (f" The {OTHER[L.sex(k)]}'s set has these, so none of their thoughts or jokes again: " + ' / '.join(twin) if twin else '') + (' Others of the company have used these ideas up here, so think of something only this person would: ' + ' / '.join(u) if again and (u := again.worn(k, v)) else ''))
        out.append(('As many lines as stand after each number' if len(many) > 1 else f"{m} lines for each number") + (', but one for the last' if part[-1].startswith('curio') and len(part) > 1 else '') + '.')
    return '\n'.join(out), head
EFFORT = opt('--effort', 'low')
late = lambda: time.time() > float(os.environ.get('STOP_AT', 'inf'))  # STOP_AT=<epoch seconds>: no new call after it
def ask(s, u, model, effort=EFFORT, think=False):
    env = {k: x for k, x in os.environ.items() if k != 'ANTHROPIC_API_KEY' and not k.startswith('CLAUDE')}; env['CLAUDE_CODE_MAX_OUTPUT_TOKENS'] = '32000'; env['DISABLE_PROMPT_CACHING'] = '1'  # no prompt is used twice
    if not think: env['MAX_THINKING_TOKENS'] = '0'
    for k in range(400):
        if late() and k: raise SystemExit('stopped: STOP_AT')
        t = time.time(); m = ''
        try:
            p = subprocess.run(['nice', os.path.expanduser('~/.local/bin/claude'), '-p', '--model', model, '--effort', effort, '--system-prompt', s, '--output-format', 'stream-json', '--verbose', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands'], input=u, capture_output=True, text=True, timeout=900, env=env, cwd=tempfile.gettempdir())
            J = [json.loads(l) for l in p.stdout.splitlines() if l.startswith('{')]; j = next((x for x in J if x['type'] == 'result'), None) or {'is_error': 1, 'result': (p.stdout[-200:] + p.stderr[-300:]) or 'no answer'}
            for x in J:
                if x['type'] == 'rate_limit_event':
                    with open(RAW / 'meter.jsonl', 'a') as h: h.write(json.dumps([round(time.time()), {a: b.get('utilization') for a, b in (x['rate_limit_info'].get('unifiedWindows') or {}).items()}, x['rate_limit_info'].get('status')]) + '\n')
            if not j.get('is_error'): return j['result'], j['usage'].get('output_tokens', 0), time.time() - t, j.get('total_cost_usd', 0)
            m = str(j.get('result'))
        except Exception as e: m = str(e)
        lim = re.search(r'limit|overload|quota|\b429\b|\b529\b', m[:500], re.I); print(time.strftime('%H:%M'), 'WAIT' if lim else 'AGAIN', m[:160], flush=True)
        if not lim and k > 3: raise RuntimeError(m[:300])
        time.sleep((120 if re.search(r'limit reached|usage limit|hit your|resets', m, re.I) else 20 + 40 * random.random()) if lim else 20)
class Run:
    def __init__(s, tag):
        s.d = RAW / tag; s.d.mkdir(parents=True, exist_ok=True); s.near = Q.Near(); s.jokes = Q.Jokes(); s.rows = collections.defaultdict(list); s.lock = threading.Lock(); s.busy = collections.defaultdict(threading.Lock); s.n = 0
        for v, p in [(v, d / f'{slug(v)}.jsonl') for d in ([RAW / opt('--base')] if '--base' in A else []) + [s.d] for v in L.SPEAK]:  # --base TAG: lines of another run that count as written and are kept clear of, never touched
            if p.exists():
                for r in map(json.loads, p.read_text().splitlines()): s.rows[v].append(r); s.near.add(r['t'], r['k'], v, True); s.jokes.add(r['t'], r['k'], v)
        s.out = collections.defaultdict(list)
        if (s.d / 'dropped.jsonl').exists():
            for r in map(json.loads, (s.d / 'dropped.jsonl').read_text().splitlines()): s.out[r['v'], r['k']].append(r)
    def log(s, f, r):
        with s.lock, open(s.d / f, 'a') as h: h.write(json.dumps(r, ensure_ascii=False) + '\n')
    def call(s, v, part, model, extra=True):
        """one call: writes what holds; returns the keys still short"""
        rows = s.rows[v]; read_out = [f"{r['t']} ({r['why']})" for k in part for r in s.out.get((v, k), []) if r['why'].startswith('reader')][-14:]
        com, own = [k for k in part if k[:4] != 'own/'], [k for k in part if k[:4] == 'own/']; body, head = '', {}
        for p in (com, own):
            if p: b, h = group_text(v, p, rows, s.jokes); body += ('\n\n' if body else '') + b; head.update(h)
        if read_out: body += '\nTurned down before, so you know what to keep away from: ' + ' / '.join(read_out)
        xs = sorted({L.sex(k) for k in part}); u = voice(v, True, xs[0] if len(xs) == 1 else None) + '\n\n' + '\n\n'.join(who(v, x) for x in xs) + '\n\n' + body + worn(rows, v) + last(v, xs); o, tok, sec, usd = ask(SYSTEM, u, model, think=not FAST); cur = None; drop = collections.Counter(); kept = raw = 0; lone = collections.Counter(r['k'] for r in rows); lone0 = dict.fromkeys(part, 0) | dict(lone)
        op = collections.Counter(' '.join(Q.W(r['t'])[:3]) for r in rows); ph = collections.Counter(p for r in rows for p in Q.grams(r['t'], 4) if len(p) == 4)
        for l in o.splitlines():
            l = l.strip()
            if not l: continue
            if m := re.match(r'#+\s*\(?(\d+ ?[A-F]?)\b', l): cur = head.get(m[1].replace(' ', '')); continue
            if not cur: continue
            t = re.sub(r'\s+', ' ', re.sub(r'^(?:[-•*]\s+|\d+[.)]\s+)', '', l)).strip().replace('’', "'").replace('‘', "'").replace('…', '...').strip('"“”'); t = re.sub(r'\s*[—–]\s*', ', ', t); raw += 1; n = len(rows)
            w = Q.bad(t, cur, v); o3 = ' '.join(Q.W(t)[:3])
            if not w and lone[cur] >= L.wants(cur) + SPARE: continue
            if not w and n > 100 and op[o3] >= max(6, .03 * n): w = 'opening worn'
            if not w and n > 100 and any(ph[p] >= max(5, .008 * n) for p in Q.grams(t, 4) if len(p) == 4): w = 'phrase worn'
            if not w and v in HABIT and habit(v, t) and sum(habit(v, r['t']) for r in rows) >= max(3, HABIT[v][1] * n): w = 'habit worn'
            if not w and (x := s.near.add(t, cur, v)): w = f'too like: {x[0]}, {x[1]}: {x[2]}'
            if not w and (x := s.jokes.full(t, cur, v)): w = f'everybody says it here: {x[0]} + {x[1]}'
            if w: drop[w.split(':')[0]] += 1; r = dict(v=v, k=cur, t=t, why=w); s.log('dropped.jsonl', r); s.out[v, cur].append(r); continue
            r = dict(k=cur, t=t); rows.append(r); s.jokes.add(t, cur, v); lone[cur] += 1; op[o3] += 1; ph.update(p for p in Q.grams(t, 4) if len(p) == 4); kept += 1; s.log(f'{slug(v)}.jsonl', r)
        s.log('calls.jsonl', dict(v=v, g=part[0].split('/')[0], x='/'.join(xs), usd=usd, top=bool(any(lone0[k] for k in part)), keys=len(part), raw=raw, kept=kept, drop=drop, tok=tok, sec=round(sec, 1), model=model, at=round(time.time())))
        print(time.strftime('%H:%M:%S'), v, '/'.join(xs), part[0].split('/')[0], f'{kept} of {raw}, {tok} tokens, {sec:.0f} s', dict(drop), flush=True)
        return [k for k in part if lone[k] < L.wants(k)]
    def back(s, keys, cap=14, dry=False):
        """before anything is written again: a line refused only because eight voices had its idea comes back where one is short, up to 14 voices; the reader sees it next"""
        s.jokes.CAP = cap; n = 0
        for v, ks in keys.items():
            c = collections.Counter(r['k'] for r in s.rows[v])
            for k in ks:
                no = {r['t'] for r in s.out.get((v, k), []) if r['why'].startswith('reader')}  # failed by the reader once: never back
                for r in s.out.get((v, k), []):
                    if c[k] >= L.wants(k): break
                    if r['t'] in no: continue
                    if not r['why'].startswith('everybody says') or s.jokes.full(r['t'], k, v) or s.near.add(r['t'], k, v): continue
                    s.jokes.add(r['t'], k, v); q = dict(k=k, t=r['t']); s.rows[v].append(q); c[k] += 1; n += 1
                    if not dry: s.log(f'{slug(v)}.jsonl', q)
        print('back', n, flush=True)
    def job(s, v, part, model):
        if late(): return
        with s.busy[v]:
            whole = part; c = collections.Counter(r['k'] for r in s.rows[v]); part = [k for k in part if c[k] < L.wants(k)]
            if part and (len(part) >= 8 or part == whole or '--top' in A): s.call(v, part, model)  # a few moments left over wait for --top, where all of a voice's go in one call
def parts(v, groups, skills=None):
    """the calls of one voice, in order"""
    out = []
    for g in groups:
        if g != 'own' and not L.moments(g, v): continue  # a thrall never answers an envoy
        if g == 'own':
            sx = L.genders(v); sk = [x for x in list(L.S['main'][1]) + [y for y in L.S['job'][1] if y not in L.S['main'][1]] if not skills or x in skills]; k = L.own_keys(v, skills); size = int(opt("--size", 12))
            out += [[x for x in k if x.split('/')[1] in sk[i:i + size] and L.sex(x) == y] for j, i in enumerate(range(0, len(sk), size)) for y in (sx if j % 2 == 0 else sx[::-1])]
        else:
            n = L.GROUPS[g]
            for j in range(n):  # the man and the woman take turns at going first
                k = [(g, t) for t in L.moments(g, v)] + ([(x, t) for x in ('orders', 'curio') for t in L.moments(x, v)] if g == 'lands' else []); q = -(-len(k) // n); sx = L.genders(v); first = (j + L.SPEAK.index(v)) % 2 == 0
                out += [[L.key(a, y, b) for a, b in k[j * q:j * q + q]] for y in (sx if first else sx[::-1])]
    return out
if __name__ == '__main__':
    V = [x.strip() for x in opt('--voices', '').split(';') if x.strip()] or L.SPEAK; G = opt('--group', ','.join(g for g, n in L.GROUPS.items() if n or g == 'own')).split(','); K = [x.strip() for x in opt('--skills', '').split(';') if x.strip()] or None
    if A[1] == 'prompt': p = parts(A[2], [A[3]], K)[0]; print(SYSTEM, '\n\n=====\n\n' + voice(A[2], True, L.sex(p[0])) + '\n\n' + who(A[2], L.sex(p[0])) + '\n\n' + group_text(A[2], p, [], [])[0]); sys.exit()
    r = Run(A[2]); model = opt('--model', 'opus'); jobs = []
    P = {v: parts(v, G, K) for v in V}
    if '--top' in A: r.back({v: [k for p in P[v] for k in p] for v in V})
    if '--top' in A:  # what is still short: all of a voice's moments of the run in one call (cut only above 60 moments)
        for v in V: c = collections.Counter(x['k'] for x in r.rows[v]); k = [k for p in P[v] for k in p if c[k] < L.wants(k)]; P[v] = [k[i:i + 60] for i in range(0, len(k), 60)]; jobs += [(v, p) for p in P[v]]
        P = {v: [] for v in V}
    for g in G:
        q = {v: [p for p in P[v] if p[0].split('/')[0] == g] for v in V}
        while any(q.values()): jobs += [(v, q[v].pop(0)) for v in V if q[v]]
    t = time.time()
    with ThreadPoolExecutor(int(opt('--lanes', 4))) as ex:
        for f in [ex.submit(r.job, v, p, model) for v, p in jobs]: f.result()
    print('done', sum(map(len, r.rows.values())), 'lines', f'{time.time() - t:.0f} s')
