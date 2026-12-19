"""Only line five changes from the six E-0578 enemy prompts."""
from pathlib import Path
import json
here=Path(__file__).resolve().parent
old=next(here.parent.glob('E-0578-*'))
flat=json.loads(next(here.parent.glob('E-0571-*/prompts.json')).read_text())[0].splitlines()[2]
for style in ['flat','woodcut']:
    (here/'prompts'/style).mkdir(parents=True,exist_ok=True)
    (here/'raw'/style/'sheets').mkdir(parents=True,exist_ok=True)
    for i in range(1,7):
        creature=i>3
        lines=(old/'prompts'/f'sheet{i}.txt').read_text().splitlines()
        if style=='flat':
            treatment=flat.replace('hands and feet','hands and bare feet') if i==2 else flat
            if creature:
                treatment=('Mini anime game creature sprites, heroic proportions, long articulated limbs, distinct joints and sharply defined features. Keep the creature anatomy of the splash. '+flat[flat.index('Crisp'):])
        else:
            proportion=('Powerful adult anatomy about four heads tall with long limbs, angular cheekbones and fierce sunken eyes.' if not creature else 'Keep the full creature anatomy. Sharp joints, elongated limbs and serrated shapes.')
            treatment=('Dark fantasy woodcut game sprites. '+proportion+' Stark carved shapes, deep near-black shadow masses, sharp wedges of light and a few broad parallel cuts in the shadows. Weathered ivory highlights, limited blocks of the original local colors, bold jagged silhouettes. Broad marks visible at small size, clean edges.')
        assert lines[4].startswith('Exaggerated') and lines[-1].startswith('Background:')
        lines[4]=treatment
        (here/'prompts'/style/f'{i}.txt').write_text('\n'.join(lines))
