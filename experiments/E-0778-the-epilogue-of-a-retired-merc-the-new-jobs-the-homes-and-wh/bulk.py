"""The big run of the letters: every greeting, farewell, memory and "What I do now" of all 165 archetypes (epilogue.md, plan 6 to 8). One writer for each archetype, in ONE conversation of three turns for each gender:
who they are (greetings, farewells, memories), their humble lives, their grand lives; then one turn that writes again what the code found wrong. The WHOLE entry of docs/design/archetypes.md stands in the system prompt (asserted before every call).
  python3 bulk.py ["grump,the stoic"] [--at 10]    raw/bulk/<archetype>/<g>-<turn>.out; what is there is skipped, so a stopped run goes on; waits at a usage limit
  python3 bulk.py --count | --check                how far | reads all answers again, writes texts/<archetype>.json"""
import json, os, re, subprocess, sys, tempfile, time, uuid
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from lives import ENT
from concepts import file
from letters import MEM, tone, WHO
H = os.path.dirname(os.path.abspath(__file__)); RAW = H + '/raw/bulk'; OUT = H + '/texts'; TURNS = ('who', 'low', 'high')
# a letter may mention young people (D-1103 point 4232); the run of 1 January 2027 was still asked not to
K = [k for k in MEM if k != 'joined']
# common greetings that answer a letter: in the game nobody writes to the retired. The common farewells (F) are out too (4246)
ANSWERS = set('sweetheart wG9,team mom/dad wG5,yamato nadeshiko wG7,the reliable one mG4,deredere mG8,country soul wG2,workaholic wG3,earnest rookie wG5,rookie wG4,blind loyalist wG9,doormat wG6,nerd wG5,hajidere mG6,recluse mG3,recluse wG8,chatterbox wG8,tsundere mG3,proud warrior wG6,genius wG6,snob wG6,kuudere mG8,kuudere wG8,the stoic wG6,consummate professional wG6,zen master wG7,tough survivor mG7,old hand wG7,jaded wG8,hinedere mG7,hinedere wG10,sourpuss mG7,yandere wG7,affably evil mG10,knight templar wG7,manipulator wG7,flatterer mG3,miser wG4,slacker mG7,laid-back mG4,casanova mG7,kekkondere mG9'.split(","))
def rows(a, g, t):
    """(id, kind, what the writer is given)"""
    if t == 'who': return [(f'G{i}', 'greeting', '') for i in range(1, 11)] + [(f'J{i}', 'joined', MEM['joined'][0]) for i in range(1, 11)] + [(f'M{i}{x}', k, MEM[k][0]) for i, k in enumerate(K, 1) for x in 'ab'] + [(f'F{i}', 'farewell', '') for i in range(1, 11)]
    C = [q for q in (l.split(' | ') for l in open(f'{H}/concepts/{file(a)}.txt').read().splitlines()) if q[0] == g and q[2] == t]; assert len(C) == 63, (a, g, t, len(C))
    return [(f'{"L" if t == "low" else "H"}{i}', f'{q[1]}|{t}|{q[3]}|{q[4]}|{q[6]}', f'{q[4].replace(" @ ", ", ")} | {q[1]} | {q[5]}') for i, q in enumerate(C, 1)]
