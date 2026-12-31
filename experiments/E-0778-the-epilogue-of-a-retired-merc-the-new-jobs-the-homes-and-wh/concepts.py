"""One concept for each life (the designer, point 4194: "like the ojou sama one is a haughty ojou sama who learns cooking is rewarding").
One writer for each archetype: the WHOLE entry from docs/design/archetypes.md stands in the prompt (asserted), and all 126 or 252 lives of that person are written together.
A job that does not suit them is changed for another of the same skill and level (the designer, 4193: "make them make sense").
  python3 concepts.py "ojou-sama,coward" [--at 4]      raw/concepts/<archetype>.out, then concepts/<archetype>.txt: gender | skill | level | n | job @ home | concept | figure (the pose of their sprite, 4195 on)"""
import json, os, re, subprocess, sys, tempfile
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from lists import CELL, IDLE, SKILLS
from lives import ENT, LOOK
H = os.path.dirname(os.path.abspath(__file__)); RAW = H + '/raw/concepts'; OUT = H + '/concepts'; os.makedirs(RAW, exist_ok=True); os.makedirs(OUT, exist_ok=True)
SAMPLES = [('klutz', 'm', 'trick archer', 'He falls over in every show, and the crowd loves him for it, so for once it does not matter.'),
 ('shrinking violet', 'm', 'tax collector', 'He says sorry to everyone he collects from, and they pay because they feel bad for him.'),
 ('loyal retainer', 'm', 'food taster', 'He has served all his life, and tasting his lord’s food first is the plainest way he knows to keep his word.'),
 ('workaholic', 'w', 'court wizard', 'She does the work of three court wizards, and the king has to order her to go to bed.'),
 ('ojou-sama', 'w', 'noodle cook', 'A haughty lady who finds out that cooking for people is rewarding, and would never admit it.'),
 ('gentle giant', 'm', 'shepherd', 'A huge man with sheep that sleep against his back, happy that something small is not afraid of him.')]
KID = re.compile(r"\b(child(ren|hood)?|kids?|orphans?|cradles?|bab(y|ies)|boys?|girls?|sons?|daughters?|toddlers?|goose girls?|teen\w*|cubs?|puppies|kittens?|foals?|lambs?|calf|calves|chicks|mothers?)\b", re.I)
POSE = dict(work='at the craft of their best skill, with its tools: a cook at the pot, a smith at the anvil, a leader giving orders', leisure='enjoying a hobby of their own', rest='sitting or dozing, worn out and comfortable', talk='on their feet, in the middle of a sentence', walk='walking along', celebrate='cheering, a moment of triumph', idle='standing quietly', angry='cross, telling somebody off', attack='striking with their weapon')
def file(a): return a.replace(' ', '_').replace('/', '~')
def lives(a):
    return [(g, s, b, i + 1, x) for g in ENT[a][0] for s, b in CELL for i, x in enumerate(json.load(open(f'{H}/lives/{s}-{b}.json'))[a][g])]
def prompt(a):
    L = lives(a); homes = {x['job']: x['homes'] for c in CELL.values() for x in c} | {x['job']: x['homes'] for x in IDLE}
    who = {'mw': 'a man and a woman of this kind', 'm': 'a man of this kind', 'w': 'a woman of this kind'}[ENT[a][0]]
    p = f"""A fantasy game about a mercenary company. When a mercenary retires, a letter comes from them: what they do now, and what they remember. Before the letters are written, each new life gets **a concept: one plain sentence that says who this person is in this job, and why it is right for them.** You write the concepts for one kind of person.

# The person

This is their whole entry in the game's core document. Read it closely; everything you write comes from it.

{ENT[a][1]}

# What a good concept is

{chr(10).join(f'- {x[0]} ({"man" if x[1] == "m" else "woman"}), {x[2]}: {x[3]}' for x in SAMPLES if x[0] != a)}

- **It makes sense.** Whoever knows this person nods: of course that is how they would do this job. It says what is usually so in this life, day after day, and what this person gets from it.
- **It is particular to this person and to this job.** With another kind of person or another job the sentence would no longer be true.
- **It is about something that belongs to the job:** the people who come, the thing they make, the hours, the place. The reader sees one small real picture.
- **They have several sides.** The entry names more than one thing about them: what they want, what they fear, how they treat people, what they are soft about. Go through all of them over the lives, so that the {len(L)} concepts show a whole person and not one joke told again and again.
- **Their faults are part of them.** Some of these lives are right because of what is difficult about this person, and it stays difficult: they did not all turn kind.
- **They were a mercenary for years.** In some lives it shows in how they do the new job; in most it need not be said.
- **"low" is somebody good enough to live from the skill,** in a small place with ordinary work. **"high" is one of the best in the world** at it, with a famous name or a high post.
- **Plain words, 12 to 25 of them,** as one would tell a friend. The world is a medieval fantasy one.
- **Everybody in the concepts is a grown-up:** the pupils, helpers, customers and neighbours are grown men and women, the animals are full-grown, and what this person remembers is from their grown years.

# The picture

Beside each letter stands a small picture of the new home, and the person's figure moves in it. The figures are drawn already, so you pick one of these nine for each life:
{chr(10).join(f'- {k}: {v}' for k, v in POSE.items())}

**Pick what this person would be seen doing on an ordinary day in the life you wrote,** so that picture and concept tell the same thing. "work" shows the craft of the skill on that line and nothing else: right for a cook who bakes, wrong for a cook who became a butler, who may be talking or standing quietly instead. The moods belong to who they are: somebody cross by nature may well be cross at their stall.

# The lives

{who[0].upper() + who[1:]}, by the skill they are best at when they leave, and its level; three for each, as the game draws one of three. The three are three different lives.

{chr(10).join(f'{g} | {s} | {b} | {i} | {x}' for g, s, b, i, x in L)}

**You answer for it that each job suits this person.** If one does not, whatever way they would do it, take another job for the same skill and level from here, one that the other two of the three are not, and write that instead:
{chr(10).join(f'- {s} {b}: ' + ', '.join(x['job'] for x in v) for (s, b), v in CELL.items())}
- always: retiree, rich idler
The homes each job can be in: {'; '.join(f'{j}: {", ".join(h)}' for j, h in homes.items())}

# Your answer

Only the {len(L)} lines, in the same order, each with its concept and its figure behind it, nothing else:
{' | '.join(map(str, L[0]))} | the concept | the figure"""
    assert ENT[a][1] in p and '**Who:**' in p; return p
