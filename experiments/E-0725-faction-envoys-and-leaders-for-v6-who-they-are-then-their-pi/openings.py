"""The envoys' opening lines: one for every faction quest text of E-0683, 6,300 (FT-174, D-1103 points 3709 to 3712). One Opus writer a faction, a chunk at a time, that sees all its own lines (point 3712); the 36 accepted ones (lines.json) are in.
python3 openings.py write [--head N] [voice ..]   -> raw/openings/<voice>.jsonl, dropped.jsonl, calls.jsonl; resumes; --head N: only the first N lines of each
python3 openings.py read [voice ..] | drop | check | sample N [seed] | prompt VOICE | final"""
import json, os, re, sys, time, random, collections, hashlib
from concurrent.futures import ThreadPoolExecutor
H = os.path.dirname(os.path.abspath(__file__)); X = lambda i: H + '/../' + next(d for d in os.listdir(H + '/..') if d.startswith(i))
sys.path.insert(0, X('E-0683')); import quests as q; from checks import near, W
O = H + '/raw/openings/'; os.makedirs(O, exist_ok=True); A = sys.argv[1:]
LANES = int(os.environ.get('LANES', 9)); SIZE = int(os.environ.get('SIZE', 48))
V = ['jarldom', 'kingdom', 'empire', 'isles', 'tribes', 'bazaar', 'woods', 'throne', 'horde']; NAME = {f['id']: f['name'] for f in q.F}
FAC = open(H + '/../../docs/design/factions.artifact.html').read()
field = lambda k: dict(zip(V, re.findall(r"^\s+" + k + r": '(.*)',$", FAC, re.M))); WHO, SAYS, STORY = field('personality'), field('says'), field('story'); assert all(len(x) == 9 for x in (WHO, SAYS, STORY))
ELEM = {m[0].strip(): (m[1].strip(), m[2].strip()) for m in re.findall(r'^\| ([A-Z][^|]+) \| [^|]{60,} \| ([^|]+) \| ([^|]+) \|', open(H + '/../../docs/design/enemy-types.md').read(), re.M)}
LOC = {l['dir']: l for l in q.LOC}; OLD = json.load(open(H + '/lines.json')); T = {}  # key -> the quest text it goes with
for r in map(json.loads, open(X('E-0683') + '/quest-texts.jsonl')):
    for v in V:
        for i, t in enumerate(r.get(v, [])): T[v, r['id'], i] = t
assert len(T) == 6300 and set(q.FOE) == set(ELEM), (len(T), set(q.FOE) ^ set(ELEM))
def old(v):  # the accepted ones; at the inn the shorter of the two texts
    for p, L in OLD.items(): yield (p, L['_text'][v] if '_text' in L else min((0, 1), key=lambda i: len(T[v, p, i]))), L[v]
def jobs(v):  # places in one shuffled order a faction, a place's two texts together
    P = sorted({p for w, p, i in T if w == v}); random.Random('env' + v).shuffle(P); return [(p, i) for p in P for i in (0, 1)]
hint = lambda v, p, i: ELEM[LOC[p]['enemies'][0]][0] != 'none' and random.Random(f'{v}{p}{i}').random() < (.15 if v == 'throne' else .3)  # some six in thirty-six enemies have no weakness, so about one in four in all
AIM = {v: round(sum(q.words(t) for _, t in old(v)) / 4) for v in V}; SPAN = {v: (5, min(22, AIM[v] + 4)) for v in V} | {'throne': (2, 10)}; AIM['throne'] = 6; SPAN['woods'] = (12, 22)  # as long as the accepted ones: a writer fills whatever it is given
STOP = set("the a an and or but of to in on at for from with by it its it’s is are was were be been am has have had do does did not don’t can’t won’t can will would that this them they their there you your ye we our us i me my he him his she her if so all one no what when who as up out than then just more they’re he’s that’s those’s em ’em go get".split())
FRIEND = re.compile(r"\bmy friends\b|\bfriends\b", re.I)
OWN = {'woods': 'Every line is two short rhymed lines, written "line one / line two", in an even beat that reads well aloud, with a full, true rhyme (gale / whale, stone / alone; never a near one such as scolds us / fuss, clear / there), in plain words and natural word order.',
 'throne': 'The envoy uses as few words as possible: often three to six, never more than ten. Haughty in many ways: bored, impatient, offended, dismissive, faintly disgusted, already thinking of something else. The help is never thanked, welcomed or asked to please. Never cruel, never a joke, and never the word "perfect".',
 'isles': 'A pirate captain\'s talk, spelled as in the accepted lines.', 'horde': 'Simple words and bad grammar, as in the accepted lines, but clear at once.', 'kingdom': 'The quest text is a letter from the King or a noble. The envoy is a knight of the court and speaks as themself, about them.'}
