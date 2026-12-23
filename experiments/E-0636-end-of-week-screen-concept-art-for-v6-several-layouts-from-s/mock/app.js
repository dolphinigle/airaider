// E-0636 mock: draws the end-of-week screen (layout A, the designer's pick) from sim.js's report.
{
const $ = id => document.getElementById(id), stage = $('stage'), wp = id => G.wp(id);
const IMG = { ore: 'iron-ore', 'iron tools': 'iron-tools' };
const SK = { 'elemental-magic': 'magic', polearm: 'melee', 'weapon-and-shield': 'melee' };
const RAR = { 1: ['#8d8579'], 1.5: ['#8d8579', '#4f9a4a'], 2: ['#4f9a4a'], 2.5: ['#4f9a4a', '#3f7fce'], 3: ['#3f7fce'], 4: ['#8a55cc'] };
const rar = u => { const c = RAR[u.star]; return c.length === 1 ? `linear-gradient(${c[0]},${c[0]})` : `repeating-linear-gradient(135deg,${c[0]} 0 7px,${c[1]} 7px 14px)`; };
const cap = s => s[0].toUpperCase() + s.slice(1), num = n => Math.abs(n).toLocaleString('en-US');
const gi = (g, c = '') => `<img class="g ${c}" src="img/g/${IMG[g] || g}.webp" alt="${g}">`, up = '<span class="ar u"></span>', dn = '<span class="ar d"></span>';
const coin = '<svg class="coin" viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="15" fill="#e8b23f" stroke="#8a5a10" stroke-width="2.5"/><circle cx="17" cy="17" r="9.5" fill="none" stroke="#a8721c" stroke-width="2"/></svg>';
const gem = '<svg class="gem" viewBox="0 0 34 34" aria-hidden="true"><path d="M17 2 31 17 17 32 3 17Z" fill="#a47df0" stroke="#5b36a6" stroke-width="2.5"/><path d="M17 8 24 17 17 17Z" fill="#dcc9ff"/></svg>';
const lock = '<svg viewBox="0 0 16 16"><path d="M4 7V5a4 4 0 0 1 8 0v2h1v7H3V7Zm2 0h4V5a2 2 0 0 0-4 0Z" fill="currentColor"/></svg>', bed = '<svg viewBox="0 0 16 16"><path d="M1 3h2v6h12v5h-2v-2H3v2H1Zm3 2h4v3H4Z" fill="currentColor"/></svg>', arr = '<svg viewBox="0 0 16 16"><path d="M8 1 15 9H10.5V15H5.5V9H1Z" fill="currentColor"/></svg>';
let G, seed = 7, ackd = 0, kind = 'merc', view = 'week', openN = null, talkOf = null; const said = {};
const U = id => G.unit(id);
const face = (id, w = 64, m = '', o = {}) => { const u = U(id), mk = { up: ['#8fd97f', arr], lock: ['#ffc45c', lock], bed: ['#ff8f7d', bed] }[m]; return `<span class="f ${o.off ? 'off' : ''}" style="--w:${w}px;--r:${rar(u)}" title="${u.n}"><img src="img/u/${id}${o.mood ? `-${o.mood}` : ''}.webp" alt="${u.n}">${o.lvl === false || !u.lvl ? '' : `<em>Lv ${u.lvl}</em>`}${mk ? `<span class="m" style="color:${mk[0]}">${mk[1]}</span>` : ''}</span>`; };
const wks = l => l >= 99 ? '' : l <= 0 ? 'out' : `${Math.max(1, Math.ceil(l))} ${Math.ceil(l) > 1 ? 'weeks' : 'week'} left`;
const names = ids => ids.length > 3 ? `${ids.slice(0, 2).map(i => U(i).n).join(', ')} and ${ids.length - 2} more` : ids.map(i => U(i).n).join(', ').replace(/, ([^,]*)$/, ' and $1');

function line(p, w, h) { // the gold line: first and last value written out
  const lo = Math.min(...p), hi = Math.max(...p), X = i => 8 + i * (w - 16) / (p.length - 1), Y = v => h - 10 - (v - lo) / (hi - lo || 1) * (h - 22), d = p.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
  return `<svg width="${w}" height="${h}" role="img" aria-label="Gold held, last ${p.length} weeks"><path d="${d}L${X(p.length - 1)} ${h}L8 ${h}Z" fill="rgba(232,178,63,.2)"/><path d="${d}" fill="none" stroke="#f0c25a" stroke-width="3.5" stroke-linejoin="round"/><circle cx="${X(p.length - 1)}" cy="${Y(p.at(-1))}" r="6" fill="#fff2cf"/></svg>`;
}
const net = (g, px = 46) => `<span class="big ${g.net < 0 ? 'down' : 'up'}" style="font-size:${px}px">${g.net < 0 ? dn : up}${num(g.net)}</span>`;
function flow(g) {
  const rows = [['Quest', g.quest, 1], ['Trade', g.trade, 1], ['Captives sold', g.caps, 1], ['Wages', g.wages, 0], ['Healing', g.heal, 0], ['Building', g.spent, 0]].filter(r => r[1] || r[0] === 'Quest'), mx = Math.max(...rows.map(r => r[1]));
  return `<div class="flow">${rows.map(([n, v, inn]) => `<span>${n}</span><i style="width:${v / mx * 100}%;background:${inn ? '#6db35f' : '#cf6a56'}"></i><span class="n">${v}</span>`).join('')}</div>`;
}
const fall = r => { const t = r.trouble.find(x => x.kind === 'gold'); return t ? `<div class="amber" style="margin-top:8px;font-weight:700">Falling: ${t.left} ${t.left === 1 ? 'week' : 'weeks'} left at this pace</div>` : ''; };
const goldPanel = (r, t) => `<section class="panel pop"><h2>Gold this week</h2><div class="row">${coin}${net(r.gold)}<span class="sp dim" style="font-size:22px">${num(r.gold.now)} now</span></div>${r.gold.record ? '<div class="amber" style="font-weight:700;margin-top:6px">Best week so far</div>' : ''}${flow(r.gold)}<div style="margin-top:12px" data-drop>${line(r.gold.hist, 358, t.gold && t.prize ? 34 : t.gold || t.prize ? 44 : 72)}</div><div class="dim" style="font-size:17px" data-drop>Gold held, last ${r.gold.hist.length} weeks</div>${fall(r)}${say(t.gold)}</section>`;
const pre = (r, w) => { const p = r.prestige, from = Math.max(0, p.now - p.gain); return `<div class="row">${gem}<span style="font-size:20px">Prestige</span><b style="font-size:25px">${p.now} / ${p.next}</b><span class="sp" style="color:var(--violet);font-weight:700">${up}${p.gain}</span></div><div class="gauge" style="margin:10px 0 8px;${w ? `width:${w}px` : ''}"><i style="width:${from / p.next * 100}%"></i><i style="left:${from / p.next * 100}%;width:${p.gain / p.next * 100}%"></i></div><div>${p.prize ? `<b class="amber">Prize reached at ${p.prize}</b><br>` : ''}Next: a prize in about ${p.prizeIn} ${p.prizeIn > 1 ? 'weeks' : 'week'}</div>`; };

const why = t => t.why.unit ? `${face(t.why.unit, 44, t.why.t === 'sick' ? 'bed' : '', { off: t.why.t === 'sick' })}<span>${t.why.text}</span>` : `<span>${t.why.text}</span>`;
const fxs = t => t.fx.map(f => f.t === 'work' ? `<span class="chip">${gi(f.good, 's')}${wp(f.wp).n} made ${f.made} of ${f.can}</span>` : f.t === 'morale' ? `<span class="chip down">${dn}${G.kind === 'thrall' ? 'Morale and Terror' : 'Morale'} down for all</span>` : f.t === 'slow' ? '<span class="chip">All work a fifth slower</span>' : `<span class="chip">${f.units.slice(0, 2).map(i => face(i, 34, '', { lvl: false })).join('')} ${names(f.units)} can't level up</span>`).join('');
const head = t => t.left <= 0 ? `No ${t.good} left` : `${cap(t.good)}: ${wks(t.left)}`;
const icon = t => gi(t.good, 'l'), soft = t => t.left > 1;
const trouble = (t, i, say1) => `<article class="tr pop ${soft(t) ? 'soft' : ''}" style="--i:${i + 3}"><div class="row">${icon(t)}<div><h3 class="${soft(t) ? 'amber' : 'down'}">${head(t)}</h3><span class="dim">needs ${t.ask} a week, made ${t.made}</span></div></div><div class="row">${why(t)}</div>${t.fx.length ? `<div class="row wrapr" style="gap:8px" data-drop>${fxs(t)}</div>` : ''}${say1}</article>`;
const lowest = r => Object.entries(r.low).filter(([, l]) => l.left <= 12).sort((a, b) => a[1].left - b[1].left).slice(0, 3);
const well = (r, t) => { const l = lowest(r); return `<div class="panel pop"><div class="big up" style="font-size:34px">Nothing is running out</div>${l.length ? `<div class="dim" style="margin:12px 0 8px">Next to watch</div><div class="row wrapr">${l.map(([g, x]) => `<span class="chip">${gi(g, 's')}${cap(g)}: ${wks(x.left)}</span>`).join('')}</div>` : '<div style="margin-top:8px">No store is running down.</div>'}${say(t.calm)}</div>`; };
const card = (x, w, i) => { const u = U(x.u), s = SK[u.skill] || u.skill; return `<div class="card pop" style="--cw:${w}px;--r:${rar(u)};--i:${i}"><img class="p" src="img/u/${x.u}.webp" alt=""><b>${u.n}</b><span class="lv">${up}${x.lvl}<img src="img/s/${s}.webp" alt="${s}"></span></div>`; };
const next = '<button class="next" id="next">Next Week</button>';
const top = r => `<div class="top"><b>Week <span class="no">${r.week}</span></b><span>${r.season}</span></div>`;
const stuckRow = x => { const t = U(x.u).thrall; return `<div class="row" data-drop>${face(x.u, 52, 'lock')}<span>${t ? 'Terror' : 'Morale'} <b class="down">${x.has}</b>, needs ${x.need}</span><span class="sp row dim" style="gap:7px">${x.why === 'beds' ? (t ? 'few goods for the cells' : 'poor beds') : x.why === 'control' ? 'Control is short' : `no ${x.why} ${gi(x.why, 's')}`}</span></div>`; };

// ---- comments: at most four a week, each under the fact it is about; the same line comes back as late as it can
const say = c => c ? `<div class="say">${face(c.u, 50, '', { lvl: false, mood: c.mood })}<p><b>${U(c.u).n}</b>${c.line}</p></div>` : '';
function talk(r) {
  if (talkOf && talkOf.week === r.week && talkOf.g === G) return talkOf;
  const out = { week: r.week, g: G }, used = new Set(), h = k => { let x = 2166136261; for (const c of `${seed}:${r.week}:${k}`) x = Math.imul(x ^ c.charCodeAt(0), 16777619) >>> 0; return x; };
  const put = (slot, ids, lines, mood, fill = x => x) => { const who = ids.filter(i => !used.has(i) && VOICE[i]); if (!who.length || used.size >= 4) return; const u = who[h(slot) % who.length], L = lines(u); if (!L || !L.length) return;
    const line = L.slice().sort((a, b) => (said[u + a] || 0) - (said[u + b] || 0) || h(a) - h(b))[0]; said[u + line] = r.week; used.add(u); out[slot] = { u, line: fill(line), mood }; };
  const by = k => u => (SAY[VOICE[u]] || {})[k], mercs = G.s.units.filter(u => !u.thrall && !u.sick).map(u => u.id), all = G.s.units.filter(u => !u.sick).map(u => u.id), T = r.trouble.find(t => t.kind === 'good');
  if (r.prestige.prize) put('prize', all, by('prize'), 'happy');
  if (r.control && r.control.ratio < 1) put('control', r.control.masters.filter(i => !U(i).sick), () => SAY_JOB.control, 'serious');
  if (T) { const at = G.s.units.filter(u => u.job === T.wp && !u.sick).map(u => u.id); put('short', at.length ? at : all, by(T.left <= 0 ? 'out' : 'short'), 'serious', l => l.replace('{g}', T.good)); }
  if (r.ups.length) put('level', r.ups.map(x => x.u), by('level'), 'happy');
  const done = r.captives && r.captives.list.find(c => c.done >= c.need && c.gain > 0); if (done) put('trained', [r.captives.handler], () => SAY_JOB.trained, 'happy', l => l.replace('{c}', done.n));
  if (r.stuck.length && h('held?') % 3) put('held', r.stuck.map(x => x.u), by('held'), 'serious');
  if (r.gold.record || r.gold.net > 330) put('gold', mercs, by('goldUp'), 'happy'); else if (r.gold.net < -150) put('gold', mercs, by('goldDown'), 'serious');
  if (!T) put('calm', all, by('calm'), 'happy');
  return (talkOf = out);
}
const chain = '<svg class="coin" viewBox="0 0 34 34" aria-hidden="true"><g fill="none" stroke="#cfd3da" stroke-width="4"><rect x="3" y="11" width="16" height="12" rx="6"/><rect x="15" y="11" width="16" height="12" rx="6"/></g></svg>';
function controlPanel(r, t) {
  const c = r.control, mx = Math.max(c.now, c.defiance) * 1.08, short = c.ratio < 1, d = c.defiance - c.was.defiance, e = c.now - c.was.now, bar = (n, v, col, x) => `<span>${n}</span><i style="width:${v / mx * 100}%;background:${col}"></i><span class="n">${v}${x ? ` <small class="${(x > 0) === (n === 'Control') ? 'up' : 'down'}">${x > 0 ? '+' : '−'}${Math.abs(x)}</small>` : ''}</span>`;
  return `<section class="panel pop" style="--i:3"><div class="row">${chain}<h2 style="margin:0">Control over the thralls</h2></div><div class="flow">${bar('Control', c.now, short ? '#ff8f7d' : '#6db35f', e)}${bar('Defiance', c.defiance, '#b58a5a', d)}</div>${short ? `<div class="down" style="margin-top:8px;font-weight:700">Short by ${Math.max(1, c.defiance - c.now)}: every thrall's Terror is at ${Math.floor(c.ratio * 100)}%</div>` : '<div style="margin-top:8px">Enough Control: Terror is at full</div>'}${c.away ? `<div class="row" style="margin-top:9px">${face(c.away, 44, 'bed', { off: true })}<span>${U(c.away).n} is in bed, ${c.weeks} more ${c.weeks > 1 ? 'weeks' : 'week'}</span></div>` : ''}${say(t.control)}</section>`;
}
function captivePanel(r, t) {
  const C = r.captives, ready = C.list.filter(c => c.done >= c.need), tr = C.list.filter(c => c.done < c.need).sort((a, b) => (a.need - a.done) - (b.need - b.done)); let sum = 0;
  const row = (c, rt) => `<div class="row" data-drop>${face(c.id, 50)}<div style="flex:1"><div class="row"><b>${c.n}</b><span class="sp">${rt}</span></div>${c.done < c.need ? `<div class="gauge" style="margin-top:5px;height:11px"><i style="width:${(c.done - c.gain) / c.need * 100}%;background:#b58a5a"></i><i style="left:${(c.done - c.gain) / c.need * 100}%;width:${c.gain / c.need * 100}%;background:#ffd9a3"></i></div>` : ''}</div></div>`;
  const rows = [...ready.map(c => row(c, `<b class="up">trained</b>, worth ${c.price}`)), ...tr.map(c => { sum += c.need - c.done; const w = Math.max(1, Math.ceil(sum / Math.max(1, C.work))); return row(c, `<span class="dim">trained in ${w} ${w > 1 ? 'weeks' : 'week'}</span>`); })];
  return `<section class="panel pop" style="--i:4"><h2>Captives</h2>${rows.length ? `<div style="display:grid;gap:11px">${rows.slice(0, 3).join('')}${rows.length > 3 ? `<span class="dim">and ${rows.length - 3} more</span>` : ''}</div>` : '<span class="dim">The pens are empty.</span>'}${say(t.trained)}</section>`;
}
const total = r => { // the average, a bar to the next goal as Prestige has, and what the goal is: the next level it is enough for
  const one = (n, g, col, lt, two) => { const nx = g.next || g.now, lo = Math.min(g.now, g.now - g.d), hi = Math.max(g.now, Math.min(nx, g.now - g.d)); return `<div><div class="row" style="gap:9px"><span style="font-size:${two ? 18 : 20}px">${n}</span><b style="font-size:${two ? 21 : 25}px;white-space:nowrap">${g.now.toFixed(1)}${g.next ? ` / ${g.next}` : ''}</b>${two ? '' : chg(g.d)}</div><div class="gauge" style="margin:9px 0 7px"><i style="width:${lo / nx * 100}%;background:${col}"></i><i style="left:${lo / nx * 100}%;width:${(hi - lo) / nx * 100}%;background:${g.d < 0 ? '#ff8f7d' : lt}"></i></div><div class="row"><span>${g.next ? `Next: ${two ? '' : 'enough for '}Lv ${g.lvl}` : 'Enough for every level'}</span>${two ? chg(g.d) : ''}</div></div>`; }, chg = d => (Math.abs(d) >= 0.05 ? `<b class="sp ${d > 0 ? 'up' : 'down'}" style="white-space:nowrap">${d > 0 ? up : dn}${Math.abs(d).toFixed(1)}</b>` : '');
  const t = r.mood.terror; return `<section class="panel pop" style="--i:2${t ? ';display:grid;grid-template-columns:1fr 1fr;gap:22px' : ''}">${one('Morale', r.mood.morale, '#d79a35', '#ffe0a0', !!t)}${t ? one('Terror', t, '#b8473a', '#ffb3a3', true) : ''}</section>`;
};
function screen(r) {
  const t = talk(r), n = r.ups.length, w = n <= 4 ? 136 : n <= 6 ? 96 : n <= 12 ? 84 : 70, st = r.stuck.slice(0, n > 4 ? 2 : 3), th = G.kind === 'thrall', all = r.trouble.filter(x => x.kind === 'good'), T = all.slice(0, th ? 1 : 3), rest = all.slice(T.length), close = r.soon.slice(0, 8);
  return `${top(r)}<div class="A"><div class="col">${goldPanel(r, t)}<section class="panel pop" style="--i:1">${pre(r)}${say(t.prize)}</section>${total(r)}</div>
  <div class="col"><section class="panel pop" style="--i:2"><h2>${n ? 'Levelled up' : 'Nobody levelled up'}</h2><div class="row wrapr" style="gap:10px;align-items:start">${r.ups.map((x, i) => card(x, w, i + 3)).join('')}</div>${say(t.level)}</section>
    ${close.length ? `<section class="panel pop" style="--i:3" data-drop><h2>Close to level up</h2><div class="row wrapr" style="gap:16px">${close.map(x => `<span class="near">${face(x.u, 54)}<i><b style="width:${x.xp}%"></b></i></span>`).join('')}${r.soon.length > 8 ? `<span class="dim">and ${r.soon.length - 8} more</span>` : ''}</div></section>` : ''}
    ${st.length ? `<section class="panel pop" style="--i:4"><h2>Held back</h2><div style="display:grid;gap:12px">${st.map(stuckRow).join('')}${r.stuck.length > st.length ? `<span class="dim">and ${r.stuck.length - st.length} more</span>` : ''}</div>${say(t.held)}</section>` : ''}</div>
  <div class="col">${th ? controlPanel(r, t) + captivePanel(r, t) : ''}${T.length ? `<h2 class="over">Running out</h2>${T.map((x, i) => trouble(x, i, i ? '' : say(t.short))).join('')}` : well(r, t)}${rest.length ? `<div class="chip">Also: ${rest.slice(0, 3).map(head).join(', ')}</div>` : ''}<div style="margin-top:auto;text-align:right">${next}</div></div></div>`;
}
// ---- the paper's minor news with a comment each (the paper's own look is E-0615's; here only the comments are new)
function paper() {
  const N = NEWS.filter(e => !e.only || e.only === kind), nm = (e, s) => (e.cast && e.cast[kind] || []).reduce((a, u, i) => a.replaceAll(`{${'AB'[i]}}`, U(u).n), s);
  const pic = (e, big) => `<div class="npic" style="background-image:url(img/n/sn-${e.n}.webp)"><b class="nt">${big ? e.t : nm(e, e.news)}</b></div>`;
  const e = N.find(x => x.n === openN), bub = (c, k) => { const u = U(c[0]); return `<div class="say">${face(c[0], k ? 62 : 46, '', { lvl: false })}<p><b>${u.n}</b>${c[1]}</p></div>`; };
  return `<div class="paper"><h2>Minor news</h2><div class="news">${N.map(x => `<button class="nt1" data-news="${x.n}">${pic(x)}${bub(x[kind][0])}</button>`).join('')}</div></div>${e ? `<div class="veil" data-close><article class="ncard">${pic(e, 1)}<p class="nx">${nm(e, e.x)}</p><div class="nsay">${e[kind].map(c => bub(c, 1)).join('')}</div><button class="next" data-close>Close</button></article></div>` : ''}`;
}
function draw(still) {
  const r = G.s.report, m = r.moment && ackd !== r.week;
  const pics = h => h.replace(/img\/[ugcsn]\/[\w-]+\.webp/g, p => (window.PICS || {})[p] || p); // the page ships its pictures in pics.js
  stage.innerHTML = pics(`<div class="fort"></div>${view === 'paper' ? paper() : screen(r)}${m && view === 'week' ? `<button class="moment" id="moment"><img src="img/c/${r.moment.u}.webp" alt=""><b>${U(r.moment.u).n} is level ${r.moment.lvl}</b><span>The first in the company</span></button>` : ''}`);
  for (const c of stage.querySelectorAll('.col')) { const d = [...c.querySelectorAll('[data-drop]')]; while (d.length && c.scrollHeight > c.clientHeight + 2) d.pop().remove(); for (const p of c.querySelectorAll('.panel')) if (p.querySelector('h2') && p.querySelector('h2').textContent === 'Held back' && !p.querySelector('.row')) p.remove(); } // a crowded week drops its least important rows
  document.querySelectorAll('[data-view],[data-kind]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view ? b.dataset.view === view : b.dataset.kind === kind));
  if (still) stage.querySelectorAll('.pop').forEach(e => e.classList.remove('pop'));
}
const go = () => { G.auto(); G.step(); draw(); }; // the stand-in player runs the company between the weeks
function seek(ok) { for (let i = 0; i < 80; i++) { G.auto(); G.step(); if (ok(G.s.report)) break; } ackd = G.s.report.week; view = 'week'; draw(); }
const start = () => { G = Sim.create(seed, kind); ackd = 0; openN = null; draw(); };
function fit() { const w = $('wrap').clientWidth, h = document.fullscreenElement ? innerHeight : 1e9, k = Math.min(w / 1600, h / 900); stage.style.transform = `scale(${k})`; stage.style.left = `${(w - 1600 * k) / 2}px`; $('wrap').style.height = `${900 * k}px`; }
stage.addEventListener('click', e => {
  if (e.target.closest('#moment')) { ackd = G.s.report.week; return draw(true); }
  if (e.target.closest('#next')) return go();
  const n = e.target.closest('[data-news]'); if (n) { openN = +n.dataset.news; return draw(true); }
  if (e.target.closest('[data-close]') && (!e.target.closest('.ncard') || e.target.closest('button'))) { openN = null; draw(true); }
});
document.querySelectorAll('[data-view]').forEach(b => b.onclick = () => { view = b.dataset.view; openN = null; draw(true); }); document.querySelectorAll('[data-kind]').forEach(b => b.onclick = () => { kind = b.dataset.kind; start(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && openN) { openN = null; draw(true); } });
$('calm').onclick = () => seek(r => !r.trouble.length); $('busy').onclick = () => seek(r => r.trouble.length >= 2 && r.stuck.length > 0); $('skip').onclick = () => { let n = 0; seek(() => ++n >= 10); };
$('reset').onclick = start; $('full').onclick = () => $('wrap').requestFullscreen && $('wrap').requestFullscreen().catch(() => {});
new ResizeObserver(fit).observe($('wrap')); document.addEventListener('fullscreenchange', fit); fit();
start();
window.MOCK = { get G() { return G; }, draw };
}
