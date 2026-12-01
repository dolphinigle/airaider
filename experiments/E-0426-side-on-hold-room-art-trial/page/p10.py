# E-0426 round 10 (D-1103 point 830): breaks and admiring, the War Room for the quest squad, one Build mode (foundations, digging,
# moving rooms, decorations), Dormitory and Prison as bed slots, the gate at the ground floor's end, four seasons with the painted
# panorama and weather particles, the end-of-week moment.  hold9.html -> hold10.html + hold10-page.html
import json, re
s = open('hold9.html').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, ('COUNT', s.count(a), a[:120]); s = s.replace(a, b)

# ---- Decorate becomes Build (one mode: open slots, move rooms, slide stairs, place decorations)
s = s.replace('data-layer=decorate', 'data-layer=build')
rep("#scr[data-art=chibi] .stair,#scr[data-art=chibi] .bgd{display:none}",
    "#scr[data-art=chibi] .stair,#scr[data-art=chibi] .bgd{display:none}\n.bo{display:none}#scr[data-layer=build] .bo{display:inline}#scr[data-layer=build] .room{cursor:grab}\n.ghostc{cursor:pointer}.ghostc:hover rect.gl{stroke:#fff}\n@keyframes fall{0%{transform:translate(0,0) rotate(0);opacity:0}10%{opacity:1}90%{opacity:1}100%{transform:translate(var(--dx),var(--dy)) rotate(var(--rot));opacity:0}}\n@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}\n.bub{animation:bob 1.6s ease-in-out infinite;transform-box:fill-box}\n#stock9 .r.flash{background:#3a5a2a;transition:background .2s}")
rep("['decorate', '🪴 Decorate', '#36c3d9']", "['build', '🔨 Build', '#36c3d9']")
rep("if (layer !== 'decorate' && (seat || mh))", "if (layer !== 'build' && (seat || mh))")
rep("  if (layer === 'decorate') {\n    const ti", "  if (layer === 'build') {\n    const rm = e.target.closest('.room'), gc = e.target.closest('.ghostc');\n    if (gc) { pan = null; return; }\n    if (rm && !e.target.closest('.tray')) { const R = RK(rm.dataset.room), p = svgPt(e); drag = { kind: 'room', R, dx: p.x - COL(R.c), dy: p.y - ROW[R.r] }; pan = null; scr.setPointerCapture(e.pointerId); e.preventDefault(); return; }\n    const ti")
rep("if (layer !== 'decorate' && S.hold)", "if (layer !== 'build' && S.hold)")
rep("if (h === 'decorate') setLayer('decorate');", "if (h === 'build' || h === 'decorate') setLayer('build');")
rep("'🪴 Decorate: drag onto any corridor · drag back here to put away · slide stairs by ⇆'",
    "'🔨 Build: click ⛏ dig or 🪵 frame to open a slot · drag a room to move or swap it · slide stairs by ⇆ · decorations: drag onto a corridor, back here to put away'")

# ---- rooms: the War Room (the quest squad waits there), three Dormitories and their beds, the Prison's cells
rep("  { k: 'guild', short: '◆ +3', c: 1, r: 'up',", "  { k: 'war', short: '⚔ 2 away', c: 2, r: 'up', art: 'warroom-t2', chibi: 'warroom-t2', name: 'War Room', tier: 2, out: '⚔ Bandit Ford · back wk 33', slots: 0, kind: 'q', col: '#8a3a2a' },\n  { k: 'guild', short: '◆ +3', c: 1, r: 'up',")
rep("name: 'Dormitory', tier: 2, out: '🛏 7 / 8 beds', slots: 1,", "name: 'Dormitory', tier: 2, out: '🛏 4 beds · 9 / 12 in all', slots: 1,")
rep("  { k: 'kitchen',", "  { k: 'dorm2', short: '🛏 4 beds', c: 3, r: 'gr', art: 'views-dormitory-t2', chibi: 'chibi8-t3', name: 'Dormitory', tier: 2, out: '🛏 4 beds', slots: 0, lounge: 'rest', kind: 'h', col: '#4f78a8' },\n  { k: 'dorm3', short: '🛏 4 beds', c: 3, r: 'b1', art: 'views-dormitory-t2', chibi: 'chibi8-t3', name: 'Dormitory', tier: 2, out: '🛏 4 beds', slots: 0, lounge: 'rest', kind: 'h', col: '#4f78a8' },\n  { k: 'kitchen',")
rep("out: '⛓ 2 / 3 cells'", "out: '⛓ 4 cells · 2 held'")
rep("out: '⛏ 9 ore / wk'", "out: '⛏ miner away · 0 / wk'")
rep("name: 'Maren', room: 'guild', role: 'idle',", "name: 'Maren', room: 'war', role: 'quest',")
rep("name: 'Riyuu', room: 'mine', role: 'work',", "name: 'Riyuu', room: 'war', role: 'quest', qjob: 'mine',")
# the job a merc holds: on a break or on a quest it keeps its job
rep("const jobOf = m => m.dest ?", "const jobOf = m => m.brk ? m.brk : m.role === 'quest' ? (m.qjob || null) : m.dest ?")
rep("const whereTxt = m => m.dest ?", "const whereTxt = m => m.role === 'quest' ? '⚔ On a quest' : m.brk ? (m.dest && m.nextRole === 'brk' ? `☕ To the ${RK(m.dest).name} for a break` : m.role === 'brk' ? `☕ Break at the ${RK(m.room).name}` : `→ Back to the ${RK(m.brk).name}`) : m.dest ?")
rep("const idlers = k => MERCS.filter(m => m.room === k && m.role === 'idle');", "const idlers = k => MERCS.filter(m => m.room === k && (m.role === 'idle' || m.role === 'brk' || m.role === 'quest'));")
rep("function refuse(m, R) {\n", "function refuse(m, R) {\n  if (m.role === 'quest') return `${m.name} is away on a quest (back week 33)`;\n")
# a merc on a break or a quest wears a bubble; a merc away on a quest shows dim on its job card
rep("  idlers(R.k).forEach((m, i) => { g += mercSvg(m, R.lounge || 'idle', idleX(R, i), ROW[R.r] + RH - 3, i % 2 === 0, 'mh anim'); g += nameTag(m, idleX(R, i), ROW[R.r] + RH - MH - 6, true); });",
    "  idlers(R.k).forEach((m, i) => { g += mercSvg(m, m.role === 'idle' ? (R.lounge || 'idle') : 'idle', idleX(R, i), ROW[R.r] + RH - 3, i % 2 === 0, 'mh anim'); g += nameTag(m, idleX(R, i), ROW[R.r] + RH - MH - 6, true); const b = m.role === 'quest' ? '⚔' : m.role === 'brk' ? m.bub : ''; if (b) g += bubble(idleX(R, i) + 14, ROW[R.r] + RH - MH - 4, b); });")