def run(a):
    f = f'{RAW}/{file(a)}.out'; note = 'saved answer'
    if not os.path.exists(f):
        u = prompt(a); open(f'{RAW}/{file(a)}.txt', 'w').write(u)
        r = subprocess.run([os.path.expanduser('~/.local/bin/claude'), '-p', '--model', 'claude-opus-5-6', '--effort', 'medium', '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config'], input=u, capture_output=True, text=True, cwd=tempfile.gettempdir())
        d = json.loads(r.stdout)
        if d.get('is_error'): raise RuntimeError(d['result'][:200])
        open(f, 'w').write(d['result']); note = f"{d['usage']['output_tokens']} tokens ${d['total_cost_usd']:.2f} {d['duration_ms'] / 1000:.0f} s"
    G = {}
    for l in open(f).read().replace("'", '’').splitlines():
        q = [x.strip() for x in l.split('|')]
        if len(q) == 7 and q[0] in ('m', 'w'): G[q[0], q[1], q[2], int(q[3])] = (q[4], q[5], q[6])
    L = lives(a); E, ch, out = [], [], []
    for g, s, b, i, x in L:
        v = G.get((g, s, b, i))
        if not v: E.append((g, s, b, i, 'missing')); continue
        j, _, h = v[0].partition(' @ '); ok = {y['job']: y['homes'] for y in CELL[s, b] + IDLE}
        if h not in ok.get(j, []): E.append((g, s, b, i, v[0]))
        if v[2] not in POSE: E.append((g, s, b, i, v[2]))
        if v[0] != x: ch.append(f'{s} {b}: {x} -> {v[0]}')
        out.append(f'{g} | {s} | {b} | {i} | {v[0]} | {v[1]} | {v[2]}')
    T = {}
    for l in out: q = l.split(' | '); T.setdefault((q[0], q[1], q[2]), []).append(q[4].split(' @ ')[0])
    E += [(k, 'twice') for k, v in T.items() if len(set(v)) < len(v)]; n = sorted(len(l.split(' | ')[5].split()) for l in out)
    kid = [l for l in out if KID.search(l.split(' | ')[5])]
    open(f'{OUT}/{file(a)}.txt', 'w').write('\n'.join(out) + '\n'); print(a, len(out), 'of', len(L), note, '| words', n[0], n[len(n) // 2], n[-1], '| wrong', E[:5], '| changed', len(ch), ch[:12], '| figures', Counter(l.split(' | ')[6] for l in out).most_common(), '| young', len(kid), [l.split(' | ')[5][:90] for l in kid[:6]], flush=True)
if __name__ == '__main__':
    W = list(ENT) if sys.argv[1] == 'all' else sys.argv[1].split(','); at = int(sys.argv[sys.argv.index('--at') + 1]) if '--at' in sys.argv else 4
    def safe(a):
        for k in range(3):
            try: return run(a)
            except Exception as e: print(a, 'failed', k, str(e)[:200], flush=True)
    with ThreadPoolExecutor(at) as ex: list(ex.map(safe, W))
