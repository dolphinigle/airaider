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
function line(p, w, h, col, name) { // a graph of the last weeks, this week as the dot
  const lo = Math.min(...p), hi = Math.max(...p), X = i => 7 + i * (w - 14) / (p.length - 1), Y = v => (hi === lo ? h / 2 : h - 8 - (v - lo) / (hi - lo) * (h - 16)), d = p.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
  return `<svg class="gr" viewBox="0 0 ${w} ${h}" role="img" aria-label="${name}, last ${p.length} weeks"><path d="${d}L${X(p.length - 1)} ${h}L7 ${h}Z" fill="${col}" opacity=".2"/><path d="${d}" fill="none" stroke="${col}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(p.length - 1)}" cy="${Y(p.at(-1))}" r="5.5" fill="#fff"/></svg>`;
}
const net = (g, px = 46) => `<span class="big ${g.net < 0 ? 'down' : 'up'}" style="font-size:${px}px">${g.net < 0 ? '−' : '+'}${num(g.net)}</span>`;
// ---- icons in place of words; a word stays in the title and the alt for a screen reader
const ic = (d, c, t, w = 28) => `<svg class="ic" width="${w}" height="${w}" viewBox="0 0 24 24" role="img" aria-label="${t}"><title>${t}</title><g fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</g></svg>`;
const I = {
  quest: (w) => ic('<path d="M5 22V3h13l-3 5 3 5H5"/>', '#e8dcc2', 'Quest', w), trade: (w) => ic('<path d="M12 3v18M7 21h10M4 7h16M4 7l-2.5 6a3.2 3.2 0 0 0 5 0ZM20 7l-2.5 6a3.2 3.2 0 0 0 5 0Z"/>', '#e8dcc2', 'Trade', w),
  wages: (w) => ic('<path d="M9 7 7 3h10l-2 4M9 7h6c4 3 6 7 6 10 0 3-3 4-9 4s-9-1-9-4c0-3 2-7 6-10Z"/><circle cx="12" cy="14.5" r="2.6"/>', '#e8dcc2', 'Wages', w), heal: (w) => ic('<path d="M12 21C5 16 2 12 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 4-3 8-10 13Z"/>', '#e8dcc2', 'Healing', w),
  build: (w) => ic('<path d="M3 12 12 4l9 8M6 10v11h12V10M10 21v-6h4v6"/>', '#e8dcc2', 'Building', w), pens: (w) => ic('<path d="M3 4h18M3 20h18M6 4v16M12 4v16M18 4v16"/>', '#e8dcc2', 'Captives', w),
  hurt: (w) => ic('<path d="M12 21C5 16 2 12 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 4-3 8-10 13ZM13 7l-3 4 4 2-3 4"/>', '#ff8f7d', 'Injured, weeks', w),
  chest: (w) => ic('<path d="M3 11c0-4 2-6 5-6h8c3 0 5 2 5 6v9H3ZM3 11h18M10 11v4h4v-4"/>', '#ffc45c', 'Prize', w), glass: (w) => ic('<path d="M6 3h12M6 21h12M7 3c0 5 3 6 5 9 2-3 5-4 5-9M7 21c0-5 3-6 5-9 2 3 5 4 5 9M9.5 19h5"/>', '#ddd5c6', 'weeks', w),
  mood: (w) => ic('<circle cx="12" cy="12" r="9.5"/><path d="M8 14c1 3 7 3 8 0M8.5 9v.5M15.5 9v.5"/>', '#ffd27a', 'Morale', w), terror: (w) => ic('<path d="M12 2.5c-5 0-8.5 3.5-8.5 8 0 3 1.5 5 3.5 6V21h10v-4.5c2-1 3.5-3 3.5-6 0-4.5-3.5-8-8.5-8ZM10 21v-3M14 21v-3"/><circle cx="8.7" cy="11" r="1.5"/><circle cx="15.3" cy="11" r="1.5"/>', '#ff9d8c', 'Terror', w),
  control: (w) => ic('<rect x="1.5" y="8" width="11" height="8" rx="4"/><rect x="11.5" y="8" width="11" height="8" rx="4"/>', '#cfd3da', 'Control', w), defy: (w) => ic('<path d="M6 12V7a1.8 1.8 0 0 1 3.5 0V5.5a1.8 1.8 0 0 1 3.5 0V7a1.8 1.8 0 0 1 3.5 0v1.5a1.8 1.8 0 0 1 3 1V14c0 3-2 5-4 6v2H9v-2c-3-1.5-4-4-3-8Z"/>', '#e0a878', 'Defiance', w),
  snow: (w) => ic('<path d="M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17M9.5 3.5 12 6l2.5-2.5M9.5 20.5 12 18l2.5 2.5"/>', '#bfe3ff', 'Winter', w), go: (w) => ic('<path d="M3 12h16M13 6l6 6-6 6"/>', '#ddd5c6', 'to', w), tick: (w) => ic('<path d="m4 13 5 5L20 6"/>', '#8fd97f', 'trained', w), bed: (w) => ic('<path d="M2 5v14M2 15h20v4M22 15c0-4-2-5-5-5h-6v5M5.5 11.5h2"/>', '#ff8f7d', 'poor beds', w),
};
const left = (n, w = 24) => `<span class="wk">${I.glass(w)}<b>${Math.max(0, Math.ceil(n))}</b></span>`; // an hourglass and a number: weeks
const bi = (b, h = 62) => `<img class="bld" src="img/b/${b}.webp" alt="${b}" style="height:${h}px">`, BP = { lodge: 'hunterslodge', lab: 'alchemylab', yard: 'workyard' }, bp = id => BP[id] || id;
function flow(g) {
  const rows = [['quest', g.quest, 1], ['trade', g.trade, 1], ['pens', g.caps, 1], ['wages', g.wages, 0], ['heal', g.heal, 0], ['build', g.spent, 0]].filter(r => r[1] || r[0] === 'quest'), mx = Math.max(...rows.map(r => r[1]));
  return `<div class="flow">${rows.map(([k, v, inn]) => `${I[k]()}<i style="width:${v / mx * 100}%;background:${inn ? '#6db35f' : '#cf6a56'}"></i><span class="n">${v}</span>`).join('')}</div>`;
}
const goldPanel = (r, t) => { const f = r.trouble.find(x => x.kind === 'gold'); return `<section class="panel pop"><div class="row">${coin}${net(r.gold)}${f ? `<span class="amber">${left(f.left, 26)}</span>` : ''}<span class="sp" style="font-size:25px;font-weight:600">${num(r.gold.now)}</span></div>${flow(r.gold)}${say(t.gold)}</section>`; };
// a change, always shown: green when it is good for the company, red when bad, grey when nothing moved
const delta = (d, good = d > 0) => (Math.abs(d) < 0.05 ? '<b class="dl dim">0</b>' : `<b class="dl ${good ? 'up' : 'down'}"><span class="ar ${d > 0 ? 'u' : 'd'}" style="border-${d > 0 ? 'bottom' : 'top'}-color:currentColor"></span>${+Math.abs(d).toFixed(1)}</b>`);
const goal = (icon, now, next, d, end, col, lt, hist, name, half) => { const nx = next || now, lo = Math.min(now, now - d), hi = Math.max(now, Math.min(nx, now - d)); return `<div class="goal"><div class="row">${icon}<b style="font-size:${half ? 22 : 25}px">${now}</b>${next ? `<span class="dim" style="font-size:${half ? 18 : 20}px;margin-left:-6px;white-space:nowrap">/ ${next}</span>` : ''}${half ? '' : `<span class="sp">${delta(d)}</span>`}</div><div class="row" style="margin-top:8px"><div class="gauge" style="flex:1"><i style="width:${lo / nx * 100}%;background:${col}"></i><i style="left:${lo / nx * 100}%;width:${(hi - lo) / nx * 100}%;background:${d < 0 ? '#ff8f7d' : lt}"></i></div>${end}</div><div data-drop style="margin-top:9px">${half ? `<div class="row" style="gap:8px">${delta(d)}<span style="flex:1">${line(hist, 100, 40, lt, name)}</span></div>` : line(hist, 360, 46, lt, name)}</div></div>`; };
const pre = r => { const p = r.prestige; return `${p.prize ? `<div class="row prize">${I.chest(34)}<b>${p.prize}</b></div>` : ''}${goal(gem, p.now, p.next, p.gain, `${I.chest(28)}${left(p.prizeIn)}`, '#8a62e0', '#d5bdff', p.hist, 'Prestige')}`; };
const total = r => { const g = (x, i, c, l, n) => goal(i, x.now, x.next, x.d, x.next ? `<b class="lvb">Lv ${x.lvl}</b>` : '', c, l, x.hist, n, !!r.mood.terror), t = r.mood.terror; return `<section class="panel pop" style="--i:2${t ? ';display:grid;grid-template-columns:1fr 1fr;gap:22px' : ''}">${g(r.mood.morale, I.mood(t ? 28 : 34), '#d79a35', '#ffe0a0', 'Morale')}${t ? g(t, I.terror(28), '#b8473a', '#ffb3a3', 'Terror') : ''}</section>`; };
const soft = t => t.left > 1;
function cause(t) { // why it runs out, in pictures
  const w = t.why, at = bi(bp(t.wp)), f = (id, m) => face(id, 50, m, { lvl: false, off: m === 'bed' });
  if (w.t === 'sick') return `${at}${f(w.unit, 'bed')}${left(w.weeks)}`;
  if (w.t === 'winter') return `${at}${I.snow(38)}`;
  if (w.t === 'moved') return `${f(w.unit)}${I.go(28)}${bi(bp(w.to))}`;
  if (w.t === 'more') return `${bi(w.by)}<span class="ar d" style="font-size:24px;transform:rotate(180deg);border-top-color:#ffc45c"></span>${gi(t.good, 's')}`;
  if (w.t === 'grew') return `${f(w.unit)}<span class="ar d" style="font-size:24px;transform:rotate(180deg);border-top-color:#ffc45c"></span>${gi(t.good, 's')}`;
  if (w.t === 'tools') return `${at}<span class="none">${gi(G.kind === 'x' ? '' : 'iron tools')}</span>`;
  return `${at}${w.at.length ? w.at.slice(0, 3).map(i => face(i, w.at.length > 2 ? 42 : 50, '', { lvl: false })).join('') : '<b class="down" style="font-size:26px">0</b>'}`;
}
const trouble = (t, i, say1) => `<article class="tr pop ${soft(t) ? 'soft' : ''}" style="--i:${i + 3}"><div class="row"><span class="${t.left <= 0 ? 'none' : ''}">${gi(t.good, 'l')}</span><div class="big2 ${soft(t) ? 'amber' : 'down'}">${t.left <= 0 ? '0' : left(t.left, 30)}</div><div class="made"><div class="gauge" style="height:12px"><i style="width:${Math.min(100, t.made / t.ask * 100)}%;background:#6db35f"></i></div><span>${t.made} <span class="dim">/ ${t.ask}</span></span></div><span class="sp row" style="gap:9px">${cause(t)}</span></div>${say1}</article>`;
const mini = (g, l) => `<span class="chip">${gi(g, 's')}${l <= 0 ? '<b class="down">0</b>' : left(l, 20)}</span>`;
const well = (r, t) => { const l = Object.entries(r.low).filter(([, x]) => x.left <= 12).sort((a, b) => a[1].left - b[1].left).slice(0, 4); return l.length || t.calm ? `<div class="panel pop">${l.length ? `<div class="row wrapr" style="gap:9px">${l.map(([g, x]) => mini(g, x.left)).join('')}</div>` : ''}${say(t.calm)}</div>` : ''; };
const sk = (k, w = 30) => { const n = SK[k.s] || k.s; return `<span class="sk"><img src="img/s/${n}.webp" alt="${n}" title="${n}" style="width:${w}px;height:${w}px"><b>${k.lvl}</b></span>`; };
// a level-up: the new level, and every skill that rose with it; a skill that rose alone is a smaller card in its own panel below
const card = (x, w, i) => { const u = U(x.u); return `<div class="card pop" style="--cw:${w}px;--lf:${w < 80 ? 17 : w < 100 ? 18 : w < 120 ? 21 : 23}px;--r:${rar(u)};--i:${i}"><img class="p" src="img/u/${x.u}.webp" alt="${u.n}"><span class="lv">${up}Lv ${x.lvl}</span><span class="sks">${x.skills.map(k => sk(k, w < 100 ? 24 : x.skills.length > 1 && w < 130 ? 34 : 40)).join('')}</span></div>`; };
const small = (x, i) => { const u = U(x.u); return `<div class="card small pop" style="--cw:78px;--r:${rar(u)};--i:${i}" data-drop><img class="p" src="img/u/${x.u}.webp" alt="${u.n}"><span class="sks">${x.skills.map(k => `<span class="sk">${up}<img src="img/s/${SK[k.s] || k.s}.webp" alt="${k.s}" title="${k.s}"><b>${k.lvl}</b></span>`).join('')}</span></div>`; };
const next = '<button class="next" id="next">Next Week</button>';
const top = r => `<div class="top"><b>Week <span class="no">${r.week}</span></b></div>`;
const stuckOne = x => { const t = U(x.u).thrall; return `<div class="row stuck" data-drop>${face(x.u, 54, 'lock')}${t ? I.terror(26) : I.mood(26)}<span><b class="down">${Math.floor(x.has)}</b> <span class="dim">/ ${x.need}</span></span>${x.why === 'beds' ? (t ? '' : I.bed(28)) : x.why === 'control' ? I.control(28) : `<span class="none">${gi(x.why, 's')}</span>`}</div>`; };

