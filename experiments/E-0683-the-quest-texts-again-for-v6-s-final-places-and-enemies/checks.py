"""Checks on the quest texts (raw/quests/all/<voice>.jsonl; D-1103 point 2594).
python3 checks.py code [fix]          near-copies, openings, endings, repeated phrases, gaps by code; fix: puts the near-copies out, quests.py writes them again
python3 checks.py read N [voice ..]   a cold Opus (low) reader on N random texts a voice (0 = every text not read yet) -> raw/quests/read/<voice>.jsonl; some are planted wrong to see if it can see
python3 checks.py drop                puts out what the reader failed -> raw/quests/dropped.jsonl"""
import json, os, re, sys, random, collections, hashlib, time
from concurrent.futures import ThreadPoolExecutor
import quests as q
O = q.O; A = O + 'all/'; key = lambda v, r: v + '|' + r['t']
def load(v, d='all/'): p = O + d + v + '.jsonl'; return [json.loads(l) for l in open(p)] if os.path.exists(p) else []
def save(v, rows):
    with open(A + v + '.tmp', 'w') as f: f.writelines(json.dumps(r, ensure_ascii=False) + '\n' for r in rows)
    os.replace(A + v + '.tmp', A + v + '.jsonl')
def put_out(v, gone):  # gone: text -> why
    rows = load(v)
    with open(O + 'dropped.jsonl', 'a') as f: f.writelines(json.dumps(dict(r, voice=v, drop=gone[r['t']]), ensure_ascii=False) + '\n' for r in rows if r['t'] in gone)
    save(v, [r for r in rows if r['t'] not in gone])
W = lambda t: re.findall(r"[a-z’']+", t.lower())
def near(rows, n=5, share=.3):  # a later text that shares a third of its five-word runs with an earlier one
    at, out = collections.defaultdict(list), {}
    for i, r in enumerate(rows):
        w = W(r['t']); g = {tuple(w[k:k+n]) for k in range(len(w) - n + 1)}; c = collections.Counter(j for x in g for j in at[x])
        if c and (m := c.most_common(1)[0])[1] >= max(2, share * len(g)): out[r['t']] = 'near-copy of: ' + rows[m[0]]['t']; continue
        for x in g: at[x].append(i)
    return out
def code(fix):
    for v in q.VOICES:
        rows = load(v)
        if not rows: continue
        want = {(l['dir'], e) for l, e in q.combos(v)}; n = 4 if v == 'none' else 2; c = collections.Counter((r['dir'], r['foe']) for r in rows)
        b = collections.Counter(x for r in rows if (x := q.bad(r['t'], v))); nr = near(rows); ph = collections.Counter(tuple(W(r['t'])[k:k+4]) for r in rows for k in range(len(W(r['t'])) - 3))
        print(f"{v}: {len(rows)} of {len(want) * n}, gaps {sum(max(0, n - c[k]) for k in want)}, strays {sum(k not in want for k in c)}, bad {dict(b)}, near-copies {len(nr)}, mean {sum(q.words(r['t']) for r in rows) / len(rows):.0f} words")
        P = lambda x: '; '.join(f'"{" ".join(k) if isinstance(k, tuple) else k}" {m * 100 / len(rows):.1f}%' for k, m in x)
        print('   openings', P(collections.Counter(' '.join(r['t'].split()[:2]) for r in rows).most_common(5))); print('   endings', P(collections.Counter(' '.join(W(r['t'])[-3:]) for r in rows).most_common(5))); print('   phrases', P(ph.most_common(6)))
        for t, w in list(nr.items())[:3]: print('   ~', t, '\n      ', w)
        if fix: put_out(v, nr)
