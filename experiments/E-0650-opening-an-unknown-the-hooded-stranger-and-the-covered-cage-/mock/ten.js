// The ten pull (pt 2250): five in front, five behind, all on the floor; no strip. Two ways to play it. Uses app.js's pieces (list, who, pic, facts, say, frame, cap, A, stars)
let way = 'all', view = -1, kept = [], show = -1, auto = false, anim = [];
const spot = i => { const [x, y, h] = place(i), low = y + h * fit0(list()[i])[1] - 894, s = !cap() && SIT[foot][list()[i].f], half = s ? h * s[1] / 2 : cap() ? h * WIDE[i] * (caged() ? 1.12 : 1) / 2 : 0, x1 = half ? Math.min(Math.max(x, half + 14), 1586 - half) : x; return [x1, y - Math.max(0, cap() ? 0 : low), h]; }; // a tail stays on the screen
const place = i => { const b = i < 5, k = i % 5 - 2, c = caged(); return b ? [800 + k * (c ? 276 : 280) - (c ? 60 : 54), c ? 620 : 622, c ? 340 : 455] : [800 + k * (c ? 276 : 280) + (c ? 60 : 54), c ? 866 : 862, c ? 398 : 540]; };
const tall = h => caged() ? h * 1.42 : h, free = () => list().map((_, i) => i).filter(i => !open[i] && !gone[i]);
const tag = i => { const u = list()[i], [x, y, h] = spot(i), b = i < 5; return `<div class="tag c${u.c} ${kept[i] ? 'in' : ''}" data-t10="${i}" style="left:${x}px;top:${b ? y - tall(h) - (open[i] ? 62 : 34) : y - (open[i] ? cap() ? 50 : 24 : cap() ? 24 : -4)}px">${open[i] ? `<b>${kept[i] ? '<i>✓</i>' : ''}${u.n}</b>` : ''}${stars(u.c)}</div>`; };
const one = i => gone[i] ? '' : who(i, ...spot(i), anim[i] || (open[i] ? 'seen' : 'wait')) + tag(i);
function put(i) { const f = stage.querySelector('#f' + i); if (f) f.innerHTML = one(i); const r = run; if (open[i]) { const calmer = () => { const e = f && f.querySelector('[data-f]'); if (e && r === run) e.src = frame(list()[i], 0); }; anim[i] === 'open' ? setTimeout(calmer, 1900) : calmer(); } }
function top10() { const L = list(), n = L.filter((_, i) => open[i] && !gone[i] && !kept[i]), left = free().length, beds = BEDS - kept.filter(Boolean).length, sum = n.reduce((a, u) => a + (u.w || 0), 0); const e = stage.querySelector('#t10'); if (!e) return;
  e.innerHTML = left ? `<button class="all" data-all>${cap() ? 'Uncover all' : 'Uncover all'}</button>` : n.length ? `<button class="all" data-hire ${n.length > beds ? 'disabled' : ''}>${cap() ? 'Keep all' : `Hire all <i class="coin"></i>${sum}`}</button><button class="all no" data-rest>${cap() ? 'Let the rest go' : 'Dismiss the rest'}</button>` : ''; e.innerHTML += `<span class="room">${cap() ? HG.bars : HG.bed}${beds}</span>`; }
const BEDS = 12;
function drawTen() {
  const L = list(), u = L[view]; stage.className = (view >= 0 ? 'blur' : '') + (caged() ? ' cap' : '');
  stage.innerHTML = `<div class="bg far" style="background-image:url(art/bg-${cap() ? 'pens' : 'gate'}.jpg)"></div>` + (view < 0 ? L.map((_, i) => `<div id="f${i}"></div>`).join('') + '<div id="t10"></div>' :
    `<div class="frame come" style="left:60px;top:40px">${pic(u, 'width:620px;height:820px')}</div><div class="step now">${who(view, cap() ? 848 : 836, 846, 400, 'seen')}</div>` + facts(u, 'left:1010px;top:250px;width:540px') + say(u, 1010, 90) + `<button class="x" data-back aria-label="Back to the others">✕</button>`);
  if (view < 0) { L.forEach((_, i) => put(i)); top10(); } else stage.querySelectorAll('[data-f]').forEach(e => { e.src = frame(u, 0); });
}
async function moment(i) { // a 4 or 5 star: the big picture comes in over the others, then goes; a click ends it
  const u = list()[i], r = run, d = document.createElement('button'); d.className = `mom c${u.c}`; d.innerHTML = `${pic(u, 'width:590px;height:780px')}<span class="tag c${u.c}" style="position:static;transform:none"><b>${u.n}</b>${stars(u.c)}</span>`; stage.append(d);
  await Promise.race([wait(2300), new Promise(q => { d.onclick = q; })]); if (r !== run) return; d.classList.add('off'); await wait(280); d.remove();
}
async function uncover10(i) {
  if (busy || open[i] || gone[i]) return; busy = true; const r = run, u = list()[i]; cur = i; anim[i] = 'shake'; put(i); await wait((auto ? 240 : 420) + u.c * (auto ? 90 : 220)); if (r !== run) return;
  open[i] = true; anim[i] = 'open'; put(i); setTimeout(() => { if (r === run) anim[i] = 0; }, 1500); top10();
  if (way === 'each') { await wait(1250); if (r !== run) return; view = i; anim[i] = 0; drawTen(); } else if (u.c > 3) { await wait(1050); if (r !== run) return; await moment(i); } else await wait(auto ? 380 : 300);
  if (r === run) busy = false;
}
async function all10() { if (auto && way !== 'each') return; auto = true; const r = run; while (busy) { await wait(60); if (r !== run) return; } for (const i of free().sort((a, b) => list()[a].c - list()[b].c)) { if (r !== run) return; await uncover10(i); if (way === 'each') return; } auto = false; }
function end10(yes) { const i = view; yes ? kept[i] = true : gone[i] = true; view = -1; drawTen(); if (auto && way === 'each') { free().length ? setTimeout(all10, 350) : auto = false; } }
function click10(b) {
  if ('back' in b.dataset) { view = -1; auto = false; return drawTen(); } if (b.dataset.end) return end10(b.dataset.end === '1'); if ('all' in b.dataset) return void all10(); if (busy) return;
  if (b.dataset.i && view < 0) { const i = +b.dataset.i; if (!open[i]) uncover10(i); else if (!kept[i]) { view = i; drawTen(); } }
   if ('hire' in b.dataset) { list().forEach((_, i) => { if (!gone[i]) kept[i] = true; }); drawTen(); } if ('rest' in b.dataset) { list().forEach((_, i) => { if (!kept[i]) gone[i] = true; }); drawTen(); }
}
