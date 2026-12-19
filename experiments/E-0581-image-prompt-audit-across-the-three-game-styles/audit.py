"""Read-only prompt census and checks. No image or model calls."""
from collections import Counter
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

root = Path(__file__).resolve().parents[2]


def run(number):
    return next((root / 'experiments').glob(f'E-{number:04}-*'))


def style(name):
    return json.loads((root / 'v5/src/unitart' / name).read_text())


# E-0003 and E-0421 are text AI tests. Count signals, not failures.
files = subprocess.check_output(['git', 'ls-files', '-z', 'experiments/*/prompts/*.txt'], cwd=root)
groups, signals = Counter(), Counter()
for name in files.decode().split('\0'):
    if not name:
        continue
    group = Path(name).parts[1][:6]
    if group in {'E-0003', 'E-0421'}:
        continue
    text = (root / name).read_text().lower()
    groups[group] += 1
    for cue in ('flat color blocks', 'style reference', 'hand-inked', 'one flat cut-paper shadow'):
        signals[cue] += cue in text
print('Historical snapshots', sum(groups.values()), 'experiments', len(groups), dict(signals))

# Use the actual event writer in a temporary mirror. Never overwrite pilot files.
clean = '\n'.join(style('illustration-style.json').values())
with tempfile.TemporaryDirectory() as temp:
    mirror = Path(temp) / 'experiments' / 'event'
    mirror.mkdir(parents=True)
    (mirror / 'prompts').mkdir()
    (Path(temp) / 'v5').symlink_to(root / 'v5')
    for f in ('prompts.py', 'art_pilot.py', 'table_pics.py'):
        shutil.copy(run(553) / f, mirror)
    for f in ('places.jsonl', 'table', 'out', 'out-thralls', 'deals.jsonl', 'deals-gifts.jsonl'):
        (mirror / f).symlink_to(run(553) / f)
    subprocess.run([sys.executable, 'table_pics.py', 't'], cwd=mirror, check=True, stdout=subprocess.DEVNULL)
    events = [p.read_text() for p in (mirror / 'prompts').glob('*.txt')]
    assert events and all(p.count(clean) == 1 for p in events)
    print('Events', len(events), 'full beastfolk glossary', sum('Wolfkin and catfolk men' in p for p in events),
          'animal-only with figure wording', sum('No people in the picture' in p and 'depth behind the figures' in p for p in events))

    # Regenerate enemy prompts in isolation. The archived E-0578 draws used earlier wording.
    for number in (560, 570):
        (mirror.parent / run(number).name).symlink_to(run(number))
    shutil.copy(run(578) / 'build.py', mirror)
    subprocess.run([sys.executable, 'build.py'], cwd=mirror, check=True)
    for i in range(1, 7):
        splash = (mirror / 'prompts' / f'splash{i}.txt').read_text()
        assert splash.count(clean) == 1 and 'no portraits' in splash
        assert splash.splitlines()[-1].startswith('Background: a fully opaque image')
        assert 'Setting: ' in splash.replace(clean, '')

sprite = style('sprite-prompt.json')
for i in range(1, 7):
    variants = []
    for treatment in ('shaded', 'flat', 'woodcut'):
        lines = (run(579) / 'raw/pt1797/prompts' / treatment / f'{i}.txt').read_text().splitlines()
        assert lines[7] == '2 Idle B. ' + sprite['idleB']
        assert lines[-1].startswith('Background:') and '#FF00FF' in lines[-1]
        if treatment == 'shaded':
            assert sprite['style']['rendering'] in lines[4]
            assert ('2.5 heads' in lines[4]) == (i <= 3)
        variants.append(lines.pop(4))
        if treatment == 'shaded':
            fixed = lines
        assert lines == fixed
    assert len(set(variants)) == 3
print('6 enemy splashes and 18 matched enemy prompts checked')
