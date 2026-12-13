# E-0516: add tab 10 "The concepts" (the full list as a filterable table, with its summary) to the events page.
# Usage: python3 build10.py BASE.html OUT.html  (BASE = the live page with tabs 1-9)
import json, glob, collections, html, sys
E = html.escape
FAMS = ['The company: mood and work','One unit','Pairs and relationships','Mercs and thralls','Gifts by story','Buildings, seasons and biomes','Needs','Items and potions','Factions','Quests','Unknowns and recruits']
ev = [json.loads(l) for p in sorted(glob.glob('list/p*.jsonl')) for l in open(p, encoding='utf-8') if l.strip()]
ev.sort(key=lambda e: (FAMS.index(e['family']), e['star'], e['id']))
N = len(ev); var = sum(1 for e in ev if e.get('variant_of')); good = sum(e['side'] == 'good' for e in ev)
pic = collections.Counter(e['picture'] for e in ev); gu = [e for e in ev if e.get('guaranteed')]
PRICE = 0.913 / 56  # this session's direct gpt-image medium calls: $0.913 for 56 pictures
h = ['<section id="s-concepts" hidden><h1>The event concepts: the full list</h1>',
     '<p class="lede">Your ask: “so we want double the size you have, so the easiest ist to make several have two variations. ok i think ill trust u with this. go ahead and create the table detailing the concepts for all events.”</p>',
     f'<p class="note">{N} concepts, written by six agents a family at a time from the design rules (points 1483-1503) and checked by a script. {var} of them ({round(100*var/N)}%) are variations of another concept: the same idea retold for another trigger, at another star (a rung) or as its bad twin (a mirror), each with its own moment. Concepts only (point 1502): the pictures, the AI’s instructions and the offline texts are made from them later. Values at a Lv 9 company.</p>',
     '<div class="stats">' + ''.join(f'<div><b>{a}</b><span>{b}</span></div>' for a, b in [
        (N, 'concepts'), (var, 'variations'), (f'{round(100*good/N)}%', 'good'), (len(gu), 'guaranteed'),
        (f'{pic["slice"]} / {pic["middle"]} / {pic["hot"]}', 'pictures: slice / middle / hot'),
        (f'{4*N:,}', 'pictures to draw (4 each)')]) + '</div>',
     '<h3>By family and star</h3><div class="tw"><table class="sum"><thead><tr><th>Family</th>' + ''.join(f'<th class="n">{"★"*s}</th>' for s in range(1, 6)) + '<th class="n">All</th><th class="n">Variations</th><th class="n">Good</th></tr></thead><tbody>']
for f in FAMS:
    xs = [e for e in ev if e['family'] == f]; c = collections.Counter(e['star'] for e in xs)
    h.append(f'<tr><td>{E(f)}</td>' + ''.join(f'<td class="n">{c[s] or ""}</td>' for s in range(1, 6)) + f'<td class="n"><b>{len(xs)}</b></td><td class="n">{sum(1 for e in xs if e.get("variant_of"))}</td><td class="n">{round(100*sum(e["side"]=="good" for e in xs)/max(1,len(xs)))}%</td></tr>')
