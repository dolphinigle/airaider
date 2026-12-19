"""Render the three matched pt 1797 arms. Preserve the paused pilot files."""
from pathlib import Path
import json
here=Path(__file__).resolve().parent
old=next(here.parent.glob('E-0578-*'))
flat=json.loads(next(here.parent.glob('E-0571-*/prompts.json')).read_text())[0].splitlines()[2]
sprite=json.loads((here.parents[1]/'v5/src/unitart/sprite-prompt.json').read_text())
out=here/'raw'/'pt1797'
for style in ['shaded','flat','woodcut']:
    (out/'prompts'/style).mkdir(parents=True,exist_ok=True)
    (out/style/'sheets').mkdir(parents=True,exist_ok=True)
    for i in range(1,7):
        creature=i>3
        lines=(old/'prompts'/f'sheet{i}.txt').read_text().splitlines()
        assert lines[7].startswith('2 Idle B.')
        lines[7]='2 Idle B. '+sprite['idleB']
        if style=='shaded':
            shape='Chunky anime miniature. Keep the anatomy of the creature in the splash.' if creature else sprite['style']['proportions']
            treatment=shape+' '+sprite['style']['rendering']
        elif style=='flat':
            treatment=flat.replace('hands and feet','hands and bare feet') if i==2 else flat
            if creature:
                treatment=('Mini anime game creature sprites, heroic proportions, long articulated limbs, distinct joints and sharply defined features. Keep the creature anatomy of the splash. '+flat[flat.index('Crisp'):])
        else:
            proportion=('Powerful adult anatomy about four heads tall with long limbs, angular cheekbones and fierce sunken eyes.' if not creature else 'Keep the full creature anatomy. Sharp joints, elongated limbs and serrated shapes.')
            treatment=('Dark fantasy woodcut game sprites. '+proportion+' Stark carved shapes, deep near-black shadow masses, sharp wedges of light and a few broad parallel cuts in the shadows. Weathered ivory highlights, limited blocks of the original local colors, bold jagged silhouettes. Broad marks visible at small size, clean edges.')
        assert lines[4].startswith('Exaggerated') and lines[-1].startswith('Background:')
        lines[4]=treatment
        (out/'prompts'/style/f'{i}.txt').write_text('\n'.join(lines))
