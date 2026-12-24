// Unknown relics (pt 2286): no leans, only a star; ten on the floor as the others, or one. Three covers to choose from: crust (cracks in two), bundle (the cloth flies), veil (the cloth flies, the pillar stays)
let rel = 'bundle';
const isRel = () => kind === 'relic', rspot = i => { if (num === 1) return [800, 800, 470]; const b = i < 5, k = i % 5 - 2; return b ? [800 + k * 280 - 54, 575, 262] : [800 + k * 280 + 54, 838, 314]; };
const rpic = u => A(`relic-${u.id}.webp`), rcover = u => A(`r-${rel}-${u.c}.webp`);
const mods = u => u.mods.map(([k, n, v]) => `<div class="sk"><img src="${A(`${k}.webp`)}" alt="">${n}<span style="margin-left:auto">${v}</span></div>`).join('');
function relicOne(i) {
  if (gone[i]) return ''; const u = list()[i], [x, y, h] = rspot(i), st = anim[i] || (open[i] ? 'seen' : 'wait'), up = open[i], c = rcover(u);
  return `<div class="who rel rel-${rel} ${up ? 'seen ' : ''}${st} c${u.c}" style="left:${x}px;top:${y}px;--h:${h}px;--t:${.5 + u.c * .28}s"><i class="rays"></i><i class="glow"></i><i class="sh"></i><button class="hit" data-i="${i}" aria-label="${up ? u.n : 'Open'}" style="z-index:3"></button>` +
    (up ? `${rel === 'veil' ? `<img class="pillar" src="${c}" alt="">` : ''}<img class="body thing" src="${rpic(u)}" alt="${u.n}">${st === 'open' ? (rel === 'crust' ? `<img class="shard l" src="${c}" alt=""><img class="shard r" src="${c}" alt="">` : `<img class="off" src="${c}" alt="">`) + '<i class="flash"></i>' : ''}` : `<img class="cover" src="${c}" alt="">`) + '</div>' +
    `<div class="tag c${u.c} ${kept[i] ? 'in' : ''}" style="left:${x}px;top:${up ? (i < 5 && num > 1 ? y - h * 1.03 - 48 : y + 2) : y - h * 1.02 - 30}px">${up && num > 1 ? `<b style="font-size:23px">${kept[i] ? '<i>✓</i>' : ''}${u.n}</b>` : ''}${stars(u.c)}</div>`;
}
const rput = i => { const e = stage.querySelector('#r' + i); if (e) e.innerHTML = relicOne(i); };
function rbar() { const e = stage.querySelector('#t10'), L = list(); if (!e) return; const left = L.filter((_, i) => !open[i]).length, n = L.filter((_, i) => open[i] && !gone[i] && !kept[i]).length; e.innerHTML = num === 1 ? '' : left ? '<button class="all" data-all>Open all</button>' : n ? '<button class="all" data-hire>Keep all</button>' : ''; }
function drawRelics() {
  const L = list(), u = L[view]; stage.className = 'relics' + (view >= 0 ? ' blur' : ''); const bg = `<div class="bg own at-${scene}" style="background-image:url(${A(`bg-${scene}.jpg`)})"></div>`;
  if (view < 0) { stage.innerHTML = bg + L.map((_, i) => `<div id="r${i}">${relicOne(i)}</div>`).join('') + '<div id="t10"></div>'; return rbar(); }
  stage.innerHTML = bg + `<div class="frame come" style="left:170px;top:150px"><div class="pic c${u.c} rpic" style="width:600px;height:600px"><img src="${rpic(u)}" alt="${u.n}"></div></div><div class="glass" style="left:880px;top:210px;width:560px"><div class="hd"><b style="font-size:36px">${u.n}</b><span style="margin-left:auto">${stars(u.c)}</span></div><div class="sks">${mods(u)}</div><div class="go"><button class="y" data-end="1">Keep</button><button data-end="0">Sell <i class="coin"></i>${u.w}</button></div></div><button class="x" data-back aria-label="Back to the others">✕</button>`;
}
async function openRelic(i) {
  if (busy || open[i] || gone[i]) return; busy = true; const r = run, u = list()[i]; anim[i] = 'shake'; rput(i); await wait((auto ? 240 : 420) + u.c * (auto ? 90 : 220)); if (r !== run) return;
  open[i] = true; anim[i] = 'open'; rput(i); rbar(); setTimeout(() => { if (r === run && view < 0) { anim[i] = 0; rput(i); } }, 1500);
  if (num === 1) { await wait(1350); if (r !== run) return; anim[i] = 0; view = i; drawRelics(); }
  else if (u.c > 3) { await wait(900); if (r !== run) return; const d = document.createElement('button'); d.className = `mom c${u.c}`; d.innerHTML = `<div class="pic c${u.c} rpic" style="width:520px;height:520px"><img src="${rpic(u)}" alt=""></div><span class="tag c${u.c}" style="position:static;transform:none"><b>${u.n}</b>${stars(u.c)}</span>`; stage.append(d); await Promise.race([wait(2000), new Promise(q => { d.onclick = q; })]); if (r !== run) return; d.classList.add('off'); await wait(280); d.remove(); }
  else await wait(auto ? 320 : 300);
  if (r === run) busy = false;
}
async function clickRelic(b) {
  if ('back' in b.dataset || b.dataset.end) { const i = view; if (b.dataset.end) b.dataset.end === '1' ? kept[i] = true : gone[i] = true; view = -1; return drawRelics(); } if (busy && !('all' in b.dataset)) return;
  if (b.dataset.i && view < 0) { const i = +b.dataset.i; if (!open[i]) return openRelic(i); if (!kept[i]) { view = i; drawRelics(); } }
  if ('all' in b.dataset && !auto) { auto = true; const r = run; while (busy) { await wait(60); if (r !== run) return; } for (const i of list().map((_, i) => i).filter(i => !open[i]).sort((a, c) => list()[a].c - list()[c].c)) { if (r !== run) return; await openRelic(i); } auto = false; }
  if ('hire' in b.dataset) { list().forEach((_, i) => { if (!gone[i]) kept[i] = true; }); drawRelics(); }
}
