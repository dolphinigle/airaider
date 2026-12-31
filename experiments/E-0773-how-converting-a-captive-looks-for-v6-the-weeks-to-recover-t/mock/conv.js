// How a converted captive recovers (Captives.md part 10) and the blocks that show it, for all screens of this mock.
// Pictures: window.CVI. The bars: the inked part is what they can do now, the hatched red part what they have lost.
window.CV = (() => {
  const WK = [8, 12, 16, 24, 32, 48, 64, 96, 128], both = { Lazy: 1.5, Diligent: .5, Deceitful: 1.25, Honest: .75, Reckless: 1.25, Patient: .75 };
  const T = { merc: { w: { Stubborn: 1.5, Fickle: .5, Proud: 1.25, Humble: .75, Zealous: 1.25, Cynical: .75 }, k: both, m: { Wrathful: 1.5, Calm: .5, Craven: 1.25, Brave: .75, Cruel: 1.25, Kind: .75 } },
    thrall: { w: { Stubborn: 1.5, Fickle: .5, Proud: 1.5, Humble: .5, Zealous: 1.25, Cynical: .75 }, k: both, m: { Brave: 1.5, Craven: .5, Wrathful: 1.25, Calm: .75, Cruel: 1.25, Kind: .75 } } };
  const up = x => Math.ceil(x - 1e-9), pick = (t, tr) => tr.filter(n => t[n]).map(n => [n, t[n]]), by = L => L.reduce((a, x) => a * x[1], 1);
  // kind: what they become; star: best star; lv: the level whose work the teacher reaches; tr: trait names
  const calc = (kind, star, lv, tr) => { const t = T[kind], w = pick(t.w, tr), k = pick(t.k, tr), m = pick(t.m, tr); return { w: Math.max(1, up(up(WK[Math.round(star * 2) - 2] * 8 ** (-(Math.max(1, lv) - 1) / 20)) * by(w))), k: Math.min(1, .5 * by(k)), m: .5 * by(m), tw: w, tk: k, tm: m }; };
  const I = (k, t = '') => `<img src="${CVI[k]}" alt="${t}" draggable="false">`, pc = v => Math.round(v * 100), wk = n => `${n} ${n === 1 ? 'week' : 'weeks'}`;
  const chip = W => ([n, f]) => `<span class="rcc ${f > 1 ? 'up' : 'dn'}">${I('tr-' + n.toLowerCase())}<b>${n}</b><i>${Math.round(Math.abs(f - 1) * 100)}% ${W[f > 1 ? 0 : 1]}</i></span>`, LONG = ['longer', 'shorter'], MORE = ['more', 'less'], chips = (L, W) => L.length ? `<span class="rcs">${L.map(chip(W)).join('')}</span>` : '';
  const bar = (v, txt) => `<span class="rcb"><u style="width:${100 - v}%"></u><s style="width:${v}%"></s></span><b class="rcv1">${txt}</b>`;
  const MOOD = { merc: ['morale', 'Morale'], thrall: ['terror', 'Terror'] };
  const line = (ic, name, v, L) => `<div class="rcl">${I(ic, name)}<div><span class="rcn">${name}</span>${bar(pc(v), v ? `−${pc(v)}%` : '')}</div>${chips(L, MORE)}</div>`;
  // before: what it would be. after: r with left (weeks still to go)
  const before = (kind, r) => `<div class="rc"><div class="rch">${I('weeks')}<div><b>${wk(r.w)}</b> to recover</div>${chips(r.tw, LONG)}</div>${line('work', 'Work', r.k, r.tk)}${line(...MOOD[kind], r.m, r.tm)}</div>`;
  const after = (kind, r) => { const f = r.left / r.w; return `<div class="rc af"><div class="rch">${I('weeks')}<div>Recovering, <b>${wk(r.left)}</b> left</div>${chips(r.tw, LONG)}</div>${line('work', 'Work', r.k * f, r.tk)}${line(...MOOD[kind], r.m * f, r.tm)}</div>`; };
  return { calc, before, after, wk };
})();