RS = """You read the short request texts on the quest cards of a fantasy RPG for the first time, as a careful player and editor would. The player runs a company of mercenaries. A card shows the place, the enemy there and the pay as data; the text is the voice asking for help. The job is always: go to that place and beat that enemy. Each item gives the place, the enemy, and the text. The one asking is: {who}
{line}
Fail a text only for a real fault:
- sense: it does not make sense, a detail contradicts the place or the enemy, or a reader would stop and ask "what does that mean?"
- fit: it plainly speaks of another enemy or another place than the item's, or a player could not tell from it what kind of trouble waits
- joke: a joke or clever remark is tacked on at the end, or a line tries to be clever and is just odd
- voice: it does not sound like the one asking
- child: a child or an animal's young is in it, or the one asking is a child
- english: a mistake in grammar{verse}
Odd worries, vanity and dry humour that come from who is asking are wanted: do not fail them. Most texts are fine.
Answer with JSON lines only, one for each FAILED text: {{"n": number, "fault": "sense|fit|joke|voice|child|english", "why": "up to 15 words"}}. If none failed, answer {{"n": 0}}."""
def rs(v):
    if v == 'none': return RS.format(who='an ordinary person of the land, a different one each time.', line='', verse='')
    f = q.FN[v]; return RS.format(who=f"{f['name']}. {f['voice']}" + (' Some texts come from the King, some from nobles of the kingdom.' if v == 'kingdom' else ''), line=f'An approved text of theirs: "{f["line"]}"', verse='; or its two lines do not rhyme or stumble when read aloud' if v == 'woods' else '')
def read(v, n, size=60):
    p = O + 'read/' + v + '.jsonl'; os.makedirs(O + 'read', exist_ok=True); done = {json.loads(l)['t'] for l in open(p)} if os.path.exists(p) else set()
    rows = [r for r in load(v) if r['t'] not in done]; random.Random(hashlib.md5(v.encode()).hexdigest()).shuffle(rows); rows = rows[:n] if n else rows; L = {l['dir']: l for l in q.LOC}; tally = collections.Counter()
    for a in range(0, len(rows), size):
        part = [dict(r) for r in rows[a:a+size]]; g = random.Random(a); trap = set(g.sample(range(len(part)), min(2, len(part))))
        for i in trap: part[i]['foe'] = g.choice([e for e in q.FOE if e != part[i]['foe'] and e not in q.NAME])
        u = 'The enemies, who they are:\n' + '\n'.join(f'- {e}: {q.FOE[e]}' for e in sorted({r['foe'] for r in part})) + '\n\nThe items:\n' + '\n'.join(f"{i+1}. PLACE {L[r['dir']]['name']}: {q.LOOK[r['dir']]} ENEMY {r['foe']}. TEXT: {r['t']}" for i, r in enumerate(part)); out, _ = q.ask(rs(v), u, 'low'); f = {}
        for l in out.splitlines():
            try: d = json.loads(l.strip().rstrip(',')); f[int(d['n']) - 1] = d
            except Exception: pass
        with open(p, 'a') as fh:
            for i, r in enumerate(part):
                if i in trap: tally['traps'] += 1; tally['traps seen'] += i in f; continue
                x = f.get(i); tally['read'] += 1; tally[x['fault'] if x else 'ok'] += 1; fh.write(json.dumps(dict(r, fault=x and x['fault'], why2=x and x.get('why')), ensure_ascii=False) + '\n')
    print(time.strftime('%H:%M'), v, dict(tally), flush=True)
if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'code': code('fix' in a)
    if a[0] == 'read':
        with ThreadPoolExecutor(int(os.environ.get('LANES', 3))) as ex: [f.result() for f in [ex.submit(read, v, int(a[1])) for v in a[2:] or q.VOICES]]
    if a[0] == 'drop':
        for v in q.VOICES:
            g = {r['t']: f"{r['fault']}: {r['why2']}" for r in load(v, 'read/') if r['fault']}; have = {r['t'] for r in load(v)}; g = {t: w for t, w in g.items() if t in have}; put_out(v, g); print(v, len(g), 'put out')
