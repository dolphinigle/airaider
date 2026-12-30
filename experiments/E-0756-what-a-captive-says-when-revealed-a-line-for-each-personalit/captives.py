"""What a captive says when revealed (point 3847): one line for each disposition a captive can have (30), main skill (21) and gender, as a recruit's greeting.
python3 captives.py run     write -> code checks -> a fresh reader -> what failed again, until nothing fails; resumes (raw/lines.json)
python3 captives.py final   lines.json {disposition: {skill: {man, woman}}}; voices.json the same with the kind of clip (Haiku)
python3 captives.py show N  N at random"""
import json, re, sys, random, pathlib, collections, time
from concurrent.futures import ThreadPoolExecutor
H = pathlib.Path(__file__).resolve().parent; X = H.parent; R = H / 'raw'; A = sys.argv
E5, E6 = next(X.glob('E-0754-*')), next(X.glob('E-0684-*')); sys.path[:0] = [str(E6), str(E5)]; sys.dont_write_bytecode = True
import lines as L, rules as Q, trial
DATA = json.loads((H.parents[1] / 'docs/design/archetypes-data.json').read_text()); DISP = [d['name'] for d in DATA['dispositions'] if not d['onlyWhenPicked']]
DOC = (H.parents[1] / 'docs/design/archetypes.md').read_text(); DOC = DOC[DOC.index('## Thralls: who they still are'):]
def entry(n): return re.sub(r'\n\*\*Voice, h.*', '', re.search(rf'^### {re.escape(n)}\n(.*?)(?=^##|\Z)', DOC, re.S | re.M)[1]).strip()
SKILL = {k: v for k, v in L.S['main'][1].items() if ':' not in k}
SKILL |= {'Melee': 'Fighting close. With which weapon is not known, or whether with one at all.', 'Ranged': 'Fighting from far off: a good eye, a steady hand. With what is not known.', 'Magic': 'Fighting with magic. Which kind is not known.', 'Spirit': 'Calling on spirits, prayers or old powers. Which kind is not known.'}
KEYS = [(s, g) for g in ('man', 'woman') for s in SKILL]; assert len(DISP) == 30 and len(SKILL) == 21
MOMENT = """THE MOMENT. A cover is pulled off, and the leader of the company sees this captive for the first time, and the captive sees the leader. Seconds ago they were still hidden. They were taken by force; by whom, where and how is not known, so no line says that the leader or the leader's people did it. Nobody has told them what will become of them: they may be kept to work, sold, asked to join, or let go. They stand on their own feet, and they look angry for a moment before they speak. They say one thing to the leader. It is the captive's side of what a new recruit says at the gate: from it one hears who this is, and most often what they are good at."""
SYSTEM = f"""You write the spoken lines of a finished fantasy game sold on Steam. The player leads a company of mercenaries who live in a fort. A line is shown in a small speech bubble over the speaker's head, alone, for a few seconds. The player hears the person in it, understands it at once and believes it.

{MOMENT}

What makes a line good, in this order:
1. IT IS THIS PERSON. What would only somebody of this kind say here? Somebody who knows the kinds can tell who speaks.
2. IT MAKES SENSE to somebody who sees only this line and knows only the moment. The entry describes them later, as a thrall who has lived in the fort for a while; here they have just met the leader, so there are no earlier days, no visits, nobody they know here and no habits in this fort. Everything that is their own is free: feelings, wishes, small things from their life before. What they look like, wear or carry is not known, nor whether they are married or have children.
3. IT IS SPOKEN: plain everyday words a real person says aloud, as in Animal Crossing, never a saying, never a set-up and a punchline.
4. THE SKILL IS HEARD THROUGH THE PERSON, in a plain way: what a cook of this kind notices, fears, boasts of, offers or refuses. In about one line in four the skill may stay unheard, when the person of this kind would never bring it up. The lines are different thoughts and open differently.

For every line: as short as the person's own six lines in the entry, never over 14 words, one or two short sentences. British spelling, numbers as words, no word for how the game counts things. No name for anybody. The leader is "you", and is never called sir, madam, he or she; "master" only if the entry's own lines say it. Nobody mentions chains, cuffs or anything else worn, nor pay. It is adventure, not misery: no cruelty told, nothing sexual. Marks: comma, full stop, question mark, exclamation mark, three dots.

Write each line after its number, one to a row, and nothing else: 1. (line)"""
READER = f"""You check the spoken lines of a finished fantasy game before it ships. {MOMENT}

You get the kind of person, then numbered lines, each with the speaker's gender and what they are good at. Fail a line when a player would stumble over it:
- sense: not understood at once by somebody who sees only this line at this moment, or impossible at it (they speak of earlier days here, of people of this fort they cannot know, of a visit, of having been here a while)
- voice: plainly not this kind of person
- skill: it shows another skill than the one given (saying nothing of a skill is fine)
- twin: the same thought as another line of this list; fail only the later one
- crafted: a saying, a punchline, a clever line nobody would say aloud
- tone: cruel, sexual or miserable
Be strict on sense and voice, and leave alone what is merely plain. Answer one row for each failed line: its number, a space, the word, a space, why in a few words. If none fails answer: none"""
ask = lambda s, u: trial.ask(s, u, 'opus')
P = R / 'lines.json'; S = json.loads(P.read_text()) if P.exists() else {}; BAD = collections.defaultdict(list); usd = [0.]; near = Q.Near()
GEAR = re.compile(Q.GEAR.pattern.replace('|untie', ''), re.I)
BLAME = re.compile(r"\byour (people|men|lot|friends|soldiers|thugs|mercenaries|company|fighters|squad|crew|brutes|ruffians)\b[^.?!]{0,20}\b(took|broke|grabbed|dragged|caught|burnt|trampled|stole|left|spilled|spilt|ruined|knocked|smashed|tied|pulled|were|had|got|hit|couldn't|didn't)\b|\byou(?:'ve| have)? (took|grabbed|dragged|caught|broke|taken|captured|kidnapped|stole|stolen|smashed|interrupted|beat|locked)\b", re.I)
def bad(t, d, g):
    e = entry(d).lower(); low = min(3, *(len(x.split()) for x in re.findall(r'- [^:\n]+: "(.+?)"', entry(d))))
    if not low <= Q.words(t) <= 14 or len(t) > 92: return 'length'
    if re.search(r'[\d<>*_`\\[\]|#"“”(){}–—]', t): return 'marks or digits'
    if Q.GAME.search(t): return 'a word of the game'
    if Q.SPELL.search(t): return 'spelling'
    if GEAR.search(t): return 'names what they wear'
    if re.search(r'\bmasters?\b', t, re.I) and 'master' not in re.sub(r'(never|not)[^.]*master', '', e): return 'master'
    if (x := Q.ADDRESS.search(t)) and x[0].lower().strip(' ,.!?') not in e: return 'the leader is only "you"'
    if re.search(r'\b(my (wife|husband|sons?|daughters?|children|boy|girl|kids)|paid|wages?|my pay)\b', t, re.I): return 'family or pay'
    if (x := Q.SELF.search(t)) and re.search(Q.WRONGSEX[g], x[0], re.I): return 'the other gender'
    if BLAME.search(t): return 'who took them is not known'
    if t.lower() in e: return 'a line of the entry'
