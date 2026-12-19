"""Change one portrait instruction in the three approved Clean Cel controls."""
import json
from pathlib import Path
here = Path(__file__).resolve().parent
old = next(here.parent.glob('E-0585-*/prompts'))
style = '\n'.join(json.loads((here.parents[1]/'v5/src/unitart/illustration-style.json').read_text()).values())
anchor = 'Close-ups of the head and shoulders.'
turn = ' In all four portraits, keep the head level and turned 15° toward the left edge of the image, both eyes visible.'
for unit in ['01','04','05']:
    original = (old / f'{unit}N.txt').read_text()
    assert original.count(anchor)==1 and style in original
    test = original.replace(anchor,anchor+turn)
    assert test.replace(turn,'') == original and style in test
    (here/'prompts'/f'{unit}T.txt').write_text(test)
