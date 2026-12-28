// Teaching (E-0721), in the Roster's frame (E-0715): the same bar, rows, strips and right card. Every skill shows how far a lesson could take it.
// v6's rule (the designer): a lesson is one pupil and one teacher; each building runs two at once, so four at most. The rest is v5's (training.md, captives.md): up to the teacher's own level, 10 XP a point of the teacher's work; Morale or Terror and the stars end the climb.
const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)], g = $('#g'), slug = s => s.toLowerCase().replaceAll(' ', '-').replaceAll("'", '');
const I = (k, t = '', c = '') => `<img ${c ? `class="${c}" ` : ''}src="${A[k]}" alt="${t}"${t ? ` title="${t}"` : ''} draggable="false">`, sk = k => I('sk-' + slug(k), k), cp = s => s[0].toUpperCase() + s.slice(1), WORD = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
const STAR = c => `<svg viewBox="0 0 24 24" class="${c}"><path d="M12 1.600l3.100 6.900 7.400.800-5.500 5 1.500 7.400L12 18l-6.500 3.700 1.500-7.400-5.500-5 7.400-.800z" fill="#f5b921" stroke="#5e3503" stroke-width="1.800" stroke-linejoin="round"/></svg>`, st = n => `<span class="st" role="img" aria-label="${n} stars">${STAR('').repeat(Math.floor(n))}${n % 1 ? STAR('h') : ''}</span>`;
const wk = n => `${n} ${n === 1 ? 'week' : 'weeks'}`;

const PLACE = { hall: ['Training Hall', 'b-training-ground'], yard: ['Exercise Yard', 'b-exercise-yard'] }, KD = ['merc', 'thrall', 'captive'];
const CONV = { thrall: { name: 'Make a thrall', icon: 'make', skill: 'Intimidation' }, merc: { name: 'Win over', icon: 'win', skill: 'Leadership' } }, BATTLE = ['Melee', 'Ranged', 'Magic', 'Spirit'];
const FEW = [4, 0, 19, 31, 27, 41, 48], NEXT = [[0, 3, 6, 9, 12, 16, 20, 26, 32, 38, 45, 52, 59, 68, 78, 89, 102, 118, 137, 158, 999], [0, 3, 6, 10, 14, 19, 25, 31, 36, 41, 47, 54, 62, 71, 81, 92, 105, 121, 140, 161, 999]], RESIST = [0, 2, 3.3, 5.5, 9.2, 15.2];

let n = 54, built = { hall: 1, yard: 1 }, fl = new Set(), sort = 'gain', menu = 0, les = [], cur = null, id = 0; // les: {id, h, p, t, k, L, w, done}; cur: the lesson on the card {p, k, t, L}
const people = () => n < 9 ? FEW.map(i => D.U[i]) : D.U, home = u => u.t ? 'yard' : 'hall', room = () => n < 9 ? 1 : 2, at = h => les.filter(l => l.h === h);
const lv = (u, k) => u.sk.find(z => z[0] === k)?.[2] ?? 0, star = (u, k) => u.sk.find(z => z[0] === k)?.[1] ?? 0, need = k => CONV[k]?.skill ?? k;
const learns = u => les.find(l => l.p === u.i), teaches = u => les.find(l => l.t === u.i);
const moodCap = u => u.t === 2 ? 20 : NEXT[u.t].findIndex((v, L) => L && u.mo < v), starCap = (u, k) => star(u, k) >= 5 ? 20 : 10 + 2 * star(u, k), cap = (u, k) => Math.min(20, moodCap(u), starCap(u, k));
const xpTo = L => (L < 11 ? 1 + .2 * (L - 1) : 3 + .1 * (L - 11)) * 10 * (D.WP[L] - 1);
const weeks = (u, k, t, L) => k === 'thrall' ? 1 : k === 'merc' ? Math.ceil(1 + 6.25 * (1 - Math.min(1, D.WP[lv(t, 'Leadership')] / RESIST[Math.floor(u.r)]))) : Math.max(1, Math.ceil((xpTo(L) - xpTo(lv(u, k))) / (10 * D.WP[lv(t, k)])));
const goalOf = (u, k, t) => CONV[k] ? 1 : Math.min(cap(u, k), lv(t, k));