def system(a):
    s = f"""You know one kind of person better than anybody: **the {a}**. You write the letters of such people for a fantasy game about a mercenary company that lives in a fort.

# Who writes

This is their whole entry in the game's core document. Read it closely; everything you write comes from it. "You" in it is the player, who leads the company.

{ENT[a][1]}

**The letter is written by a retired MERCENARY.** They fought for pay, side by side with the people they write to, for months or years. Then they retired and took up another life. Now they send a letter to the fort: to the leader of the company and to the comrades who still live there. The fighting is behind them. They look back on it as on a job they knew well, with people they knew well.

# How the game uses it

A letter has four parts: a greeting, what I do now, three to five memories of the fort, a farewell. The game puts them together from what you write: **any greeting, any one life, any memories and any farewell can meet in one letter.** So each part is whole by itself. Greetings and farewells say nothing of the new job, and a memory says nothing of the other memories.

# The tone

These three were accepted by the game's designer. They are other people; what counts is how plainly they talk:

{tone(a)}

- **It makes sense.** Whoever knows this person reads it once, understands it, and believes it.
- **ALWAYS plain, NEVER clever.** Short sentences in everyday words, said straight, as a person writes who is thinking of friends and not of how it sounds. If a line sounds neat or quotable, write the plain thing. It ends on something ordinary.
- **Often it is purely ordinary.** They like the work, the soup is good, they miss somebody. A joke comes only where this person would really make one.
- **The voice is theirs.** In how they talk, one knows them at once. The lines in the entry show the sound of it; the letters have their own words.
- **It belongs to this person.** Other writers write the letters of the other 164 kinds of people, and the first idea is the same for all of them: a spare bed for visitors, "send for me if you are in trouble", an empty seat at supper, wear something warm. Go on to what only the {a} would think of.
- **They have several sides, and all of them come up** over these texts: what they want, what they fear, how they treat people, what they are soft about, what is difficult about them. No habit, object or phrase carries more than two or three of the texts.
- **You see all the texts side by side,** so make them different ones: other things to say, begun and built in other ways.

# The facts

- **What I do now** is written from the concept on its line. The concept is only the idea: you give it a few plain, real things of that work and that place, as somebody would who does it every day. It says what the job is, so that a reader who knows nothing understands it, and names the zone once as "in the {{zone}}", with nothing else about the zone. 30 to 55 words.
- **A memory** is written from the fact on its line: the letter says the fact in their own words, so that the reader knows what happened, and then how it was for them, or what they think of it now. What you add is small and could have happened in any fort. 20 to 35 words.
- **{{name}}, {{place}}, {{skill}}, {{award}}, {{years}}, {{epithet}}, {{good}}** are filled in by the game; write them just like that, each one that stands in the fact. {{name}} can be a man or a woman, so the text works without he, she, him or her. {{skill}} becomes such words as cooking, magic, leading people, handling animals or growing things, so it stands after good at, a talent for, or learned. "Somebody close" can be a husband or wife, one of the family or a best friend, so the text is true for each of them.
- **Greeting:** 8 to 22 words. **Farewell:** 10 to 25 words.

Every answer is one line for each text, the id you were given, a bar, the text, and nothing else:
G1 | the text"""
    assert ENT[a][1] in s and '**Who:**' in s and '**Talks:**' in s and 'retired MERCENARY' in s; return s
