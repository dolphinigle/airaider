"""Puts five letters of the real writer's trial and all newspaper titles on the page (tabs #trial, #titles and #back, between their markers)."""
import html, json, os, random, re
from letters import FILL, SAY
from lists import JOBS
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/page/index.html'
# file, name, people, level, which life, greeting, farewell, memories with what fills them. Put together by hand to show many kinds of memory; the texts are as the writer gave them
L = [('try1/grump-w', 'Berta', 'human', 17, 14, 7, 5, 'Western Kingdom', [('joined', {}), ('retired-close', dict(name='Silvan')), ('married', dict(name='Odo'))]),
     ('try1/himbo-m', 'Rurik', 'human', 8, 12, 2, 7, 'Northern Jarldom', [('joined', {}), ('best-friends', dict(name='Brakka')), ('first-nightmare', dict(place='the Lava Caves'))]),
     ('try2/coward-m', 'Fenn', 'elf', 19, 12, 10, 7, 'Eastern Empire', [('joined', {}), ('won-nightmare', dict(place='the Wolf Pass')), ('sold-close', dict(name='Tamsin'))]),
     ('try2/silent_protector-w', 'Hild', 'wolfkin', 11, 1, 6, 1, 'Northern Jarldom', [('captured', dict(place='the Old Toll Bridge')), ('won-over', {}), ('raid', {})]),
     ('try2/ojou-sama-w', 'Seraphine', 'elf', 9, 3, 5, 3, 'Western Kingdom', [('joined', {}), ('new-skill', dict(skill='sewing')), ('enemies', dict(name='Brakka'))])]
SAYS = dict(joined='joined the company', married='married {name}', enemies='sworn enemies with {name}', raid='defended the fort in a raid', captured='was captured at {place}')
SAYS |= {'retired-close': '{name}, her best friend, retired', 'best-friends': 'best friends with {name}', 'first-nightmare': 'won our first Nightmare quest, {place}', 'won-nightmare': 'won a Nightmare quest, {place}', 'sold-close': '{name}, his sister, was sold', 'won-over': 'became a merc of the company', 'new-skill': 'learned a new skill, Tailoring'}
e = html.escape; o = ''
for f, n, folk, lv, k, g, w, zone, M in L:
    d = json.load(open(f'{H}/raw/letters/{f}.json')); T = {i: t for i, _, t in d['rows']}; K = {x: t for _, x, t in d['rows']}; q = d['pick'][k - 1]; job, home = q[4].split(' @ '); assert (lv < 15) == (q[2] == 'low'), n
    fill = lambda t, v: re.sub(r'\{(\w+)\}', lambda m: v[m[1]], t)
    R = [('Greetings', '', T[f'G{g}']), ('What I do now', '', fill(T[f'N{k}'], dict(zone=zone)))] + [('Memory', fill(SAYS[m], v), fill(K[m], v)) for m, v in M] + [('Farewell', '', T[f'F{w}'])]
    o += f'<h2>{n}</h2><p class="note">{e(d["a"][0].upper() + d["a"][1:])}, {"woman" if d["g"] == "w" else "man"}, {folk}. {q[1]} {lv} when they left.<br><b>New job:</b> {job} · <b>Home:</b> {home}, {zone} · <b>Pose:</b> {q[6]}<br><b>The concept it was written from:</b> {e(q[5])}</p><div class="let">' + ''.join(f'<p>{e(t)}</p><div class="w"><b>{a}</b>{e(b)}</div>' for a, b, t in R) + '</div>\n'
N = ['Berta', 'Rurik', 'Fenn', 'Hild', 'Seraphine', 'Dagg', 'Silvan', 'Brakka']
def titles(f):
    S = {x.split(' | ')[0]: x.split(' | ')[1:] for x in open(H + '/' + f).read().splitlines()}; t = ''; group = None
    for i, x in enumerate(JOBS):
        if x['group'] != group: t += ('</ul>' if group else '') + f'<h3>{e(x["group"])}</h3><ul class="cols">'; group = x['group']
        t += f'<li><b>{e(x["job"][0].upper() + x["job"][1:])}</b>' + ''.join(f'<span class="tt">{e(y.replace("{name}", N[i % 8]))}</span>' for y in S[x['job']]) + '</li>'
    return t + '</ul>'