// who could teach it, the one to take first: goes furthest, then quickest, then without a job, then the least skilled (the better ones stay at work)
function teachers(u, k) {
  if (u.away || teaches(u) || u.t === 1 && k === 'Intimidation' || u.t === 2 && !CONV[k]) return [];
  const own = learns(u);
  return people().filter(t => t !== u && t.t < 2 && !t.away && !learns(t) && (!teaches(t) || teaches(t) === own) && (CONV[k] ? !t.t && lv(t, need(k)) : goalOf(u, k, t) > lv(u, k)))
    .map(t => ({ t, L: goalOf(u, k, t), w: weeks(u, k, t, goalOf(u, k, t)) })).sort((a, b) => b.L - a.L || a.w - b.w || !!a.t.job - !!b.t.job || lv(a.t, need(k)) - lv(b.t, need(k)));
}
const memo = new Map(), best = (u, k) => { const i = u.i + k; if (!memo.has(i)) memo.set(i, teachers(u, k)[0] ?? null); return memo.get(i); };
const worth = (u, k) => { const b = best(u, k); return !b ? -1 : CONV[k] ? 4 : (D.WP[b.L] - D.WP[lv(u, k)]) * (k === u.sk[0][0] ? 3 : BATTLE.includes(k) ? 2 : 1) / b.w; };
const can = u => u.t === 2 ? ['thrall', 'merc'] : u.sk.map(z => z[0]), topOf = u => can(u).reduce((a, k) => worth(u, k) > worth(u, a) ? k : a);
const why = (u, k) => u.away ? 'On a quest' : teaches(u) ? 'Is teaching' : CONV[k] ? 'Nobody has ' + CONV[k].skill : u.t === 1 && k === 'Intimidation' ? 'Thralls never learn it' : cap(u, k) <= lv(u, k) ? (moodCap(u) <= starCap(u, k) ? (u.t ? 'Terror' : 'Morale') + ' too low' : 'Too few stars') : 'Nobody better to teach it';