def system(v):
    return f"""You write the first words of quests in a finished fantasy RPG sold on Steam. The player runs a company of mercenaries. When a quest begins, the squad stands before the envoy of the faction that hired them, and the envoy says one short line, in a speech bubble. One of the mercenaries then answers, and they set off.

The faction: {NAME[v]}. {STORY[v]}

THE ENVOY: {WHO[v]}
{OWN.get(v, '')}

The accepted lines, which are the bar for voice, length and plainness (never write them again):
{chr(10).join('- ' + t for _, t in old(v))}

You get a list of quests, each with its quest text: the written request that the player has already read on the quest card. For each, write the one line the envoy says.

- **It is a person talking.** The quest text is a paper; the envoy stands there and speaks to the squad, face to face. Everyday spoken words that anybody understands at once, as in the dialogue of a good RPG.
- **The company has already taken the job, and the envoy knows it.** So the envoy never asks whether they will do it and never explains the offer. The envoy greets, thanks, sends them off, warns, tells what matters most to them, says what to look out for, what to bring back, who waits there, what happens after, what they feel about it.
- **It belongs to its quest and does not tell it again.** The player has just read the text. Take one thing in it and say what this envoy would say about it now. With the quest text beside it, the line makes sense at once; and it could not stand under another quest. It never contradicts the text and brings in no new event, person or prize.
- **The person has many sides.** The description above gives several; show now one, now another. No trait, phrase, joke or worry becomes a habit. Serious, warm, angry, dry, sad and funny ones all have their place, as this person would be about this trouble. When it is funny, the envoy means it. No joke is tacked on at the end, and nothing sounds like a proverb.
- **Openings differ.** A greeting or thanks for coming is fine in about one line in seven; the others start straight with what the envoy has to say.
- **Where a quest is marked HINT,** the line gives the squad that advice, in this envoy's own way, plainly enough that the player knows which kind of attack to bring or leave at home: Physical (steel, blades, hammers, arrows), Fire, Frost, Storm (lightning), Dark (dark magic), Spirit (holy, spirit magic). One of the two facts is enough. Quests without the mark give no advice about what hurts the enemy.
- **Short: about {AIM[v]} words, as the accepted lines are;** some are shorter, down to {SPAN[v][0]}, and none is over {SPAN[v][1]}. One thought, said and done.
- The envoy speaks to the squad, several people; whoever leads the company is not there, so nobody is called "captain".
- Name a thing the way people do when they first speak of it: "the wolves", "their machines", "that bell"; "those" only now and then.
- The envoy may be a man or a woman, and so may anybody in the squad: no word shows which. No names of people. No numbers. No children and no animals' young. Nothing about the season, the weather or the hour, unless the quest text says it. "Job" or "work", never "quest". British spelling.

Answer with JSON lines only, one for each quest, in order: {{"n": number, "t": "the line"}}"""
SEX = re.compile(r"\b(as a (man|woman|lady|father|mother|wife|husband|brother|sister|son|daughter)|my (wife|husband|bride|beard|skirts?|gown)|I['’]m (a|the|your) (\w+ )?(man|woman|lady|lad|lass)|(lads|gentlemen|ladies|sirs?|madams?|brothers|sisters|lasses)\b)", re.I)
def bad(t, v):
    w = q.words(t); lo, hi = SPAN[v]
    if (v == 'woods') != (t.count(' / ') == 1) or '/' in t and v != 'woods': return 'verse'
    if not lo <= w <= hi: return 'length'
    if re.search(r'\d|[{}*"“”—–]', t): return 'sign'
    if re.search(r'\bquests?\b|\bmercs?\b|Terror|Morale|perfect', t, re.I): return 'word'
    if q.KID.search(t): return 'child'
    if SEX.search(t): return 'sex'
    if re.search(r', captain\b|^captain,', t, re.I): return 'captain'
    if v == 'throne' and re.search(r'thank|welcome|please|kind of you', t, re.I): return 'too polite'
    if re.search(r'Aldric|Hrolf|harbor\b|\bcolor|\bhonor\b', t): return 'spelling'