def ask(a, g, t, first):
    R = rows(a, g, t); w = WHO[g]; h = '' if first or t != 'who' else f'Now the other one of this kind, {w}. This is another person, with the same nature and the same way of talking, who has lived something else: other thoughts, other memories, nothing said again.\n\n'
    if t == 'who':
        m = '\n'.join(f'M{i} | {MEM[k][0]}' for i, k in enumerate(K, 1))
        return h + f"""The writer is **{w}**. First who they are, wherever they live now.

Ten greetings, G1 to G10.

Ten times how they joined the company as a mercenary, J1 to J10: ten different memories of it.

Memories of the fort, each fact twice, a and b (M1a, M1b, M2a ...). The two are two different thoughts about it, as from two different people of this kind:
{m}

Ten farewells, F1 to F10."""
    return f"""{'What I do now, of the same person' if t == 'low' else 'The last part of the same person'}, {w}: {'the humble lives. They are good enough at the skill to live from it, in a small place with ordinary work.' if t == 'low' else 'the grand lives. They are among the best in the world at the skill, with a famous name or a high post.'} One text for each line: the id, the job and the home, their best skill, the concept.

""" + '\n'.join(f'{i} | {x}' for i, _, x in R) + '\n\nEach 30 to 55 words, and as plain as the three accepted letters: what the work is, how it goes, how they like it. Often there is no more to it than that. It is a letter to friends, not a little story with an ending.'
def answers(s): return {m[1]: m[2].strip() for m in re.finditer(r"(?m)^\**([GJFLH]\d+|M\d+[ab])\** \| (.+)$", s.replace("'", '’'))}
LEN = dict(G=(5, 28), J=(14, 42), M=(14, 42), F=(6, 30), L=(26, 64), H=(26, 64))
def faults(R, T):
    E = {}; n = Counter(T.values())
    for i, k, x in R:
        t = T.get(i, ''); kind = k.split('|')[0]; need = set(re.findall(r'\{\w+\}', x)) | ({'{zone}'} if i[0] in 'LH' else set()); lo, hi = LEN[i[0]]; w = len(t.split())
        if not t: E[i] = 'it is missing'
        elif need != set(re.findall(r'\{\w+\}', t)): E[i] = f'it needs {" and ".join(sorted(need)) or "no word in curly brackets"}'
        elif i[0] in 'LH' and t.count('in the {zone}') != 1: E[i] = 'it says "in the {zone}" once'
        elif '{name}' in t and re.search(r'\b(he|she|him|his|her|hers|himself|herself)\b', t, re.I): E[i] = '{name} can be a man or a woman, so there is no he or she in it'
        elif not lo <= w <= hi: E[i] = f'it has {w} words, and should have {lo + 4} to {hi - 7}'
        elif re.search(r'\d|[“”"*_<>]|--|—', t) and '{epithet}' not in t and re.search(r'\d|[*_<>]|--|—', t): E[i] = 'plain words only, no figures, dashes or marks'
        elif n[t] > 1: E[i] = 'it is there twice'
        elif re.search(r'\bthrall\b', t) and re.search(r'\bretire', t): E[i] = 'only a mercenary retires, never a thrall'
    return E
def call(a, u, s, new):
    env = dict(os.environ, FORCE_PROMPT_CACHING_5M='1')
    for z in range(300):
        r = subprocess.run([os.path.expanduser('~/.local/bin/claude'), '-p', '--model', 'claude-opus-5-6', '--effort', 'medium', '--system-prompt', system(a), '--output-format', 'json', '--tools', '', '--setting-sources', '', '--strict-mcp-config', *(['--session-id', s] if new else ['--resume', s])], input=u, capture_output=True, text=True, cwd=tempfile.gettempdir(), env=env)
        try: d = json.loads(r.stdout); assert not d.get('is_error'), str(d['result'])[:200]; return d
        except Exception as x:
            m = f'{x} {r.stderr[:200]} {r.stdout[:200]}'.replace('\n', ' '); print(a, 'failed', z, m[:300], flush=True)
            if 'No conversation found' in m or 'already in use' in m: raise LookupError(m[:100])
            time.sleep(600 if 'limit' in m.lower() else 20)
def run(a):
    while not os.path.exists(f'{H}/concepts/{file(a)}.txt'): time.sleep(20)   # its concepts are still being written
    D = f'{RAW}/{file(a)}'; os.makedirs(D, exist_ok=True); s = None; bad = []; line = [] 
    J = [(g, t) for g in ENT[a][0] for t in TURNS]; done = [os.path.exists(f'{D}/{g}-{t}.out') for g, t in J]
    if all(done) and os.path.exists(D + '/mend.out'): return
    if os.path.exists(D + '/session') and any(done): s = open(D + '/session').read().strip()
    def go(u, f):
        nonlocal s
        new = s is None
        if new: s = str(uuid.uuid4())
        try: d = call(a, u, s, new)
        except LookupError: s = str(uuid.uuid4()); d = call(a, u, s, True)
        s = d['session_id']; open(D + '/session', 'w').write(s); open(f + '.txt', 'w').write(u); open(f + '.out', 'w').write(d['result']); v = d['usage']
        json.dump(dict(a=a, f=os.path.basename(f), out=v['output_tokens'], new=v['input_tokens'], write=v['cache_creation_input_tokens'], read=v['cache_read_input_tokens'], usd=d['total_cost_usd'], s=d['duration_ms'] / 1000), open(f + '.use', 'w')); return d
    for n, (g, t) in enumerate(J):
        f = f'{D}/{g}-{t}'; R = rows(a, g, t)
        if not done[n]: d = go(ask(a, g, t, n == 0), f); line.append(f"{g}-{t} {d['usage']['output_tokens']} out ${d['total_cost_usd']:.2f} {d['duration_ms'] / 1000:.0f} s")
        bad += [(g, i, e) for i, e in faults(R, answers(open(f + '.out').read())).items()]
    if bad:  # while the conversation is still in the cache
        d = go('Some texts need another try. Write each again, as a new text that keeps to everything said before; put m or w for the man or the woman before the id ("m G1 | the text"):\n' + '\n'.join(f'{g} {i}: {e}' for g, i, e in bad), D + '/mend'); line.append(f"mend {len(bad)} ${d['total_cost_usd']:.2f}")
    else: open(D + '/mend.out', 'w').write('')
    print(a, '|', ', '.join(line), '|', check(a), flush=True)
