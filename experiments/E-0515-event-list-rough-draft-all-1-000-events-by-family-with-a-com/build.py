# E-0515: assemble list/*.jsonl into tab 8 of the events artifact: the summary (by star and family, side, art, reward rows) and the list.
# Usage: python3 build.py <live index.html> <out index.html>
import json, sys, glob, os, html, collections
here = os.path.dirname(os.path.abspath(__file__))
ev = []
for f in sorted(glob.glob(os.path.join(here, 'list', '*.jsonl'))):
    for l in open(f):
        l = l.strip()
        if l: ev.append(json.loads(l))
ROW = {1:'Goods',2:'Gold',3:'Building output',4:'Building Effectiveness',5:'One unit\'s work',6:'A group\'s work',7:'A need met free',8:'A need drained or eased',9:'A good\'s use',10:'Quest gold',11:'Quest rewards',12:'Quest foes',13:'Squad HP',14:'Healing potion',15:'Skill XP item',16:'Raise/Add a skill',17:'Skill XP',18:'Merc XP',19:'Lesson/conversion progress',20:'An Unknown',22:'A lootbox',23:'A recruit joins',24:'Favour',28:'Upkeep',31:'Stock lost',32:'Gold lost',34:'Obedience',36:'Morale',37:'Terror',38:'A relation step'}
fam = collections.OrderedDict()
for e in ev:
    k = (e['star'], e['family'])
    fam.setdefault(k, {'n':0,'good':0,'art':collections.Counter()})
    fam[k]['n'] += 1; fam[k]['good'] += e['side'] == 'good'; fam[k]['art'][e.get('art','?')] += 1
stars = collections.Counter(e['star'] for e in ev)
target = {1:500,2:200,3:100,4:100,5:100}
art = collections.Counter(e.get('art','?') for e in ev)
rows = collections.Counter(e.get('row') for e in ev)
good = sum(e['side']=='good' for e in ev)
esc = html.escape
h = ['<section id="s-list" hidden><h1>The event list: a rough first draft</h1>',
 '<p class="lede">Your ask: "draft the huge list of all events first, then add a summary too, e.g., "100 event one per item", "100 custom", etc. draft a rough one first so i can see if its too far or not."</p>',
 f'<p class="note">{len(ev)} events, written ideas first by four drafting agents from the design rules (every trigger reads game data, never two units in one place, effects only from the reward list at their star, rewards by their own story, about 60% good, art mood a third each). Rough: titles and lines are seeds the AI re-titles; values at a Lv 9 company. Composition is mine; tell me where it is too far.</p>',
 '<h2>Summary</h2><div class="tw"><table class="sum"><thead><tr><th>★</th><th>Events</th><th>Target</th><th>Good</th></tr></thead><tbody>']
for s in sorted(stars):
    g = sum(1 for e in ev if e['star']==s and e['side']=='good')
    h.append(f'<tr><td class="st">{"★"*s}</td><td class="n">{stars[s]}</td><td class="n">{target.get(s,"")}</td><td class="n">{round(100*g/stars[s])}%</td></tr>')
h.append(f'<tr><td><b>All</b></td><td class="n"><b>{len(ev)}</b></td><td class="n">1,000</td><td class="n">{round(100*good/len(ev))}%</td></tr></tbody></table></div>')
h.append(f'<p class="note">Art mood: slice of life {art["slice"]}, middle {art["mid"]}, hot {art["hot"]} ({round(100*art["slice"]/len(ev))} / {round(100*art["mid"]/len(ev))} / {round(100*art["hot"]/len(ev))}%).</p>')
sys.path.insert(0, here)
from eligible import table as elig
er, eg = elig(ev)
h.append('<h3>What a company can see</h3><p class="note">Your ask: "have a table too explaining if you play in a certain way (eg on a certain biome thrall company) how many events are likely eligible". Each event’s hard needs are read from its triggers (the fort’s biome, thralls, captives, a building that must stand, factions, a Prestige standing, Nightmare) and checked against a kind of company. This counts the events it can ever see; a trait, background or relationship trigger also needs such a unit, so fewer fit in any one week.</p><div class="tw"><table class="sum"><thead><tr><th>The company</th>' + ''.join(f'<th class="n">{"★"*s}</th>' for s in range(1,6)) + '<th class="n">All</th></tr></thead><tbody>')
for name, c, t in er:
    h.append(f'<tr><td>{esc(name)}</td>' + ''.join(f'<td class="n">{c[s]} <small>({round(100*c[s]/max(1,stars[s]))}%)</small></td>' for s in range(1,6)) + f'<td class="n"><b>{t}</b> <small>({round(100*t/len(ev))}%)</small></td></tr>')
h.append(f'</tbody></table></div><p class="note">Of the {len(ev)}: {eg["none"]} need nothing beyond units and seasons; {eg["building"]} need a building, {eg["biome"]} a biome, {eg["factions"]} a faction, {eg["thralls"]} thralls, {eg["captives"]} captives, {eg["prestige"]} a Prestige standing. Your note on this: "i think you want to double the event count, at least, because many are very specific, e.g., only on certain biomes": the next draft aims at 2,000 or more.</p>')
h.append('<h3>By family</h3><div class="tw"><table class="sum"><thead><tr><th>★</th><th>Family</th><th>Events</th><th>Good</th><th>Slice / mid / hot</th></tr></thead><tbody>')
for (s,f),v in sorted(fam.items(), key=lambda x:(x[0][0], x[0][1])):
    h.append(f'<tr><td class="st">{"★"*s}</td><td>{esc(f)}</td><td class="n">{v["n"]}</td><td class="n">{round(100*v["good"]/v["n"])}%</td><td class="n">{v["art"]["slice"]} / {v["art"]["mid"]} / {v["art"]["hot"]}</td></tr>')