def load(v, f='{}.jsonl'): p = O + f.format(v); return [json.loads(l) for l in open(p)] if os.path.exists(p) else []
def put(f, *R):
    with open(O + f, 'a') as h: h.writelines(json.dumps(r, ensure_ascii=False) + '\n' for r in R)
def item(v, p, i, mark): e = LOC[p]['enemies'][0]; r, k = ELEM[e]; return f"{LOC[p]['name']}. The enemy: {e}." + (' At war with us.' if e in q.NAME else '') + f" The quest text: {T[v, p, i]}" + (f" HINT: they are weak to {k} and resist {r}." if mark else '')
def write(v, head):
    rows = load(v)
    if not rows: rows = [dict(p=p, i=i, t=t, old=1) for (p, i), t in old(v)]; put(v + '.jsonl', *rows)
    J = jobs(v); have = {(r['p'], r['i']) for r in rows}; todo = [j for j in J if j not in have][:max(0, (head or 9999) - len(rows) + 4)]; no = [f"{r['t']} ({r['why']})" for r in load(v, 'dropped.jsonl') if r['v'] == v][-12:]; tries = 0
    while todo and tries < 40:
        part, todo = todo[:SIZE], todo[SIZE:]; n = len(rows); tries += 1
        op = collections.Counter(' '.join(W(r['t'])[:2]) for r in rows); ph = collections.Counter(x for r in rows for w in [W(r['t'])] for x in {' '.join(w[k:k+3]) for k in range(len(w) - 2)}); o = [x for x, k in op.most_common(25) if k >= max(3, .012 * n)]; f = [x for x, k in ph.most_common(40) if k >= max(3, .012 * n)]
        wd = collections.Counter(x for r in rows for x in set(W(r['t'])) - STOP); g = [x for x, k in wd.most_common(30) if n > 20 and k >= max(4, .07 * n)]; fr = sum(bool(FRIEND.search(r['t'])) for r in rows)
        u = ('The lines you have written so far, all by this same envoy. The new ones say other things in other ways:\n' + '\n'.join('- ' + r['t'] for r in rows if not r.get('old')) + '\n\n' if n > 4 else '') + (f'Openings you have used often enough: {"; ".join(o)}.\n' if o else '') + (f'Phrases you have used often enough: {"; ".join(f)}.\n' if f else '') + (f'Words you lean on; leave most of them alone in this list: {"; ".join(g)}.\n' if g else '') + (f'Turned down, with the reason; keep clear of it: {" | ".join(no[-12:])}\n' if no else '') + '\nThe enemies in this list, and who they are:\n' + '\n'.join(f'- {e}: {q.FOE[e]}' for e in sorted({LOC[p]['enemies'][0] for p, i in part})) + '\n\nThe quests:\n' + '\n'.join(f"{k+1}. {item(v, p, i, hint(v, p, i))}" for k, (p, i) in enumerate(part))
        s = time.time(); out, tok = q.ask(system(v), u); new, drop, got = [], collections.Counter(), set()
        for l in out.splitlines():
            try: j = json.loads(l.strip().rstrip(',')); k = int(j['n']) - 1; t = re.sub(r"\s+", ' ', j['t'].strip().replace("'", '’').replace('‘', '’')); p, i = part[k]
            except Exception: continue
            if k in got: continue
            w = W(t); b = bad(t, v) or ('friends again' if v != 'throne' and FRIEND.search(t) and fr >= max(4, .15 * len(rows)) else None) or ('those again' if n + len(new) > 10 and 'those' in w and wd['those'] >= max(4, .12 * len(rows)) else None) or ('worn opening' if n > 60 and op[' '.join(w[:2])] >= max(6, .03 * n) else None) or ('near-copy' if near([r | {} for r in rows[-900:]] + [dict(t=t)]).get(t) or t in {r['t'] for r in rows} else None) or ('copies the quest text' if near([dict(t=T[v, p, i]), dict(t=t)]) else None)
            if b: drop[b] += 1; no.append(f'{t} ({b})'); put('dropped.jsonl', dict(v=v, p=p, i=i, t=t, why=b)); continue
            r = dict(p=p, i=i, t=t); rows.append(r); new.append(r); got.add(k); op[' '.join(w[:2])] += 1; wd.update(set(w)); fr += bool(FRIEND.search(t))
        put(v + '.jsonl', *new); todo += [x for k, x in enumerate(part) if k not in got]; put('calls.jsonl', dict(v=v, got=len(new), of=len(part), tok=tok, sec=round(time.time() - s)))
        print(time.strftime('%H:%M:%S'), v, len(new), 'of', len(part), tok, 'tokens', round(time.time() - s), 's', dict(drop), 'left', len(todo), flush=True)