// ---- the list, as in the Roster
const has = (u, k) => u.sk.find(z => z[0] === k), FL = { merc: ['Mercs', u => !u.t], thrall: ['Thralls', u => u.t === 1], captive: ['Captives', u => u.t === 2], idle: ['No job', u => !u.job && u.t < 2], 'on-a-quest': ['On a quest', u => u.away], hurt: ['Hurt', u => u.hurt] };
for (const k of BATTLE) FL['sk-' + slug(k)] = [k, u => has(u, k)];
const HOW = ['merc,thrall,captive', 'idle,on-a-quest,hurt', 'sk-melee,sk-ranged,sk-magic,sk-spirit'].map(x => x.split(','));
const SO = { gain: ['studying', 'Most to gain'], lv: ['experience', 'Level'], mo: ['morale', 'Morale'], wk: ['work', 'Workplace'], ...Object.fromEntries(D.SK.map(k => [k, ['sk-' + slug(k), k]])) };
const pool = () => people().filter(u => built[home(u)]);
function list() {
  const F = HOW.map(H => H.filter(f => fl.has(f))).filter(f => f.length), skl = D.SK.includes(sort), end = u => u.t < 2 && has(u, sort) ? best(u, sort)?.L ?? 0 : -1;
  const by = skl ? (a, b) => end(b) - end(a) || lv(b, sort) - lv(a, sort) : sort === 'gain' ? (a, b) => worth(b, topOf(b)) - worth(a, topOf(a)) : sort === 'mo' ? (a, b) => (a.t === 2) - (b.t === 2) || (a.mo - a.need) - (b.mo - b.need) : sort === 'wk' ? (a, b) => (a.job || '~').localeCompare(b.job || '~') : () => 0;
  return pool().filter(u => F.every(H => H.some(f => FL[f][1](u)))).sort((a, b) => by(a, b) || b.lv - a.lv);
}
const ws = u => `${KD[u.t]}-${WORD[Math.floor(u.r) - 1]}${u.r % 1 ? '-half' : ''}`, strip = u => `<i class="stp" style="background-image:var(--${ws(u)})"></i>`;
const mark = u => learns(u) ? 'studying' : teaches(u) ? 'teaching' : u.hurt ? 'hurt' : u.away ? 'on-a-quest' : u.t ? KD[u.t] : '', MK = { studying: 'Learning', teaching: 'Teaching', hurt: 'Hurt', 'on-a-quest': 'On a quest', thrall: 'Thrall', captive: 'Captive' };
const face = (u, l = 1, m = 1) => `<span class="fc ${u.away ? 'aw' : ''}">${I('f' + u.i)}${m && mark(u) ? I(mark(u), MK[mark(u)], 'mk') : ''}${l && u.t < 2 ? `<b class="lv">${u.lv}</b>` : ''}</span>`;
const who = u => I('ra-' + u.race, cp(u.race)) + I('ra-' + u.g, cp(u.g)), work = u => u.t === 2 ? `<span class="wk">${I('captive')}Captive</span>` : u.job ? `<span class="wk">${I('b-' + slug(u.job))}${u.job}</span>` : `<span class="wk no">${I('idle')}No job</span>`;
const xp = u => u.t === 2 ? '' : `<span class="xp" title="To the next level"><i style="width:${u.xp}%"></i></span>`, mo = u => u.t === 2 ? '' : `<span class="mo" title="${u.t ? 'Terror' : 'Morale'}">${I(u.t ? 'terror' : 'morale')}${u.mo}</span>`;
function tile(u, z) {
  const k = z[0], b = best(u, k), on = k === (sort === 'gain' ? b && topOf(u) : sort), in_ = `${sk(k)}<b>${z[2]}${b ? `<i>▸</i><em>${b.L}</em>` : ''}</b>${st(z[1])}`, c = `sk q${Math.floor(z[1])} ${z[4] ? 'mx' : ''} ${on ? 'on' : ''}`;
  return u.t === 2 ? `<span class="${c} sm">${in_}</span>` : `<button class="${c} ${b ? '' : 'no'}" data-u="${u.i}" data-k="${k}" title="${k}${b ? '' : ': ' + why(u, k)}" aria-pressed="${!!cur && cur.p === u.i && cur.k === k}">${in_}</button>`;
}
const conv = (u, k) => { const b = best(u, k); return `<button class="cv ${b ? '' : 'no'}" data-u="${u.i}" data-k="${k}" title="${b ? '' : why(u, k)}" aria-pressed="${!!cur && cur.p === u.i && cur.k === k}">${I(CONV[k].icon)}<b>${CONV[k].name}</b></button>`; };
const row = u => `<div class="rw ${D.SK.includes(sort) && !has(u, sort) ? 'sl0' : ''}" data-r="${u.i}" aria-pressed="${cur?.p === u.i}">${strip(u)}${face(u)}<div><div class="nn">${u.n}</div><div class="wh">${who(u)}${xp(u)}</div>${work(u)}</div><div class="sks">${u.sk.map(z => tile(u, z)).join('')}${u.t === 2 ? '<s></s>' + conv(u, 'thrall') + conv(u, 'merc') : ''}</div>${mo(u)}</div>`;
const tools = L => `<div class="sl">${HOW.map(H => H.map(k => { const off = KD.includes(k) && !built[k === 'merc' ? 'hall' : 'yard']; return `<button data-f="${k}" ${off ? 'disabled' : ''} aria-pressed="${fl.has(k)}" title="${FL[k][0]}${off ? ': not built yet' : ''}" aria-label="${FL[k][0]}">${I(k)}</button>`; }).join('')).join('<s></s>')}<span class="ct">${L.length} of ${pool().length}</span><button class="so" data-m aria-label="Sort" title="Sort: ${SO[sort][1]}"><svg viewBox="0 0 24 20" width="28" height="24"><path d="M1 3h20M1 10h14M1 17h8" stroke="#2f2015" stroke-width="3.400" stroke-linecap="round"/></svg>${sort === 'lv' ? '<b>Lv</b>' : I(SO[sort][0])}</button></div>`;
const sorts = () => `<div class="pop so3">${Object.entries(SO).map(([k, [i, t]]) => `<button data-s="${k}" aria-pressed="${sort === k}">${k === 'lv' ? '' : I(i)}${t}</button>`).join('')}</div>`;

// ---- the four places, along the foot
const what = l => CONV[l.k] ? `${I(CONV[l.k].icon)}<span>${CONV[l.k].name}</span>` : `${sk(l.k)}<span>${lv(D.U[l.p], l.k)}<i>▸</i>${l.L}</span>`;
function group(h) {
  const L = at(h), [name, icon] = PLACE[h];
  const cards = [0, 1].map(j => { const l = L[j]; if (!built[h]) return '<div class="pc none"></div>'; if (j >= room()) return `<div class="pc none">Opens at tier III</div>`; if (!l) return `<button class="pc free" data-free="${h}">Free</button>`;
    const u = D.U[l.p], t = D.U[l.t]; return `<button class="pc" data-l="${l.id}" aria-pressed="${cur?.p === l.p && cur.k === l.k}" title="${t.n} teaches ${u.n}">${face(u, 0, 0)}<span class="in"><b class="pn">${u.n}</b><span class="wt">${what(l)}</span><span class="br"><u style="width:${l.done}%"></u></span></span><span class="by">${face(t, 0, 0)}</span><span class="tm">${I('weeks', 'Weeks left')}${l.w}</span></button>`; }).join('');
  return `<div class="gr ${built[h] ? '' : 'off'}"><h3>${I(icon)}${name}${built[h] ? '' : '<small>Not built yet</small>'}</h3><div>${cards}</div></div>`;
}