rep("function nameTag(m, x, y, idle) {", "const bubble = (x, y, t) => `<g class=\"bub\"><circle cx=\"${x}\" cy=\"${y}\" r=\"13\" fill=\"#fbf7ef\" stroke=\"#2a2118\" stroke-width=\"1.6\"/><polygon points=\"${x - 7},${y + 9} ${x - 1},${y + 11} ${x - 10},${y + 18}\" fill=\"#fbf7ef\" stroke=\"#2a2118\" stroke-width=\"1.2\"/>${T(x, y + 5, t, { a: 'middle', s: 14, st: false })}</g>`;\nfunction nameTag(m, x, y, idle) {")
rep("<image href=\"${D.F[u.id]}\" x=\"${sx}\" y=\"${ys}\" width=\"${z}\" height=\"${z}\" clip-path=\"inset(0 round 6px)\" ${u.dest ? 'opacity=\".5\"' : ''}/>",
    "<image href=\"${D.F[u.id]}\" x=\"${sx}\" y=\"${ys}\" width=\"${z}\" height=\"${z}\" clip-path=\"inset(0 round 6px)\" ${u.dest || u.role === 'quest' ? 'opacity=\".45\"' : ''}/>${u.role === 'quest' ? T(sx + z / 2, ys + z / 2 + 6, '⚔', { a: 'middle', s: 16 }) : ''}")
# the company list: who is away
rep("else { const idle = MERCS.filter(m => !jobOf(m) && !m.dest), work = MERCS.filter(m => jobOf(m) || m.dest);",
    "else { const away = MERCS.filter(m => m.role === 'quest'), idle = MERCS.filter(m => !jobOf(m) && !m.dest && m.role !== 'quest'), work = MERCS.filter(m => (jobOf(m) || m.dest) && m.role !== 'quest');")
rep("<h5>Working · ${work.length}</h5>${work.map(unitRow).join('')}", "<h5>Working · ${work.length}</h5>${work.map(unitRow).join('')}${away.length ? `<h5>On a quest · ${away.length}</h5>${away.map(unitRow).join('')}` : ''}")
rep("const held = S.hold && MK(S.hold), idle = MERCS.filter(m => !jobOf(m) && !m.dest);", "const held = S.hold && MK(S.hold), idle = MERCS.filter(m => !jobOf(m) && !m.dest && m.role !== 'quest');")
rep("if (a === 'fill') { MERCS.filter(m => !jobOf(m) && !m.dest)", "if (a === 'fill') { MERCS.filter(m => !jobOf(m) && !m.dest && m.role !== 'quest')")
rep("  else { S.hold = S.hold === c.m.id ? null : c.m.id;", "  else if (c.m.role === 'quest') { S.hold = null; S.msg = refuse(c.m, RK('kitchen')); renderAll(); }\n  else { S.hold = S.hold === c.m.id ? null : c.m.id;")
rep("if (R) assign(c.m, R); else { S.hold = null; renderAll(); } }", "if (R && c.m.role !== 'quest') assign(c.m, R); else { S.hold = null; S.msg = c.m.role === 'quest' ? refuse(c.m, R || RK('kitchen')) : ''; renderAll(); } }")
# a merc moved while on a break drops the break
rep("function assign(m, R) {\n  const why = refuse(m, R); S.hold = null; S.best = null;\n  if (why) { S.msg = why; return renderAll(); }",
    "function assign(m, R) {\n  const why = refuse(m, R); S.hold = null; S.best = null;\n  if (why) { S.msg = why; return renderAll(); }\n  delete m.brk;")
# the walker's tag says where and why
rep("${T(0, -4.5, '→ ' + RK(m.dest).name, { a: 'middle', s: 11, c: '#ffe9a8', st: false })}</g>`; }\n  const s = spriteOf",
    "${T(0, -4.5, wTag(m), { a: 'middle', s: 11, c: '#ffe9a8', st: false })}</g>`; }\n  const s = spriteOf")
rep("${T(0, -4.5, '→ ' + RK(m.dest).name, { a: 'middle', s: 11, c: '#ffe9a8', st: false })}</g>`;\n}",
    "${T(0, -4.5, wTag(m), { a: 'middle', s: 11, c: '#ffe9a8', st: false })}</g>`;\n}\nconst wTag = m => m.brk && m.nextRole === 'brk' ? m.bub + ' break' : m.brk ? '→ back to work' : '→ ' + RK(m.dest).name;")
rep("if (done) { w.el.remove(); WALK.splice(wi, 1); w.m.room = w.m.dest; w.m.role = w.m.nextRole; delete w.m.dest; renderAll(); continue; }",
    "if (done) { w.el.remove(); WALK.splice(wi, 1); w.m.room = w.m.dest; w.m.role = w.m.nextRole; delete w.m.dest; if (w.m.role === 'brk') breakBack(w.m); else if (w.m.role === 'work') delete w.m.brk; renderAll(); continue; }")

