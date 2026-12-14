#!/usr/bin/env python3
"""E-0528 part B: 3 paired answers a kind (same input; grok-4.3 at the game's effort vs grok-4.7 at its lowest), shuffled A/B, read blind by
a fresh Haiku. Writes samples.md, key.json, blind.json."""
import json, os, random, subprocess
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(H, 'raw')
P = json.load(open(os.path.join(R, 'prompts.json')))
GAME = {'chat': 'none', 'look': 'default'}  # chat: what the game sends grok-4.3 (point 1546); look: the game sends low, not run under the cap, so default (it reasons)
rnd = random.Random(528); key, reads, md = {}, [], ['# E-0528 part B: paired samples (same input, both models)\n']
def ans(kind, model, eff, seed):
    f = os.path.join(R, f'{kind}-{model}-{eff}-{seed}.txt')
    t = open(f).read() if os.path.exists(f) else ''
    try: return json.dumps(json.loads(t), indent=1, ensure_ascii=False)
    except Exception: return t
for kind in ['chat', 'look']:  # the designer's scope: Grok writes only the chat and the unit-art look
    md.append(f'\n## {kind}\n')
    for seed in [1, 2, 3]:
        a43, a47 = ans(kind, 'grok-4.3', GAME[kind], seed), ans(kind, 'grok-4.7', 'minimal', seed)
        if not a43 or not a47: continue
        item = next(x for x in P[kind] if x['seed'] == seed); pr = item['prompt']
        flip = rnd.random() < 0.5; A, B = (a47, a43) if flip else (a43, a47)
        pid = f'{kind}-{seed}'; key[pid] = {'A': 'grok-4.7' if flip else 'grok-4.3', 'B': 'grok-4.3' if flip else 'grok-4.7'}
        md += [f'### {kind}, seed {seed}\n', f'**grok-4.3 ({GAME[kind]})**\n\n```json\n{a43[:2500]}\n```\n', f'**grok-4.7 (minimal)**\n\n```json\n{a47[:2500]}\n```\n']
        q = (f"Two AI answers to the same request from a fantasy mercenary game. The request's instructions:\n\n<system>\n{pr['system']}\n</system>\n<user>\n{pr['user']}\n</user>\n\n"
             f"<answer A>\n{A}\n</answer A>\n\n<answer B>\n{B}\n</answer B>\n\nWhich answer reads more natural to a player and follows the instructions better? "
             "Reply with exactly one line: A or B, then a colon, then one short reason.")
        r = subprocess.run(['claude', '-p', '--model', 'haiku', '--', q], capture_output=True, text=True, stdin=subprocess.DEVNULL, timeout=300)
        line = r.stdout.strip().split('\n')[0]; pick = line[:1].upper()
        reads.append({'pair': pid, 'pick': pick, 'model': key[pid].get(pick, '?'), 'why': line}); print(pid, pick, key[pid].get(pick), '|', line[:160])
json.dump(key, open(os.path.join(H, 'key.json'), 'w'), indent=1)
json.dump(reads, open(os.path.join(H, 'blind.json'), 'w'), indent=1)
open(os.path.join(H, 'samples.md'), 'w').write('\n'.join(md))
from collections import Counter; print(Counter(r['model'] for r in reads))
