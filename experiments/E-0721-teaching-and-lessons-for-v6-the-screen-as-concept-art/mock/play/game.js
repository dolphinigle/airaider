// Teaching, one menu for both buildings (E-0721). Left: everybody, each skill "now > as far as a lesson can take it". Right: the two places and one lesson, filled in.
// Rules are v5's (training.md, captives.md): one pupil a building, a second teacher at tier III, up to the teacher's own level, 10 XP a point of the teacher's work; Morale or Terror and the stars end the climb.
const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)], g = $('#g');
const slug = s => s.toLowerCase().replaceAll(' ', '-').replaceAll("'", '');
const I = (k, t = '') => `<img src="${A[k]}" alt="${t}"${t ? ` title="${t}"` : ''} draggable="false">`, sk = k => I('sk-' + slug(k), k);
const STAR = c => `<svg viewBox="0 0 24 24" class="${c}"><path d="M12 1.600l3.100 6.900 7.400.800-5.500 5 1.500 7.400L12 18l-6.500 3.700 1.500-7.400-5.500-5 7.400-.800z" fill="#f5b921" stroke="#5e3503" stroke-width="1.800" stroke-linejoin="round"/></svg>`;
const st = n => `<span class="st" role="img" aria-label="${n} stars">${STAR('').repeat(Math.floor(n))}${n % 1 ? STAR('h') : ''}</span>`;
const wk = n => `${n} ${n === 1 ? 'week' : 'weeks'}`;

const PLACE = { hall: ['Training Hall', 'b-training-ground'], yard: ['Exercise Yard', 'b-exercise-yard'] }, KIND = [['Mercs', 'merc'], ['Thralls', 'thrall'], ['Captives', 'captive']], ORDER = { gain: 'Most to gain', low: 'Lowest level', high: 'Highest level' };
const CONV = { thrall: { name: 'Make a thrall', icon: 'make', skill: 'Intimidation' }, merc: { name: 'Win over', icon: 'win', skill: 'Leadership' } }, BATTLE = ['Melee', 'Ranged', 'Magic', 'Roguery'];
const FEW = [4, 0, 19, 31, 27, 41, 48], NEXT = [[0, 3, 6, 9, 12, 16, 20, 26, 32, 38, 45, 52, 59, 68, 78, 89, 102, 118, 137, 158, 999], [0, 3, 6, 10, 14, 19, 25, 31, 36, 41, 47, 54, 62, 71, 81, 92, 105, 121, 140, 161, 999]], RESIST = [0, 2, 3.3, 5.5, 9.2, 15.2];

let n = 54, built = { hall: 1, yard: 1 }, kinds = new Set(), only = null, order = 'gain', les = {}, cur = null; // cur: the lesson on the slip {p, k, t, L}
const people = () => n < 9 ? FEW.map(i => D.U[i]) : D.U, home = u => u.t ? 'yard' : 'hall', places = () => n < 9 ? 1 : 2; // teachers a place takes
const lv = (u, k) => u.sk.find(z => z[0] === k)?.[2] ?? 0, star = (u, k) => u.sk.find(z => z[0] === k)?.[1] ?? 0, need = k => CONV[k]?.skill ?? k;
const running = u => les[home(u)]?.p === u.i ? les[home(u)].L : null, teaching = t => Object.values(les).find(l => l.L.some(x => x.t === t.i));
const moodCap = u => NEXT[u.t].findIndex((v, L) => L && u.mo < v), starCap = (u, k) => star(u, k) >= 5 ? 20 : 10 + 2 * star(u, k), cap = (u, k) => Math.min(20, moodCap(u), starCap(u, k));
const xpTo = L => (L < 11 ? 1 + .2 * (L - 1) : 3 + .1 * (L - 11)) * 10 * (D.WP[L] - 1);
const weeks = (u, k, t, L) => k === 'thrall' ? 1 : k === 'merc' ? Math.ceil(1 + 6.25 * (1 - Math.min(1, D.WP[lv(t, 'Leadership')] / RESIST[Math.floor(Math.max(...u.sk.map(z => z[1])))]))) : Math.max(1, Math.ceil((xpTo(L) - xpTo(lv(u, k))) / (10 * D.WP[lv(t, k)])));
const goalOf = (u, k, t) => CONV[k] ? 1 : Math.min(cap(u, k), lv(t, k));