# ---- the hold's slots: rooms, open slots (a ground lot, a timber foundation, a dug room), solid earth and open air
rep("const SPAN = { up: [0, 1], gr: [0, 2], b1: [0, 2] };", "let SPAN = { up: [0, 1], gr: [0, 2], b1: [0, 2] };")
rep("const ROWS = ['up', 'gr', 'b1'];", "let ROWS = ['up', 'gr', 'b1'];")
rep("let art = 'painted';", """let art = 'painted';
const ALLR = ['up', 'gr', 'b1', 'b2', 'b3'], NCOL = 5, ABOVE = r => r === 'up', BELOW = r => r[0] === 'b';
let OPEN = [{ c: 4, r: 'gr', t: 'lot' }, { c: 3, r: 'up', t: 'frame' }];
const roomIn = (c, r) => ROOMS.find(R => R.c === c && R.r === r), openIn = (c, r) => OPEN.find(o => o.c === c && o.r === r);
const solid = (c, r) => roomIn(c, r) || (openIn(c, r) && openIn(c, r).t !== 'lot');      // a built slot: a room, a foundation or a dug room
const PRICE = { up: 20, b1: 20, b2: 40, b3: 60 };                                           // mirrored: one step from the ground costs the same up or down
function canOpen(c, r) {
  if (c < 0 || c >= NCOL || roomIn(c, r) || openIn(c, r) || r === 'gr') return false;
  if (ABOVE(r)) return !!solid(c, 'gr');                                                     // a foundation stands on a built slot
  const up = ALLR[ALLR.indexOf(r) - 1];
  return r === 'b1' || !!solid(c, up) || !!solid(c - 1, r) || !!solid(c + 1, r);            // dug from the ground, or next to a dug slot
}
function respan() {
  ROWS = ALLR.filter(r => ROOMS.some(R => R.r === r) || OPEN.some(o => o.r === r && o.t !== 'lot'));
  SPAN = {}; ROWS.forEach(r => { const cs = [...ROOMS.filter(R => R.r === r).map(R => R.c), ...OPEN.filter(o => o.r === r && o.t !== 'lot').map(o => o.c)]; SPAN[r] = [Math.min(...cs), Math.max(...cs)]; });
}
respan();""")
rep("function rockCell(c, r, cost, special) {", "function rockCellOld(c, r, cost, special) {")
rep("function plot(c) {", """function rockCell(c, r) {
  const x = COL(c), y = ROW[r], fill = r === 'b1' ? '#6b4a2e' : '#57524c';
  let g = `<rect x="${x - GAP / 2}" y="${y - 6}" width="${RW + GAP}" height="${RH + CH + BM + 6}" fill="${fill}"/>`;
  seed = c * 31 + y; for (let i = 0; i < 16; i++) g += `<circle class="bgd" cx="${x + 10 + rnd() * (RW - 20)}" cy="${y + 10 + rnd() * (RH - 20)}" r="${2 + rnd() * 7}" fill="#000" opacity=".15"/>`;
  if (canOpen(c, r)) g += ghostLabel(c, r, `⛏ dig · ${PRICE[r]} g`);
  return g;
}
const ghostLabel = (c, r, t) => { const x = COL(c), y = ROW[r]; return `<g class="bo ghostc" data-open="${c},${r}"><rect class="gl" x="${x + 6}" y="${y + 6}" width="${RW - 12}" height="${RH - 12}" rx="10" fill="rgba(54,195,217,.12)" stroke="#36c3d9" stroke-width="2.5" stroke-dasharray="8 5"/><rect x="${x + RW / 2 - 62}" y="${y + RH / 2 - 15}" width="124" height="30" rx="15" fill="#0c3640" stroke="#36c3d9" stroke-width="2"/>${T(x + RW / 2, y + RH / 2 + 5.5, t, { a: 'middle', s: 14, c: '#bff3fb', st: false })}</g>`; };
function airCell(c, r) { return canOpen(c, r) ? ghostLabel(c, r, `🪵 frame · ${PRICE[r]} g`) : ''; }
function openCell(o) {
  const x = COL(o.c), y = ROW[o.r];
  let g = '';
  if (o.t === 'frame') {                                                                     // a timber foundation: the sky shows through
    g += `<rect x="${x}" y="${y}" width="${RW}" height="${RH}" fill="#f6efe2" opacity=".14"/><line x1="${x}" y1="${y + RH * .45}" x2="${x + RW}" y2="${y + RH * .45}" stroke="#8a5a30" stroke-width="7"/><line x1="${x + 6}" y1="${y + RH}" x2="${x + RW / 2}" y2="${y + RH * .45}" stroke="#8a5a30" stroke-width="5"/><line x1="${x + RW - 6}" y1="${y + RH}" x2="${x + RW / 2}" y2="${y + RH * .45}" stroke="#8a5a30" stroke-width="5"/><rect x="${x}" y="${y + RH - 8}" width="${RW}" height="8" fill="#b07a45"/>`;
  } else if (o.t === 'dug') {                                                                // a dug room: rough rock held by timber props
    g += `<rect x="${x}" y="${y}" width="${RW}" height="${RH}" fill="#3b2a1c"/>`; seed = o.c * 17 + y; for (let i = 0; i < 10; i++) g += `<circle class="bgd" cx="${x + 10 + rnd() * (RW - 20)}" cy="${y + 10 + rnd() * (RH - 30)}" r="${2 + rnd() * 6}" fill="#000" opacity=".22"/>`;
    g += [26, RW - 26].map(dx => `<rect x="${x + dx - 7}" y="${y + 8}" width="14" height="${RH - 8}" fill="#a8763f" stroke="#4a3018" stroke-width="1.5"/>`).join('') + `<rect x="${x + 12}" y="${y + 6}" width="${RW - 24}" height="13" fill="#a8763f" stroke="#4a3018" stroke-width="1.5"/>`;
  } else g += `<rect class="bo" x="${x + 8}" y="${y + 30}" width="${RW - 16}" height="${GL - y - 38}" rx="10" fill="rgba(255,255,255,.1)" stroke="#f3ece0" stroke-opacity=".65" stroke-dasharray="7 5" stroke-width="2"/>`;
  return g;
}
// the '+ Build here' pills sit on top of the stairs and decorations (a new floor's stairs run through its one room)
const pillsG = () => OPEN.map(o => { const x = COL(o.c), y = ROW[o.r], px = o.t === 'lot' ? x + RW / 2 : x + RW - 64; return `<g class="bo ghostc" data-empty="${o.c},${o.r}"><rect x="${px - 56}" y="${y + 24}" width="112" height="30" rx="15" fill="#1d1712" stroke="#f3ece0" stroke-width="1.5"/>${T(px, y + 44.5, '+ Build here', { a: 'middle', s: 14, st: false })}</g>`; }).join('');
function gate() {                                                                            // the gate stands at the ground floor's open end, on the next slot's edge: no column of its own
  const x = spanX('gr')[1] + 4, y = WL('gr') + 6, H = 104, W = 58;
  let g = `<g class="gate"><rect x="${x}" y="${y - H}" width="10" height="${H}" fill="#6b4424" stroke="#2b1d10" stroke-width="1.5"/><rect x="${x + W - 10}" y="${y - H}" width="10" height="${H}" fill="#6b4424" stroke="#2b1d10" stroke-width="1.5"/><path d="M${x - 4},${y - H} Q${x + W / 2},${y - H - 26} ${x + W + 4},${y - H}" fill="none" stroke="#5a3a1e" stroke-width="8"/><rect x="${x + 10}" y="${y - H + 14}" width="${W - 20}" height="${H - 14}" fill="#8a5a30" stroke="#2b1d10" stroke-width="1.2"/>` + [0, 1, 2].map(i => `<line x1="${x + 10 + (i + 1) * (W - 20) / 4}" y1="${y - H + 14}" x2="${x + 10 + (i + 1) * (W - 20) / 4}" y2="${y}" stroke="#5a3a1e" stroke-width="1.5"/>`).join('') + `<circle cx="${x + W / 2 + 8}" cy="${y - H / 2 + 6}" r="3" fill="#2b1d10"/></g>`;
  g += `<g class="ixr" data-act="gate" style="cursor:pointer"><rect x="${x - 34}" y="${y - H - 58}" width="126" height="24" rx="12" fill="#1d1712" opacity=".94" stroke="#e8b64a"/>${T(x + 29, y - H - 41.5, '🚪 2 recruits wait', { a: 'middle', s: 12.5, c: '#ffe9a8', st: false })}</g>`;
  return g;
}
function roofs() {                                                                           // a roof over each column's top built slot, joined along a row
  const tops = []; for (let c = 0; c < NCOL; c++) tops.push(solid(c, 'up') ? 'up' : roomIn(c, 'gr') ? 'gr' : null);
  let g = '';
  for (let c = 0; c < NCOL;) { const r = tops[c]; if (!r) { c++; continue; } let e = c; while (e + 1 < NCOL && tops[e + 1] === r) e++; g += roof(c, e, ROW[r] - 6); c = e + 1; }
  return g;
}
function cellsG() {
  let g = '';
  for (const r of ALLR) for (let c = 0; c < NCOL; c++) {
    if (roomIn(c, r)) continue; const o = openIn(c, r);
    if (o) g += openCell(o); else if (BELOW(r)) g += rockCell(c, r); else if (ABOVE(r)) g += airCell(c, r);
  }
  return g + frame() + `<g class="roofs">${roofs()}</g>` + gate();
}
function plot(c) {""")
rep("""  let g = frame() + roof(0, 1, ROW.up - 6) + roof(2, 2, ROW.gr - 6);
  g += `<g id="rooms">${ROOMS.map(roomPic).join('')}</g><g id="hl"></g><g id="mercs"></g>`;
  g += plot(3) + plot(4);
  g += rockCell(3, 'b1', 20) + rockCell(4, 'b1', 20);
  for (let c = 0; c < 5; c++) g += rockCell(c, 'b2', c < 2 ? 40 : '?');
  for (let c = 0; c < 5; c++) g += rockCell(c, 'b3', '?');
  return g;""", """  return `<g id="cells">${cellsG()}</g><g id="rooms">${ROOMS.map(roomPic).join('')}</g><g id="hl"></g><g id="mercs"></g>`;""")

