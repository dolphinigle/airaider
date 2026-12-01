import json
s = open('hold9.html').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, ('COUNT', s.count(a), a[:100]); s = s.replace(a, b)
rep("#scr[data-layer=decorate] .deco,#scr[data-layer=decorate] .stair{opacity:1}",
    "#scr[data-layer=decorate] .deco,#scr[data-layer=decorate] .stair,#scr[data-fg=full] .stair{opacity:1}")
rep("[['solid', 'Solid'], ['faded', 'Faded'], ['hidden', 'Hidden']].forEach(([k, t], i) => g += chip(574 + i * 58, 1020, 54, 32, t, { act: 'fg-' + k, on: fg === k, s: 12 }));",
    "[['full', 'Full'], ['solid', 'Solid'], ['faded', 'Faded'], ['hidden', 'Hidden']].forEach(([k, t], i) => g += chip(574 + i * 58, 1020, 54, 32, t, { act: 'fg-' + k, on: fg === k, s: 12 }));")
rep("g += T(750, 1041, 'Labels'", "g += T(808, 1041, 'Labels'")
rep("g += chip(804 + i * 56, 1020, 52, 32, t, { act: 'lab-' + k", "g += chip(862 + i * 56, 1020, 52, 32, t, { act: 'lab-' + k")
rep("g += chip(984, 1020, 74, 32, 'ⓘ Key'", "g += chip(1042, 1020, 74, 32, 'ⓘ Key'")
rep("if (h === 'zoom2') zoomAt(400, 420, 2.2, false);", "if (h === 'zoom2') zoomAt(400, 420, 2.2, false);\nif (h === 'full') { fg = 'full'; scr.dataset.fg = fg; redrawHud(); }")
open('hold9.html', 'w').write(s)
D = json.load(open('hold9-art.json')); j = lambda o: json.dumps(o).replace('<', '\\u003c')
open('hold9-page.html', 'w').write(s.replace('__DATA__', j(D)).replace('__SPRITES__', j(json.load(open('sprites2.json')))).replace('__SRC__', j(json.load(open('hold7-src.json')))))
print('ok')
