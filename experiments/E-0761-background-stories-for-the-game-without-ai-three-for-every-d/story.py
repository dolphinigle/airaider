"""The writer in the agreed shape (the designer, 2026-12-30): one story for each (archetype, background, gender, merc / captive), 3 each; the writer decides the job.
merc: past + why they look for a new company. captive: past + a separate line, how they were captured (shown only when somebody else caught them).
python3 story.py RUN Background merc|captive [--calls 0,1] -> raw/RUN/<Background>-<kind>-<n>.json; one call = five archetypes, both genders, 30 stories"""
import argparse, json, os, random, subprocess, sys, tempfile
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from write import rules
from pilot3 import A, BG
H = os.path.dirname(os.path.abspath(__file__)); PER = 10
def groups(b):
    """pairs (archetype, gender), both genders of an archetype side by side"""
    N = sorted(A); random.Random(b).shuffle(N)
    return [(a, g) for a in N for g in ('woman', 'man') if A[a]['gender'] in ('any', g)]
def prompt(b, kind, n):
    L = groups(b)[n * PER:n * PER + PER]; cap = kind == 'captive'
    end = """- **captured** is a separate line, one sentence of 10 to 25 words: how somebody caught them or how they came to be sold. It grows out of the story or out of the kind of person they are. The game shows it only sometimes, so the story is whole without it. Never say who holds them now, and never mention the player's company. All 30 are different: not always a debt, not always raiders.""" if cap else """- **end** is the last sentence of the story, 10 to 25 words: why they are now looking for a new company of mercenaries to join. It grows out of the story or out of the kind of person they are, so that it could not be moved to somebody else. They have not met the player's company yet: say nothing of it, nor of where they are found. All 30 are different: not always sent away, not always the money."""
    u = f"""In a fantasy game about a mercenary company, a person's page ends with a short background story, told as a game wiki would: everyday words, only facts. Before it stands one sentence that is already written and says who they are, such as "Jasper is an eager Slavic apprentice ranger who studies every track and never complains of the rain." Your story follows it. You do not know that sentence, so say nothing about their looks, people or present skills.

Write stories for {'captives' if cap else 'free people who will join the company'}, all of one background, **{b}**: {BG[b][0]} It covers: {BG[b][1]}, and jobs like them. The other backgrounds of the game have their own jobs, so stay out of theirs: {', '.join(x for x in BG if x != b)}.

For each person below write 3 stories, a, b and c: three different lives.
- **First think of the story, then give it the job it needs.** The style is that exact job, one to four plain words a player knows, such as "city guard" for a Soldier. All {len(L) * 3} here have different jobs, from the common to the unusual.
- **past** says the job plainly near its start, as something that is over ("In the past she was a city guard at a small harbour", "He used to cook for a ship's crew"), in a different way each time. Then **one particular thing that happened in that job, easy to picture, and what came of it.** It could only have happened to somebody with that job, and it went as it did because they are that kind of person. Show it in what they did; never name the kind of person or describe the character. A player should be able to retell it and smile. Two or three short sentences, 25 to 45 words.
{end}
- Write "he" or "she" as given. Never a name for them: the page has it. The woman and the man of the same kind get different stories. No husband, wife, lover, child, brother or sister; no ages, no scars; nothing grim.

""" + '\n'.join(f"{i + 1}. {a}, a {g}: {A[a]['who']}" for i, (a, g) in enumerate(L)) + f'\n\nJSON lines only, one a story: {{"n": 1, "s": "a", "style": "city guard", "past": "..", "{"captured" if cap else "end"}": ".."}}'
    return u, L
def ask(run, b, kind, n):
    f = f'{H}/raw/{run}/{b}-{kind}-{n:02d}.json'
    if not os.path.exists(f):
        os.makedirs(os.path.dirname(f), exist_ok=True); u, L = prompt(b, kind, n)
        r = subprocess.run([os.path.expanduser('~/.local/bin/claude'), '-p', '--model', 'claude-opus-5-6', '--effort', 'medium', '--system-prompt', 'You write the background stories of a fantasy game. The rules of good writing in it, from its designer:\n\n' + rules(), '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config'], input=u, capture_output=True, text=True, cwd=tempfile.gettempdir())
        d = json.loads(r.stdout); R = [json.loads(l) for l in d['result'].splitlines() if l.startswith('{')]
        for x in R: x['archetype'], x['gender'] = L[x['n'] - 1]
        json.dump(R, open(f, 'w'), indent=1, ensure_ascii=False); open(f[:-5] + '.txt', 'w').write(u); print(b, kind, n, len(R), 'stories', d['usage']['output_tokens'], 'tokens', f"${d['total_cost_usd']:.2f}", f"{d['duration_ms'] / 1000:.0f} s", file=sys.stderr)
    return json.load(open(f))
if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('run'); a.add_argument('bg'); a.add_argument('kind'); a.add_argument('--calls', default='0'); a = a.parse_args()
    with ThreadPoolExecutor(2) as ex: R = [x for y in ex.map(lambda n: ask(a.run, a.bg, a.kind, int(n)), a.calls.split(',')) for x in y]
    print(a.bg, a.kind, len({x['style'].lower() for x in R}), 'jobs in', len(R)); [print(f"{x['archetype']}, {x['gender']} ({x['style']}) {x['past']} || {x.get('end') or x.get('captured')}") for x in R]