# ---- the backdrop: a code-drawn sky by season, the painted panorama strip for the season, weather particles
rep("""  let g = `<rect x="0" y="0" width="1280" height="${GL}" fill="url(#sky)"/>`;""", """  let g = `<rect x="0" y="0" width="1280" height="${GL}" fill="url(#sky)"/><g id="sun"></g>`;""")
rep("""  g += `<path class="bgd" d="M0,${GL - 130} L120,${GL - 210} L230,${GL - 160} L360,${GL - 240} L500,${GL - 150} L640,${GL - 220} L780,${GL - 160} L930,${GL - 250} L1080,${GL - 170} L1280,${GL - 230} L1280,${GL} L0,${GL} Z" fill="#8e95a3" opacity=".65"/>`;
  g += `<path d="M0,${GL - 30}""", """  { const [pw, ph] = DIM['pano-s1'], w = 1400, h = w * ph / pw; g += `<image id="pano" class="bgd" href="${A['pano-s' + (SEAS.indexOf(season) + 1)]}" x="-60" y="${GL - 18 - h}" width="${w}" height="${h}"/>`; }
  g += `<g id="wx" class="bgd"></g>`;
  g += `<path id="grass" d="M0,${GL - 30}""")
rep("""<rect x="0" y="${GL - 4}" width="1280" height="9" fill="#5f7f3e"/>`;""", """<rect id="grass2" x="0" y="${GL - 4}" width="1280" height="9" fill="#5f7f3e"/>`;""")
rep("let fg = 'solid', lab = 'all', layer = 'rooms';", "let fg = 'solid', lab = 'all', layer = 'rooms';")
rep("const SS = 1430 / 1280,", """const SEAS = ['spring', 'summer', 'autumn', 'winter'];
let season = 'autumn', week = 31;
const SKY = { spring: ['#8cc4ea', '#e6f4f7'], summer: ['#5aa6e8', '#d7eef8'], autumn: ['#9fb6c9', '#f1dfc0'], winter: ['#a9b8c8', '#eef2f5'] };
const GRASS = { spring: ['#86b55a', '#6f9a44'], summer: ['#6f9a3e', '#58802e'], autumn: ['#a08a48', '#7f6c34'], winter: ['#eef3f6', '#d6e0e6'] };
// weather particles by season, in front of the panorama and behind the hold (only the open sky shows them)
const WX = { spring: ['#ffc6dc', 'petal'], summer: ['#fff3a0', 'mote'], autumn: ['#d9772b', 'leaf'], winter: ['#ffffff', 'snow'] };
function weather() {
  const [col, kind] = WX[season]; seed = 11; let g = '';
  for (let i = 0; i < (kind === 'snow' ? 80 : 46); i++) {
    const x = rnd() * 1300 - 10, y = 40 + rnd() * (GL - 120), d = 6 + rnd() * 7, del = -rnd() * d, dx = (kind === 'mote' ? (rnd() - .5) * 60 : 40 + rnd() * 80) + 'px', dy = (kind === 'mote' ? -30 - rnd() * 40 : 160 + rnd() * 160) + 'px', rot = (kind === 'leaf' || kind === 'petal' ? 200 + rnd() * 300 : 0) + 'deg';
    const sh = kind === 'leaf' ? `<ellipse cx="0" cy="0" rx="5" ry="2.6" fill="${i % 3 ? col : '#b8461f'}"/>` : kind === 'petal' ? `<ellipse cx="0" cy="0" rx="3.4" ry="2" fill="${col}"/>` : kind === 'snow' ? `<circle r="${3.4 + rnd() * 2.6}" fill="${col}" stroke="#8ea4b8" stroke-width="1"/>` : `<circle r="1.8" fill="${col}" opacity=".9"/>`;
    g += `<g transform="translate(${x},${y})"><g class="pt" style="--dx:${dx};--dy:${dy};--rot:${rot};animation:fall ${d}s linear ${del}s infinite">${sh}</g></g>`;
  }
  return g;
}
function setSeason(sn) {
  season = sn; const [a, b] = SKY[sn], st = scr.querySelectorAll('#sky stop'); st[0].setAttribute('stop-color', a); st[1].setAttribute('stop-color', b);
  $('#pano').setAttribute('href', A['pano-s' + (SEAS.indexOf(sn) + 1)]); $('#grass').setAttribute('fill', GRASS[sn][0]); $('#grass2').setAttribute('fill', GRASS[sn][1]);
  $('#wx').innerHTML = weather(); $('#sun').innerHTML = sn === 'summer' ? `<circle class="bgd" cx="1130" cy="120" r="34" fill="#fff4b8" opacity=".9"/>` : '';
  scr.querySelectorAll('.roofs').forEach(el => el.classList.toggle('snow', sn === 'winter')); redrawSnow();
  const t = document.getElementById('seasonB'); if (t) t.textContent = `Week ${week} · ${sn[0].toUpperCase() + sn.slice(1)}`;
}
// snow lies on the roofs in winter
function redrawSnow() { const el = $('#snowcaps'); if (!el) return; if (season !== 'winter') { el.innerHTML = ''; return; } let g = ''; for (let c = 0; c < NCOL; c++) { const r = solid(c, 'up') ? 'up' : roomIn(c, 'gr') ? 'gr' : null; if (!r) continue; const y = ROW[r] - 6 - 46, x0 = COL(c) - 4, x1 = COL(c) + RW + 4; g += `<path d="M${x0},${y + 2} Q${(x0 + x1) / 2},${y - 9} ${x1},${y + 2} L${x1 - 4},${y + 9} Q${(x0 + x1) / 2},${y + 3} ${x0 + 4},${y + 9} Z" fill="#fbfdff" stroke="#c9d6df" stroke-width="1"/>`; } el.innerHTML = g; }
const SS = 1430 / 1280,""")
rep("""<g id="mid">${mid()}</g>""", """<g id="snowcaps"></g><g id="mid">${mid()}</g>""")