def texts(a):
    """everything of one archetype with the mended ones in, and what is still wrong"""
    D = f'{RAW}/{file(a)}'; M = {}; o, E = [], []
    if os.path.exists(D + '/mend.out'): M = {(m[1], m[2]): m[3].strip() for m in re.finditer(r"(?m)^\**([mw]) ([GJFLH]\d+|M\d+[ab])\** \| (.+)$", open(D + '/mend.out').read().replace("'", '’'))}
    for g in ENT[a][0]:
        for t in TURNS:
            R = rows(a, g, t); T = answers(open(f'{D}/{g}-{t}.out').read()); T |= {i: x for (h, i), x in M.items() if h == g and i in {r[0] for r in R}}
            o += [(g, i, k, T.get(i, '')) for i, k, _ in R]; E += [(g, i, e, T.get(i, '')) for i, e in faults(R, T).items()]
    return o, E
def money(U):
    """the CLI's price of a resumed call counts the whole conversation, so this counts each call by itself (Opus list price: 4 new, 5 stored, 0.4 from the store, 20 written, a million tokens)"""
    return sum(u['new'] * 4 + u['write'] * 5 + u['read'] * .4 + u['out'] * 20 for u in U) / 1e6
def check(a):
    o, E = texts(a); o = [x for x in o if x[1][0] != 'F' and f'{a} {x[0]}{x[1]}' not in ANSWERS]; os.makedirs(OUT, exist_ok=True); json.dump([list(x) for x in o], open(f'{OUT}/{file(a)}.json', 'w'), ensure_ascii=False, indent=0); return f'{len(o)} texts, {len(E)} still wrong {[(x[0], x[1], x[2]) for x in E[:4]]}'
if __name__ == '__main__':
    A = [x for x in sys.argv[1:] if not x.startswith('--') and not x.isdigit()]; W = A[0].split(',') if A else list(ENT); at = int(sys.argv[sys.argv.index('--at') + 1]) if '--at' in sys.argv else 6
    ready = [a for a in W if os.path.exists(f'{H}/concepts/{file(a)}.txt')]
    if '--count' in sys.argv:
        U = [json.load(open(f'{RAW}/{d}/{f}')) for d in os.listdir(RAW) for f in os.listdir(f'{RAW}/{d}') if f.endswith('.use')]; print(sum(os.path.exists(f'{RAW}/{file(a)}/mend.out') for a in W), 'of', len(W), 'archetypes,', len(U), f"calls, ${money(U):.2f}, {sum(u['out'] for u in U):,} tokens written, {sum(u['write'] + u['new'] for u in U):,} read new, {sum(u['read'] for u in U):,} from the cache"); sys.exit()
    if '--check' in sys.argv: [print(a, check(a)) for a in W if os.path.exists(f'{RAW}/{file(a)}/mend.out')]; sys.exit()
    print(len(ready), 'of', len(W), 'have their concepts', flush=True)
    with ThreadPoolExecutor(at) as ex:
        for x in [ex.submit(run, a) for a in sorted(W, key=lambda a: a not in ready)]: x.result()
    print('ALL DONE', len(W))
