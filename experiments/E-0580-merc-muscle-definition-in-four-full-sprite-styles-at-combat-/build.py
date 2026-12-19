from pathlib import Path
import json, re
here = Path(__file__).resolve().parent
early = next(here.parent.glob('E-0041-*/prompt.mjs')).read_text()
cel,ink = (re.search('export const '+key+' = `([^`]+)`',early).group(1) for key in ('STYLE','RENDER_C'))
base = json.loads(next(here.parent.glob('E-0570-*/prompts.json')).read_text())
for n in (1,2,4,5):
    if n==1: body='His broad chest, shoulders and strong arms are fully furred. Follow the curved muscle masses with the grain of the fur under the harness.'
    if n==2: body='His lean athletic chest, shoulders and defined arms are covered in spotted cheetah fur. Keep the spots following the muscle contours.'
    if n==4: body='The visible shoulder and powerful arms have rounded muscle masses. Under the draped shirt keep the depth of his broad chest and sturdy midsection.'
    if n==5: body="Keep his heavyset build, strong upper arms and full round cream-scaled belly. Model the shoulder muscles and weight of the torso beneath the robe. His scales follow the curves of his body."
    styles={
      'B':'Chunky anime miniatures of a handsome grown man. Super-deformed, 2.5 heads tall, expressive mature face, broad compact torso, oversized hands, boots and tools. Strong dark contours, rounded forms. Sculpt the shoulders, chest, biceps and forearms with two curved cel shadow bands, warm midtones and short bright highlights. Distinguish each muscle group through light and shadow.',
      'C':'Polished Japanese mobile RPG hero sprites. Handsome charismatic adult face with expressive eyes, powerful athletic silhouette about 3.75 heads tall. Give the torso room between jaw and waist. Show the slope of the neck into rounded deltoids, thick arms and the curved underside of the chest. Crisp tapered anime lines, vivid colors, glossy highlights across the muscle crowns, cool reflected color inside warm cel shadows. Broad clean shapes, luminous color and a confident mature presence.',
      'D':'Japanese mobile RPG sprites of an attractive mature hero, about 4.5 heads tall, with a strong neck, broad shoulders and the full build in the reference. Draw each sprite with the same finish and anatomical detail as the splash. '+cel.replace(' and a strong rim light on the splash',' and a crisp edge highlight on the figure')+' '+ink,
    }
    for k,line in styles.items():
        if n==5: line=line.replace("boots and tools","sandals and tools")
        parts=base[n-1].splitlines()
        assert parts[2].startswith('Exaggerated chunky')
        parts[2]=line+' '+body
        (here/'prompts').mkdir(exist_ok=True)
        (here/'prompts'/f'{k}{n}.txt').write_text('\n'.join(parts))