rep('<g id="decos">${decoLayer()}</g>', '<g id="decos">${decoLayer()}</g><g id="pills">${pillsG()}</g>')
# ---- redraws after the layout changes
rep("const redrawRooms = () => { $('#rooms').innerHTML = ROOMS.map(roomPic).join(''); $('#mid').innerHTML = mid(); };",
    "const redrawRooms = () => { respan(); $('#cells').innerHTML = cellsG(); $('#rooms').innerHTML = ROOMS.map(roomPic).join(''); $('#mid').innerHTML = mid(); $('#pills').innerHTML = pillsG(); redrawSnow(); };")

# ---- Build mode: open a slot (scaffold, dust, a tag), move or swap a room by dragging it
rep("""  if (drag.kind === 'deco') { const o = DECOS[drag.i];""", """  if (drag.kind === 'room') { const R = drag.R, [aw, ah] = [RW, RH], tg = cellAtPt(p), ok = tg && moveWhy(R, tg.c, tg.r) === ''; $('#ghost').innerHTML = (tg ? `<rect x="${COL(tg.c)}" y="${ROW[tg.r]}" width="${RW}" height="${RH}" rx="6" fill="${ok ? 'rgba(111,208,138,.25)' : 'rgba(224,80,63,.25)'}" stroke="${ok ? '#6fd08a' : '#e0503f'}" stroke-width="4"/>` : '') + `<g opacity=".8"><image href="${A[art === 'chibi' ? R.chibi : R.art]}" x="${p.x - drag.dx}" y="${p.y - drag.dy}" width="${aw}" height="${ah}" preserveAspectRatio="xMidYMax slice"/><rect x="${p.x - drag.dx}" y="${p.y - drag.dy}" width="${aw}" height="${ah}" fill="none" stroke="#36c3d9" stroke-width="3"/></g>`; return; }
  if (drag.kind === 'deco') { const o = DECOS[drag.i];""")
rep("""  if (drag.kind === 'deco' && scrPt(e).y > 950) {""", """  if (drag.kind === 'room') { $('#ghost').innerHTML = ''; const tg = cellAtPt(svgPt(e)), R = drag.R; drag = null; if (tg && !(tg.c === R.c && tg.r === R.r)) moveRoom(R, tg.c, tg.r); return; }
  if (drag.kind === 'deco' && scrPt(e).y > 950) {""")
