# E-0608 (pt 1921): the Sprite style trial page: the target (the round 1 quest orc), then each unit's approved Shaded Mini F sheet beside
# its style G sheet, full sheets and play-size strips (idle, walk, wind-up, attack at 200 px). Pictures in raw/page/img (made by hand from
# raw/cuts and E-0586's cuts). Writes raw/page/index.html. Usage: python3 page.py
import os, json
here = os.path.dirname(os.path.abspath(__file__))
UNITS = [('03', 'Elf pixie-caller'), ('04', 'Nordic axe smith'), ('07', 'Wedding-dress maker')]
F_LINE = "Bold dark outlines, rounded forms, rich cel shading with layered shadows, warm midtones and bright highlights. Vibrant colors."
G_LINE = "Japanese mobile RPG anime art: bold dark outlines, sharp controlled linework, clean digital colouring, hard-edged cel shadows and small hard-edged glossy highlights. Vibrant colors."

ORC = """
<section class="unit"><h2>An orc merc in style G: the orc pirate captain</h2>
<p class="dim">A merc from the unit table (orc men, dual wield), drawn from his own splash with his own 14 poses, the finish line G. Work frames: his Salon job, pouring and toasting wine.</p>
<div class="pair">
 <figure><figcaption><b>New</b> · his sheet in style G</figcaption><button class="z" data-src="img/orcG.jpg"><img src="img/orcG.jpg" alt="Orc pirate captain, style G sheet" loading="lazy"></button>
  <img class="play" src="img/orcG-play.jpg" alt="Orc pirate captain at play size" loading="lazy"></figure>
 <figure><figcaption><b>His splash</b> (input 2) and the target orc</figcaption><div class="two"><img src="img/orc-splash.jpg" alt="His splash"><img src="img/orc-target.jpg" alt="The target orc"></div></figure>
</div></section>"""