c = collections.Counter(e['star'] for e in ev)
h.append('<tr class="tot"><td>All</td>' + ''.join(f'<td class="n">{c[s]}</td>' for s in range(1, 6)) + f'<td class="n"><b>{N}</b></td><td class="n">{var}</td><td class="n">{round(100*good/N)}%</td></tr></tbody></table></div>')
h.append('<h3>Guaranteed events</h3><ul class="note">' + ''.join(f'<li><b>{E(e["title"])}</b> ({"★"*e["star"]}): {E(e["guaranteed"])}</li>' for e in gu) + '</ul>')
h.append(f'<h3>What the pictures cost</h3><p class="note">{N} concepts × 4 pictures = <b>{4*N:,} pictures</b>. At this session’s measured price for gpt-image at medium (${PRICE:.4f} a picture, direct), that is <b>${4*N*PRICE:,.0f} direct</b>, or <b>about ${4*N*PRICE/2:,.0f} on the Batch API</b> (half price; the full set goes there by the image-work rule). No separate vision check (your call), so nothing more. Re-rolls only where you pick them.</p>')
h.append('<h3>The list</h3><div class="flt"><select id="cf"><option value="">Every family</option>' + ''.join(f'<option>{E(f)}</option>' for f in FAMS) + '</select><select id="cs"><option value="">Every star</option>' + ''.join(f'<option value="{s}">{"★"*s}</option>' for s in range(1, 6)) + '</select><select id="cd"><option value="">Good and bad</option><option>good</option><option>bad</option></select><select id="cp"><option value="">Every picture</option><option>slice</option><option>middle</option><option>hot</option></select><select id="cv"><option value="">With variations</option><option value="base">Ideas only</option><option value="var">Variations only</option></select><input id="cq" placeholder="Search"><span id="cn" class="note"></span></div>')
h.append('<div class="tw"><table class="sum cl stack"><thead><tr><th>★</th><th>Title</th><th>Triggers</th><th>Cast</th><th>Effects</th><th>The moment</th><th>Picture</th></tr></thead><tbody id="cb"></tbody></table></div></section>')
data = json.dumps([[e['id'], e['family'], e['star'], e['side'], e['title'], e.get('triggers', []), e.get('cast', ''), [f.get('text', '') for f in e.get('effects', [])], e.get('value', ''), e.get('moment', ''), e['picture'], e.get('variant_of') or '', e.get('variant') or '', e.get('guaranteed') or ''] for e in ev], ensure_ascii=False)
JS = '''<script>(()=>{const D=%s,T={};for(const d of D)T[d[0]]=d[4];const es=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const $=i=>document.getElementById(i);function draw(){const f=$('cf').value,s=$('cs').value,d=$('cd').value,p=$('cp').value,v=$('cv').value,q=$('cq').value.toLowerCase();let n=0,o=[];
for(const r of D){if(f&&r[1]!==f||s&&r[2]!=s||d&&r[3]!==d||p&&r[10]!==p||v==='base'&&r[11]||v==='var'&&!r[11])continue;if(q&&!JSON.stringify(r).toLowerCase().includes(q))continue;n++;
o.push(`<tr><td class="st">${'★'.repeat(r[2])}</td><td><b class="${r[3]==='good'?'gd':'bd'}">${es(r[4])}</b><br><small>${es(r[1])} · ${r[3]}${r[13]?' · <b>guaranteed</b>: '+es(r[13]):''}${r[11]?` · <i>${es(r[12])} of “${es(T[r[11]]||r[11])}”</i>`:''}</small></td><td>${r[5].map(es).join('<br>')}</td><td>${es(r[6])}</td><td>${r[7].map(es).join('<br>')}<br><small>${es(r[8])}</small></td><td>${es(r[9])}</td><td>${r[10]}</td></tr>`)}
$('cb').innerHTML=o.join('');$('cn').textContent=n+' shown'}for(const i of ['cf','cs','cd','cp','cv'])$(i).onchange=draw;$('cq').oninput=draw;draw()})()</script>''' % data
CSS = ('<style>#s-concepts .stats{display:flex;flex-wrap:wrap;gap:10px;margin:14px 0}#s-concepts .stats div{border:1px solid var(--line);border-radius:10px;padding:8px 14px;min-width:120px}#s-concepts .stats b{display:block;font-size:22px}#s-concepts .stats span{color:var(--mut);font-size:13px}'
 '#s-concepts .tw{overflow-x:auto;margin:10px 0 16px}#s-concepts table.sum{border-collapse:collapse;width:100%;font-size:14px}#s-concepts .sum th,#s-concepts .sum td{padding:6px 9px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}'
 '#s-concepts .sum th{color:var(--mut);font-weight:600}#s-concepts .n{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}#s-concepts tr.tot td{border-top:2px solid var(--line)}#s-concepts td.st{color:#e8c25a;white-space:nowrap}'
 '#s-concepts .cl{min-width:1000px}#s-concepts td small{color:var(--mut)}#s-concepts .gd{color:#8fd19e}#s-concepts .bd{color:#f08a80}#s-concepts .flt{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}'
 '#s-concepts select,#s-concepts input{background:var(--card,#1d1b18);color:inherit;border:1px solid var(--line);border-radius:6px;padding:6px 8px;font:inherit;font-size:14px}</style>')
base = open(sys.argv[1], encoding='utf-8').read()
OLD = "['list','hot','samples','mocks2','mocks','rarity','value','draft'].includes(x)?x:'frame'"
assert OLD in base and 's-concepts' not in base
out = base.replace('<nav><a href="#frame"', '<nav><a href="#concepts" id="t-concepts">10 · The concepts</a><a href="#frame"', 1)
out = out.replace(OLD, "['frame','list','hot','samples','mocks2','mocks','rarity','value','draft'].includes(x)?x:'concepts'")
out = out.replace("for(const k of ['frame',", "for(const k of ['concepts','frame',", 1)
out = out.replace('<section id="s-frame" hidden>', ''.join(h) + '<section id="s-frame" hidden>', 1)
out = out.replace('</style><script>new MutationObserver', '</style>' + CSS + '<script>new MutationObserver', 1)
out = out.replace('</body>', JS + '</body>', 1)
assert "x:'concepts'" in out and out.count('s-concepts') > 5 and JS in out
open(sys.argv[2], 'w', encoding='utf-8').write(out)
print('ok', N, len(out))