rep("function setLayer(l) {", """const cellAtPt = p => { const c = Math.floor((p.x - X0 + GAP / 2) / (RW + GAP)), r = ALLR.find(r => p.y >= ROW[r] - 6 && p.y < ROW[r] + RH + CH + BM); return c >= 0 && c < NCOL && r ? { c, r } : null; };
const placeWhy = (R, r) => R.k === 'mine' && !BELOW(r) ? 'The Mine stays below ground' : (R.k === 'farm' || R.k === 'pasture') && r !== 'gr' ? `The ${R.name} stays on the ground floor` : '';
function moveWhy(R, c, r) {
  const O = roomIn(c, r);
  if (O && O !== R) return placeWhy(R, r) || placeWhy(O, R.r);
  if (!O && !openIn(c, r)) return BELOW(r) ? 'Dig this slot first' : ABOVE(r) ? 'Build a foundation here first' : '';
  return placeWhy(R, r);
}
const leftAs = r => ABOVE(r) ? 'frame' : BELOW(r) ? 'dug' : 'lot';
function moveRoom(R, c, r) {
  const why = moveWhy(R, c, r); if (why) return toast(why, '#ffb4a8');
  const O = roomIn(c, r), oc = R.c, or = R.r;
  if (O) { O.c = oc; O.r = or; } else { OPEN = OPEN.filter(o => !(o.c === c && o.r === r)); OPEN.push({ c: oc, r: or, t: leftAs(or) }); }
  R.c = c; R.r = r; redrawRooms(); redrawMercs(); redrawStairs(); renderJobs();
  toast(O ? `Swapped the ${R.name} and the ${O.name}: free, any week` : `Moved the ${R.name}: free, any week; its workers come along`, '#bff3fb'); poof(c, r, 'Moved');
}
function openSlot(c, r) {
  if (!canOpen(c, r)) return; const t = ABOVE(r) ? 'frame' : 'dug', newRow = !ROWS.includes(r);
  OPEN.push({ c, r, t }); gold -= PRICE[r]; renderGold();
  if (newRow) { const up = ALLR[ALLR.indexOf(r) - 1]; STAIRS.push({ id: 's' + (STAIRS.length + 1), lo: ABOVE(r) ? up : r, up: ABOVE(r) ? r : up, x: COL(c) + 4, flip: STAIRS.length % 2 === 1, art: 'stairs-' + (1 + STAIRS.length % 2) }); }
  redrawRooms(); redrawStairs(); poof(c, r, t === 'frame' ? 'Foundation built' : 'Dug out');
  toast(`${t === 'frame' ? 'A foundation' : 'A dug room'} for ${PRICE[r]} g: now pick a building for it${newRow ? '; a new floor gets its stairs' : ''}`, '#bff3fb');
}
function poof(c, r, t) {                                                                     // the construction beat (D-1190): scaffold, dust, a tag
  const x = COL(c), y = ROW[r], el = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  let g = `<g class="scaf">` + [0, 1, 2, 3].map(i => `<line x1="${x + 10 + i * (RW - 20) / 3}" y1="${y + RH}" x2="${x + 10 + i * (RW - 20) / 3}" y2="${y}" stroke="#a87a4a" stroke-width="4"/>`).join('') + [.3, .65].map(f => `<line x1="${x}" y1="${y + RH * f}" x2="${x + RW}" y2="${y + RH * f}" stroke="#a87a4a" stroke-width="4"/>`).join('') + `</g>`;
  for (let i = 0; i < 8; i++) g += `<circle class="pt" cx="${x + RW * (.15 + i * .1)}" cy="${y + RH - 8}" r="9" fill="#d9cbb4" opacity="0" style="animation:rise 1.2s ease-out ${i * .06}s 1"/>`;
  g += `<g class="pt" style="animation:twinkle 1.6s ease-out 1"><rect x="${x + RW / 2 - 70}" y="${y + RH / 2 - 4}" width="140" height="28" rx="14" fill="#f2c230" stroke="#5a3e00"/>${T(x + RW / 2, y + RH / 2 + 15, t + '!', { a: 'middle', s: 15, c: '#2a2118', st: false })}</g>`;
  el.innerHTML = g; $('#ghost').appendChild(el); setTimeout(() => el.remove(), 1600);
}
let gold = 156; const renderGold = () => { const el = document.getElementById('goldB'); if (el) el.textContent = '🪙 ' + gold; };
// ---- breaks (flavour only): every few seconds one worker walks to a Morale room for a quick break, or to a Prestige room to admire it, then walks back
const BREAKS = [['tavern', '🍺'], ['guild', '✨']];
function breakNow() {
  const pool = MERCS.filter(m => m.role === 'work' && !m.dest && !m.brk && m.room); if (!pool.length) return;
  const m = pool[Math.floor(Math.random() * pool.length)], opts = BREAKS.filter(([k]) => k !== m.room), [k, b] = opts[Math.floor(Math.random() * opts.length)];
  m.brk = m.room; m.bub = b; sendWalk(m, m.room, slotX(RK(m.room), 0), k, 'brk'); renderAll();
}
function breakBack(m) { setTimeout(() => { if (!m.brk || m.role !== 'brk' || m.dest) return; sendWalk(m, m.room, idleX(RK(m.room), 0), m.brk, 'work'); renderAll(); }, 4200); }
setInterval(() => { if (layer === 'rooms' && !scr.hasAttribute('data-zoom') && !MERCS.some(m => m.brk)) breakNow(); }, 6500);
// ---- the end of the week: goods fly from the rooms to the stock, Morale pops over the need rooms, a level-up, the week turns
function endWeek() {
  const host = $('#ghost'); let n = 0;
  ROOMS.forEach(R => {
    const goods = R.kind === 'p' && workers(R.k).length ? R.tiles.map(t => t[0]) : [], x = COL(R.c) + RW / 2, y = ROW[R.r] + RH / 2;
    goods.forEach((gd, i) => { const el = document.createElementNS('http://www.w3.org/2000/svg', 'g'); el.innerHTML = `<rect x="-17" y="-17" width="34" height="34" rx="8" fill="#fbfaf7" stroke="#e8b64a" stroke-width="2"/><image href="${D.G[gd]}" x="-15" y="-15" width="30" height="30"/>`; el.setAttribute('transform', `translate(${x},${y})`); host.appendChild(el); const d = 300 + n++ * 120; el.animate([{ transform: `translate(${x}px,${y}px) scale(.4)`, opacity: 0 }, { transform: `translate(${x}px,${y - 40}px) scale(1.2)`, opacity: 1, offset: .3 }, { transform: `translate(-30px,${200 + i * 50}px) scale(.7)`, opacity: .9 }], { duration: 1500, delay: d, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'both' }).onfinish = () => el.remove(); });
    if (R.kind === 'n' && R.k !== 'dorm') { const el = document.createElementNS('http://www.w3.org/2000/svg', 'g'); el.innerHTML = T(0, 0, '🙂 +2 Morale', { a: 'middle', s: 17, c: '#bff3a8' }); host.appendChild(el); el.animate([{ transform: `translate(${x}px,${y + 28}px)`, opacity: 0 }, { transform: `translate(${x}px,${y + 8}px)`, opacity: 1, offset: .3 }, { transform: `translate(${x}px,${y - 12}px)`, opacity: 0 }], { duration: 1800, delay: 400, fill: 'both' }).onfinish = () => el.remove(); }
  });
  const m = MK('sael'), R = RK(m.room || 'library'), el = document.createElementNS('http://www.w3.org/2000/svg', 'g'); el.innerHTML = `<rect x="-58" y="-16" width="116" height="26" rx="13" fill="#f2c230" stroke="#5a3e00"/>` + T(0, 3, '▲ Spirit Lv 8!', { a: 'middle', s: 14, c: '#2a2118', st: false }); host.appendChild(el);
  const lx = slotX(R, 0), ly = ROW[R.r] + RH - MH - 14; el.animate([{ transform: `translate(${lx}px,${ly + 20}px) scale(.5)`, opacity: 0 }, { transform: `translate(${lx}px,${ly}px) scale(1.1)`, opacity: 1, offset: .25 }, { transform: `translate(${lx}px,${ly - 10}px) scale(1)`, opacity: 1, offset: .85 }, { transform: `translate(${lx}px,${ly - 20}px)`, opacity: 0 }], { duration: 2600, delay: 900, fill: 'both' }).onfinish = () => el.remove();
  setTimeout(() => { document.querySelectorAll('#stock9 .r').forEach((r, i) => setTimeout(() => { r.classList.add('flash'); setTimeout(() => r.classList.remove('flash'), 400); }, i * 60)); }, 1500);
  setTimeout(() => { week++; setSeason(season); toast(`Week ${week} begins`, '#ffe9a8'); }, 2600);
}
function setLayer(l) {""")
# clicks in Build mode: open a slot, or the empty slot's build menu; the gate
rep("  if (act === 'key') { scr.toggleAttribute('data-key'); redrawHud(); return; }",
    "  if (act === 'key') { scr.toggleAttribute('data-key'); redrawHud(); return; }\n  if (act === 'gate') return toast('The gate: two recruits wait to be seen (the Recruit screen opens)', '#ffe9a8');\n  if (layer === 'build') { const go = e.target.closest('[data-open]'), em = e.target.closest('[data-empty]'); if (go) { const [c, r] = go.dataset.open.split(','); return openSlot(+c, r); } if (em) return toast('The build menu opens: pick a building for this slot (D-1192)', '#bff3fb'); return; }")
