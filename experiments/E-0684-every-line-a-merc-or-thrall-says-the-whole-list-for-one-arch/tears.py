"""How often a voice cries and how often it is afraid, by group of moments (D-1103 point 3888: the crybaby is a normal person who is easily scared). Sonnet, low, marks every line.
python3 tears.py crybaby FILE OUT [whose] [--lanes 4]   FILE: a final/<voice>.json or raw/<run>/<voice>.jsonl; whose: is a line this person's or anybody's; OUT: raw/<OUT>.jsonl, one row a line (resumes)
python3 tears.py drop VOICE RUN TEARS WHOSE   puts out of raw/RUN/VOICE.jsonl what cries at a moment with nothing frightening (marks in raw/TEARS.jsonl) and, of what is anybody's (raw/WHOSE.jsonl), all but one line a moment (a fight about to start is left alone: anybody may be scared there); write.py --top writes it again"""
import json, sys, collections, threading
from concurrent.futures import ThreadPoolExecutor
import lines as L
from write import RAW, opt, ask, voice
S = """You mark spoken lines from a game. Each line stands under the moment it is said at. For every line answer two things.
mark: C if the speaker cries, sobs, wails, sniffs or weeps in it, is close to tears, or speaks of their own crying (past or coming); F if there is no crying but the speaker is scared, startled or shaken, or speaks of their own fear; N if neither (worry for somebody else, regret, shyness, or being cross is N).
moment: y if something at that moment could truly frighten somebody (an enemy, a fight, a wound, death, a dark or dead place, danger ahead), else n.
Answer one row a line and nothing else: number, mark, moment. Such as: 12 F y"""
W = """You know a game's cast of about two hundred kinds of person. Below is one of them, then lines, each under the moment it is said at. The lines are shown alone, over somebody's head. Say for each line whether it is recognisably this person's or anybody's.
T (theirs): somebody who knows this person would feel it is this one speaking, if only by a light touch of their nature. A light touch is enough; it need not be loud.
A (anybody's): any friendly, pleasant person of the cast could say it word for word, and nothing of this one is in it.
Be strict: a line that is merely nice, modest or polite is A. Answer one row a line and nothing else: number, letter. Such as: 12 A"""
def rows(f):
    if str(f).endswith('l'): return sorted(((L.base(r['k']), L.sex(r['k']), r['t']) for r in map(json.loads, open(f))), key=lambda r: r[0])
    d = json.load(open(f)); return [(b, x, t) for b, g in d['lines'].items() for x, ts in g.items() for t in ts] + [(f'own/{s}/{m}', x, t) for s, g in d['own'].items() for x, ms in g.items() for m, ts in ms.items() for t in ts]
def drop(v, run, te, wh):
    M = lambda f: {(r['b'], r['x'], r['t']): r for r in map(json.loads, open(RAW / f'{f}.jsonl'))}; T, H = M(te), M(wh); p = RAW / run / f'{v}.jsonl'; keep, out, had = [], [], collections.Counter()
    for r in map(json.loads, p.read_text().splitlines()):
        i = (L.base(r['k']), L.sex(r['k']), r['t']); a = H.get(i, {}).get('mark') == 'A'; why = "reader, voice: cries at nothing frightening" if T.get(i, {}).get('mark') == 'C' and not T[i]['scary'] else "reader, voice: any friendly person could say it" if a and had[r['k']] and r['k'].split('/')[0] not in ('foes', 'boss') else None
        had[r['k']] += a and not why; (out if why else keep).append(dict(v=v, k=r['k'], t=r['t'], why=why) if why else r)
    with open(RAW / run / 'dropped.jsonl', 'a') as h: h.writelines(json.dumps(r, ensure_ascii=False) + '\n' for r in out)
    q = p.with_suffix('.tmp'); q.write_text(''.join(json.dumps(r, ensure_ascii=False) + '\n' for r in keep)); q.replace(p); print(collections.Counter(r['why'] for r in out), len(keep), 'kept')
if __name__ == '__main__':
    if sys.argv[1] == 'drop': drop(*sys.argv[2:6]); sys.exit()
    v, f, o = sys.argv[1:4]; whose = 'whose' in sys.argv; o = RAW / f'{o}.jsonl'; R = rows(f); have = {(r['b'], r['x'], r['t']) for r in map(json.loads, o.read_text().splitlines())} if o.exists() else set(); new = [r for r in R if r not in have]; lock = threading.Lock()
    def go(p):
        out, last = [], None
        for i, (b, x, t) in enumerate(p, 1):
            if b != last: last = b; out.append('MOMENT: ' + b.split('/')[-1] + '. ' + L.text(L.put(b, x), v))
            out.append(f'{i}. {t}')
        a = ask(W if whose else S, (voice(v, False) + '\n\n' if whose else '') + '\n'.join(out), 'sonnet', 'low', True)[0]
        with lock, open(o, 'a') as h:
            for l in a.splitlines():
                w = l.replace('.', ' ').split()
                if len(w) == (2 if whose else 3) and w[0].isdigit() and 0 < int(w[0]) <= len(p): b, x, t = p[int(w[0]) - 1]; h.write(json.dumps(dict(b=b, x=x, t=t, mark=w[1], scary=not whose and w[2] == 'y'), ensure_ascii=False) + '\n')
    with ThreadPoolExecutor(int(opt('--lanes', 4))) as ex: list(ex.map(go, [new[i:i + 120] for i in range(0, len(new), 120)]))
    M = {(r['b'], r['x'], r['t']): r for r in map(json.loads, o.read_text().splitlines())}; c = collections.defaultdict(collections.Counter)
    for r in R:
        if r in M: m = M[r]; g = r[0].split('/')[0]; [c[a].update([m['mark']] + (['C at nothing'] if m['mark'] == 'C' and not m['scary'] else [])) for a in (g, 'ALL')]
    if whose: [print(g, '|', x['T'] + x['A'], '|', f"anybody's {x['A']} ({x['A'] * 100 / max(1, x['T'] + x['A']):.0f}%)") for g, x in c.items()]; sys.exit()
    print('group | lines | crying | fear | neither | crying at nothing frightening')
    for g, x in c.items(): n = x['C'] + x['F'] + x['N']; print(g, '|', n, '|', *(f"{x[k]} ({x[k] * 100 / n:.0f}%) |" for k in 'CFN'), x['C at nothing'])
