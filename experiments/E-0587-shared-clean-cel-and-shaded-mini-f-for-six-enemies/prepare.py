"""Build matched enemy prompts from the original concepts and merc trials."""
import json
import re
from pathlib import Path

here = Path(__file__).resolve().parent
old = next(here.parent.glob('E-0578-*/prompts'))
shared = here.parents[1] / 'v5/src/unitart'
cel = '\n'.join(json.loads((shared / 'illustration-style.json').read_text()).values())
assert cel in next(here.parent.glob('E-0585-*/prompts/01N.txt')).read_text()
sprite = json.loads((shared / 'sprite-prompt.json').read_text())
mini = next(here.parent.glob('E-0586-*/prompts/01F.txt')).read_text().splitlines()[2]
render = sprite['style']['rendering']
assert mini.endswith(render) and mini.startswith('Super-deformed')
for n in range(1, 7):
    splash = (old / f'splash{n}.txt').read_text()
    scene, count = re.subn('^Style: .+$', cel, splash, flags=re.M)
    assert count == 1 and scene.splitlines()[-1].startswith('Background:')
    (here / 'prompts' / f'splash{n}.txt').write_text(scene)
    poses = (old / f'sheet{n}.txt').read_text().splitlines()
    assert poses[4].startswith('Exaggerated') and poses[7].startswith('2 Idle B.')
    poses[4] = mini if n <= 3 else 'Super-deformed anime miniatures. Keep the anatomy of the creature in the splash. ' + render
    poses[7] = '2 Idle B. ' + sprite['idleB']
    assert poses[-1].startswith('Background:') and len(poses) == 22
    (here / 'prompts' / f'sheet{n}.txt').write_text('\n'.join(poses))