h.append('</tbody></table></div><h3>By reward</h3><div class="tw"><table class="sum"><thead><tr><th>Reward row</th><th>Events</th></tr></thead><tbody>')
for r,n in rows.most_common():
    h.append(f'<tr><td>{esc(str(r))} · {esc(ROW.get(r, "?") if isinstance(r,int) else "?")}</td><td class="n">{n}</td></tr>')
h.append('</tbody></table></div>')
h.append('<h2>The list</h2><div class="filt filt8" role="group" aria-label="Filter"><button type="button" data-f="all" class="on">All</button>' + ''.join(f'<button type="button" data-f="s{s}">{"★"*s}</button>' for s in sorted(stars)) + '<button type="button" data-f="good">Good</button><button type="button" data-f="bad">Bad</button><button type="button" data-f="slice">Slice</button><button type="button" data-f="mid">Mid</button><button type="button" data-f="hot">Hot</button></div>')
h.append('<input type="search" id="q8" placeholder="Search titles, triggers, effects" aria-label="Search the list" style="width:100%;max-width:520px;min-height:44px;padding:8px 12px;margin:0 0 12px;border-radius:8px;border:1px solid var(--line);background:#262b35;color:var(--ink);font:15px Inter,sans-serif">')
h.append('<p class="note" id="n8"></p><div class="tw"><table class="sum lst"><thead><tr><th>★</th><th>Event</th><th>Why</th><th>Effect</th><th>Value</th><th>Art</th></tr></thead><tbody id="list8"></tbody></table></div></section>')
data = json.dumps([[e['star'], e['side'], e['family'], e['title'], e.get('triggers',[]), e.get('effect',''), e.get('value',''), e.get('art',''), e.get('line',''), e.get('answer','')] for e in ev], ensure_ascii=False)
js = '''<script>{const L=%s;const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let f='all',q='';const tb=document.getElementById('list8'),n8=document.getElementById('n8');
const draw=()=>{const ql=q.toLowerCase(),xs=L.filter(e=>(f==='all'||f==='s'+e[0]||f===e[1]||f===e[7])&&(!ql||(e[3]+' '+e[4].join(' ')+' '+e[5]+' '+e[8]+' '+e[2]).toLowerCase().includes(ql)));
n8.textContent=xs.length+' shown';
tb.innerHTML=xs.slice(0,400).map(e=>`<tr class="${e[1]}"><td class="st">${'★'.repeat(e[0])}</td><td><b>${esc(e[3])}</b><br><small>${esc(e[2])}</small><br><i>${esc(e[8])}</i>${e[9]?`<br><small>Answer: ${esc(e[9])}</small>`:''}</td><td>${e[4].map(esc).join(' · ')}</td><td class="${e[1]==='good'?'gd':'bd'}">${esc(e[5])}</td><td class="n">${esc(e[6])}</td><td>${esc(e[7])}</td></tr>`).join('')+(xs.length>400?`<tr><td colspan="6">… ${xs.length-400} more: filter or search to see them</td></tr>`:'');};
for(const b of document.querySelectorAll('.filt8 button'))b.addEventListener('click',()=>{f=b.dataset.f;for(const x of document.querySelectorAll('.filt8 button'))x.classList.toggle('on',x===b);draw()});
document.getElementById('q8').addEventListener('input',e=>{q=e.target.value;draw()});draw();}</script>''' % data
css = '''#s-list .tw{overflow-x:auto;margin:10px 0 16px}#s-list table.sum{border-collapse:collapse;width:100%;font-size:14px}#s-list .sum th,#s-list .sum td{padding:6px 9px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}#s-list .sum th{color:var(--mut);font-weight:600}#s-list .sum td.st{color:#e8c25a;white-space:nowrap}#s-list .sum .n{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}#s-list .lst{min-width:900px}#s-list .lst td small{color:var(--mut)}#s-list .lst td i{color:#cfc8b8}#s-list .gd{color:#8fd19e}#s-list .bd{color:#f08a80}'''
s = open(sys.argv[1]).read()
def rep(a, b):
    global s
    assert s.count(a) == 1, a[:80]; s = s.replace(a, b)
rep('<nav><a href="#hot" id="t-hot">', '<nav><a href="#list" id="t-list">8 · The event list</a><a href="#hot" id="t-hot">')
rep("h=['samples','mocks2','mocks','rarity','value','draft'].includes(x)?x:'hot';for(const k of ['hot',", "h=['hot','samples','mocks2','mocks','rarity','value','draft'].includes(x)?x:'list';for(const k of ['list','hot',")
rep('<section id="s-hot" hidden>', '\n'.join(h) + '<section id="s-hot" hidden>')
rep('</style>', css + '</style>')
rep('</body></html>', js + '</body></html>')
open(sys.argv[2], 'w').write(s)
print(len(ev), 'events', dict(stars), 'art', dict(art), 'good', good)