def one(d):
    mine = S.setdefault(d, {})
    for rnd in range(7):
        todo = [(s, g) for s, g in KEYS if f'{s}/{g}' not in mine]
        if not todo: break
        have = [t for t in mine.values()]
        u = f"THE KIND OF PERSON: {d}.\n{entry(d)}\n\nTheir six lines above are the bar for voice and length, and are taken.\n" + ('\nLines already there, whose thoughts are taken: ' + ' / '.join(have) + '\n' if have else '') + '\nTHE LINES. A man and a woman of this kind are two different people who talk alike, with other thoughts.\n' + '\n'.join(f"{i}. A {g}, good at {s}: {SKILL[s]}" + (' Turned down before: ' + ' / '.join(BAD[d, s, g][-3:]) if BAD[d, s, g] else '') for i, (s, g) in enumerate(todo, 1))
        for tr in range(8):
            try: o, c = ask(SYSTEM, u); usd[0] += c['usd']; break
            except Exception as e: print(d, 'again', str(e)[:120], flush=True); time.sleep(20 * (tr + 1))
        new = {}
        for m in re.finditer(r'^\s*(\d+)[.:]\s+(.+?)\s*$', o, re.M):
            if not 1 <= int(m[1]) <= len(todo): continue
            s, g = todo[int(m[1]) - 1]; t = m[2].replace('’', "'").replace('…', '...').strip('"“” '); w = bad(t, d, g) or (near.like(t, f'own/{s}/{g}/x', d) and 'too like another line')
            if w: BAD[d, s, g].append(f'{t} ({w})')
            else: new[s, g] = t
        if not new: continue
        L_ = list(new); v = ''
        for tr in range(8):
            try: v, c = ask(READER, f"THE KIND OF PERSON: {d}.\n{entry(d)}\n\n" + ('Already kept, for twins only: ' + ' / '.join(have) + '\n\n' if have else '') + '\n'.join(f'{i}. [{g}, {s}] {new[s, g]}' for i, (s, g) in enumerate(L_, 1))); usd[0] += c['usd']; break
            except Exception as e: time.sleep(20 * (tr + 1))
        assert v, d; F = {int(m[1]): m[2] for m in re.finditer(r'^\s*(\d+)[.:]?\s+(.+)$', v, re.M)}
        for i, k in enumerate(L_, 1):
            if i in F: BAD[(d, *k)].append(f'{new[k]} ({F[i]})'); continue
            if near.add(new[k], f'own/{k[0]}/{k[1]}/x', d): BAD[(d, *k)].append(f'{new[k]} (too like another line)'); continue
            mine['/'.join(k)] = new[k]
        print(f'{d}: round {rnd}, {len(mine)}/42, reader failed {len(F)}', flush=True); P.write_text(json.dumps(S, ensure_ascii=False, indent=1))
if __name__ == '__main__':
    c = A[1]
    if c == 'run':
        for f in (E6 / 'final').glob('thrall-*.json'):  # no line a thrall says already
            for sk, x in json.loads(f.read_text())['own'].items():
                for g, ms in x.items():
                    for m, l in ms.items(): [near.add(t, f'own/{sk}/{g}/{m}', f.stem, True) for t in l]
        for d, x in S.items(): [near.add(t, f"own/{k}/x", d, True) for k, t in x.items()]
        t0 = time.time(); only = A[2].split(';') if len(A) > 2 else DISP
        with ThreadPoolExecutor(10) as ex: list(ex.map(one, only))
        json.dump({'/'.join(k): v for k, v in BAD.items()}, open(R / f'failed-{int(t0)}.json', 'w'), ensure_ascii=False, indent=1); print('kept', sum(map(len, S.values())), 'failed on the way', sum(map(len, BAD.values())), f'${usd[0]:.2f}', round(time.time() - t0), 's')
    if c == 'show':
        Z = [(d, k, t) for d, x in S.items() for k, t in x.items()]; [print(f'{d} | {k} | {t}') for d, k, t in random.Random(int(A[3]) if len(A) > 3 else 1).sample(Z, int(A[2]))]