ORCT = """
<section class="unit"><h2>An orc made like the target: sprite beside the target</h2>
<p class="dim">Style G (now the sprite style). The sheet drawn with the round 1 quest orc himself as the character reference. Left in the strip: the target, cropped from the painting; right: three of the new sprite's frames (idle, serious, wind-up) at the same height.</p>
<figure><figcaption><b>Target</b> · then the new sprite</figcaption><button class="z" data-src="img/orcT-vs-target.jpg"><img src="img/orcT-vs-target.jpg" alt="Target orc beside the new sprite frames"></button></figure>
<figure style="margin-top:14px"><figcaption><b>The full sheet</b> · 14 frames</figcaption><button class="z" data-src="img/orcT.jpg"><img src="img/orcT.jpg" alt="The new orc's sprite sheet" loading="lazy"></button></figure>
</section>"""
units = ''.join(f"""
<section class="unit"><h2>{name}</h2>
<div class="pair">
 <figure><figcaption><b>Before</b> · Shaded Mini F (accepted)</figcaption><button class="z" data-src="img/{u}F.jpg"><img src="img/{u}F.jpg" alt="{name}, Shaded Mini F sheet" loading="lazy"></button>
  <img class="play" src="img/{u}F-play.jpg" alt="{name}, F at play size" loading="lazy"></figure>
 <figure><figcaption><b>New</b> · style G, toward the orc</figcaption><button class="z" data-src="img/{u}G.jpg"><img src="img/{u}G.jpg" alt="{name}, style G sheet" loading="lazy"></button>
  <img class="play" src="img/{u}G-play.jpg" alt="{name}, G at play size" loading="lazy"></figure>
</div></section>""" for u, name in UNITS)
html = f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sprite style trial</title>
<meta name="claude:search" content="A side-by-side comparison of two sprite styles for a fantasy game's animated characters: the accepted sprite sheets and a sharper new finish, for three characters, with the target look shown first. Click a sheet to see it full size. Like an art review board.">
<link href="https://fonts.googleapis.com/css2?family=Philosopher:wght@700&family=Nunito+Sans:wght@400;700&display=swap" rel="stylesheet">
<style>
:root{{color-scheme:light dark;--bg:light-dark(#f4efe4,#111a2e);--panel:light-dark(#fffaf0,#18233c);--ink:light-dark(#1b2333,#ece6d8);--dim:light-dark(#5a6275,#a8b0c2);--gold:light-dark(#a77514,#e3b552);--line:light-dark(#dccfb4,#2b3a5c)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 "Nunito Sans",system-ui,sans-serif;overflow-x:clip}}
main{{max-width:1240px;margin:0 auto;padding:28px 16px 48px}}
h1{{font:700 clamp(32px,5vw,48px)/1.05 Philosopher,Georgia,serif;margin:0 0 8px}}
h2{{font:700 24px/1.2 Philosopher,Georgia,serif;margin:0 0 10px}}
p{{max-width:72ch}} .dim{{color:var(--dim)}}
.top{{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:20px;align-items:start;margin:18px 0 30px}}
.top img{{width:100%;border-radius:10px;display:block}}
.lines{{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:14px 18px}}
.lines q{{display:block;margin:4px 0 12px;font-style:italic}}
.unit{{margin:0 0 34px}}
.pair{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}}
figure{{margin:0;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:10px}}
figcaption{{margin:0 0 8px}} figcaption b{{color:var(--gold)}}
.z{{padding:0;border:0;background:none;cursor:zoom-in;display:block;width:100%}}
.z img{{width:100%;display:block;border-radius:6px}}
.two{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}}.two img{{width:100%;border-radius:6px;display:block}}
.play{{display:block;max-width:100%;margin-top:10px;border-radius:6px}}
.z:focus-visible{{outline:3px solid var(--gold);outline-offset:2px}}
.lb{{position:fixed;inset:0;background:#000d;display:none;place-items:center;z-index:9;cursor:zoom-out}}
.lb.on{{display:grid}} .lb img{{max-width:96vw;max-height:94vh}}
ul{{padding-left:20px}} li{{margin:4px 0}}
@media(max-width:700px){{.top,.pair{{grid-template-columns:minmax(0,1fr)}}}}
</style></head><body><main>
<h1>Sprite style trial: toward the round 1 orc</h1>\n<p><b>Style G is now the sprite style</b> (D-1103 point 1923).</p>
<p class="dim">Three of the accepted sprite sheets drawn again with one line of the prompt changed: the finish. Same template, same splashes, same poses. Left: the accepted Shaded Mini F. Right: the new style G. Each sheet's strip below it shows four frames at play size (200 px tall). Click a sheet to see it full size.</p>
<div class="top">
 <figure><figcaption><b>The target</b> · the orc from the quest concepts, round 1</figcaption><img src="img/orc-target.jpg" alt="The round 1 quest orc"></figure>
 <div class="lines"><h2>The one change</h2>
  <div>Shaded Mini F's finish (accepted):<q>{F_LINE}</q></div>
  <div>Style G's finish (the orc was drawn under these words):<q>{G_LINE}</q></div>
  <div class="dim">Kept word for word: the proportions line (super-deformed, 2.5 heads tall, mature faces, broad torsos, big hands and feet), the ink line, the template, the splashes and every pose.</div>
 </div>
</div>
{ORCT}
{ORC}
{units}
<section class="lines"><h2>What to judge</h2><ul>
 <li>Is G closer to the orc's look: clean, sharp, with a big enough head?</li>
 <li>At play size, is the difference still visible?</li>
 <li>Anything G lost that F had?</li></ul></section>
</main>
<div class="lb" id="lb"><img id="lbimg" alt=""></div>
<script>{{
const lb=document.getElementById('lb'),li=document.getElementById('lbimg');
document.querySelectorAll('.z').forEach(b=>b.addEventListener('click',()=>{{li.src=b.dataset.src;lb.classList.add('on')}}));
lb.addEventListener('click',()=>lb.classList.remove('on'));
addEventListener('keydown',e=>{{if(e.key==='Escape')lb.classList.remove('on')}});
}}</script>
</body></html>
"""
open(f'{here}/raw/page/index.html', 'w').write(html)
print('page written')