// who could teach it, the one to take first: goes furthest, then quickest, then without a job, then the least skilled (the better ones stay at work)
function teachers(u, k) {
  if (u.t === 1 && k === 'Intimidation' || u.away) return [];
  const mine = running(u)?.map(l => l.t) ?? [];
  return people().filter(t => t !== u && t.t < 2 && !t.away && !running(t) && (!teaching(t) || mine.includes(t.i) && running(u).find(l => l.t === t.i).k === k) && (CONV[k] ? !t.t && lv(t, need(k)) : goalOf(u, k, t) > lv(u, k)))
    .map(t => ({ t, L: goalOf(u, k, t), w: weeks(u, k, t, goalOf(u, k, t)) })).sort((a, b) => b.L - a.L || a.w - b.w || !!a.t.job - !!b.t.job || lv(a.t, need(k)) - lv(b.t, need(k)));
}
const memo = new Map(), best = (u, k) => { const id = u.i + k; if (!memo.has(id)) memo.set(id, teachers(u, k)[0] ?? null); return memo.get(id); };
const worth = (u, k) => { const b = best(u, k); return !b ? -1 : CONV[k] ? 4 : (D.WP[b.L] - D.WP[lv(u, k)]) * (k === u.sk[0][0] ? 3 : BATTLE.includes(k) ? 2 : 1) / b.w; };
const can = u => u.t === 2 ? ['thrall', 'merc'] : u.sk.map(z => z[0]), topOf = u => can(u).reduce((a, k) => worth(u, k) > worth(u, a) ? k : a);
const why = (u, k) => CONV[k] ? 'Nobody has ' + CONV[k].skill : u.away ? 'On a quest' : u.t === 1 && k === 'Intimidation' ? 'Thralls never learn it' : cap(u, k) <= lv(u, k) ? (moodCap(u) <= starCap(u, k) ? (u.t ? 'Terror' : 'Morale') + ' too low' : 'Too few stars') : 'Nobody better to teach it';

function rows() {
  const U = people().filter(u => built[home(u)] && (!kinds.size || kinds.has(u.t)) && (!only || u.t < 2 && lv(u, only)));
  const end = u => best(u, only)?.L ?? 0;
  if (only) return U.sort((a, b) => end(b) - end(a) || (end(a) ? best(a, only).w - best(b, only).w : 0) || lv(b, only) - lv(a, only));
  if (order === 'gain') return U.sort((a, b) => worth(b, topOf(b)) - worth(a, topOf(a)) || b.lv - a.lv);
  return U.sort((a, b) => (order === 'low' ? 1 : -1) * (a.lv - b.lv));
}
const mark = u => running(u) ? 'studying' : teaching(u) ? 'teaching' : u.away ? 'on-a-quest' : u.hurt ? 'hurt' : '', MARK = { studying: 'Learning', teaching: 'Teaching', 'on-a-quest': 'On a quest', hurt: 'Hurt' };
const face = (u, l = u.lv, m = mark(u)) => `<span class="fc">${I('f' + u.i)}${m ? I(m, MARK[m]).replace('<img', '<img class="mk"') : ''}${l === '' ? '' : `<b class="lv">${l}</b>`}</span>`;
const job = u => u.t === 2 ? I('captive') + 'Captive' : u.job ? I('b-' + slug(u.job)) + u.job : I('idle') + 'No job';
const picked = (u, k) => cur && cur.p === u.i && cur.k === k;