# the top bar: gold, the season (click to preview the four), Build, End week
rep("""<span class="wk">Week 31 · Autumn</span>""", """<button type="button" class="wk" id="seasonB" data-act="season" title="Click: preview the four seasons" style="cursor:pointer;border:0;background:none;color:inherit;font:inherit">Week 31 · Autumn</button>""")
rep("""<span class="res">🪙 156</span>""", """<span class="res" id="goldB">🪙 156</span>""")
rep("""<button type="button" class="tbtn end">End week ▸</button>""", """<button type="button" class="tbtn end" data-act="end">End week ▸</button>""")
rep("""  if (a === 'back') return unzoom();
  if (a === 'fill')""", """  if (a === 'back') return unzoom();
  if (a === 'season') return setSeason(SEAS[(SEAS.indexOf(season) + 1) % 4]);
  if (a === 'build') return setLayer(layer === 'build' ? 'rooms' : 'build');
  if (a === 'end') return endWeek();
  if (a === 'fill')""")
# address states for checks
rep("if (h === 'full') { fg = 'full'; scr.dataset.fg = fg; redrawHud(); }", """if (h === 'full') { fg = 'full'; scr.dataset.fg = fg; redrawHud(); }
setSeason(SEAS.includes(h) ? h : 'autumn');
if (h === 'break') breakNow();
if (h === 'endweek') setTimeout(endWeek, 300);
if (h === 'build-moved') { setLayer('build'); moveRoom(RK('smithy'), 3, 'up'); }
if (h === 'build-dug') { setLayer('build'); openSlot(1, 'b2'); }
if (h === 'jobs-quest') { setLayer('jobs'); }""")
rep("// states from the address for checks: #zoom-kitchen, #jobs, #decorate, #chibi, #key, #titles, #zoom2", "// states from the address for checks: #zoom-kitchen, #jobs, #build, #chibi, #key, #titles, #zoom2, #full, #spring/#summer/#winter, #break, #endweek, #build-moved, #build-dug")
# the layers figure: the ground floor's rooms only (the War Room sits up, the second Dormitory at column 3)
rep("const gr = ROOMS.filter(R => R.r === 'gr'),", "const gr = ROOMS.filter(R => R.r === 'gr' && R.c > 0 && R.c < 3),")
open('hold10.html', 'w').write(s)
D = json.load(open('hold10-art.json')); j = lambda o: json.dumps(o).replace('<', '\\u003c')
open('hold10-page.html', 'w').write(s.replace('__DATA__', j(D)).replace('__SPRITES__', j(json.load(open('sprites2.json')))).replace('__SRC__', j(json.load(open('hold7-src.json')))))
print('ok', len(s))

