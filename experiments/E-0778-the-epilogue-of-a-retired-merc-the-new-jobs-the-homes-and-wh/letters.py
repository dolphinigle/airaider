"""The real writer of the letters (epilogue.md, plan 5 to 8). One writer for each archetype and gender: the WHOLE entry of docs/design/archetypes.md stands in the prompt (asserted), letters.txt is the accepted tone (4187),
and everything of that person is written side by side. TRIAL so far: a part of it (every third skill and level, one of the three lives); the big run waits for the designer.
  python3 letters.py RUN "grump:w,coward:m" [--at 3]     raw/letters/RUN/<archetype>-<g>.out (what is there is only re-read), .json
  python3 letters.py RUN show                            one whole letter each, put together as the game does it"""
import json, os, random, re, subprocess, sys, tempfile
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from lists import CELL
from lives import ENT
from concepts import file, KID
H = os.path.dirname(os.path.abspath(__file__))
# kind: (what the game knows, rarity). A retired merc's own memories, Uncommon and rarer; not their leaving, not their coming back (the second letter is the first one, 4209), no events (their titles are not known ahead).
MEM = {'founded': ('Founded the company, together with a few others. They were there from the very first week.', 6), 'joined': ('Joined the company as a mercenary.', 5),
 'captured': ('Was captured by the company, at {place}, long before they became one of its mercenaries.', 5), 'thrall': ('Was a thrall of the company for a time, before they became one of its mercenaries.', 4), 'pens': ('Was a thrall, and was put back among the captives.', 2), 'won-over': ('Was a captive, and became a mercenary of the company.', 5),
 'captured-squad': ('Took {name} captive, at {place}, on a quest with a squad.', 2),
 'left-close': ('{name}, somebody close to them, left the company.', 3), 'sold-close': ('{name}, somebody close to them, was sold by the company.', 3), 'escaped-close': ('{name}, somebody close to them, escaped from the fort.', 3), 'retired-close': ('{name}, somebody close to them, retired before they did.', 3), 'returned-close': ('{name}, somebody close to them, retired and later came back to the company.', 3),
 'caught': ('Ran away from the fort, back when they were a captive or a thrall, and was caught again.', 3), 'caught-squad': ('Was sent out after {name}, who had run away from the fort, and brought {name} back.', 3),
 'won-nightmare': ('Won a Nightmare quest, at {place}, with a squad.', 2), 'lost-nightmare': ('Lost a Nightmare quest, at {place}, with a squad.', 2), 'raid': ('Defended the fort in a raid.', 2),
 'first-easy': ('Won the company’s first quest, an easy one, at {place}, with a squad.', 4), 'first-medium': ('Won the company’s first Medium quest, at {place}, with a squad.', 4), 'first-hard': ('Won the company’s first Hard quest, at {place}, with a squad.', 4), 'first-nightmare': ('Won the company’s first Nightmare quest, at {place}, with a squad.', 5),
 'best-friends': ('Became best friends with {name}.', 2), 'enemies': ('Became sworn enemies with {name}.', 2), 'love': ('Fell in love with {name}.', 3), 'broke-up': ('Broke up with {name}.', 3), 'made-up': ('Made up with {name}, whom they had broken up with.', 3), 'engaged': ('Got engaged to {name}.', 4), 'divorced': ('Was divorced from {name}.', 4), 'married': ('Married {name}.', 5), 'birth': ('Had a child with {name}.', 4),
 'kin-captive': ('Was brought to the fort as a captive, and found {name}, of their own family, already living there.', 3), 'kin-captive-close': ('{name}, of their own family, was brought to the fort as a captive.', 3), 'kin-found': ('Found out that {name} is family.', 3), 'child-home': ('Their mother or father served in the company. They grew up, came to the fort and joined too.', 5), 'child-home-parent': ('{name}, their own child, grown up now, came to the fort and joined the company.', 4),
 'level': ('Became good at {skill}.', 2), 'level-high': ('Became one of the best in the world at {skill}.', 4), 'level-first': ('Was the first in the company to become really good at {skill}.', 4), 'star': ('Found out that they have more talent for {skill} than anybody had thought.', 3), 'new-skill': ('Learned {skill}, which they had never been able to do.', 3), 'award': ('Won an award of the company at the end of a year: {award}.', 3), 'years': ('Was with the company for {years} years.', 4), 'epithet': ('Earned a name of honour that everybody calls them by: “{epithet}”.', 4),
 'first-good': ('Made the company’s first {good}, in the fort’s workshops.', 3)}
