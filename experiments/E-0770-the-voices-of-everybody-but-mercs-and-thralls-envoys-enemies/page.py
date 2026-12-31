"""The page 'Voices left to make' -> raw/page/index.html. python3 page.py <folder with the pictures and clips>"""
import sys, base64, os
S = sys.argv[1]
b = lambda f, t: f'data:{t};base64,' + base64.b64encode(open(f'{S}/{f}', 'rb').read()).decode()
pic = lambda f, alt: f'<img src="{b(f + ".webp", "image/webp")}" alt="{alt}">'
def plays(who, L): return f'<div class="who"><h4>{who}</h4><div class="clips">' + ''.join(f'<button data-s="{b(k + ".mp3", "audio/mpeg")}"><b>{n}</b><span>“{t}”</span></button>' for k, n, t in L) + '</div></div>'
ORC = plays('An orc', [('orc-0', 'War cry', 'GRAAAH!'), ('orc-2', 'Threat', 'You die here.'), ('orc-3', 'Taunt', 'Is that all?'), ('orc-4', 'Laugh', 'Hah hah hah!'), ('orc-7', 'Big blow', 'RAAAGH!'), ('orc-8', 'Hurt', 'Ngh!'), ('orc-10', 'Falls', 'Uuurgh...')])
GOB = plays('A goblin', [('goblin-0', 'War cry', 'Yaaaah!'), ('goblin-2', 'Laugh', 'Hee hee hee!'), ('goblin-4', 'Hurt', 'Eek!'), ('goblin-5', 'Scared', 'No no no!'), ('goblin-7', 'Curse', 'Stupid humans!')])
H = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Voices left to make</title>
<meta name="claude:search" content="The to-do list of the voices still to make for the game Fort Misfits, besides those of mercs and thralls: envoys, enemies, people at curios and cheers. Shows how many voices and clips each needs, where they are heard, what to do first, sample clips of an orc and a goblin to play, and three questions to answer.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Grenze:wght@600;700&family=Alegreya+Sans:wght@400;500;700&display=swap">
<style>
:root{{color-scheme:light dark;--bg:light-dark(#fff,#17100f);--ink:light-dark(#1d1212,#f3e9e4);--soft:light-dark(#6a5350,#c3aca6);--red:light-dark(#8c1c24,#8c1c24);--gold:#f2b632;--line:light-dark(#e3d5d2,#46312e);--tint:light-dark(#f8efed,#241817)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:18px/1.5 "Alegreya Sans",Calibri,sans-serif;overflow-x:clip}}
.band{{padding:clamp(28px,4vw,56px) max(5vw,16px)}}.in{{max-width:1160px;margin:auto}}
h1,h2,h3{{font-family:Grenze,Georgia,serif;line-height:1.08;margin:0;text-wrap:balance}}h1{{font-size:clamp(34px,5vw,52px)}}h2{{font-size:clamp(28px,3.6vw,38px);margin-bottom:14px}}h3{{font-size:26px}}h4{{margin:0 0 8px;font-size:18px}}
p{{max-width:66ch;margin:10px 0}}
.top{{background:var(--red);color:#fff}}.top p{{font-size:20px}}
.bars{{display:grid;gap:12px;margin-top:26px}}.bar{{display:grid;grid-template-columns:minmax(0,190px) minmax(0,1fr);gap:4px 16px;align-items:center}}.bar b{{font-size:20px}}
.bar div{{display:flex;align-items:center;gap:12px}}.bar i{{display:block;height:34px;background:var(--gold);flex:none}}.bar span{{font-size:17px}}
ol{{list-style:none;margin:0;padding:0;display:grid}}ol li{{display:grid;grid-template-columns:48px minmax(0,1fr) minmax(0,220px);gap:4px 16px;padding:16px 0;border-top:1px solid var(--line)}}ol li:last-child{{border-bottom:1px solid var(--line)}}
ol .n{{font:700 32px/1 Grenze,serif;color:light-dark(#8c1c24,#f2b632)}}ol small{{font-size:16px;color:var(--soft)}}ol p{{margin:2px 0 0}}
.job{{display:grid;grid-template-columns:minmax(0,6fr) minmax(0,5fr);gap:clamp(20px,3vw,44px);align-items:start}}.job img{{width:100%;display:block}}figure{{margin:0}}figcaption{{font-size:15px;color:var(--soft);margin-top:6px}}
.tint{{background:var(--tint)}}ul{{padding-left:20px;margin:10px 0}}li{{margin:4px 0}}
table{{border-collapse:collapse;width:100%;margin-top:14px}}td,th{{text-align:left;padding:7px 10px 7px 0;border-top:1px solid var(--line);vertical-align:top}}th{{font-size:15px;color:var(--soft);font-weight:500;border:0}}
.who{{margin-top:22px}}.clips{{display:flex;flex-wrap:wrap;gap:8px}}
button{{font:inherit;font-size:16px;min-height:52px;padding:6px 14px;text-align:left;border:1px solid var(--line);background:var(--bg);color:var(--ink);border-radius:6px;cursor:pointer;line-height:1.2}}button b,button span{{display:block}}button:hover,button.on{{background:var(--gold);color:#1d1212;border-color:var(--gold)}}button:focus-visible{{outline:3px solid var(--gold);outline-offset:2px}}
.q{{background:var(--red);color:#fff}}.qs{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:28px}}.qs p{{margin:6px 0}}
@media(max-width:760px){{.job{{grid-template-columns:minmax(0,1fr)}}ol li{{grid-template-columns:36px minmax(0,1fr)}}ol small{{grid-column:2}}.bar{{grid-template-columns:minmax(0,1fr)}}.bar i{{height:26px}}}}
</style></head><body>
<header class="band top"><div class="in"><h1>148 voices are left, besides the mercs and thralls</h1>
<p>Envoys, enemies and the people at curios have no voice of their own yet. All of them together are about 2,050 clips and cost about $5. Everything here is a proposal, except what you asked for yourself.</p>
<div class="bars" id="bars"></div></div></header>

<section class="band"><div class="in"><h2>The main to-dos, in order</h2><ol>
<li><span class="n">1</span><div><b>You answer the three questions</b><p>At the bottom of this page.</p></div><small>you</small></li>
<li><span class="n">2</span><div><b>One faction’s two envoys, as a trial</b><p>First a cheap reader (Haiku) goes over the envoys’ 6,300 quest lines and says which feeling each has. Then you hear one faction, him and her.</p></div><small>2 voices, 60 clips</small></li>
<li><span class="n">3</span><div><b>The other eight factions</b><p>Once the trial sounds right.</p></div><small>16 voices, 480 clips</small></li>
<li><span class="n">4</span><div><b>Three kinds of enemy, as a trial</b><p>Bandits, ghosts and demons: people, and two monsters against the sounds we have now.</p></div><small>up to 8 voices, 96 clips</small></li>
<li><span class="n">5</span><div><b>All enemies</b><p>Every enemy type with its own men’s and women’s voices.</p></div><small>106 voices, 1,272 clips, the trial’s included</small></li>
<li><span class="n">6</span><div><b>The people at curios, and the cheers</b><p>A shared stock of voices. The same voices shout the cheers.</p></div><small>24 voices, 240 clips</small></li>
</ol>
<p>Google allows about 100 new voices a day, for everything together. The mercs and thralls are using that now: 141 of 377 were done on the afternoon of 31 December, and the rest needs until about 3 January. Trials can go in between; the big runs come after.</p></div></section>

<section class="band tint"><div class="in job"><div><h2>Envoys: 18 voices</h2>
<p>One man’s and one woman’s voice for each of the nine factions. The eight envoys of a faction share one personality, so they share the voice.</p>
<ul><li><b>On their faction’s page:</b> ten greetings, five while favour is under 10 and five from 10 on.</li>
<li><b>At a quest’s start:</b> a short noise as each line begins, like the mercs. About 20 clips.</li></ul>
<p>The plan for v6 still said that envoys are silent at a quest’s start. You asked for those noises shortly after, so I corrected it.</p></div>
<figure>{pic('midquest-13-envoy-speaks-kingdom', 'The accepted screen on which an envoy speaks to the squad')}<figcaption>The envoy gives the job.</figcaption></figure></div></section>

<section class="band"><div class="in"><div class="job"><div><h2>Enemies: 106 voices</h2>
<p>2,710 of the 4,608 enemies are people, and borrow a merc’s voice today. Another 677 are monsters with a human shape, such as ghosts, zombies and demons.</p>
<ul><li><b>People:</b> two men’s and two women’s voices for each of 24 enemy types.</li>
<li><b>Monsters:</b> ghost, zombie, demon, imp and big brute, him and her.</li>
<li><b>Animals and things</b> (1,221) keep the cries they have. Gemini is made for speech.</li></ul></div>
<figure>{pic('midquest-3-boss-appears', 'The accepted screen on which the boss appears')}<figcaption>The boss comes on: here they would say their threat.</figcaption></figure></div>
<table><thead><tr><th>Noise</th><th>Clips</th><th>When</th></tr></thead><tbody>
<tr><td><b>Battle cry</b></td><td>3</td><td>The fight opens</td></tr><tr><td><b>Threat</b></td><td>2</td><td>The boss comes on, in words</td></tr><tr><td><b>Big blow</b></td><td>2</td><td>A heavy move of an elite or a boss</td></tr><tr><td><b>Hurt</b></td><td>3</td><td>A heavy hit on them</td></tr><tr><td><b>Falls</b></td><td>2</td><td>They go down</td></tr></tbody></table>
<h3 style="margin-top:34px">Tried on 29 December, not judged by you yet</h3>{ORC}{GOB}</div></section>

<section class="band tint"><div class="in job"><div><h2>People at curios: 24 voices</h2>
<p>1,457 curios are people. They have no written lines, only a voice. They answer once, when the check is over, and what is at stake decides which sound they make.</p>
<ul><li><b>Glad:</b> they join you, or help you.</li><li><b>Caught:</b> they are your captive now.</li><li><b>Calmed:</b> they were a danger.</li><li><b>No:</b> the check failed.</li></ul>
<p>Twelve manners, him and her, shared by all: frightened, gruff, sly, jolly, haughty, gentle, stern guard, mad, old, weary, brutish, little pest.</p></div>
<figure>{pic('midquest-2-curio-check', 'The accepted screen of a check at a curio')}<figcaption>A check at a curio.</figcaption></figure></div></section>

<section class="band"><div class="in job"><div><h2>Cheers: my own addition</h2>
<p>Two moments need a cheer, and nobody was making one: the squad marches out, and the hall celebrates a new Prestige tier. I would let the 24 curio voices shout “Hooray!” and mix them into a small cheer and a big one.</p>
<h3 style="margin-top:28px">Not on this list</h3>
<ul><li><b>Mercs and thralls:</b> being recorded by another session.</li><li><b>A voice the player makes in the game:</b> comes with the building of v6.</li><li><b>No voice at all:</b> the calendar, goals, menus, the opening story, the paper’s stories, and clients who are ordinary people.</li></ul></div>
<figure>{pic('quest-7-shout', 'The accepted screen on which the squad marches out')}<figcaption>The squad marches out.</figcaption></figure></div></section>

<section class="band q"><div class="in"><h2>Three questions for you</h2><div class="qs">
<div><h3>1. One or two voices a kind?</h3><p>Should each enemy type have one man’s and one woman’s voice, or two of each?</p><p><b>I would take two:</b> two bandits in one fight then differ. It costs about $1.60 more.</p></div>
<div><h3>2. When do curio people speak?</h3><p>Only when the check is over, or also as the squad walks up (“Help!”, “Halt!”)?</p><p><b>I would take only the end:</b> the merc already speaks at the start.</p></div>
<div><h3>3. The orc and the goblin?</h3><p>Do they sound right to you, above?</p><p><b>They set the way</b> for all other enemies.</p></div></div></div></section>
<script>{{
const D=[['Enemies',106,'1,272 clips'],['People at curios',24,'192 clips, and 48 for the cheers'],['Envoys',18,'540 clips']];
document.getElementById('bars').innerHTML=D.map(d=>`<div class="bar"><b>${{d[0]}}</b><div><i style="width:${{d[1]/106*58}}%"></i><span><b>${{d[1]}}</b> voices, ${{d[2]}}</span></div></div>`).join('');
const a=new Audio();let on;const off=()=>{{on?.classList.remove('on');on=null}};a.onended=off;
document.querySelectorAll('button[data-s]').forEach(b=>b.onclick=()=>{{const same=on===b;a.pause();off();if(same)return;a.src=b.dataset.s;on=b;b.classList.add('on');a.play().catch(off)}});
}}</script></body></html>'''
os.makedirs('raw/page', exist_ok=True); open('raw/page/index.html', 'w').write(H); print(len(H))
