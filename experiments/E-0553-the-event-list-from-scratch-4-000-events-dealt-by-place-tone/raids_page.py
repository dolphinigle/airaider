"""The page of the 30 "raiders are coming" events (D-1103 point 4238) -> raw/raids/page/index.html."""
import html, json, os, glob
R = json.load(open('table/raids/raids.json')); h = html.escape; old = open('raw/past/page/index.html').read(); css = old[old.index('<style>'):old.index('</style>') + 8]
o = ['<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Raiders are coming: 30 new events</title>', css, '</head><body><main><h1>Raiders are coming: 30 new events</h1><p>Five more for each kind of raider, four stories each, all 3★. With the five from before, every kind now has ten. No pictures yet.</p>']
last = ''
for e in R:
    if e['thing'] != last: last = e['thing']; o.append(f'<h2>{h(last.capitalize())}</h2>')
    o.append(f"<section><h3>★★★ <span class=bad>{h(e['effect'][0].upper() + e['effect'][1:])}</span></h3><div class=g>" + ''.join(f"<div class=c><small>{w}</small><b>{h(c['title'])}</b>{h(c['text'])}</div>" for c, w in zip(e['cards'], ('Men', 'Women', 'Men and women', 'Men and women'))) + '</div></section>')
os.makedirs('raw/raids/page', exist_ok=True); open('raw/raids/page/index.html', 'w').write(''.join(o).replace('>- gold<', '>We lose gold<') + '</main></body></html>')
