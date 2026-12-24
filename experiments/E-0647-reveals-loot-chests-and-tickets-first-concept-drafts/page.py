# Builds the page of round 1 in raw/page/ from raw/pics: index.html and one jpg a picture
import os
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); O = f'{H}/raw/page'; os.makedirs(O, exist_ok=True)
IDEAS = [('a1-veiled', 'a2-veiled-open', 'A. Under a cover', 'Hooded Stranger, Covered Cage, Wrapped Relic. You pull the cover off.'),
 ('b1-letters', 'b2-letters-open', 'B. Sealed papers', 'Letter of Introduction, Arrest Warrant, Relic Map. You break the seal.'),
 ('c1-keys', 'c2-keys-open', 'C. Keys', 'Inn Key, Cell Key, Vault Key. You open the door.'),
 ('d1-fate', 'd2-fate-open', 'D. Fate cards', 'The Wanderer, The Prisoner, The Relic. You turn the card.')]
MOM = [('First', [('m7-recruit', 'A recruit, hire or dismiss'), ('m8-captive', 'A captive, keep or let go'), ('m9-relic', 'A relic and its powers'), ('m4-chest-waits', 'A treasure chest, waiting'), ('m5-chest-opens', 'The chest opens'), ('m6-chest-inside', 'What was inside')]),
 ('Then', [('m2-haul', 'The haul when a squad comes home'), ('m3-chests', 'The five chests, one to five stars')]),
 ('Later', [('m10-legend', 'A five-star recruit'), ('m1-find', 'Loot found on a quest')])]
def pic(k, cap):
    Image.open(f'{H}/raw/pics/d1-{k}.png').convert('RGB').save(f'{O}/{k}.jpg', quality=88)
    return f'<figure><a href="{k}.jpg"><img src="{k}.jpg" alt="{cap}" loading="lazy" width="1672" height="941"></a><figcaption>{cap}</figcaption></figure>'
ideas = ''.join(f'<section class="idea"><h3>{t}</h3><p>{d}</p><div class="two">{pic(a, "Waiting")}{pic(b, "Opening")}</div></section>' for a, b, t, d in IDEAS)
mom = ''.join(f'<section><h3>{t}</h3><div class="two">{"".join(pic(k, c) for k, c in L)}</div></section>' for t, L in MOM)
open(f'{O}/index.html', 'w').write(f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Loot and reveals drafts</title>
<meta name="claude:search" content="Eighteen rough concept pictures for a fantasy mercenary game: four ideas for a sealed recruit, captive or relic, each waiting and being opened, and ten moments of getting loot such as treasure chests, a new recruit and a haul from a quest. A picture gallery on a dark page.">
<style>
:root{{color-scheme:dark}}*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:#17120d;color:#f1e6cf;font:17px/1.5 Georgia,'Times New Roman',serif}}
main{{max-width:1500px;margin:auto;padding:28px 20px 60px}}
h1{{font-size:38px;line-height:1.1;margin:0 0 20px}}h2{{font-size:29px;margin:52px 0 6px;color:#f0c566}}h3{{font-size:22px;margin:30px 0 2px}}p{{margin:0 0 12px;color:#d6c7a6}}
.two{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,560px),1fr));gap:18px}}
figure{{margin:0}}img{{display:block;width:100%;height:auto;border-radius:6px}}figcaption{{padding:7px 2px 0;color:#d6c7a6}}
nav{{display:flex;gap:20px}}a{{color:#f0c566}}
</style></head><body><main>
<h1>Loot and reveals: first drafts</h1><nav><a href="#ideas">What a ticket becomes</a><a href="#moments">The moments</a></nav>
<h2 id="ideas">What a ticket becomes</h2>{ideas}
<h2 id="moments">The moments, in the order I would do them</h2>{mom}
</main></body></html>''')