function row(u) {
  const who = `${face(u)}<span class="nm"><b>${u.n}</b><small>${job(u)}</small></span>`;
  if (only) { const b = best(u, only), a = lv(u, only), pc = x => (x - .5) / 20 * 100;
    return `<button class="rw one ${b ? '' : 'no'}" data-u="${u.i}" data-k="${only}" ${b ? '' : 'disabled'} aria-pressed="${!!picked(u, only)}">${who}${st(star(u, only))}<span class="lvls"><b>${a}</b>${b ? `<i>▸</i><b class="to">${b.L}</b>` : ''}</span><span class="tk"><u class="has" style="width:${pc(a)}%"></u>${b ? `<u class="gain" style="left:${pc(a)}%;width:${pc(b.L) - pc(a)}%"></u>` : ''}</span>${b ? `<span class="wk">${I('weeks')}${b.w}</span>${face(b.t, lv(b.t, only), '')}` : `<span class="why">${why(u, only)}</span>`}</button>`; }
  const t = topOf(u);
  return `<div class="rw">${who}<span class="cs">${can(u).map(k => { const b = best(u, k), z = u.sk.find(z => z[0] === k), c = CONV[k];
    return `<button class="c ${c ? 'cv' : ''} ${b ? '' : 'no'} ${b && k === t && order === 'gain' ? 'top' : ''}" data-u="${u.i}" data-k="${k}" ${b ? '' : 'disabled'} title="${c ? c.name : k}${b ? '' : ': ' + why(u, k)}" aria-pressed="${!!picked(u, k)}">${c ? I(c.icon) : sk(k)}${c ? `<span><b>${c.name}</b><small>${b ? wk(b.w) : why(u, k)}</small></span>` : `<span><b>${z[2]}${b ? `<i>▸</i><em>${b.L}</em>` : ''}</b>${st(z[1])}</span>`}</button>`; }).join('')}</span></div>`;
}
function place(h) {
  const [name, icon] = PLACE[h], l = les[h], u = l && D.U[l.p];
  if (!built[h]) return `<div class="pl off">${I(icon)}<div><h3>${name}</h3><p>Not built yet</p></div></div>`;
  return `<div class="pl ${cur && home(D.U[cur.p]) === h ? 'on' : ''}">${I(icon)}<div><h3>${name}${l ? `<span>${u.n} learns</span>` : ''}</h3>${l ? `<div class="run">${face(u, '', '')}<div>${l.L.map((x, j) => `<button class="ln" data-u="${u.i}" data-k="${x.k}" title="Look at this lesson">${CONV[x.k] ? I(CONV[x.k].icon) + CONV[x.k].name : sk(x.k) + `${lv(u, x.k)} ▸ ${x.L}`}<span class="br"><u style="width:${x.done}%"></u></span>${I('weeks')}${x.w}</button>`).join('')}</div></div>` : `<p>Free: ${h === 'hall' ? 'a merc' : n < 9 || people().some(x => x.t === 2) ? 'a thrall or captive' : 'a thrall'} can learn</p>`}</div></div>`;
}
function slip() {
  if (!cur) return `<div class="slip none">Nobody can learn anything now</div>`;
  const u = D.U[cur.p], k = cur.k, c = CONV[k], a = lv(u, k), T = teachers(u, k), t = D.U[cur.t], h = home(u), l = les[h], mine = l && l.p === u.i ? l.L : [], same = mine.find(x => x.k === k), as = same && same.t === cur.t && (c || same.L === cur.L), w = as ? same.w : weeks(u, k, t, cur.L), max = c ? 1 : goalOf(u, k, t);
  const other = l && l.p !== u.i ? D.U[l.p] : null, full = !same && mine.length >= places(), second = !same && mine.length && !full;
  const lim = c ? '' : max === cap(u, k) && max < 20 ? (moodCap(u) <= starCap(u, k) ? I(u.t ? 'terror' : 'morale') + (u.t ? 'Terror' : 'Morale') : STAR('') + 'Stars') + ` allow${moodCap(u) <= starCap(u, k) ? 's' : ''} up to ${max}` : `${t.n} can teach up to ${max}`;
  const stops = [t, u].filter(x => x.job && x.t < 2);
  return `<div class="slip"><div class="hd">${face(u)}<div><h1>${u.n}</h1><p>${job(u)}</p></div></div>
  <div class="goal">${c ? I(c.icon) + `<b class="cvn">${c.name}</b>` : `${sk(k)}<span class="gn">${k}</span><b>${a}</b><i>▸</i><button data-g="-1" aria-label="Lower goal" ${cur.L <= a + 1 ? 'disabled' : ''}>−</button><b class="to">${cur.L}</b><button data-g="1" aria-label="Higher goal" ${cur.L >= max ? 'disabled' : ''}>+</button>`}</div>
  <div class="lim">${lim}</div>
  <h4>Teacher${T.length > 1 ? `<small>${T.length} can teach this</small>` : ''}</h4>
  <div class="ts">${T.map(x => { const L = c ? 1 : Math.min(cur.L, x.L); return `<button data-t="${x.t.i}" aria-pressed="${x.t.i === cur.t}">${face(x.t, '', x.t.t ? 'thrall' : '')}<b class="tn">${x.t.n}</b><span class="tl">${sk(need(k))}${lv(x.t, need(k))}</span><span class="tj">${x.t.job ? I('b-' + slug(x.t.job), x.t.job) : I('idle', 'No job')}</span><span class="tw">${!c && x.L < cur.L ? `<em>up to ${x.L}</em>` : ''}${I('weeks')}${weeks(u, k, x.t, L)}</span></button>`; }).join('')}</div>
  <div class="ft"><div class="cost"><b>${I('weeks')}${wk(w)}</b><span>${stops.length ? 'Away from work: ' + stops.map(x => `<span class="aw">${I('b-' + slug(x.job))}${x.n}</span>`).join('') : 'No work stops'}</span></div>
  ${as ? '<button class="go stop" data-stop>Stop the lesson</button>' : full ? '<button class="go off" disabled>Both teachers are busy</button>' : `<button class="go" data-go>${same ? 'Change' : second ? 'Add a second teacher' : 'Start'}${other ? `<small>Ends ${other.n}’s lesson</small>` : ''}</button>`}</div></div>`;
}
function draw() {
  memo.clear(); const y = $('.ls')?.scrollTop ?? 0, R = rows(), all = people();
  g.innerHTML = `<div id="bar"></div><button class="X" aria-label="Close">✕</button>
  <div class="f1">${KIND.map(([t, i], j) => { const ok = built[j ? 'yard' : 'hall']; return `<button data-kind="${j}" ${ok ? '' : `disabled title="Needs the ${PLACE[j ? 'yard' : 'hall'][0]}"`} aria-pressed="${kinds.has(j)}">${I(i)}${t} <b>${all.filter(u => u.t === j).length}</b></button>`; }).join('')}<span class="gap"></span>${Object.entries(ORDER).map(([k, t]) => `<button data-o="${k}" ${only ? 'disabled' : ''} aria-pressed="${!only && order === k}">${t}</button>`).join('')}</div>
  <div class="f2">${D.SK.map(k => `<button data-s="${k}" aria-pressed="${only === k}" aria-label="${k}" title="${k}">${sk(k)}</button>`).join('')}</div>
  <div class="ls">${only ? `<h2>${sk(only)}${only}<button data-s="${only}" class="all">Show all skills</button></h2>` : ''}${R.map(row).join('') || '<p class="emp">Nobody here</p>'}</div>
  <div class="ps">${place('hall')}${place('yard')}</div>${slip()}`;
  $('.ls').scrollTop = y; $$('nav [data-n]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === n)); $$('nav [data-bt]').forEach(b => b.setAttribute('aria-pressed', b.dataset.bt === (built.hall && built.yard ? 'both' : built.hall ? 'hall' : 'yard')));
}
function choose(p, k) { const u = D.U[p], r = running(u)?.find(l => l.k === k), b = r ?? (x => x && { t: x.t.i, L: x.L })(teachers(u, k)[0]); cur = b ? { p, k, t: b.t, L: b.L } : null; }
function suggest() { memo.clear(); const o = [only, order]; only = null; order = 'gain'; const R = rows(); [only, order] = o; const u = R.find(u => !les[home(u)] && best(u, topOf(u))) ?? R.find(u => best(u, topOf(u))); cur = null; if (u) choose(u.i, topOf(u)); }
// a filter pressed: the slip takes the first lesson of the new list
function first(k) { memo.clear(); const u = rows().find(u => best(u, k ?? topOf(u))); if (u) choose(u.i, k ?? topOf(u)); }
function start() {
  les = {}; kinds.clear(); only = null; order = 'gain'; memo.clear();
  if (n > 9 && built.hall) { const u = D.U[17], k = u.sk.map(z => z[0]).find(k => teachers(u, k).length), t = k && teachers(u, k)[0]; if (t) les.hall = { p: 17, L: [{ t: t.t.i, k, L: t.L, w: 1, done: 60 }] }; }
  suggest();
}
addEventListener('click', e => {
  const b = e.target.closest('button'), d = b?.dataset; if (!b || b.disabled) return; let keep = true;
  if (d.n) { n = +d.n; start(); keep = false; } else if (d.bt) { built = { hall: +(d.bt !== 'yard'), yard: +(d.bt !== 'hall') }; start(); keep = false; }
  else if (d.kind) { const k = +d.kind; kinds.has(k) ? kinds.delete(k) : kinds.add(k); keep = false; first(only); } else if (d.o) { order = d.o; keep = false; } else if (d.s) { only = only === d.s ? null : d.s; keep = false; if (only) first(only); }
  else if (d.k) choose(+d.u, d.k);
  else if (d.t) { const u = D.U[cur.p], t = D.U[+d.t]; cur.t = +d.t; cur.L = Math.min(cur.L, goalOf(u, cur.k, t)); }
  else if (d.g) cur.L += +d.g;
  else if ('go' in d) { const u = D.U[cur.p], h = home(u), x = { t: cur.t, k: cur.k, L: cur.L, w: weeks(u, cur.k, D.U[cur.t], cur.L), done: 0 }; if (les[h]?.p !== u.i) les[h] = { p: u.i, L: [] }; les[h].L = les[h].L.filter(y => y.k !== cur.k && !CONV[y.k] && !CONV[cur.k]).concat(x); }
  else if ('stop' in d) { const u = D.U[cur.p], h = home(u); les[h].L = les[h].L.filter(x => x.k !== cur.k); if (!les[h].L.length) delete les[h]; }
  else return;
  draw(); if (!keep) $('.ls').scrollTop = 0;
});
const fit = () => { const z = Math.min(innerWidth / 1920, (innerHeight - $('nav').offsetHeight) / 1080), b = $('#box'); b.style.width = 1920 * z + 'px'; b.style.height = 1080 * z + 'px'; b.style.margin = '0 auto'; g.style.transform = `scale(${z})`; };
g.style.backgroundImage = `url(${A.ground})`; document.documentElement.style.setProperty('--bar', `url(${A.bar})`);
addEventListener('resize', fit); start(); draw(); fit();
