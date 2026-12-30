"""The job table (the designer, 2026-12-30: "start with a table ... what the two jobs should be so that its varied"): for each archetype, background, gender, merc or captive, TWO jobs.
One call plans one whole background, 1,260 jobs side by side (tables.md rule 6); the jobs of the unit table's people are its inspiration. python3 jobs.py Soldier Cook ... -> table/jobs/<Background>.json; --show prints the counts"""
import json, os, re, subprocess, sys, tempfile
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from write import people
from pilot3 import A, BG
H = os.path.dirname(os.path.abspath(__file__)); T = H + '/raw/jobs/table'; os.makedirs(T, exist_ok=True)  # out of git's reach while it runs (a pull once removed the emptied folder); --keep copies it to table/jobs
FOLK = r"^(Nordic|Slavic|European|Roman|Mediterranean|Desert|Island|Indian|Tribal|Japanese|Chinese|Korean|Elf|Orc|Wolfkin|Catkin|Dragonkin|Arab|African|Persian|Egyptian|Greek|Viking|Celtic|Mongol|Steppe)\s+"
NOTE = {'Freed Thrall': "**For this background the job is the work they did as a thrall,** such as \"quarry thrall\", \"kitchen thrall\", \"galley rower\" or \"palace dancer\": any trade, also those of the other backgrounds. Its own people in the table are few, so think of the rest yourself.\n",
        'Apprentice': "**For this background the job is what they were learning,** such as \"baker's apprentice\", \"novice mage\" or \"medical student\": any trade, also those of the other backgrounds. They are all grown up.\n"}
KEYS = {'mw': ('merc', 'woman'), 'mm': ('merc', 'man'), 'cw': ('captive', 'woman'), 'cm': ('captive', 'man')}
def cast(b, n=False):
    C = Counter(re.sub(FOLK, '', p['who']).lower() for p in people() if p['bg'] == b).most_common()
    return [f'{w} ({k})' if n and k > 1 else w for w, k in C]
def keys(a): return [k for k, (_, g) in KEYS.items() if A[a]['gender'] in ('any', g)]
def prompt(b):
    return f"""You plan a table for a fantasy game about a mercenary company. Every person in it has a background, one word for what they did in life, and an archetype, the kind of person they are. For each combination a writer will later write two short background stories, each about one particular thing that happened to the person in an old job. **Your table says which two jobs.** Nothing else is written now.

The background is **{b}**: {BG[b][0]} It covers: {BG[b][1]}, and jobs like them.
The game's other backgrounds have jobs of their own, so stay out of theirs: {'; '.join(f'{x} ({BG[x][1]})' for x in BG if x != b)}.

{NOTE.get(b, '')}The people of this background in the game's own table of characters (their titles; take the job and leave out the person, the weapon and the animal: "one-eyed butcher" is a butcher; a number says how many people have that title):
{', '.join(cast(b, True))}.

How to choose:
- **A job is what somebody answers when asked what they do: "city guard", "army scout", "innkeeper", "ship's cook".** One to three plain, everyday words; a player who hears only the job can picture somebody doing it.
- **Not too particular.** A job is its own only when the life is another one: a ship's cook lives otherwise than a palace cook, and a bodyguard otherwise than a night watchman. But a guard of a museum, of a bank and of a cheese cellar are all just a guard, and the keepers of a forest inn and of a mountain inn are both innkeepers. The story writer will think of the particular place later.
- **Start from the jobs of the people above: every real job among them is used.** Then add those that are missing and that a player would look for in a fantasy world, only where they give clearly another kind of story. Nothing odd, nothing modern, no school and no orphanage.
- **It suits the archetype: a funny, warm or proud thing could easily happen to just this kind of person in just this job.** Sometimes the job fits them perfectly, sometimes it is the last job they should have. Both make good stories.
- **Plan the whole table together, for variety.** The two jobs of a cell are far apart from each other, and all the jobs in a row are different. **A job comes back as often as it is common in such a world:** the classics that everybody knows, and that many of the people above have, come most often, up to about thirty times, spread over very different archetypes; a less common one about ten times; an unusual one three to five times. A cook of a poorhouse is never as common as an innkeeper. No one kind of job takes over the table.
- **The word fits the person:** in the columns for women a word for a woman where the job has one ("queen", "priestess"), in the men's a word for a man.
- Merc and captive, woman and man: any job can be anybody's. No children.

The archetypes ({len(A)}):
""" + '\n'.join(f"{a}: {A[a]['who']}" for a in sorted(A)) + """

Answer with JSON lines only, one for each archetype, in the order above: mw = merc woman, mm = merc man, cw = captive woman, cm = captive man, two jobs each: {"a": "airhead", "mw": ["..", ".."], "mm": ["..", ".."], "cw": ["..", ".."], "cm": ["..", ".."]}
For an archetype that is only for one gender leave the other's keys out: """ + ', '.join(f"{a} (only {A[a]['gender']})" for a in sorted(A) if A[a]['gender'] != 'any') + '.'
def ask(b):
    f = f'{T}/{b}.json'
    if not os.path.exists(f):
        u = prompt(b); open(f'{H}/raw/jobs/{b}.txt', 'w').write(u)
        o = f'{H}/raw/jobs/{b}.out'; note = 'from the saved answer'
        if not os.path.exists(o):
            r = subprocess.run([os.path.expanduser('~/.local/bin/claude'), '-p', '--model', 'claude-opus-5-6', '--effort', 'medium', '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config'], input=u, capture_output=True, text=True, cwd=tempfile.gettempdir())
            d = json.loads(r.stdout)
            if d.get('is_error'): raise RuntimeError(d['result'][:200])
            open(o, 'w').write(d['result']); note = f"{d['usage']['output_tokens']} tokens ${d['total_cost_usd']:.2f} {d['duration_ms'] / 1000:.0f} s"
        R = {x['a']: {k: x[k] for k in KEYS if k in x} for x in (json.loads(l) for l in open(o).read().splitlines() if l.startswith('{'))}
        json.dump(R, open(f, 'w'), indent=0, ensure_ascii=False); print(b, len(R), 'rows', note, flush=True)
    return json.load(open(f))
def check(b, R):
    J = Counter(j.lower() for r in R.values() for k in r for j in r[k]); bad = [a for a in A if a not in R or sorted(R[a]) != sorted(keys(a)) or any(len(v) != 2 for v in R[a].values())]
    twice = [a for a, r in R.items() if max(Counter(j.lower() for v in r.values() for j in v).values()) > 1]
    print(f"{b}: {sum(J.values())} jobs, {len(J)} different; used most: {J.most_common(12)}; once: {sum(v == 1 for v in J.values())}; over 30: {[j for j, v in J.items() if v > 30]}; rows missing or wrong: {bad}; a job twice in a row: {len(twice)} {twice[:6]}; over 4 words: {[j for j in J if len(j.split()) > 4][:6]}")
if __name__ == '__main__':
    B = [x for x in sys.argv[1:] if x[0] != '-'] or list(BG)
    def safe(b):
        for k in range(3):
            try: return ask(b)
            except Exception as x: print(b, 'failed', k, str(x)[:200], flush=True)
    with ThreadPoolExecutor(4) as ex: R = dict(zip(B, ex.map(safe, B)))
    print('not written:', [b for b in B if not R[b]]); B = [b for b in B if R[b]]
    if '--keep' in sys.argv:
        os.makedirs(H + '/table/jobs', exist_ok=True); [json.dump(R[b], open(f'{H}/table/jobs/{b}.json', 'w'), indent=0, ensure_ascii=False) for b in B]
    for b in B: check(b, R[b])
    print('ALL DONE', len(B))