# how a letter calls a skill: it stands after "good at", "a talent for" and "learned" (the builder fills these in, not the skill's name: nobody writes "I could never do Spirit")
SAY = dict(zip(__import__('lists').SKILLS, ['fighting up close', 'shooting', 'magic', 'spirit magic', 'leading people', 'bargaining', 'scaring people', 'sneaking and tricks', 'old books and history', 'treating wounds', 'alchemy', 'running and climbing', 'living in the wild', 'growing things', 'handling animals', 'cooking', 'mining', 'smithing', 'building things', 'sewing', 'the arts']))
FILL = dict(name=['Silvan', 'Brakka', 'Rusk', 'Liswen', 'Tamsin', 'Odo'], place=['the Sunken Temple', 'the Lava Caves', 'the Old Toll Bridge', 'the Wolf Pass'], skill=list(SAY.values()), zone=['Western Kingdom', 'Northern Jarldom', 'Eastern Empire'], award=['Hardest Worker'], years=['ten'], epithet=['the Unbroken'], good=['silk'])
WHO = {'m': 'a man', 'w': 'a woman'}
def tone(a):
    out = []
    for b in open(H + '/letters.txt').read().split('\n= ')[1:]:
        h, *l = b.strip().splitlines(); q = [x.strip() for x in h.split('|')]
        if q[1].split(',')[0] != a: out.append(f'**{q[1].split(",")[0]}, now {q[3]}**\n' + '\n'.join('- ' + x.replace(' | ', ': ', 1) for x in l))
    return '\n\n'.join(out)
def rows(a, g):
    C = [l.split(' | ') for l in open(f'{H}/concepts/{file(a)}.txt').read().splitlines()]; C = [q for q in C if q[0] == g]
    pick = [q for i, q in enumerate(C) if i % 9 == sum(map(ord, a)) % 9]          # trial: 14 of the 126
    R = [(f'G{i}', 'greeting', '') for i in range(1, 11)] + [(f'N{i}', 'now', f'{q[4].replace(" @ ", ", at home in: ")} | best skill {q[1]}, {"good enough to live from it" if q[2] == "low" else "one of the best in the world"} | {q[5]}') for i, q in enumerate(pick, 1)]
    return R + [(f'M{i}', k, t) for i, (k, (t, _)) in enumerate(MEM.items(), 1)] + [(f'F{i}', 'farewell', '') for i in range(1, 11)], pick
def prompt(a, g):
    R, _ = rows(a, g); L = lambda c: '\n'.join(f'{i} | {t}' for i, k, t in R if i[0] == c)
    p = f"""You know one kind of person better than anybody: **the {a}**. You write the letters of such a person, {WHO[g]}, for a fantasy game about a mercenary company that lives in a fort.

# Who writes

This is their whole entry in the game's core document. Read it closely; everything you write comes from it. "You" in it is the player, who leads the company.

{ENT[a][1]}

**The letter is written by a retired MERCENARY.** They fought for pay, side by side with the people they write to, for months or years. Then they retired and took up another life. Now they send a letter to the fort: to the leader of the company and to the comrades who still live there. The fighting is behind them. They look back on it as on a job they knew well, with people they knew well.

# How the game uses it

A letter has four parts: a greeting, what I do now, three or four memories of the fort, a farewell. The game puts them together from what you write: **any greeting, any one life, any memories and any farewell can meet in one letter.** So each part is whole by itself. Greetings and farewells say nothing of the new job, and a memory says nothing of the other memories.

# The tone

These three were accepted by the game's designer. They are other people; what counts is how plainly they talk:

{tone(a)}

- **It makes sense.** Whoever knows this person reads it once, understands it, and believes it.
- **ALWAYS plain, NEVER clever.** Short sentences in everyday words, said straight, as a person writes who is thinking of friends and not of how it sounds. If a line sounds neat or quotable, write the plain thing. It ends on something ordinary.
- **Often it is purely ordinary.** They like the work, the soup is good, they miss somebody. A joke comes only where this person would really make one.
- **The voice is theirs.** In how they talk, one knows them at once. The lines in the entry show the sound of it; the letters have their own words.
- **They have several sides, and all of them come up** over these texts: what they want, what they fear, how they treat people, what they are soft about, what is difficult about them. No habit, object or phrase carries more than two or three of the texts.
- **You see all the texts side by side,** so make them different ones: other things to say, begun and built in other ways.

# The facts

- **What I do now** is written from the concept on its line. The concept is only the idea: you give it a few plain, real things of that work and that place, as somebody would who does it every day. It says what the job is, so that a reader who knows nothing understands it, and names the zone once as "in the {{zone}}", with nothing else about the zone. 30 to 55 words.
- **A memory** is written from the fact on its line: the letter says the fact in their own words, so that the reader knows what happened, and then how it was for them, or what they think of it now. What you add is small and could have happened in any fort. 20 to 35 words.
- **{{name}}, {{place}}, {{skill}}, {{award}}, {{years}}, {{epithet}}, {{good}}** are filled in by the game; write them just like that. {{name}} can be a man or a woman, so the text works without he, she, him or her. {{skill}} becomes such words as cooking, magic, leading people, handling animals or growing things, so it stands after good at, a talent for, or learned. "Somebody close" can be a husband or wife, one of the family or a best friend, so the text is true for each of them.
- **Greeting:** 8 to 22 words. **Farewell:** 10 to 25 words.
- Everybody in the letters is a grown-up. Only the line about having a child speaks of one.

# What to write

Ten greetings: G1 to G10.

What I do now:
{L('N')}

Memories of the fort:
{L('M')}

Ten farewells: F1 to F10.

# Your answer

One line for each, in this order (G, N, M, F), nothing else:
G1 | the text"""
    assert ENT[a][1] in p and '**Who:**' in p and 'retired MERCENARY' in p; return p