# ---- the page's prose for round 10
s = open('hold10.html').read()
rep("<h1>The hold, with the jobs board in its Jobs layer</h1>", "<h1>The hold: breaks, the War Room, one Build mode, beds and seasons</h1>")
i = s.index('<p>The screen is the game'); j = s.index('</p>', i) + 4
s = s[:i] + """<p>Round 10 adds your point-830 rulings to the main screen. Workers stay at their posts; every few seconds one walks off for a short break at the Tavern (🍺) or to admire the Guild Hall (✨), then walks back. The quest squad waits in the <b>War Room</b>. <b>Build</b> mode now covers everything: open slots, move rooms, slide stairs, place decorations. There are three Dormitories of four beds each, and the gate sits at the ground floor's end. Click the season in the top bar to switch between the painted panorama's four seasons, each with its own weather, or press <b>End week</b>.</p>""" + s[j:]
i = s.index('<p class="hint">'); j = s.index('</p>', i) + 4
s = s[:i] + """<p class="hint"><b>Build</b> (🔨 in the top bar or the bottom bar):
<ul>
<li>click a <b>⛏ dig</b> or <b>🪵 frame</b> slot to open it (it costs 20 g one floor from the ground, 40 g two floors), then <b>+ Build here</b>;</li>
<li>drag a room onto an open slot to move it, or onto another room to swap them (the Mine refuses to go above ground);</li>
<li>slide the stairs with ⇆;</li>
<li>drag decorations from the chest.</li>
</ul>
<b>Season:</b> click "Week 31 · Autumn". <b>End week ▸</b> plays the week's end. <b>Jobs:</b> as before. Riyuu's Mine seat shows him away (⚔), and clicking a merc on a quest says so.</p>""" + s[j:]
i = s.index('  <h2>This round, then the earlier points</h2>'); j = s.index('<section class="band"><div class="wrap">\n  <h2>Tiers 1 to 5, tuned</h2>')
s = s[:i] + """  <h2>Round 10: your rulings in the mock</h2>
  <div class="qa">
    <div class="card"><h3>Breaks and admiring</h3><p>Workers are at their posts almost all the time. Every few seconds (20 to 40 in the game) one worker is picked at random. They walk to a Morale room for a quick break (🍺 at the Tavern) or to a Prestige room to admire it (✨ at the Guild Hall), stay a moment, then walk back. Only one is out at a time, and none during the Jobs layer. The company list says "☕ Break at the Tavern" and the job card still counts them. Moving a merc cancels their break. Flavour only.</p></div>
    <div class="card"><h3>The War Room holds the quest squad</h3><p>Mercs away on a quest stand in the War Room with a ⚔ bubble, and the room's label names the quest and the week they return. A merc keeps their job while away: Riyuu's Mine seat stays his, shown dim with ⚔, and the Mine idles, as the rule already says. They are listed under "On a quest". Picking them up is refused with the reason. No clock: it is always the same day.</p></div>
    <div class="card"><h3>One Build mode, with foundations</h3><p>Decorate merged into Build. Every slot is one of four things:
<ul>
<li>solid earth (⛏ dig);</li>
<li>open air (🪵 frame: a timber foundation on a built slot);</li>
<li>an open, empty room (+ Build here);</li>
<li>a building.</li>
</ul>
Ground-floor lots are always open. The price is one table mirrored up and down: 20 g one floor from the ground, 40 g two floors, 60 g three. A new floor gets its stairs. Moving or swapping a room is free in any week, and the slot it leaves stays open. No demolishing.</p></div>
    <div class="card"><h3>Beds: Dormitory and Prison slots</h3><p>A Dormitory slot holds 4 beds, and the mock has three (9 mercs, 12 beds; the third is underground). The Prison works the same way, with cells. One upgrade raises every Dormitory at once, so the tier sits on the building type, not on each slot. Each extra slot costs about 4 times today's room price. The price bands now jump every 12 beds (3 slots) instead of every 10 rooms, rounded up. Manpower stays the real limit.</p></div>
    <div class="card"><h3>The gate costs no column</h3><p>The gate stands at the open end of the ground floor, on the edge of the next lot, and moves out as the hold grows. Recruits wait there ("🚪 2 recruits wait"; clicking it opens the Recruit screen), and squads leave and return through it. There is no yard slot.</p></div>
    <div class="card"><h3>Seasons, weather and the week's end</h3><p>The sky is drawn by code with its own colours for each season; the land is the painted panorama, four seasons in one call. Each season has its own particles: petals, pollen motes, falling leaves, snow, plus snow on the roofs in winter. <b>End week</b> sends each workshop's goods flying to the stock, pops Morale over the need rooms and shows a level-up, then the week turns. Week events go into the newspaper with the room's picture (no scene played on the hold).</p></div>
    <div class="card"><h3>Decorations: Prestige rewards for now</h3><p>Decorations come as Prestige rewards for now. They become trophies from <b>achievements</b> once the final game exists (logged as a to-do). The chest in Build mode is unchanged: drag pieces onto a corridor.</p></div>
    <div class="card"><h3>How many images per call</h3><p>
<ul>
<li>Room pictures: one building and place, six tiers, one 3072 × 2592 call.</li>
<li>Chibi icons: one building's six squares, one call.</li>
<li>Decorations: about 12 per transparent call.</li>
<li>Stairs: 2 flights per call.</li>
<li>Panorama: one region's four seasons, one 3840 × 2048 call.</li>
</ul>
They all share one art-style line, the one already used for the rooms.</p></div>
  </div>
</div></section>

<section class="band alt-band"><div class="wrap">
  <h2>The panorama: four seasons in one call</h2>
  <div id="pano4" style="display:grid;gap:6px"></div>
  <div class="scroll" style="margin-top:14px"><table>
    <thead><tr><th>Haiku, 0-10</th><th class="n">Score</th><th>Why</th></tr></thead>
    <tbody>
      <tr><td>The same land in all four</td><td class="n win">9</td><td>Hills, river, bridge, village and mountains all in the same places</td></tr>
      <tr><td>Each season reads</td><td class="n">8</td><td>Autumn and winter are unmistakable; spring and summer are closer</td></tr>
      <tr><td>The sky cut away cleanly</td><td class="n">7</td><td>Clean silhouettes; maybe a faint fringe on the snowy peaks</td></tr>
      <tr><td>Calm behind the buildings</td><td class="n">7</td><td>The open middle suits it; the busy trees at the ends compete a little</td></tr>
      <tr><td>Flat bottom edge</td><td class="n">5</td><td>The river runs off the bottom. Harmless, because the hold's ground strip covers it. The prompt will move the river into the middle distance</td></tr>
    </tbody>
  </table></div>
  <p class="mut" style="margin-top:8px">The strip is 3840 px wide, so it never has to repeat: a hold of 6 to 7 rooms with slow scrolling for depth fits inside it. The particles that belong to the picture itself (smoke from the village chimney, mist off a waterfall) take anchors the way the rooms' fires do, read from the picture once. Weather is drawn by code. $0.025 at medium quality; on Batch about $0.013 a region.</p>
</div></section>

""" + s[j:]
rep("""      <tr><td><b>OpenAI in all</b> (of the $1 allowed)</td><td class="n">34</td><td class="n"><b>$0.59</b></td></tr>""",
    """      <tr><td>Rounds 8-9: the tuned Smithy again (below ground, tier 1 to 2)</td><td class="n">1</td><td class="n">$0.039</td></tr>
      <tr><td>Round 10: the four-season panorama, 3840 × 2048</td><td class="n">1</td><td class="n">$0.025</td></tr>
      <tr><td><b>OpenAI in all</b> (of the $1 allowed)</td><td class="n">36</td><td class="n"><b>$0.62</b></td></tr>""")
rep("""      <tr><td>Haiku: checks, reads and render checks, all rounds</td><td class="n">about 60</td><td class="n">about $0.07</td></tr>""",
    """      <tr><td>Haiku: checks, reads and render checks, all rounds</td><td class="n">about 70</td><td class="n">about $0.10</td></tr>""")
rep("""// the raid stage: tier 4""", """document.getElementById('pano4').innerHTML = SEAS.map((n, i) => `<figure style="margin:0"><img src="${A['pano-s' + (i + 1)]}" alt="The valley in ${n}" style="width:100%;display:block;background:linear-gradient(${SKY[n][0]},${SKY[n][1]});border-radius:6px"><figcaption style="font-size:13px">${n[0].toUpperCase() + n.slice(1)}</figcaption></figure>`).join('');
// the raid stage: tier 4""")
open('hold10.html', 'w').write(s)
jj = lambda o: json.dumps(o).replace('<', '\\u003c')
open('hold10-page.html', 'w').write(s.replace('__DATA__', jj(D)).replace('__SPRITES__', jj(json.load(open('sprites2.json')))).replace('__SRC__', jj(json.load(open('hold7-src.json')))))
print('prose ok')
