"""The job table (the designer, 2026-12-30: "start with a table ... what the two jobs should be so that its varied"): for each archetype, background, gender, merc or captive, TWO jobs.
One call plans one whole background, 1,260 jobs side by side (tables.md rule 6); the jobs of the unit table's people are its inspiration. python3 jobs.py Soldier Cook ... -> table/jobs/<Background>.json; --show prints the counts"""
import json, os, re, subprocess, sys, tempfile
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from write import people
from pilot3 import A, BG
H = os.path.dirname(os.path.abspath(__file__)); T = H + '/table/jobs'; os.makedirs(T, exist_ok=True); os.makedirs(H + '/raw/jobs', exist_ok=True)
FOLK = r"^(Nordic|Slavic|European|Roman|Mediterranean|Desert|Island|Indian|Tribal|Japanese|Chinese|Korean|Elf|Orc|Wolfkin|Catkin|Dragonkin|Arab|African|Persian|Egyptian|Greek|Viking|Celtic|Mongol|Steppe)\s+"
KEYS = {'mw': ('merc', 'woman'), 'mm': ('merc', 'man'), 'cw': ('captive', 'woman'), 'cm': ('captive', 'man')}
def cast(b): return [w for w, _ in Counter(re.sub(FOLK, '', p['who']).lower() for p in people() if p['bg'] == b).most_common()]
def keys(a): return [k for k, (_, g) in KEYS.items() if A[a]['gender'] in ('any', g)]
def prompt(b):
    return f"""You plan a table for a fantasy game about a mercenary company. Every person in it has a background, one word for what they did in life, and an archetype, the kind of person they are. For each combination a writer will later write two short background stories, each about one particular thing that happened to the person in an old job. **Your table says which two jobs.** Nothing else is written now.

The background is **{b}**: {BG[b][0]} It covers: {BG[b][1]}, and jobs like them.
The game's other backgrounds have jobs of their own, so stay out of theirs: {'; '.join(f'{x} ({BG[x][1]})' for x in BG if x != b)}.

The people of this background in the game's own table of characters (their titles; take the job and leave out the person, the weapon and the animal: "one-eyed butcher" is a butcher):
{', '.join(cast(b))}.

How to choose:
- **A job is what somebody answers when asked what they do: "city guard", "army scout", "innkeeper", "ship's cook".** One to three plain, everyday words; a player who hears only the job can picture somebody doing it.
- **Not too particular.** A job is its own only when the life is another one: a ship's cook lives otherwise than a palace cook, and a bodyguard otherwise than a night watchman. But a guard of a museum, of a bank and of a cheese cellar are all just a guard, and the keepers of a forest inn and of a mountain inn are both innkeepers. The story writer will think of the particular place later.
- **Start from the jobs of the people above: every real job among them is used.** Then add those that are missing and that a player would look for in a fantasy world, only where they give clearly another kind of story. Nothing odd, nothing modern, no school and no orphanage.
- **It suits the archetype: a funny, warm or proud thing could easily happen to just this kind of person in just this job.** Sometimes the job fits them perfectly, sometimes it is the last job they should have. Both make good stories.
- **Plan the whole table together, for variety.** The two jobs of a cell are far apart from each other, and all the jobs in a row are different. A good job comes back often, up to about fifteen times, spread over very different archetypes; an unusual one a few times. No one kind of job (guards, innkeepers) takes over the table.
- Merc and captive, woman and man: any job can be anybody's. No children.

The archetypes ({len(A)}):
""" + '\n'.join(f"{a}: {A[a]['who']}" for a in sorted(A)) + """

Answer with JSON lines only, one for each archetype, in the order above: mw = merc woman, mm = merc man, cw = captive woman, cm = captive man, two jobs each: {"a": "airhead", "mw": ["..", ".."], "mm": ["..", ".."], "cw": ["..", ".."], "cm": ["..", ".."]}
For an archetype that is only for one gender leave the other's keys out: """ + ', '.join(f"{a} (only {A[a]['gender']})" for a in sorted(A) if A[a]['gender'] != 'any') + '.'
def ask(b):
    f = f'{T}/{b}.json'
    if not os.path.exists(f):
        u = prompt(b); open(f'{H}/raw/jobs/{b}.txt', 'w').write(u)
        r = subprocess.run([os.path.expanduser('~/.local/bin/claude'), '-p', '--model', 'claude-opus-5-6', '--effort', 'medium', '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config'], input=u, capture_output=True, text=True, cwd=tempfile.gettempdir())
        d = json.loads(r.stdout); open(f'{H}/raw/jobs/{b}.out', 'w').write(d['result'])
        R = {x['a']: {k: x[k] for k in KEYS if k in x} for x in (json.loads(l) for l in d['result'].splitlines() if l.startswith('{'))}
        json.dump(R, open(f, 'w'), indent=0, ensure_ascii=False); print(b, len(R), 'rows', d['usage']['output_tokens'], 'tokens', f"${d['total_cost_usd']:.2f}", f"{d['duration_ms'] / 1000:.0f} s", flush=True)
    return json.load(open(f))
def check(b, R):
    J = Counter(j.lower() for r in R.values() for k in r for j in r[k]); bad = [a for a in A if a not in R or sorted(R[a]) != sorted(keys(a)) or any(len(v) != 2 for v in R[a].values())]
    twice = [a for a, r in R.items() if max(Counter(j.lower() for v in r.values() for j in v).values()) > 1]
    print(f"{b}: {sum(J.values())} jobs, {len(J)} different; used most: {J.most_common(12)}; once: {sum(v == 1 for v in J.values())}; over 15: {sum(v > 15 for v in J.values())}; rows missing or wrong: {bad}; a job twice in a row: {len(twice)} {twice[:6]}; over 4 words: {[j for j in J if len(j.split()) > 4][:6]}")
if __name__ == '__main__':
    B = [x for x in sys.argv[1:] if x[0] != '-']
    with ThreadPoolExecutor(4) as ex: R = dict(zip(B, ex.map(ask, B)))
    for b in B: check(b, R[b])
