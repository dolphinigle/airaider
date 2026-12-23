// E-0636 mock: draws the end-of-week screen in three layouts from sim.js's report.
{
const $ = id => document.getElementById(id), stage = $('stage'), { WP, wp } = Sim;
const IMG = { ore: 'iron-ore', 'iron tools': 'iron-tools' }, BP = { lodge: 'hunterslodge', lab: 'alchemylab', yard: 'workyard' };
const SK = { 'elemental-magic': 'magic', polearm: 'melee', 'weapon-and-shield': 'melee' };
const RAR = { 1: ['#8d8579'], 1.5: ['#8d8579', '#4f9a4a'], 2: ['#4f9a4a'], 2.5: ['#4f9a4a', '#3f7fce'], 3: ['#3f7fce'], 4: ['#8a55cc'] };
const rar = u => { const c = RAR[u.star]; return c.length === 1 ? `linear-gradient(${c[0]},${c[0]})` : `repeating-linear-gradient(135deg,${c[0]} 0 7px,${c[1]} 7px 14px)`; };
const cap = s => s[0].toUpperCase() + s.slice(1), num = n => Math.abs(n).toLocaleString('en-US');
const gi = (g, c = '') => `<img class="g ${c}" src="img/g/${IMG[g] || g}.webp" alt="${g}">`, up = '<span class="ar u"></span>', dn = '<span class="ar d"></span>';
const coin = '<svg class="coin" viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="15" fill="#e8b23f" stroke="#8a5a10" stroke-width="2.5"/><circle cx="17" cy="17" r="9.5" fill="none" stroke="#a8721c" stroke-width="2"/></svg>';
const gem = '<svg class="gem" viewBox="0 0 34 34" aria-hidden="true"><path d="M17 2 31 17 17 32 3 17Z" fill="#a47df0" stroke="#5b36a6" stroke-width="2.5"/><path d="M17 8 24 17 17 17Z" fill="#dcc9ff"/></svg>';
const lock = '<svg viewBox="0 0 16 16"><path d="M4 7V5a4 4 0 0 1 8 0v2h1v7H3V7Zm2 0h4V5a2 2 0 0 0-4 0Z" fill="currentColor"/></svg>', bed = '<svg viewBox="0 0 16 16"><path d="M1 3h2v6h12v5h-2v-2H3v2H1Zm3 2h4v3H4Z" fill="currentColor"/></svg>', arr = '<svg viewBox="0 0 16 16"><path d="M8 1 15 9H10.5V15H5.5V9H1Z" fill="currentColor"/></svg>';
let G, L = 'A', seed = 7, ackd = 0;
const U = id => G.unit(id);
const face = (id, w = 64, m = '', o = {}) => { const u = U(id), mk = { up: ['#8fd97f', arr], lock: ['#ffc45c', lock], bed: ['#ff8f7d', bed] }[m]; return `<span class="f ${o.off ? 'off' : ''}" style="--w:${w}px;--r:${rar(u)}" title="${u.n}"><img src="img/u/${id}.webp" alt="${u.n}">${o.lvl === false ? '' : `<em>Lv ${u.lvl}</em>`}${mk ? `<span class="m" style="color:${mk[0]}">${mk[1]}</span>` : ''}</span>`; };
const wks = l => l >= 99 ? '' : l <= 0 ? 'out' : `${Math.max(1, Math.ceil(l))} ${Math.ceil(l) > 1 ? 'weeks' : 'week'} left`;
const named = (id, w, m, o) => `<span class="nm">${face(id, w, m, o)}<b>${U(id).n}</b></span>`;
const names = ids => ids.length > 3 ? `${ids.slice(0, 2).map(i => U(i).n).join(', ')} and ${ids.length - 2} more` : ids.map(i => U(i).n).join(', ').replace(/, ([^,]*)$/, ' and $1');

function line(p, w, h) { // the gold line: first and last value written out
  const lo = Math.min(...p), hi = Math.max(...p), X = i => 8 + i * (w - 16) / (p.length - 1), Y = v => h - 10 - (v - lo) / (hi - lo || 1) * (h - 22), d = p.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
  return `<svg width="${w}" height="${h}" role="img" aria-label="Gold held, last ${p.length} weeks"><path d="${d}L${X(p.length - 1)} ${h}L8 ${h}Z" fill="rgba(232,178,63,.2)"/><path d="${d}" fill="none" stroke="#f0c25a" stroke-width="3.5" stroke-linejoin="round"/><circle cx="${X(p.length - 1)}" cy="${Y(p.at(-1))}" r="6" fill="#fff2cf"/></svg>`;
}
const net = (g, px = 46) => `<span class="big ${g.net < 0 ? 'down' : 'up'}" style="font-size:${px}px">${g.net < 0 ? dn : up}${num(g.net)}</span>`;
function flow(g) {
  const rows = [[g.won ? 'Quest' : 'Quest lost', g.quest, 1], ['Trade', g.trade, 1], ['Wages', g.wages, 0], ['Healing', g.heal, 0], ['New beds', g.spent, 0]].filter(r => r[1] || r[0] === 'Quest lost'), mx = Math.max(...rows.map(r => r[1]));
  return `<div class="flow">${rows.map(([n, v, inn]) => `<span>${n}</span><i style="width:${v / mx * 100}%;background:${inn ? '#6db35f' : '#cf6a56'}"></i><span class="n">${v}</span>`).join('')}</div>`;
}
const goldPanel = r => `<section class="panel pop"><h2>Gold this week</h2><div class="row">${coin}${net(r.gold)}<span class="sp dim" style="font-size:22px">${num(r.gold.now)} now</span></div>${r.gold.record ? '<div class="amber" style="font-weight:700;margin-top:6px">Best week so far</div>' : ''}${flow(r.gold)}<div style="margin-top:12px">${line(r.gold.hist, 358, 92)}</div><div class="dim" style="font-size:17px">Gold held, last ${r.gold.hist.length} weeks</div></section>`;
const pre = (r, w) => { const p = r.prestige, from = Math.max(0, p.now - p.gain); return `<div class="row">${gem}<span style="font-size:20px">Prestige</span><b style="font-size:25px">${p.now} / ${p.next}</b><span class="sp" style="color:var(--violet);font-weight:700">${up}${p.gain}</span></div><div class="gauge" style="margin:10px 0 8px;${w ? `width:${w}px` : ''}"><i style="width:${from / p.next * 100}%"></i><i style="left:${from / p.next * 100}%;width:${p.gain / p.next * 100}%"></i></div><div>${p.prize ? `<b class="amber">Prize reached at ${p.prize}. </b>` : ''}Next prize in about ${p.prizeIn} ${p.prizeIn > 1 ? 'weeks' : 'week'}</div>`; };

function change(c) {
  if (c.t === 'dorm') return `<div class="ch">${`<img class="g" style="border-radius:8px;object-fit:cover" src="img/b/dormitory.webp" alt="">`}<span>Better beds: Morale ${up}0.8</span><span class="tag ${c.stuck ? 'z' : 'y'} sp">${c.stuck ? `${c.stuck} still stuck` : 'Worked'}</span></div>`;
  if (c.t === 'over') return `<div class="ch">${c.back ? face(c.back, 48) : gi(c.good)}<span>${c.back ? `${U(c.back).n} is back at work` : `Enough ${c.good} again`}</span>${gi(c.good, 's')}<span class="tag y sp">Solved</span></div>`;
  const w = wp(c.to), v = c.now > c.was + .2 ? (c.left <= 3 ? ['n', 'Still short'] : c.prev <= 3 ? ['y', 'Solved'] : ['y', 'More made']) : c.sick ? ['n', 'Fell ill'] : c.left <= 3 ? ['n', 'Did not help'] : ['z', 'Not needed'];
  return `<div class="ch">${face(c.unit, 48)}<span>${U(c.unit).n} to the ${w.n}</span>${c.good ? gi(c.good, 's') : gem}<b>${c.was} to ${c.now} a week</b><span class="tag ${v[0]} sp">${v[1]}</span></div>`;
}
const moveTxt = f => `${f.from === 'idle' ? 'Send' : 'Move'} ${U(f.unit).n} to the ${wp(f.to).n}`;
function fixBtn(f, here) {
  if (!f) return ''; const on = G.s.orders.some(o => o.key === f.key), other = !on && f.unit && G.s.orders.some(o => o.unit === f.unit);
  if (other) return `<div class="chip dim">${U(f.unit).n} is already moving</div>`;
  if (f.t === 'dorm') return `<button class="fix ${on ? 'on' : ''}" data-fix="${f.key}"><img class="g" style="border-radius:7px;object-fit:cover" src="img/b/dormitory.webp" alt=""><span>${on ? 'New beds next week' : 'Buy better beds'}<small>${on ? 'Click to undo' : '400 gold, Morale 0.8 up for all'}</small></span></button>`;
  const c = f.cost, sm = on ? 'Click to undo' : here ? `${f.was} to ${f.gain}` : `${f.good ? cap(f.good) : 'Prestige'} ${f.was} to ${f.gain}${c ? `, ${c.pre ? 'Prestige' : c.good} ${c.was} to ${c.to}` : ''}`;
  return `<button class="fix ${on ? 'on' : ''}" data-fix="${f.key}">${face(f.unit, here ? 38 : 46, '', { lvl: !here })}<span>${on ? `${U(f.unit).n} moves next week` : here ? `Move ${U(f.unit).n} here` : moveTxt(f)}<small>${sm}</small></span></button>`;
}
const why = t => t.why.unit ? `${face(t.why.unit, 44, t.why.t === 'sick' ? 'bed' : '', { off: t.why.t === 'sick' })}<span>${t.why.text}</span>` : `<span>${t.why.text}</span>`;
const fxs = t => t.fx.map(f => f.t === 'work' ? `<span class="chip">${gi(f.good, 's')}${wp(f.wp).n} made ${f.made} of ${f.can}</span>` : f.t === 'morale' ? `<span class="chip down">${dn}Morale ${f.n} for all</span>` : f.t === 'slow' ? '<span class="chip">All work a fifth slower</span>' : `<span class="chip">${f.units.slice(0, 2).map(i => face(i, 34, '', { lvl: false })).join('')} ${names(f.units)} can't level up</span>`).join('');
const head = t => t.kind === 'good' ? (t.left <= 0 ? `No ${t.good} left` : `${cap(t.good)}: ${wks(t.left)}`) : t.kind === 'idle' ? `${U(t.unit).n} has no job` : t.kind === 'beds' ? `${t.fx[0].units.length} held back by Morale` : `Gold: ${t.left} ${t.left === 1 ? 'week' : 'weeks'} left at this pace`;
const icon = t => t.kind === 'good' ? gi(t.good, 'l') : t.kind === 'idle' ? face(t.unit, 60) : t.kind === 'beds' ? `<img class="g l" style="border-radius:9px;object-fit:cover" src="img/b/dormitory.webp" alt="">` : coin;
const soft = t => t.kind === 'good' ? t.left > 1 : true;
const brief = (t, i) => `<article class="tr pop ${soft(t) ? 'soft' : ''}" style="--i:${i + 3}"><div class="row">${icon(t).replace('g l', 'g')}<h3 class="${soft(t) ? 'amber' : 'down'}">${head(t)}</h3></div>${fixBtn(t.fix)}</article>`;
const trouble = (t, i) => `<article class="tr pop ${soft(t) ? 'soft' : ''}" style="--i:${i + 3}"><div class="row">${icon(t)}<div><h3 class="${soft(t) ? 'amber' : 'down'}">${head(t)}</h3>${t.kind === 'good' ? `<span class="dim">needs ${t.ask} a week, made ${t.made}</span>` : ''}</div></div><div class="row">${why(t)}</div>${t.fx.length && t.kind !== 'beds' ? `<div class="row wrapr" style="gap:8px" data-drop>${fxs(t)}</div>` : ''}${fixBtn(t.fix)}</article>`;
const lowest = r => Object.entries(r.low).filter(([, l]) => l.left <= 12).sort((a, b) => a[1].left - b[1].left).slice(0, 3);
const well = r => { const l = lowest(r); return `<div class="panel pop"><div class="big up" style="font-size:34px">All well</div>${l.length ? `<div class="dim" style="margin:12px 0 8px">Next to watch</div><div class="row wrapr">${l.map(([g, x]) => `<span class="chip">${gi(g, 's')}${wks(x.left)}</span>`).join('')}</div>` : '<div style="margin-top:8px">No store is running down.</div>'}</div>`; };
const card = (x, w, i) => { const u = U(x.u), s = SK[u.skill] || u.skill; return `<div class="card pop" style="--cw:${w}px;--r:${rar(u)};--i:${i}"><img class="p" src="img/u/${x.u}.webp" alt=""><b>${u.n}</b><span class="lv">${up}${x.lvl}<img src="img/s/${s}.webp" alt="${s}"></span></div>`; };
const next = '<button class="next" id="next">Next Week</button>';
const top = r => `<div class="top"><b>Week ${r.week}</b><span>${r.season}</span></div>`;
const stuckRow = x => `<div class="row" data-drop>${face(x.u, 52, 'lock')}<span>Morale <b class="down">${x.has}</b>, needs ${x.need}</span><span class="sp row dim" style="gap:7px">${x.why === 'beds' ? 'poor beds' : `no ${x.why} ${gi(x.why, 's')}`}</span></div>`;

const LAY = {
  A(r) {
    const n = r.ups.length, ch = r.changes.slice(0, n > 8 ? 2 : 3), full = ch.length > 1 || n > 4, w = n <= 4 ? (full ? 122 : 140) : n <= 10 ? 104 : 80, T = r.trouble.slice(0, 3), more = r.trouble.length - T.length, st = r.stuck.slice(0, full ? (n > 5 && ch.length > 1 ? 1 : 2) : 3);
    return `${top(r)}<div class="A"><div class="col">${goldPanel(r)}<section class="panel pop" style="--i:1">${pre(r)}</section></div>
    <div class="col">${r.changes.length ? `<section class="panel pop" style="--i:2"><h2>Your changes</h2>${ch.map(change).join('')}</section>` : ''}
      <section class="panel pop" style="--i:2"><h2>${n ? 'Levelled up' : 'Nobody levelled up'}</h2><div class="row wrapr" style="gap:10px;align-items:start">${r.ups.map((x, i) => card(x, w, i + 3)).join('')}</div>
      ${r.soon.length ? `<h2 style="margin-top:20px" data-drop>Next week</h2><div class="row wrapr" style="gap:14px" data-drop>${r.soon.slice(0, 8).map(i => face(i, full ? 48 : 58)).join('')}${r.soon.length > 8 ? `<span class="dim">and ${r.soon.length - 8} more</span>` : ''}</div>` : ''}
      ${st.length ? `<h2 style="margin-top:20px" data-drop>Held back</h2><div style="display:grid;gap:10px">${st.map(stuckRow).join('')}${r.stuck.length > st.length ? `<span class="dim">and ${r.stuck.length - st.length} more</span>` : ''}</div>` : ''}</section></div>
    <div class="col">${T.length ? T.map((t, i) => (i < 2 ? trouble : brief)(t, i)).join('') : well(r)}${more > 0 ? `<div class="chip" style="font-size:18px">Also: ${r.trouble.slice(3).map(head).join(', ')}</div>` : ''}<div style="margin-top:auto;text-align:right">${next}</div></div></div>`;
  },
  B(r) {
    const by = Object.fromEntries(r.trouble.filter(t => t.kind === 'good').map(t => [t.wp, t])), ups = Object.fromEntries(r.ups.map(x => [x.u, 1])), held = Object.fromEntries(r.stuck.map(x => [x.u, 1])), rest = r.trouble.filter(t => t.kind !== 'good');
    const mark = u => u.sick ? 'bed' : ups[u.id] ? 'up' : held[u.id] ? 'lock' : '';
    const tile = (w, i) => { const t = by[w.id], lk = r.lack[w.id], us = G.s.units.filter(u => u.job === w.id), m = r.made[w.id], d = m - r.last[w.id], l = w.good && r.low[w.good], c = t ? (soft(t) ? 'warn' : 'bad') : lk ? 'warn' : '';
      return `<section class="tile pop ${c}" style="--i:${i}"><div class="pic" style="background-image:url(img/b/${BP[w.id] || w.id}.webp)"><b>${w.n}</b></div><div class="in"><div class="row" style="gap:8px">${w.good ? gi(w.good, 's') : gem}<span class="out">${m}</span>${Math.abs(d) > .25 ? `<span class="${d > 0 ? 'up' : 'down'}">${d > 0 ? up : dn}${Math.abs(d).toFixed(1)}</span>` : '<span class="dim">a week</span>'}${l ? `<span class="sp ${l.left <= 3 ? (l.left <= 1 ? 'down' : 'amber') : 'dim'}" style="font-weight:600">${l.left > 12 ? `${l.stock} stored` : wks(l.left)}</span>` : ''}</div>
      <div class="faces">${us.slice(0, us.length > 4 ? 3 : 4).map(u => (t ? face : named)(u.id, t ? 44 : 58, mark(u), { off: u.sick })).join('')}${us.length > 4 ? `<b class="dim" style="align-self:center">and ${us.length - 3}</b>` : ''}</div>${t ? `<div class="why">${t.why.text}</div>${fixBtn(t.fix, 1)}` : lk ? `<div class="why amber">Not enough ${lk}</div>` : ''}</div></section>`; };
    return `${top(r)}<div class="B">${WP.map(tile).join('')}<div class="foot"><section class="panel" style="padding:14px 16px"><div class="row">${coin}${net(r.gold, 36)}<span class="sp dim">${num(r.gold.now)}</span></div>${line(r.gold.hist, 256, 74)}<div class="dim" style="font-size:17px">Earned ${r.gold.quest + r.gold.trade}, paid ${r.gold.wages + r.gold.heal + r.gold.spent}</div></section>
    <section class="panel" style="padding:14px 16px">${pre(r)}</section><section class="panel" style="padding:12px 16px;overflow:hidden"><div class="row" style="gap:14px;align-items:start;height:100%">${rest.length ? rest.slice(0, 2).map(t => `<div style="flex:1;display:grid;gap:7px"><b class="amber">${head(t)}</b><span style="font-size:17px">${cap(t.why.text)}</span>${fixBtn(t.fix)}</div>`).join('') : r.changes.length ? `<div style="flex:1">${r.changes.slice(0, 2).map(change).join('')}</div>` : `<div><b style="font-size:20px">${r.trouble.length ? '' : '<span class="up">All well.</span> '}${r.ups.length ? 'Levelled up' : 'Nobody levelled up'}</b><div class="row" style="margin-top:12px;gap:14px">${r.ups.slice(0, 7).map(x => named(x.u, 62, 'up')).join('')}</div></div>`}</div></section><div style="display:grid;align-content:center">${next}</div></div></div>`;
  },
  C(r) {
    const T = r.trouble.slice(0, 4), h = T.some(t => soft(t) === false);
    const chain = (t, i) => `<article class="tr chain pop ${soft(t) ? 'soft' : ''}" style="--i:${i + 1}"><div class="row">${why(t)}</div><span class="to"></span><div class="row">${icon(t)}<div><h3 class="${soft(t) ? 'amber' : 'down'}">${head(t)}</h3>${t.kind === 'good' ? `<span class="dim">needs ${t.ask} a week, made ${t.made}</span>` : ''}</div></div>${t.fx.length ? '<span class="to"></span>' : '<span></span>'}<div class="row wrapr" style="gap:8px">${fxs(t)}</div>${fixBtn(t.fix) || '<span></span>'}</article>`;
    return `${top(r)}<div class="C">${T.map(chain).join('')}${r.trouble.length > T.length ? `<div class="chip" style="font-size:18px">Also: ${r.trouble.slice(4).map(head).join(', ')}</div>` : ''}${r.changes.length ? `<section class="panel pop" style="padding:10px 18px"><h2 style="margin:0">Your changes</h2><div style="display:grid;grid-template-columns:1fr 1fr;gap:0 40px">${r.changes.slice(0, 4).map(change).join('')}</div></section>` : ''}
    <section class="panel sum pop" style="--i:5"><div><div class="row">${coin}${net(r.gold)}<span>gold</span></div><div style="margin-top:6px">Earned ${r.gold.quest + r.gold.trade}, paid ${r.gold.wages + r.gold.heal + r.gold.spent}, ${num(r.gold.now)} now</div></div><div style="width:270px">${pre(r)}</div>
    <div class="row wrapr" style="gap:14px 13px">${T.length ? '' : '<b class="up" style="font-size:28px;margin-right:12px">All well</b>'}${r.ups.length ? '<b style="font-size:20px">Levelled up</b>' : '<b class="dim">Nobody levelled up</b>'}${r.ups.slice(0, 6).map(x => named(x.u, 64, 'up')).join('')}${r.ups.length > 6 ? `<span>and ${r.ups.length - 6} more</span>` : ''}</div>${next}</section></div>`;
  },
};
function draw(still) {
  const r = G.s.report, m = r.moment && ackd !== r.week;
  const pics = h => h.replace(/img\/[ugcsb]\/[\w-]+\.webp/g, p => (window.PICS || {})[p] || p); // the page ships its pictures in pics.js
  stage.innerHTML = pics(`<div class="fort"></div>${LAY[L](r)}${m ? `<button class="moment" id="moment"><img src="img/c/${r.moment.u}.webp" alt=""><b>${U(r.moment.u).n} is level ${r.moment.lvl}</b><span>The first in the company</span></button>` : ''}`);
  for (const c of stage.querySelectorAll('.col')) { const d = [...c.querySelectorAll('[data-drop]')]; while (d.length && c.scrollHeight > c.clientHeight + 2) d.pop().remove(); } // a crowded week drops its least important rows
  if (still) stage.querySelectorAll('.pop').forEach(e => e.classList.remove('pop'));
  document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.l === L));
}
const go = () => { G.step(); draw(); };
function seek(ok) { for (let i = 0; i < 80; i++) { G.auto(); G.step(); if (ok(G.s.report)) break; } ackd = G.s.report.week; draw(); }
const start = () => { G = Sim.create(seed); ackd = 0; draw(); };
function fit() { const w = $('wrap').clientWidth, h = document.fullscreenElement ? innerHeight : 1e9, k = Math.min(w / 1600, h / 900); stage.style.transform = `scale(${k})`; stage.style.left = `${(w - 1600 * k) / 2}px`; $('wrap').style.height = `${900 * k}px`; }
stage.addEventListener('click', e => {
  if (e.target.closest('#moment')) { ackd = G.s.report.week; return draw(true); }
  if (e.target.closest('#next')) return go();
  const f = e.target.closest('[data-fix]'); if (!f) return; const k = f.dataset.fix;
  if (G.s.orders.some(o => o.key === k)) G.cancel(k); else G.order(G.s.report.trouble.find(t => t.fix && t.fix.key === k).fix); draw(true);
});
$('tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { L = b.dataset.l; draw(true); } });
$('calm').onclick = () => seek(r => !r.trouble.length); $('busy').onclick = () => seek(r => r.trouble.length >= 3); $('skip').onclick = () => { let n = 0; seek(() => ++n >= 10); };
$('reset').onclick = start; $('full').onclick = () => $('wrap').requestFullscreen && $('wrap').requestFullscreen().catch(() => {});
new ResizeObserver(fit).observe($('wrap')); document.addEventListener('fullscreenchange', fit); fit();
if (/^#[ABC]$/.test(location.hash)) L = location.hash[1];
start();
window.MOCK = { get G() { return G; }, set L(x) { L = x; draw(true); }, draw };
}
