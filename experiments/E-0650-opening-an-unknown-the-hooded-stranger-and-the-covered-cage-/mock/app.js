{
const $ = s => document.querySelector(s), stage = $('#stage'), wait = ms => new Promise(r => setTimeout(r, ms));
const A = n => `art/${n}`, stars = n => `<span class="st">${'★'.repeat(n)}</span>`;
// f = the little flair on the cover (pt 2247), told by the promised skill; id, name, star, level, skills [skill, stars], the promised skill, attributes, wage, line
const U = {
  recruit: [
    { id: 'southerner-woman--dual-wield-2', n: 'Meera', f: 'melee', c: 4, lv: 7, sk: [['melee', 'Melee', 4], ['negotiation', 'Negotiation', 2]], at: [4, 7, 5, 6, 4], w: 14, k: 2, say: 'Two blades, one road. Is this the place that pays?' },
    { id: 'westerner-man--crafting-3', n: 'Bertold', f: 'athletics', c: 2, lv: 5, sk: [['athletics', 'Athletics', 2], ['nature', 'Nature', 2]], at: [6, 3, 5, 3, 6], w: 8, k: 1, say: 'I build hives. The bees are not included.' },
    { id: 'dragonkin-woman--intimidation-3', n: 'Vashti', f: 'magic', c: 3, lv: 6, sk: [['magic', 'Magic', 3], ['leadership', 'Leadership', 2]], at: [5, 4, 5, 7, 4], w: 11, k: 2, say: 'I never shout. I have never needed to.' },
    { id: 'wolfkin-man--roguery-4', n: 'Silvan', f: 'cooking', c: 5, lv: 8, sk: [['cooking', 'Cooking', 5], ['negotiation', 'Negotiation', 3]], at: [5, 7, 6, 8, 4], w: 18, k: 2, say: 'My salon burned down. I had nothing to do with it.' }],
  captive: [
    { id: 'northerner-man--thrall-smithing-2', n: 'Radek', f: 'melee', c: 3, lv: 5, sk: [['melee', 'Melee', 3], ['roguery', 'Roguery', 2]], at: [5, 6, 6, 4, 4], k: 2, say: 'Nice cage. I could make you a better lock.' },
    { id: 'southerner-woman--thrall-leadership-3', n: 'Amara', f: 'magic', c: 4, lv: 7, sk: [['magic', 'Magic', 4], ['negotiation', 'Negotiation', 2]], at: [4, 4, 6, 7, 5], k: 1, say: 'Good. I was tired of walking.' },
    { id: 'orc-woman--thrall-spirit-1', n: 'Zugra', f: 'athletics', c: 2, lv: 4, sk: [['athletics', 'Athletics', 2], ['mining', 'Mining', 1]], at: [6, 3, 5, 5, 6], k: 2, say: 'The sun saw what you did.' }],
};
let lay = 'D', kind = 'recruit', num = 4, cur = 0, open = [], gone = [], busy = false, run = 0;
const cap = () => kind === 'captive', list = () => U[kind].slice(0, num === 1 ? 1 : 4);
const HG = { bed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M3 5v14M3 15h18v4M21 15v-3a3 3 0 0 0-3-3h-8v6"/><circle cx="6.5" cy="11" r="1.8"/></svg>', glass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 3h12M6 21h12M7 3c0 5 4 6 5 9 1-3 5-4 5-9M7 21c0-5 4-6 5-9 1 3 5 4 5 9"/></svg>', bars: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M3 4h18M3 20h18M6 4v16M12 4v16M18 4v16"/></svg>' };
const cover = u => `f-${cap() ? 'cage' : 'cloak'}-${u.f}`, frame = (u, f) => A(`${u.id}-${f}.webp`);
// a person or a cover standing on the floor at x, y; h = how tall a person is there
function who(i, x, y, h, st) {
  const u = list()[i], up = st !== 'wait' && st !== 'shake', H = cap() ? h * 1.42 : h;
  const inside = up ? (cap() ? `<img class="body" style="height:${h * .82}px;bottom:${h * .345}px" src="${frame(u, 5)}" data-f="${i}" alt="${u.n}"><img src="${A('cage-open.webp')}" alt="" style="height:${H}px">` : `<img class="body" src="${frame(u, 7)}" data-f="${i}" alt="${u.n}">`)
    + (st === 'open' ? `<img class="cloth" src="${A((cap() ? 'cloth-fly-' : 'cloak-fly-') + u.c + '.webp')}" alt="" style="height:${H * .8}px"><img class="loose" src="${A(`f-loose-${cap() ? 'cage' : 'cloak'}-${u.f}.webp`)}" alt="" style="height:${h * .5}px"><i class="flash"></i>` : '') : `<img class="cover" src="${A(cover(u) + '.webp')}" alt="" style="height:${H}px">`;
  return `<div class="who ${up ? 'seen ' : ''}${st} c${u.c}" data-w="${i}" style="left:${x}px;top:${y}px;--h:${h}px;--t:${.5 + u.c * .28}s"><i class="rays"></i><i class="glow"></i><i class="sh"></i>${`<button class="hit" data-i="${i}" aria-label="${up ? u.n : 'Uncover'}" style="z-index:3;${cap() ? `width:${h}px;height:${H}px` : ''}"></button>`}${inside}</div>`;
}
const hint = (u, yes) => `<span class="chips"><span class="chip ${yes ? 'yes' : ''}"><img src="${A('sk-' + u.sk[0][0] + '.webp')}" alt="${u.sk[0][1]}"></span></span>`;
const label = (i, x, y, seen) => { const u = list()[i]; return `<div class="lab ${lay === 'C' ? 'pl' : ''}" style="left:${x}px;top:${y}px">${!seen && lay === 'C' ? '' : `<b>${seen ? u.n : cap() ? 'Covered Cage' : 'Hooded Stranger'}</b>`}${stars(u.c)}${seen ? '' : hint(u)}</div>`; };
const facts = (u, st) => `<div class="glass" style="${st}"><div class="hd"><i class="lv">${u.lv}</i><b>${u.n}</b><span style="margin-left:auto">${stars(u.c)}</span></div>
 <div class="sks">${u.sk.map(([k, n, s]) => `<div class="sk"><img src="${A('sk-' + k + '.webp')}" alt="">${n}${stars(s)}</div>`).join('')}</div>
 <div class="at">${['str', 'dex', 'int', 'cha', 'con'].map((a, i) => `<span><img src="${A('at-' + a + '.webp')}" alt="${a}">${u.at[i]}</span>`).join('')}</div>
 <div class="meta">${cap() ? `<span>${HG.bars}6/8</span>` : `<span>${HG.bed}10/12</span>`}<span>${HG.glass}${u.k}</span></div>
 <div class="go"><button class="y" data-end="1">${cap() ? 'Keep' : `Hire <i class="coin"></i>${u.w}`}</button><button data-end="0">${cap() ? 'Let go' : 'Dismiss'}</button></div></div>`;
const pic = (u, st) => `<div class="pic c${u.c}" style="${st}"><img src="${A(u.id + '-splash.jpg')}" alt="${u.n}"></div>`;
const say = (u, x, y) => `<div class="say" style="left:${x}px;top:${y}px">${u.say}</div>`;
const mini = (x, y) => num === 1 ? '' : `<div class="strip" style="left:${x}px;top:${y}px">${list().map((u, i) => gone[i] ? '' : `<button class="mini c${u.c} ${open[i] ? 'face' : ''} ${i === cur ? 'on' : ''}" data-go="${i}" aria-label="${open[i] ? u.n : 'waiting'}"><img src="${open[i] ? frame(u, 0) : A(cover(u) + '.webp')}" alt=""></button>`).join('')}</div>`;
function draw(st) { // st: wait, shake, open, seen, of the one in hand
  const L = list(), u = L[cur], bg = `<div class="bg ${lay === 'C' ? 'near' : ''}" style="background-image:url(art/bg-${cap() ? 'pens' : 'gate'}.jpg)"></div>`; st = st || (open[cur] ? 'seen' : 'wait'); const up = st === 'open' || st === 'seen' || st === 'big', now = st === 'seen' ? ' now' : ''; let h = '';
  if (L.every((_, i) => gone[i])) { stage.className = ''; stage.innerHTML = bg; return; }
  if (lay === 'A') h = who(cur, up ? 470 : 800, 800, cap() ? 440 : up ? 560 : 540, st) + (up ? facts(u, 'left:1010px;top:300px;width:540px').replace('"glass"', `"glass${now}"`) + pic(u, `position:absolute;left:1010px;top:36px;width:196px;height:248px${now ? ';animation:none' : ''}`) + (cap() ? say(u, 672, 160).replace('style="','style="max-width:318px;') : say(u, 660, 120)) : label(cur, 800, cap() ? 44 : 118)) + mini(24, 764);
  if (lay === 'B') h = up ? `<div class="frame${now}" style="left:60px;top:40px">${pic(u, 'width:620px;height:820px')}</div>` + `<div class="frame${now}" style="left:0;top:0">${who(cur, cap() ? 848 : 836, 846, 400, 'seen')}</div>` + facts(u, 'left:1010px;top:250px;width:540px').replace('"glass"', `"glass${now}"`) + say(u, 1010, 90) + (st === 'open' ? `<div class="sheet c${u.c}"></div>` : '') + mini(1010, 764) : who(cur, 800, 800, cap() ? 440 : 540, st) + label(cur, 800, cap() ? 44 : 118) + mini(24, 764);
  if (lay === 'D') h = st === 'big' || st === 'seen' ? `<div class="frame${now} come" style="left:60px;top:40px">${pic(u, 'width:620px;height:820px')}</div>` + `<div class="step${now}" style="--from:${cap() ? 1.1 : 1.35}">${who(cur, cap() ? 848 : 836, 846, 400, 'seen')}</div>` + facts(u, 'left:1010px;top:250px;width:540px').replace('"glass"', `"glass${now}"`) + say(u, 1010, 90) + mini(1010, 764) : who(cur, 800, 800, cap() ? 440 : 540, st) + (up ? '' : label(cur, 800, cap() ? 44 : 118)) + mini(24, 764);
  if (lay === 'C') {
    const n = L.length, any = open[cur] && !gone[cur], y = 648, hh = cap() ? 330 : 420, X = i => n === 1 ? 800 : 800 + (i - (n - 1) / 2) * (cap() ? 305 : 256);
    h = L.map((v, i) => gone[i] ? '' : (i === cur && any ? `<div class="lab c${v.c}" style="left:${X(i)}px;top:${y - 14}px;width:250px;height:38px;border-radius:50%;border:4px solid #fff;opacity:.8"></div>` : '') + who(i, X(i), y, hh, st2[i] || (open[i] ? 'seen' : 'wait')) + label(i, X(i), y - hh * (cap() ? 1.42 : 1) - (open[i] ? 84 : 100), open[i])).join('');
    if (any) h += pic(u, 'position:absolute;left:40px;top:676px;width:164px;height:208px') + facts(u, 'left:220px;top:676px;width:1340px;height:208px;animation:none').replace('"glass"', '"glass wide"');
    else if (n > 1) h += `<button class="all" data-all style="left:800px;top:750px;transform:translateX(-50%)">Uncover all</button>`;
  }
  stage.className = (lay === 'B' && up) || (lay === 'D' && (st === 'big' || st === 'seen')) ? 'blur' : up || st === 'shake' ? 'dim' : ''; stage.innerHTML = bg + h; if (lay !== 'C') calm(up ? st : '');
}
let st2 = [];
function calm(st) { const r = run, set = () => stage.querySelectorAll('[data-f]').forEach(e => { e.src = frame(list()[e.dataset.f], 0); }); if (st === 'seen' || st === 'big') set(); else if (st === 'open') setTimeout(() => r === run && set(), 1900); }
async function uncover(i) {
  if (busy || open[i]) return; busy = true; const r = run, u = list()[i]; cur = i;
  if (lay === 'C') { st2[i] = 'shake'; draw(); } else draw('shake');
  await wait(500 + u.c * 280); if (r !== run) return; open[i] = true;
  if (lay === 'C') { st2[i] = 'open'; draw(); const t = i; setTimeout(() => { if (r === run) { st2[t] = 'seen'; const e = stage.querySelector(`[data-f="${t}"]`); if (e) e.src = frame(u, 0); } }, 1700); await wait(650); } else if (lay === 'D') { draw('open'); await wait(1150); if (r !== run) return; draw('big'); await wait(700); } else { draw('open'); await wait(1300); }
  busy = false;
}
async function all() { const r = run, o = list().map((u, i) => [u.c, i]).filter(x => !open[x[1]] && !gone[x[1]]).sort((a, b) => a[0] - b[0]); for (const [, i] of o) { if (r !== run) return; await uncover(i); } }
function done() { gone[cur] = true; const n = list().findIndex((_, i) => !gone[i] && !open[i]), m = n < 0 ? list().findIndex((_, i) => !gone[i]) : n; if (m >= 0) cur = m; draw(); }
function reset() { run++; busy = false; cur = 0; open = []; gone = []; st2 = []; bar(); draw(); }
const NOTE = { D: 'Click the cover. The person shows where they stood, then the big picture comes in.', A: 'Click the cover. The person steps out where they stood, the splash is a small framed picture.', B: 'Click the cover. The cloth sweeps over the whole screen and falls away from the splash, large in its frame.', C: 'Everyone waits side by side and is uncovered in place. The picked one shows in a band below.' };
function bar() {
  const seg = (id, o, v) => { $(id).innerHTML = o.map(([k, t]) => `<button data-v="${k}" aria-pressed="${String(k) === String(v)}">${t}</button>`).join(''); };
  $('#lay').hidden = true; // the picked one only (pt 2232); A, B and C stay in the code
  seg('#kind', [['recruit', 'Strangers'], ['captive', 'Captives']], kind); seg('#num', [[1, 'One'], [4, 'Several']], num); $('#note').textContent = NOTE[lay];
}
document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const v = b.dataset.v;
  if (b.id === 'again') return reset(); if (v) { const s = b.parentElement.id; if (s === 'lay') { lay = v; if (v === 'C') num = 4; } if (s === 'kind') kind = v; if (s === 'num') num = +v; return reset(); }
  if (busy) return; if (b.dataset.i) { const i = +b.dataset.i; if (open[i]) { cur = i; draw(); } else uncover(i); } if (b.dataset.go) { cur = +b.dataset.go; draw(); } if ('all' in b.dataset) all(); if (b.dataset.end) done(); });
const fit = () => { const w = $('#wrap').clientWidth, k = Math.min(w / 1600, (innerHeight - 70) / 900); stage.style.transform = `translateX(${(w - 1600 * k) / 2}px) scale(${k})`; $('#wrap').style.height = 900 * k + 'px'; }; addEventListener('resize', fit); fit(); reset();
[...U.recruit, ...U.captive].forEach(u => { for (const s of [`${u.id}-splash.jpg`, `f-loose-cloak-${u.f}.webp`, `${u.id}-0.webp`, `${u.id}-7.webp`, `${u.id}-5.webp`, `cloak-fly-${u.c}.webp`, `cloth-fly-${u.c}.webp`, 'cage-open.webp', 'wool.jpg']) new Image().src = A(s); });
}
