#!/usr/bin/env python3
"""puts the pilot's six people into the epithets page (E-0712 page/index.html), between the NAMES marks"""
import json, glob, re, os, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.argv = ['x', 'none']; sys.path.insert(0, H); import names as N
f = glob.glob(H + '/../E-0712*/page/index.html')[0]; s = open(f).read()
D = {'army': 'the Whole Army', 'hair': 'By a Hair', 'thunder': 'Thunderclap', 'pan': 'Frying Pan', 'last': 'Last Word', 'arm': 'One Good Arm', 'first': 'First Day', 'stayed': 'Could Have Run', 'brains': 'the Brains', 'odds': 'Against the Odds', 'lucky': 'Lucky Boot', 'butter': 'Butterfingers', 'rental': 'the Rental', 'nogood': 'Never Good at It', 'late': 'Late Bloomer', 'master': 'Level 21 in a skill', 'genius': 'the Genius (this skill first)', 'core': 'Twenty years: who they are'}
P = {}
for p in ('himbo|m', 'ojou-sama|w', 'coward|m', 'bard|m', 'Defiant|w', 'Menacing|m'):
    j = json.load(open(f'{H}/raw/pilot/{N.slug(p)}.json'))['names']; k, g = p.split('|'); o = {}
    for key, v in j.items():
        d, i, n = key.split('/'); o.setdefault(d, [''] * 46); o[d][int(i) - 1] += ('|' if o[d][int(i) - 1] else '') + v
    P[f'{k[0].upper() + k[1:]}, {"thrall " if N.ENT[k]["thrall"] else ""}{"man" if g == "m" else "woman"}'] = {d: '/'.join(o[d]) for d in D if d in o}
sk = [x[0].upper() + x[1:] for x in N.ALL]
block = '''<!--NAMES--><h2>Names when the AI is off</h2>
<p class="lead">Two names for each combination of epithet, gender, skill or fighting style, and archetype. A thrall has its disposition in place of the archetype. Six people are written in full, about 8,200 names. Pick one, then a deed:</p>
<p><select id="pp" aria-label="Person"></select> <select id="pd" aria-label="Epithet"></select></p>
<div id="pl"></div>
<p class="lead" style="margin-top:18px"><b>Twenty years is special.</b> By then the company knows who this person is, so the name is the one that sums them up. It never speaks of age, time or long service. The AI follows the same rule.</p>
<style>select{font:inherit;padding:9px 12px;border:1px solid var(--line);background:var(--bg);color:var(--ink);max-width:100%;margin:0 8px 8px 0}</style>
<script>{const P=@P,D=@D,S=@S,g=i=>document.getElementById(i),o=(a,b)=>a.map((x,i)=>`<option value="${x}">${b?b[i]:x}</option>`).join('');
const show=()=>{const p=P[g('pp').value];g('pl').innerHTML=(p[g('pd').value]||'').split('/').map((x,i)=>x&&`<div class="r"><div class="n">“<b>${x.split('|').join('</b>” or “<b>')}</b>”</div><div>${S[i]}</div><div class="o"></div></div>`).join('')};
const deeds=()=>{const k=Object.keys(P[g('pp').value]),w=g('pd').value;g('pd').innerHTML=o(k,k.map(x=>D[x]));if(k.includes(w))g('pd').value=w;show()};
g('pp').innerHTML=o(Object.keys(P));g('pp').onchange=deeds;g('pd').onchange=show;deeds();g('pd').value='core';show()}</script><!--/NAMES-->
'''
for k, x in (('@P', P), ('@D', D), ('@S', sk)): block = block.replace(k, json.dumps(x, ensure_ascii=False))
assert not any('/' in v for p in P for d in P[p].values() for v in d.split('/') if v.count('|') > 1)
if '<!--NAMES-->' in s: s = re.sub(r'<!--NAMES-->.*?<!--/NAMES-->\n', lambda m: block, s, flags=re.S)
else:
    a = s.index('<h2>Names when the AI is off</h2>'); s = s[:a] + block + s[s.index('</div></section>', a):]
a = s.find('<h2>How much writing that is</h2>')
if a > 0: s = s[:a] + '''<h2>What it costs to write them all</h2>
<p class="lead">All 521,504 names take about half an hour and 3 to 4% of a week’s allowance, measured on the people above.</p>
<h2 style="margin-top:32px">Still to come</h2>
<ol><li>Write the rest of the names.</li><li>Write the event for the first of each kind.</li><li>Work out how often a game sees each epithet. The numbers here are guesses.</li></ol>
''' + s[s.index('<p class="lead" style="margin-top:22px">', a):]
open(f, 'w').write(s); print(len(s), 'bytes', {k: (len(v), sum(x.count('|') * 2 for x in v.values())) for k, v in P.items()})