// ---- the right card: the pupil as in the Roster, and the lesson in place of the facts
function card() {
  const u = cur ? D.U[cur.p] : list()[0]; if (!u) return `<div id="K"></div>`;
  const top = `<div id="S" style="background-image:var(--${ws(u)})"></div><div id="K"><div class="sp" style="background-image:url(${Z[u.i]})"><div class="cap">${I(KD[u.t])}${u.t < 2 ? `<b class="lv">${u.lv}</b>` : ''}<div><h1>${u.n}</h1>${st(u.r)}<div class="wo">${who(u)}${work(u)}</div></div></div></div><div class="bt">`;
  if (!cur || cur.t == null) return `${top}<div class="nil">${cur ? `${CONV[cur.k] ? '' : sk(cur.k)}${why(u, cur.k)}` : 'Nobody can learn now'}</div></div></div>`;
  const k = cur.k, c = CONV[k], a = lv(u, k), T = teachers(u, k), t = D.U[cur.t], h = home(u), own = learns(u), as = own && own.k === k && own.t === cur.t && own.L === cur.L, w = as ? own.w : weeks(u, k, t, cur.L), max = goalOf(u, k, t), mood = moodCap(u) <= starCap(u, k);
  const lim = c ? '' : max === cap(u, k) && max < 20 ? `${mood ? I(u.t ? 'terror' : 'morale') + (u.t ? 'Terror allows' : 'Morale allows') : STAR('') + 'Stars allow'} up to ${max}` : `${t.n} can teach up to ${max}`;
  const stops = [t, u].filter(x => x.job && x.t < 2), full = !own && at(h).length >= room();
  return `${top}<div class="goal">${c ? `${I(c.icon)}<b class="cvn">${c.name}</b>` : `${sk(k)}<span class="gn">${k}</span><b>${a}</b><i>▸</i><button data-g="-1" aria-label="Lower goal" ${cur.L <= a + 1 ? 'disabled' : ''}>−</button><b class="to">${cur.L}</b><button data-g="1" aria-label="Higher goal" ${cur.L >= max ? 'disabled' : ''}>+</button>`}</div><div class="lim">${lim}</div>
  <h4>Teacher<small>${T.length} can teach this</small></h4>
  <div class="ts">${T.map(x => { const L = c ? 1 : Math.min(cur.L, x.L); return `<button data-t="${x.t.i}" aria-pressed="${x.t.i === cur.t}">${strip(x.t)}${face(x.t, 0)}<b class="tn">${x.t.n}</b><span class="tl">${sk(need(k))}${lv(x.t, need(k))}</span>${x.t.job ? I('b-' + slug(x.t.job), x.t.job, 'tj') : I('idle', 'No job', 'tj')}<span class="tw">${!c && x.L < cur.L ? `<em>up to ${x.L}</em>` : ''}${I('weeks')}${weeks(u, k, x.t, L)}</span></button>`; }).join('')}</div>
  <div class="cost"><b>${I('weeks')}${wk(w)}</b><span>${stops.length ? `Away from work: ${stops.map(x => `<span class="aw">${I('b-' + slug(x.job), x.job)}${x.n}</span>`).join('')}` : 'No work stops'}</span></div>
  ${as ? '<button class="go stop" data-stop>Stop the lesson</button>' : full ? `<div class="ins">${at(h).map(l => `<button class="go" data-ins="${l.id}">${face(D.U[l.p], 0, 0)}<span>Instead of ${D.U[l.p].n}</span></button>`).join('')}</div>` : `<button class="go" data-go>${own ? 'Change the lesson' : 'Start'}</button>`}</div></div>`;
}
function draw(keep) {
  memo.clear(); const y = keep ? $('.sc')?.scrollTop : 0, ty = keep === 2 ? $('.ts')?.scrollTop : 0, L = list();
  g.innerHTML = `<div id="bar"></div>${tools(L)}<div class="sc">${L.map(row).join('') || '<div class="emp">Nobody</div>'}</div><div class="fo">${group('hall')}${group('yard')}</div>${card()}<button class="X" aria-label="Close">✕</button>${menu ? sorts() : ''}`;
  $('.sc').scrollTop = y || 0; if ($('.ts')) $('.ts').scrollTop = ty || 0;
  $$('nav [data-n]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === n)); $$('nav [data-bt]').forEach(b => b.setAttribute('aria-pressed', b.dataset.bt === (built.hall && built.yard ? 'both' : built.hall ? 'hall' : 'yard')));
}
function choose(p, k) { memo.clear(); const u = D.U[p], own = learns(u); k ??= own?.k ?? (D.SK.includes(sort) && best(u, sort) ? sort : topOf(u)); const b = own?.k === k ? own : (x => x && { t: x.t.i, L: x.L })(teachers(u, k)[0]); cur = { p, k, t: b?.t ?? null, L: b?.L ?? 0 }; }
const firstOf = ok => { memo.clear(); const s = sort; sort = 'gain'; const u = pool().filter(u => ok(u) && !learns(u) && best(u, topOf(u))).sort((a, b) => worth(b, topOf(b)) - worth(a, topOf(a)))[0]; if (u) choose(u.i, topOf(u)); sort = s; return u; };
const put = (u, w, done) => les.push({ id: ++id, h: home(u), p: u.i, t: cur.t, k: cur.k, L: cur.L, w, done });
function start() {
  les = []; fl.clear(); sort = 'gain'; menu = 0; cur = null; memo.clear();
  if (n > 9) for (const [p, k] of [[17, 'Lore'], [42, 'Nature']]) if (built[home(D.U[p])]) { choose(p, k); if (cur.t != null) put(D.U[p], 1, 60); }
  cur = null; firstOf(u => at(home(u)).length < room()) || firstOf(() => 1);
}
addEventListener('click', e => {
  const b = e.target.closest('button'), d = b?.dataset; if (b?.disabled) return; let keep = 1;
  if (!b) { const r = e.target.closest('.rw'); if (menu && !e.target.closest('.pop')) menu = 0; else if (r) choose(+r.dataset.r); else return; return draw(1); }
  if (d.n) { n = +d.n; start(); keep = 0; } else if (d.bt) { built = { hall: +(d.bt !== 'yard'), yard: +(d.bt !== 'hall') }; start(); keep = 0; }
  else if (d.f) { fl.has(d.f) ? fl.delete(d.f) : fl.add(d.f); menu = 0; keep = 0; pickFirst(); } else if ('m' in d) menu = 1 - menu; else if (d.s) { sort = d.s; menu = 0; keep = 0; pickFirst(); }
  else if (d.k) choose(+d.u, d.k); else if (d.free) firstOf(u => home(u) === d.free);
  else if (d.l) { const l = les.find(l => l.id === +d.l); choose(l.p, l.k); }
  else if (d.t) { cur.t = +d.t; cur.L = Math.min(cur.L, goalOf(D.U[cur.p], cur.k, D.U[cur.t])); keep = 2; }
  else if (d.g) { cur.L += +d.g; keep = 2; }
  else if ('go' in d || d.ins) { const u = D.U[cur.p]; les = les.filter(l => l.p !== u.i && l.id !== +d.ins); put(u, weeks(u, cur.k, D.U[cur.t], cur.L), 0); }
  else if ('stop' in d) les = les.filter(l => l.p !== cur.p);
  else return;
  draw(keep);
});
// a new order or filter: the card takes the first on the list
const pickFirst = () => { memo.clear(); const u = list()[0]; if (u) choose(u.i); };
addEventListener('keydown', e => { if (e.key === 'Escape') { menu = 0; return draw(1); } const s = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!s) return; e.preventDefault(); const L = list(), j = L.findIndex(u => u.i === cur?.p) + s; if (L[j]) { choose(L[j].i); draw(1); $('.rw[aria-pressed=true]').scrollIntoView({ block: 'nearest' }); } });
const root = document.documentElement.style; root.setProperty('--bar', `url(${A.bar})`); root.setProperty('--ground', `url(${A.ground})`); for (const k in A) if (k.startsWith('ws-')) root.setProperty('--' + k.slice(3), `url(${A[k]})`);
const fit = () => { const z = Math.min(innerWidth / 1920, (innerHeight - $('nav').offsetHeight) / 1080), b = $('#box'); b.style.width = 1920 * z + 'px'; b.style.height = 1080 * z + 'px'; b.style.margin = '0 auto'; g.style.transform = `scale(${z})`; }; addEventListener('resize', fit);
start(); draw(); fit();