def run(r, w):
    a, g = w.split(':'); D = f'{H}/raw/letters/{r}'; os.makedirs(D, exist_ok=True); f = f'{D}/{file(a)}-{g}'; note = 'saved'
    if not os.path.exists(f + '.out'):
        u = prompt(a, g); open(f + '.txt', 'w').write(u)
        z = subprocess.run([os.path.expanduser('~/.local/bin/claude'), '-p', '--model', 'claude-opus-5-6', '--effort', 'medium', '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config'], input=u, capture_output=True, text=True, cwd=tempfile.gettempdir())
        d = json.loads(z.stdout)
        if d.get('is_error'): raise RuntimeError(d['result'][:200])
        open(f + '.out', 'w').write(d['result']); note = f"{d['usage']['output_tokens']} tokens ${d['total_cost_usd']:.2f} {d['duration_ms'] / 1000:.0f} s"
    T = {m[1]: m[2].strip() for m in re.finditer(r"(?m)^([GNMF]\d+) \| (.+)$", open(f + '.out').read().replace("'", '’'))}; R, pick = rows(a, g); E = []
    for i, k, t in R:
        x = T.get(i, ''); need = set(re.findall(r'\{\w+\}', t)) | ({'{zone}'} if k == 'now' else set()); has = set(re.findall(r'\{\w+\}', x))
        if not x: E.append((i, 'missing'))
        if need != has: E.append((i, k, 'slots', sorted(need ^ has)))
        if '{name}' in x and re.search(r'\b(he|she|him|his|her|hers)\b', x, re.I): E.append((i, k, 'he or she', x))
        if KID.search(x) and k not in ('birth', 'child-home', 'child-home-parent'): E.append((i, k, 'young', x))
    json.dump(dict(a=a, g=g, pick=pick, rows=[(i, k, T.get(i, '')) for i, k, _ in R]), open(f + '.json', 'w'), ensure_ascii=False, indent=0)
    W = {c: sorted(len(x.split()) for i, x in T.items() if i[0] == c) for c in 'GNMF'}
    print(w, len(T), 'of', len(R), note, '| words', {c: (v[0], v[len(v) // 2], v[-1]) for c, v in W.items() if v}, '|', E, flush=True)
def show(r, seed=1):
    for f in sorted(os.listdir(f'{H}/raw/letters/{r}')):
        if not f.endswith('.json'): continue
        d = json.load(open(f'{H}/raw/letters/{r}/{f}')); R = random.Random(f'{f}{seed}'); by = {}
        for i, k, t in d['rows']: by.setdefault(k, []).append(t)
        n = R.randrange(len(d['pick'])); q = d['pick'][n]; fill = lambda t: (lambda v: re.sub(r'\{(\w+)\}', lambda m: v[m[1]], t))({k: R.choice(x) for k, x in FILL.items()})
        ms = ['joined'] + R.sample([k for k in ('married', 'best-friends', 'enemies', 'raid', 'won-nightmare', 'lost-nightmare', 'first-hard', 'level-high', 'new-skill', 'award', 'years', 'retired-close', 'broke-up', 'caught-squad', 'first-good', 'star')], 3)
        print(f'\n== {d["a"]}, {WHO[d["g"]]}: {q[4]} ({q[1]} {q[2]}; {q[6]}) | {q[5]}'); print(fill(R.choice(by['greeting']))); print('NOW:', fill(by['now'][n]))
        for k in ms: print(f'{k}:', fill(by[k][0]))
        print(fill(R.choice(by['farewell'])))
if __name__ == '__main__':
    r = sys.argv[1]
    if sys.argv[2] == 'show': show(r, *sys.argv[3:]); sys.exit()
    at = int(sys.argv[sys.argv.index('--at') + 1]) if '--at' in sys.argv else 3
    def safe(w):
        for k in range(3):
            try: return run(r, w)
            except Exception as e: print(w, 'failed', k, repr(e)[:300], flush=True)
    with ThreadPoolExecutor(at) as ex: list(ex.map(safe, sys.argv[2].split(',')))
