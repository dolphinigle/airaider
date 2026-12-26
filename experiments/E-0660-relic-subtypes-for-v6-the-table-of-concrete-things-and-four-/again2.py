"""Second drawing of the icons that read as another thing: python3 again2.py deal | keep
deal: raw/icons/misread.txt -> Opus writes each a look that shows how the thing works (raw/table and table.json change), the old icon goes to raw/icons/before/, new sheets ic-601 on
keep: after draw, cut and look: Haiku sees old and new side by side with the type only, and the clearer one stays in raw/icons/ (choice.json)"""
import json, os, re, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
os.chdir(os.path.dirname(os.path.abspath(__file__))); import icons; T = icons.T; O = icons.O; B = f'{O}/before'; os.makedirs(B, exist_ok=True)
def write(g):
    p = '''Icons of relics in a fantasy game, drawn from a short look, one object each. A viewer who was not told what these are took each for another thing. Write each a new look, so that its outline and its working parts show at once what it is.
- Keep the same relic: its material, its colours, its special mark. It must still fit its story.
- Open with the plain name of the thing and its true shape and size. Then the parts that make it work, and how it stands, lies or hangs when it is used: a whetstone with a knife laid across it, chalk with the line it has just drawn, a skipping rope with both its handles and the rope in one wide loop, an empty glove lying flat.
- A second small thing that shows its use is welcome when it touches the relic. No people, no hands. No letters or numbers. All one joined piece; nothing floating loose.
- 25 to 45 words, one or two plain sentences.
Answer one line for each, in the same order, and nothing else: id | look

Each as: id | type | name | story | old look | what went wrong
''' + '\n'.join(f'{i} | {T[i][3]} | {T[i][4]} | {T[i][5]} | {T[i][6]} | {w}' for i, w in g)
    return subprocess.run(['/home/irvan/.local/bin/claude', '-p', '--model', 'opus', '--effort', 'medium', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--system-prompt', 'You brief an icon painter for a finished fantasy game. You write plain, exact English.'], input=p, capture_output=True, text=True, timeout=400).stdout
if sys.argv[1] == 'deal':
    W = dict(l.strip().split(' | ', 1) for l in open(f'{O}/misread.txt') if ' | ' in l); L = list(W.items()); n = max(1, -(-len(L) // 25))
    with ThreadPoolExecutor(8) as ex: o = '\n'.join(ex.map(write, [L[k::n] for k in range(n)]))
    new = {p[0].strip(): p[1].strip() for p in (l.split(' | ') for l in o.splitlines()) if len(p) == 2 and p[0].strip() in W}
    for i, look in new.items():
        k, s, q = i.rsplit('-', 2); f = f'raw/table/{k}.txt'; X = open(f).read().split('\n'); j = (int(s) - 2) * 8 + int(q) - 1; p = X[j].split(' | '); assert len(p) == 5 and p[2] == T[i][4], i
        p[4] = look; X[j] = ' | '.join(p); open(f, 'w').write('\n'.join(X)); T[i][6] = look; shutil.copy(f'{O}/{i}.png', f'{B}/{i}.png')
    subprocess.run(['python3', 'table.py', 'page']); shutil.copy('raw/page/table.json', 'table.json')
    L = list(new); L += [i for i in ('constitution-3-1', 'smithy-4-1', 'pasture-4-1') if i not in L][:-len(L) % 4]; [shutil.copy(f'{O}/{i}.png', f'{B}/{i}.png') for i in L if not os.path.exists(f'{B}/{i}.png')]
    S = json.load(open('icons.json')); a = max(600, *(int(k[3:]) for k in S)) + 1; N = icons.deal(L, a); S.update({f'ic-{a + n}': s for n, s in enumerate(N)}); json.dump(S, open('icons.json', 'w'), indent=0); icons.write(); print(len(new), 'of', len(W), 'looks written;', len(N), f'sheets, ic-{a} to ic-{a + len(N) - 1}')
if sys.argv[1] == 'keep':
    from PIL import Image; import random; r = random.Random(3); C = json.load(open(f'{O}/choice.json')) if os.path.exists(f'{O}/choice.json') else {}
    L = [f[:-4] for f in sorted(os.listdir(B)) if f[:-4] not in C]
    def pick(i):
        flip = r.random() < .5; fs = [f'{B}/{i}.png', f'{O}/{i}.png']; fs = fs[::-1] if flip else fs; b = Image.new('RGB', (700, 350), (243, 234, 214))
        for n, f in enumerate(fs): p = Image.open(f); p.thumbnail((320, 320), Image.LANCZOS); b.paste(p, (n * 350 + 15 + (320 - p.width) // 2, 15 + (320 - p.height) // 2), p)
        b.save(f'{O}/ch-{i}.png'); o = icons.haiku(f'Two icons, left and right, both meant to be: {T[i][3]}. Which one would a player know at a glance as that thing, whole and well drawn? Answer with one word: left or right.', [f'ch-{i}.png']).lower(); os.remove(f'{O}/ch-{i}.png')
        w = 'left' if 'left' in o and 'right' not in o else 'right' if 'right' in o and 'left' not in o else '?'; return i, 'new' if w == '?' else ['old', 'new'][(w == 'right') != flip]
    with ThreadPoolExecutor(6) as ex:
        for i, w in ex.map(pick, L):
            C[i] = w; os.makedirs(f'{O}/after', exist_ok=True); shutil.copy(f'{O}/{i}.png', f'{O}/after/{i}.png')
            if w == 'old': shutil.copy(f'{B}/{i}.png', f'{O}/{i}.png')
    json.dump(C, open(f'{O}/choice.json', 'w'), indent=0); print(len(L), 'compared; the new one stays for', sum(C[i] == 'new' for i in L))