// ---- comments: at most four a week, each under the fact it is about; the same line comes back as late as it can
const say = c => c ? `<div class="say">${face(c.u, 50, '', { lvl: false, mood: c.mood })}<p>${c.line}</p></div>` : '';
function talk(r) {
  if (talkOf && talkOf.week === r.week && talkOf.g === G) return talkOf;
  const out = { week: r.week, g: G }, used = new Set(), h = k => { let x = 2166136261; for (const c of `${seed}:${r.week}:${k}`) x = Math.imul(x ^ c.charCodeAt(0), 16777619) >>> 0; return x; };
  const put = (slot, ids, lines, mood, fill = x => x) => { const who = ids.filter(i => !used.has(i) && VOICE[i]); if (!who.length || used.size >= 4) return; const u = who[h(slot) % who.length], L = lines(u); if (!L || !L.length) return;
    const line = L.slice().sort((a, b) => (said[u + a] || 0) - (said[u + b] || 0) || h(a) - h(b))[0]; said[u + line] = r.week; used.add(u); out[slot] = { u, line: fill(line), mood }; };
  const by = k => u => (SAY[VOICE[u]] || {})[k], mercs = G.s.units.filter(u => !u.thrall && !u.sick).map(u => u.id), all = G.s.units.filter(u => !u.sick).map(u => u.id), T = r.trouble.find(t => t.kind === 'good');
  const q = r.quest; if (q && h('quest?') % 5) { const x = q.squad.find(y => y.hurt), k = q.won ? 'won' : 'lost'; put('quest', x ? [x.u] : q.squad.map(y => y.u), u => (x ? (SAY_QUEST[VOICE[u]] || {}).hurt : [...((SAY_QUEST[VOICE[u]] || {})[k] || []), ...SAY_WHERE[q.place][k]]), x || !q.won ? 'serious' : 'happy'); }
  if (r.prestige.prize) put('prize', all, by('prize'), 'happy');
  if (r.control && r.control.ratio < 1) put('control', r.control.masters.filter(i => !U(i).sick), () => SAY_JOB.control, 'serious');
  if (T) { const at = G.s.units.filter(u => u.job === T.wp && !u.sick).map(u => u.id); put('short', at.length ? at : all, by(T.left <= 0 ? 'out' : 'short'), 'serious', l => l.replace('{g}', T.good)); }
  if (r.ups.length || r.skillUps.length) put('level', (r.ups.length ? r.ups : r.skillUps).map(x => x.u), by('level'), 'happy');
  const done = r.captives && r.captives.list.find(c => c.done >= c.need && c.gain > 0); if (done) put('trained', [r.captives.handler], () => SAY_JOB.trained, 'happy', l => l.replace('{c}', done.n));
  if (r.stuck.length && h('held?') % 3) put('held', r.stuck.map(x => x.u), by('held'), 'serious');
  if (r.gold.record || r.gold.net > 330) put('gold', mercs, by('goldUp'), 'happy'); else if (r.gold.net < -150) put('gold', mercs, by('goldDown'), 'serious');
  if (!T) put('calm', all, by('calm'), 'happy');
  return (talkOf = out);
}
function controlPanel(r, t) {
  const c = r.control, mx = Math.max(c.now, c.defiance) * 1.04, short = c.ratio < 1, d = c.defiance - c.was.defiance, e = c.now - c.was.now;
  return `<section class="panel pop ${short ? 'alarm' : ''}" style="--i:3"><div class="flow" style="margin:0">${I.control(34)}<i style="width:${c.now / mx * 100}%;background:${short ? '#ff8f7d' : '#6db35f'}"></i><span class="n2"><b>${c.now}</b>${delta(e)}</span>${I.defy(34)}<i style="width:${c.defiance / mx * 100}%;background:#b58a5a"></i><span class="n2"><b>${c.defiance}</b>${delta(d, d < 0)}</span></div>${short || c.away ? `<div class="row" style="margin-top:12px">${c.away ? `${face(c.away, 50, 'bed', { off: true, lvl: false })}${left(c.weeks)}` : ''}${short ? `<span class="sp row" style="gap:8px">${I.terror(30)}<b class="down" style="font-size:22px">${dn}${100 - Math.floor(c.ratio * 100)}%</b></span>` : ''}</div>` : ''}${say(t.control)}</section>`;
}
// the quest, only in a week there was one, and the side quests done: what was given, then the gold for it
const gold = n => `<span class="gd">${coin}<b>${num(n)}</b></span>`;
const questPanel = (r, t) => { const q = r.quest, S = r.side.slice(0, 4); return `${q ? `<section class="panel pop quest" style="--i:2"><div class="place"><img src="img/q/${q.place}.webp" alt="${q.place}">${q.won ? '' : '<b class="lost">Lost</b>'}</div><div class="qr ${q.squad.some(x => x.hurt) ? 'has' : ''}"><div class="row" style="gap:20px">${q.squad.map(x => `<span class="sq ${x.hurt ? 'inj' : ''}">${face(x.u, 62, '', { lvl: false, mood: x.hurt && VOICE[x.u] ? 'serious' : '' })}${x.u === q.mvp ? '<b class="mvp">MVP</b>' : ''}${x.hurt ? `<span class="hurt">${I.hurt(24)}${left(x.hurt, 18)}</span>` : ''}</span>`).join('')}</div>${q.won ? `<div class="row" style="gap:20px">${gold(q.gold)}${q.box ? I.chest(34) : ''}</div>` : ''}</div>${say(t.quest)}</section>` : ''}
  ${S.length ? `<section class="panel pop side" style="--i:3">${S.map(x => `<div class="sd">${x.t === 'supply' ? `${gi(x.good)}<b>${x.n}</b>` : x.t === 'loan' ? `${face(x.u, 48, '', { lvl: false })}<img class="g" src="img/s/${SK[x.s] || x.s}.webp" alt="${x.s}" title="${x.s}">` : face(x.id, 48, '', { lvl: false })}${I.go(22)}${gold(x.gold)}</div>`).join('')}${r.side.length > 4 ? more : ''}</section>` : ''}`; };