RS = """You read the opening lines of quests in a fantasy RPG for the first time, as a careful player and editor would. A company of mercenaries has taken a job. The squad stands before the envoy of the faction that hired them, and the envoy says one line. The player has just read the quest text, which is the written request. Each item gives the place, the enemy (with what it is weak to and what it resists), the quest text and the line.

The envoy here speaks for the {name}: {who} {own}
Accepted lines of this envoy: {ex}

Fail a line only for a real fault:
- sense: with the quest text beside it, a player would still stop and ask "what does that mean?", or it is odd that somebody would say it
- fit: it belongs to another quest, or contradicts its own quest text, or adds an event or person that the text does not hold
- repeat: it only says the quest text again, with nothing of the envoy's own
- hint: it says that something hurts, or does not hurt, the enemy, and that is not true by the weak and resist given (steel, blades, hammers and arrows are Physical; holy or spirit magic is Spirit; lightning is Storm; plain talk of fighting, hitting or smashing is no hint)
- offer: it asks them to take the job, as if they had not yet
- voice: it does not sound like this envoy
- person: it shows that the envoy is a man or a woman, or that somebody in the squad is; or a child is in it
- english: a mistake that is not part of the way this envoy talks{verse}
Dry humour, pride and odd worries that come from who the envoy is are wanted. Most lines are fine.
Answer with JSON lines only, one for each FAILED line: {{"n": number, "fault": "sense|fit|repeat|hint|offer|voice|person|english", "why": "up to 15 words"}}. If none failed, answer {{"n": 0}}."""
def reader(v, size=50):
    done = {r['t'] for r in load(v, 'read-{}.jsonl')}; R = [r for r in load(v) if not r.get('old') and r['t'] not in done]; random.Random('r' + v + str(len(done))).shuffle(R); parts = [R[a:a+size] for a in range(0, len(R), size)]
    s = RS.format(name=NAME[v], who=WHO[v], own=OWN.get(v, ''), ex=' | '.join(t for _, t in old(v)), verse='; or its two lines do not rhyme fully: say the last words aloud, and from the last stressed vowel on they must sound the same (gale / whale is right; scolds us / fuss, clear / there, home / alone are faults); or a line stumbles when read aloud, or its words are bent out of their order for the rhyme' if v == 'woods' else '')
    def one(part):
        g = random.Random(part[0]['t']); trap = g.sample(range(len(part)), min(2, len(part) // 6)); show = [r['t'] for r in part]
        for k in trap: show[k] = g.choice([r['t'] for r in load(v) if LOC[r['p']]['enemies'] != LOC[part[k]['p']]['enemies']])  # a line of another quest: must be seen
        u = '\n'.join(f"{k+1}. {item(v, r['p'], r['i'], 0)} WEAK TO {ELEM[LOC[r['p']]['enemies'][0]][1]}, RESISTS {ELEM[LOC[r['p']]['enemies'][0]][0]}. THE LINE: {show[k]}" for k, r in enumerate(part)); out, tok = q.ask(s, u, 'low'); f = {}
        for l in out.splitlines():
            try: d = json.loads(l.strip().rstrip(',')); f[int(d['n']) - 1] = d
            except Exception: pass
        put(f'read-{v}.jsonl', *[dict(r, fault=(x := f.get(k)) and x['fault'], why=x and x.get('why')) for k, r in enumerate(part) if k not in trap]); return collections.Counter(read=len(part) - len(trap), traps=len(trap), seen=sum(k in f for k in trap)) + collections.Counter(x['fault'] for k, x in f.items() if 0 <= k < len(part) and k not in trap)
    return v, one, parts
if __name__ == '__main__':
    c = A.pop(0); head = int(A.pop(A.index('--head') + 1)) if '--head' in A else 0; A = [a for a in A if a != '--head']; vs = [a for a in A if a in V] or V
    if c == 'prompt': print(system(A[0]))
    if c == 'write':
        with ThreadPoolExecutor(LANES) as ex: [f.result() for f in [ex.submit(write, v, head) for v in vs]]
    if c == 'read':  # in rounds, so that the lines planted wrong get read too the next time
        with ThreadPoolExecutor(LANES) as ex:
            F = [(v, ex.submit(one, p)) for v, one, parts in map(reader, vs) for p in parts]; tot = collections.defaultdict(collections.Counter)
            for v, f in F: tot[v] += f.result()
        for v in tot: print(v, dict(tot[v]))
        print('all', dict(sum(tot.values(), collections.Counter())))
    if c == 'drop':
        for v in vs:
            g = {r['t']: f"reader, {r['fault']}: {r['why']}" for r in load(v, 'read-{}.jsonl') if r['fault']}; R = load(v); out = [r for r in R if r['t'] in g and not r.get('old')]; put('dropped.jsonl', *[dict(v=v, p=r['p'], i=r['i'], t=r['t'], why=g[r['t']]) for r in out])
            if out:
                with open(O + v + '.tmp', 'w') as h: h.writelines(json.dumps(r, ensure_ascii=False) + '\n' for r in R if r not in out)
                os.replace(O + v + '.tmp', O + v + '.jsonl')
            print(v, len(out), 'put out')
    if c == 'run':  # everything for these factions: write, read, put out, write again, until nothing fails
        for v in vs:
            for k in range(6):
                write(v, 0); _, one, parts = reader(v)
                if not parts: break
                with ThreadPoolExecutor(3) as ex: tot = sum(ex.map(one, parts), collections.Counter())
                print(time.strftime('%H:%M:%S'), v, 'READ', k + 1, dict(tot), flush=True); g = {r['t']: f"reader, {r['fault']}: {r['why']}" for r in load(v, 'read-{}.jsonl') if r['fault']}; R = load(v); out = [r for r in R if r['t'] in g and not r.get('old')]; put('dropped.jsonl', *[dict(v=v, p=r['p'], i=r['i'], t=r['t'], why=g[r['t']]) for r in out])
                with open(O + v + '.tmp', 'w') as h: h.writelines(json.dumps(r, ensure_ascii=False) + '\n' for r in R if r not in out)
                os.replace(O + v + '.tmp', O + v + '.jsonl')
            print(time.strftime('%H:%M:%S'), v, 'DONE', len(load(v)), flush=True)
    if c == 'check':
        for v in vs:
            R = load(v); n = len(R); L = [q.words(r['t']) for r in R]; P = lambda c, m=5: '; '.join(f'"{x}" {k * 100 / n:.1f}%' for x, k in c.most_common(m)); need = len(jobs(v)); two = collections.Counter(x for r in R for w in [W(r['t'])] for x in {' '.join(w[k:k+3]) for k in range(len(w) - 2)}); wd = collections.Counter(x for r in R for x in set(W(r['t'])) if len(x) > 4)
            print(f"{v}: {n} of {need}, doubled {n - len({(r['p'], r['i']) for r in R})}, bad {sum(bool(bad(r['t'], v)) for r in R)}, near {len(near(R))}, words {min(L)}-{max(L)} mean {sum(L)/n:.0f}, hints dealt {sum(hint(v, r['p'], r['i']) for r in R) / n:.0%}\n   open {P(collections.Counter(' '.join(W(r['t'])[:2]) for r in R))}\n   end {P(collections.Counter(' '.join(W(r['t'])[-2:]) for r in R))}\n   say {P(two, 8)}\n   words {P(wd, 10)}")
    if c == 'sample':
        g = random.Random(A[1] if len(A) > 1 else 1)
        for v in V:
            for r in g.sample([r for r in load(v) if not r.get('old')], int(A[0])): e = LOC[r['p']]['enemies'][0]; print(f"{v} | {LOC[r['p']]['name']} | {e} {ELEM[e]}{' HINT' if hint(v, r['p'], r['i']) else ''}\n   TEXT {T[v, r['p'], r['i']]}\n   LINE {r['t']}")
    if c == 'final':  # openings.jsonl: a line for each place, its lines in the order of its quest texts
        D = {(v, r['p'], r['i']): r['t'] for v in V for r in load(v)}; assert set(D) == set(T), len(set(T) - set(D))
        with open(H + '/openings.jsonl', 'w') as h:
            for r in map(json.loads, open(X('E-0683') + '/quest-texts.jsonl')): h.write(json.dumps(dict(id=r['id'], place=r['place'], enemy=r['enemy'], **{v: [D[v, r['id'], i] for i in range(len(r[v]))] for v in V if r.get(v)}), ensure_ascii=False) + '\n')
        print(len(D), 'lines')
