#!/usr/bin/env python3
"""E-0787: kinds told from name and description alone (Opus, low, no picture).
kinds.py food     food, drink and their vessels among the prizes and helps -> food.json (bulk.py shown(): three quarters of today's size)
kinds.py near N   a trial: can the text tell "a small thing drawn as if seen from near" on the designer's 24? N-th answer"""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import bulk as B, size as S

SYSTEM = 'You sort things of a fantasy game by their description. Answer only with the numbers asked for.'


def ask(text):
    env = {k: v for k, v in os.environ.items() if k not in ('ANTHROPIC_API_KEY', 'OPENAI_API_KEY') and not k.startswith('CLAUDE')} | {'DISABLE_PROMPT_CACHING': '1'}
    done = json.loads(subprocess.run(['nice', '/home/irvan/.local/bin/claude', '-p', '--model', 'claude-opus-5-6', '--effort', 'low', '--system-prompt', SYSTEM, '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config'],
                                     input=text, capture_output=True, text=True, timeout=900, env=env, cwd='/tmp').stdout)
    print('usd', round(done['total_cost_usd'], 3), done['usage']['output_tokens'], 'out', flush=True); return [int(one) for one in ''.join(c if c.isdigit() else ' ' for c in done['result']).split()]


lines = lambda some: '\n'.join(f'{n}. {one["name"]}: {one["concept"]}' for n, one in enumerate(some, 1))
FOOD = """Each line is a thing that stands at the roadside. Which are FOOD or DRINK for people, or a VESSEL, tray, grill or stove with food or drink in it or on it: a pot of coffee, a pan of mushrooms, a cake, a barrel of beer, a basket of fruit, a kettle of soup? The food, the drink or its vessel must be the whole thing one sees.
Not: a bath, a spring or a well; medicine and ointment; a living plant or tree; a cart, a stall, a room or a machine; a statue, a person or an animal with food; something only shaped like food.
Answer with their numbers only, with commas.

"""
NEAR = """Each line is a thing that stands on a road in a game, drawn at least as large as a person. Which are in life SMALL things (a person could lift or carry them, or they reach no higher than the knee), so that they must have been drawn as if seen from near?
Answer with their numbers only, with commas.

"""

if __name__ == '__main__':
    every = [one for one in B.rows() if one['is'] != 'person']
    if sys.argv[1] == 'food':
        some = [one for one in every if one['is'] == 'thing' and S.group(one['is'], one['holds']) in ('help', 'prize')]
        parts = [some[at:at + 400] for at in range(0, len(some), 400)]; print(len(some), 'asked')
        with ThreadPoolExecutor(3) as pool: said = list(pool.map(lambda part: [part[n - 1] for n in ask(FOOD + lines(part)) if 0 < n <= len(part)], parts))
        food = [one for part in said for one in part]; (B.HERE / 'food.json').write_text(json.dumps({one['id']: one['name'] for one in food}, indent=0) + '\n'); print(len(food), 'food')
    else:
        by = {one['id']: one for one in every}; some = [by[id] for ids in B.ASKED.values() for id in ids]
        small = {0, 5, 7, 8, 9, 10, 11, 13, 14, 23}; said = {n - 1 for n in ask(NEAR + lines(some))}
        print('said small', [some[n]['name'] for n in sorted(said)]); print('right', sum((n in said) == (n in small) for n in range(24)), 'of 24; without the food', sum((n in said) == (n in small) for n in range(24) if not 7 <= n <= 11), 'of 19')