const more = '<b class="more" title="and more">…</b>';
// each production building: what its good gained or lost this week, all that was made less all that was used
const nets = r => `<section class="panel nets">${G.wp ? Sim.WP.filter(w => w.good).map(w => { const v = G.wp(w.id), l = r.low[v.good], n = Math.round((l.made - l.ask) * 10) / 10, c = Math.abs(n) < 0.05 ? 'dim' : n > 0 ? 'up' : 'down'; return `<div class="pb" title="${v.n}: ${l.made} ${v.good} made, ${l.ask} used"><span>${bi(bp(w.id), 48)}${gi(v.good)}</span><b class="${c}">${c === 'dim' ? '0' : `${n > 0 ? '+' : '−'}${Math.abs(n)}`}</b></div>`; }).join('') : ''}</section>`;
function captivePanel(r, t) {
  const C = r.captives, ready = C.list.filter(c => c.done >= c.need), tr = C.list.filter(c => c.done < c.need).sort((a, b) => (a.need - a.done) - (b.need - b.done)); let sum = 0;
  const one = (c, foot) => `<div class="cap">${face(c.id, 66)}${foot}</div>`, all = [...ready.map(c => one(c, `<span class="row" style="gap:4px">${coin.replace('class="coin"', 'class="coin" style="width:20px;height:20px"')}<b class="up">${c.price}</b></span>`)),
    ...tr.map(c => { sum += c.need - c.done; return one(c, `<div class="gauge" style="height:8px;width:66px"><i style="width:${(c.done - c.gain) / c.need * 100}%;background:#b58a5a"></i><i style="left:${(c.done - c.gain) / c.need * 100}%;width:${c.gain / c.need * 100}%;background:#ffd9a3"></i></div>${left(sum / Math.max(1, C.work) || 1, 19)}`); })];
  return all.length ? `<section class="panel pop" style="--i:4"><div class="row" style="gap:14px;align-items:start">${all.slice(0, 4).join('')}${all.length > 4 ? more : ''}</div>${say(t.trained)}</section>` : '';
}
function screen(r) {
  const t = talk(r), n = r.ups.length, w = n <= 3 ? 140 : n === 4 ? 128 : n === 5 ? 102 : n <= 10 ? 92 : 78, st = r.stuck.slice(0, 4), th = G.kind === 'thrall', all = r.trouble.filter(x => x.kind === 'good'), T = all.slice(0, th ? 1 : r.quest ? 3 : 4), rest = all.slice(T.length);
  return `${top(r)}<div class="A ${th ? 'th' : ''}"><div class="col">${goldPanel(r, t)}<section class="panel pop" style="--i:1">${pre(r)}${say(t.prize)}</section>${total(r)}</div>
  <div class="col">${n ? `<section class="panel pop glow" style="--i:2"><div class="row wrapr" style="gap:12px;align-items:start;justify-content:center">${r.ups.map((x, i) => card(x, w, i + 3)).join('')}</div>${say(t.level)}</section>` : ''}
    ${r.skillUps.length ? `<section class="panel pop lones" style="--i:3"><div class="row wrapr" style="gap:12px;align-items:start;justify-content:center">${r.skillUps.slice(0, 5).map((x, i) => small(x, i + 4)).join('')}${r.skillUps.length > 5 ? more : ''}</div>${n ? '' : say(t.level)}</section>` : ''}
    ${st.length ? `<section class="panel pop" style="--i:4"><div class="stucks">${st.map(stuckOne).join('')}</div>${r.stuck.length > 4 ? `<div style="text-align:center;line-height:.6">${more}</div>` : ''}${say(t.held)}</section>` : ''}</div>
  <div class="col">${questPanel(r, t)}${th ? controlPanel(r, t) + captivePanel(r, t) : ''}${T.length ? T.map((x, i) => trouble(x, i, i ? '' : say(t.short))).join('') : well(r, t)}${rest.length ? `<div class="row wrapr" style="gap:9px" data-drop>${rest.map(x => mini(x.good, x.left)).join('')}</div>` : ''}</div><div class="foot">${nets(r)}${next}</div></div>`;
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
  const pics = h => h.replace(/img\/[bugcsnq]\/[\w-]+\.webp/g, p => (window.PICS || {})[p] || p); // the page ships its pictures in pics.js
  stage.innerHTML = pics(`<div class="fort"></div>${view === 'paper' ? paper() : screen(r)}${m && view === 'week' ? `<button class="moment" id="moment"><img src="img/c/${r.moment.u}.webp" alt=""><b>${U(r.moment.u).n}</b><b>${up}Lv ${r.moment.lvl}</b></button>` : ''}`);
  for (const c of stage.querySelectorAll('.col')) { const d = [...c.querySelectorAll('[data-drop]')]; while (d.length && c.scrollHeight > c.clientHeight + 2) { d.pop().remove(); MOCK.dropped = (MOCK.dropped || 0) + 1; } const y = [...c.querySelectorAll('.say')]; while (y.length && c.scrollHeight > c.clientHeight + 2) { y.pop().remove(); MOCK.hushed = (MOCK.hushed || 0) + 1; } for (const p of c.querySelectorAll('.panel')) if (p.classList.contains('lones') && !p.querySelector('.card')) p.remove(); else if (p.querySelector('.stucks') && !p.querySelector('.stuck')) p.remove(); } // a crowded week drops its least important rows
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
document.querySelectorAll('[data-view]').forEach(b => b.onclick = () => { // the pictures sit beside the mockup, on their own tab
  const art = b.dataset.view === 'art'; $('art').hidden = !art; $('wrap').hidden = document.querySelector('.tools').hidden = document.querySelector('.note').hidden = art; document.querySelectorAll('.seg')[1].hidden = art;
  if (art) { document.querySelectorAll('[data-view]').forEach(x => x.setAttribute('aria-pressed', x === b)); return; } view = b.dataset.view; openN = null; fit(); draw(true); }); document.querySelectorAll('[data-kind]').forEach(b => b.onclick = () => { kind = b.dataset.kind; start(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && openN) { openN = null; draw(true); } });
$('calm').onclick = () => seek(r => !r.trouble.length); $('busy').onclick = () => seek(r => r.trouble.length >= 2 && r.stuck.length > 0); $('skip').onclick = () => { let n = 0; seek(() => ++n >= 10); };
$('reset').onclick = start; $('full').onclick = () => $('wrap').requestFullscreen && $('wrap').requestFullscreen().catch(() => {});
new ResizeObserver(fit).observe($('wrap')); document.addEventListener('fullscreenchange', fit); fit();
start();
window.MOCK = { get G() { return G; }, draw, open: (sd, n) => { seed = sd; G = Sim.create(seed, kind); for (let i = 0; i < n; i++) { G.auto(); G.step(); } draw(true); } };
}