h = open(P).read()
for i, body in (('trial', '<p>Written by the real writer, one for each kind of person, who has read that kind’s whole entry in the character document. The same writer wrote every greeting, job, memory and farewell of that person apart, as the game needs them; here they are put together as a letter.</p>\n' + o), ('titles', '<p>Five for each of the 262 jobs. The game picks one and puts the name in; here the names are only examples.</p>\n' + titles('titles.txt')), ('back', '<p>Five for each of the 262 jobs, for the week somebody comes back to us. The game picks one and puts the name in; here the names are only examples.</p>\n' + titles('titles-back.txt'))):
    sec = f'<section id="{i}" hidden>\n{body}\n</section>\n'
    h = re.sub(rf'<section id="{i}" hidden>.*?</section>\n', lambda m: sec, h, flags=re.S) if f'<section id="{i}"' in h else h.replace('<section id="homes" hidden>', sec + '<section id="homes" hidden>', 1)
NAMES = {'joined': 'Joined the company · Legendary', 'married': 'Married · Legendary', 'first-nightmare': 'Our first Nightmare win · Legendary', 'engaged': 'Got engaged · Epic', 'divorced': 'Was divorced · Epic', 'first-easy': 'Our first win · Epic', 'first-hard': 'Our first Hard win · Epic', 'epithet': 'Earned a name · Epic', 'star': 'Gained a star · Epic', 'new-skill': 'Learned a new skill · Epic', 'level-first': 'Our first at level 10 in a skill · Rare', 'level-high': 'Level 20 or more · Rare, chosen', 'years': 'Ten years with us · Rare, chosen', 'award': 'Won an award · Rare, chosen', 'love': 'Fell in love · Rare, chosen', 'sold-close': 'Somebody close was sold · Rare, chosen', 'retired-close': 'Somebody close retired · Rare, chosen', 'best-friends': 'Best friends · Uncommon, chosen', 'enemies': 'Sworn enemies · Uncommon, chosen', 'raid': 'Defended the fort · only when nothing better is there', 'won-nightmare': 'Won a Nightmare quest · only when nothing better is there', 'lost-nightmare': 'Lost a Nightmare quest · only when nothing better is there', 'left-close': 'Somebody close left · Rare, to reach three', 'made-up': 'Made up again · Rare, to reach three', 'first-good': 'Our first silk · Rare, to reach three', 'caught-squad': 'Caught a runaway · Rare, to reach three', 'level': 'Good at a skill · Uncommon, to reach three'}
# twelve whole letters by chance, from the finished texts (sample.py)
import subprocess
b = '<p>Twelve letters put together by chance, just as the game does it with the AI off: a greeting, what they do now, three to five memories, their own farewell. Names, places and memories are examples. “Chosen” is one of the memories that are told though they are not Epic.</p>\n'
for x in subprocess.run(['python3', H + '/sample.py', '12', '2027'], capture_output=True, text=True, cwd=H, check=True).stdout.strip().split('\n\n'):
    top, *q = x.split('\n'); who, rest = top[3:].split(': ', 1); job = rest.split(' (')[0]; tells = rest.split('tells ')[1]; who = who.replace('_', ' ').replace('~', '/')
    q = [f'<p>{e(y)}</p><div class="w"><b>{z}</b>{v}</div>' for y, (z, v) in zip(q, [('Greeting', ''), ('What I do now', '')] + [('Memory', NAMES[k]) for k in tells.split(', ')] + [('Farewell', '')], strict=True)]
    b += f'<h2>{e(who[0].upper() + who[1:])}</h2><p class="note"><b>New job:</b> {e(job.replace(" @ ", " · "))}</p><div class="let">' + ''.join(q) + '</div>\n'
sec = f'<section id="chance" hidden>\n{b}\n</section>\n'
h = re.sub(r'<section id="chance" hidden>.*?</section>\n', lambda m: sec, h, flags=re.S) if '<section id="chance"' in h else h.replace('<section id="trial" hidden>', sec + '<section id="trial" hidden>', 1)
if '#chance' not in h: h = h.replace('<a href="#trial">', '<a href="#chance">Twelve finished letters</a><a href="#trial">', 1).replace("['how','trial',", "['how','chance','trial',", 1).replace('show five letters by the real writer', 'show twelve finished letters and five of the first by the real writer', 1)
if '#trial' not in h: h = h.replace('<a href="#letters">Three letters</a>', '<a href="#trial">Five new letters</a><a href="#titles">Newspaper titles</a><a href="#letters">First three</a>', 1).replace("['how','letters',", "['how','trial','titles','letters',", 1).replace('.big{', '.tt{display:block;margin-top:3px}.big{', 1)
if '#back' not in h: h = h.replace('>Newspaper titles</a>', '>Titles: retiring</a><a href="#back">Titles: coming back</a>', 1).replace("'titles','letters',", "'titles','back','letters',", 1).replace('1,310 newspaper titles,', '1,310 newspaper titles for retiring and 1,310 for coming back,', 1)
open(P, 'w').write(h)
