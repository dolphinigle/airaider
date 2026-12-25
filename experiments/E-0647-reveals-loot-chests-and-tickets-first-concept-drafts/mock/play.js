// The opening of one lootbox, to be played: it lands in the hall, strains, bursts, its finds fly out as face-down cards and turn, the best last.
// A click anywhere hurries it on. Times and strengths grow with the box's star (n) and with a find's star.
{
const $ = s => document.querySelector(s), A = f => ART[f], ST = $('#stage'), world = $('#world'), box = $('#box'), fx = $('#fx'), g = fx.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches ? .2 : 1;
const C = ['#d8d0bf', '#d8d0bf', '#6fe063', '#58b0ff', '#c07bff', '#ffbf3f'], DK = ['#8b8272', '#8b8272', '#3f7d35', '#2f5f9e', '#6b3a99', '#c98a1c'], WA = ['#b9ad9680', '#b9ad9680', '#8cc47a80', '#86b4e680', '#b48ae080', '#f6c65a99'];
// what is inside: at most gold and two finds [picture, name, stars, tall]; gold is [amount]
const IN = { 1: [[60]], 2: [[90], ['potion', 'Healing Potion', 2]], 3: [['farming', 'Farming XP', 2], ['relic', 'Relic', 3, 1]], 4: [[240], ['melee', 'Melee XP', 3], ['recruit', 'Recruit', 4, 1]], 5: [[600], ['ranged', 'Ranged XP', 4], ['recruit5', 'Recruit', 5, 1]] };
const W = { 1: 330, 2: 380, 3: 420, 4: 440, 5: 500 }, HITS = { 1: 2, 2: 3, 3: 4, 4: 5, 5: 7 }, FLOOR = 806;
const R = (a, b) => a + Math.random() * (b - a), E = { out: 'cubic-bezier(.2,.9,.3,1)', back: 'cubic-bezier(.3,1.6,.5,1)', in: 'cubic-bezier(.6,0,.9,.5)' };

// ---- sound: the game's own, with a low boom and a rising wind made here
let ac, out, SB = {};
function audio() { if (ac) return void ac.resume(); try { ac = new AudioContext(); out = ac.createDynamicsCompressor(); const v = ac.createGain(); v.gain.value = .8; out.connect(v).connect(ac.destination); SND.forEach(async k => { try { SB[k] = await ac.decodeAudioData(Uint8Array.from(atob(A(k + '.mp3').split(',')[1]), c => c.charCodeAt(0)).buffer); } catch (e) { } }); } catch (e) { ac = null; } }
function snd(k, vol = 1, rate = 1, at = 0) { if (!ac || !SB[k]) return; const s = ac.createBufferSource(), v = ac.createGain(); s.buffer = SB[k]; s.playbackRate.value = rate; v.gain.value = vol; s.connect(v).connect(out); s.start(ac.currentTime + at); }
function boom(vol, f = 110, len = .5) { if (!ac) return; const t = ac.currentTime, o = ac.createOscillator(), v = ac.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(30, t + len * .8); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(v).connect(out); o.start(t); o.stop(t + len); }
let wind; function riser(sec, vol) { if (!ac) return; const t = ac.currentTime, b = ac.createBuffer(1, ac.sampleRate * (sec + .1), ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.Q.value = 2.5; f.frequency.setValueAtTime(180, t); f.frequency.exponentialRampToValueAtTime(3200, t + sec); v.gain.setValueAtTime(.001, t); v.gain.exponentialRampToValueAtTime(vol, t + sec); s.connect(f).connect(v).connect(out); s.start(); wind = { s, v }; }
function hush() { if (wind) { try { wind.v.gain.cancelScheduledValues(0); wind.v.gain.setTargetAtTime(0, ac.currentTime, .012); wind.s.stop(ac.currentTime + .08); } catch (e) { } wind = 0; } }

// ---- particles and the camera
let L = [], cam = { z: 1, tz: 1, k: .08, s: 0 }, pull = 0, last = 0;
const dot = c => { const e = document.createElement('canvas'); e.width = e.height = 64; const x = e.getContext('2d'), r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.25, c); r.addColorStop(1, c + '00'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); return e; }, DOT = C.map(dot), WHITE = dot('#fff3d0'), PUFF = (() => { const e = document.createElement('canvas'); e.width = e.height = 64; const x = e.getContext('2d'), r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#b7a68c77'); r.addColorStop(1, '#b7a68c00'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); return e; })();
const COIN = (() => { const e = document.createElement('canvas'); e.width = e.height = 48; const x = e.getContext('2d'); const r = x.createRadialGradient(17, 14, 2, 24, 24, 24); r.addColorStop(0, '#fff6bf'); r.addColorStop(.5, '#f2b52c'); r.addColorStop(1, '#a8690a'); x.fillStyle = r; x.beginPath(); x.arc(24, 24, 21, 0, 7); x.fill(); x.lineWidth = 3; x.strokeStyle = '#5e3a06'; x.stroke(); x.lineWidth = 2.5; x.strokeStyle = '#ffe48a'; x.beginPath(); x.arc(24, 24, 14, 0, 7); x.stroke(); return e; })();
const add = o => L.length < 900 && L.push({ t: 0, vx: 0, vy: 0, g: 0, d: 1, r: 0, vr: 0, ...o });
const coins = (n, x, y, f) => { for (let i = 0; i < n; i++) add({ k: 'coin', x: x + R(-60, 60), y, vx: R(-520, 520) * f, vy: R(-1350, -560) * f, g: 1900, life: R(1.6, 2.6), s: R(24, 42), r: R(0, 6), vr: R(8, 20), ph: R(0, 6), fl: FLOOR + R(-26, 84) }); };
const sparks = (n, x, y, v, c, up = 0, s = [10, 30]) => { for (let i = 0; i < n; i++) { const a = R(0, 6.28), q = R(.2, 1) * v; add({ k: 'dot', c, x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - up, g: 260, d: .975, life: R(.5, 1.3), s: R(...s) }); } };
const splint = (n, x, y, v, c) => { for (let i = 0; i < n; i++) { const a = R(-3.0, -.14), q = R(.35, 1) * v; add({ k: 'bit', c: Math.random() < .6 ? c : '#2c1d12', x: x + R(-120, 120), y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, g: 1500, life: R(.9, 1.7), s: R(8, 26), r: R(0, 6), vr: R(-14, 14), fl: 990 }); } };
const dust = (n, x, y, v) => { for (let i = 0; i < n; i++) { const q = i % 2 ? 1 : -1; add({ k: 'puff', x: x + q * R(40, 190), y: y + R(-8, 14), vx: q * R(.3, 1) * v, vy: R(-90, -10), d: .95, life: R(.6, 1.2), s: R(70, 170) }); } };
function step(now) {
  const dt = Math.min(.034, (now - last) / 1000 || .016); last = now; requestAnimationFrame(step); if (window.frozen || !$('#hall').classList.contains('on')) return;
  cam.z += (cam.tz - cam.z) * (1 - Math.pow(1 - cam.k, dt * 60)); cam.s *= Math.pow(.88, dt * 60); const q = (cam.s + pull) * calm; world.style.transform = `translate(${R(-q, q).toFixed(1)}px,${R(-q, q).toFixed(1)}px) scale(${cam.z.toFixed(4)})`;
  g.clearRect(0, 0, 1600, 900); L = L.filter(p => (p.t += dt) < p.life);
  for (const p of L) { const f = Math.pow(p.d, dt * 60); p.vx *= f; p.vy = p.vy * f + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
    if (p.fl && p.y > p.fl && p.vy > 0 && p.k === 'coin') { p.y = p.fl; p.vy *= -.42; p.vx *= .62; p.vr *= .5; if (Math.abs(p.vy) < 60) { p.vy = 0; p.g = 0; p.vr = 0; p.r = 0; p.flat = 1; } }
    const a = Math.min(1, (p.life - p.t) / (p.life * .4)); g.globalAlpha = a; g.globalCompositeOperation = p.k === 'dot' || p.k === 'tail' ? 'lighter' : 'source-over';
    if (p.k === 'dot') { const s = p.s * (1 - .5 * p.t / p.life); g.drawImage(p.c, p.x - s / 2, p.y - s / 2, s, s); }
    else if (p.k === 'puff') { const s = p.s * (.6 + 1.2 * p.t / p.life); g.drawImage(PUFF, p.x - s / 2, p.y - s / 2, s, s * .7); }
    else { g.save(); g.translate(p.x, p.y); if (p.k === 'coin') { if (p.flat) g.scale(1, .42); else { g.rotate(Math.sin(p.ph) * .6); g.scale(1, Math.max(.12, Math.abs(Math.cos(p.r)))); } g.drawImage(COIN, -p.s / 2, -p.s / 2, p.s, p.s); } else { g.rotate(p.r); g.fillStyle = p.c; g.scale(1, .45 + .5 * Math.abs(Math.cos(p.r * 1.3))); if (p.k === 'leaf') { g.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .66); } else { g.beginPath(); g.moveTo(-p.s, -p.s * .3); g.lineTo(p.s * .9, -p.s * .1); g.lineTo(p.s * .5, p.s * .4); g.lineTo(-p.s * .8, p.s * .2); g.fill(); } } g.restore(); } }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
requestAnimationFrame(step);

// ---- the play
const mark = async k => window.onmark && await window.onmark(k); // the shots for the paintings stop it here
let run = 0, hurry = null, busy = false, openedRow = null;
const wait = ms => new Promise(ok => { const t = setTimeout(done, ms); function done() { clearTimeout(t); hurry = null; ok(); } hurry = done; });
const an = (e, k, ms, o = {}) => e.animate(k, { duration: ms, fill: 'forwards', easing: E.out, ...o });
const flash = (a, ms, c = '#fff') => { const f = $('#flash'); f.style.background = c; an(f, [{ opacity: a * (calm < 1 ? .3 : 1) }, { opacity: 0 }], ms, { easing: 'ease-out' }); };
const stars = n => '<span class="st">' + '★'.repeat(n) + '</span>';
class Gone extends Error { }
async function play(n, v) {
  audio(); const me = ++run, at = async ms => { await wait(ms); if (me !== run) throw new Gone; }, id = `${n}${v}`, B = BOX[id], k = W[n] / B.w, w = W[n], h = B.h * k, seam = B.seam * k, topY = B.top * k; hush();
  L = []; cam = { z: 1.06, tz: 1.06, k: .08, s: 0 }; pull = 0; world.querySelectorAll('.card').forEach(e => e.remove()); $('#bk').classList.remove('on'); $('#hall').classList.add('on'); $('#list').classList.add('off'); ST.style.setProperty('--r', C[n]);
  for (const s of ['#rays', '#halo', '#pillar', '#flash', '#box', '#shade', '#dark']) $(s).getAnimations().forEach(a => a.cancel());
  const S = (100 * B.seam / B.h).toFixed(2), CL = A(`box-${id}c.webp`), OP = A(`box-${id}o.webp`); box.innerHTML = `<div id="bd" style="left:${-w / 2}px;width:${w}px;height:${h}px"><div id="leak" style="bottom:${S}%"></div><img src="${CL}" alt="" style="clip-path:inset(${100 - S}% 0 0 0)"><div id="lid"><img src="${CL}" alt="" style="clip-path:inset(0 0 ${S - .3}% 0)"></div><div id="opened"><img src="${OP}" alt=""></div></div>`;
  const bd = $('#bd'), lid = $('#lid'), leak = $('#leak'), my = FLOOR - seam; $('#stars').innerHTML = '';
  $('#stage').getBoundingClientRect(); await Promise.race([$('#opened img').decode().catch(() => 0), new Promise(q => setTimeout(q, 1500))]); if (me !== run) return;
  try {
    // 1. it lands
    an($('#dark'), [{ opacity: .35 }, { opacity: .7 }], 700); an($('#shade'), [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 330, { easing: E.in }); snd('whoosh', .5, .7);
    an(bd, [{ transform: 'translateY(-880px) rotate(-3deg)' }, { transform: 'translateY(0) rotate(0)' }], 340, { easing: 'cubic-bezier(.5,0,1,.7)' }); await at(335);
    an(bd, [{ transform: 'scale(1.13,.84)' }, { transform: 'scale(.96,1.06)', offset: .35 }, { transform: 'scale(1.02,.98)', offset: .65 }, { transform: 'scale(1)' }], 380); snd('thud', 1, 1.15 - n * .11); snd('land', .8, .9 - n * .05); boom(.35 + n * .12, 150 - n * 14, .3 + n * .07); dust(14 + n * 6, 800, FLOOR, 260 + n * 90); cam.s = 5 + n * 4; await at(330);
    // its stars, one by one
    for (let i = 0; i < n; i++) { const e = document.createElement('b'); e.className = 'st'; e.textContent = '★'; const o = i - (n - 1) / 2; e.style.cssText = `left:${800 + o * 78}px;top:${FLOOR - topY - 74 + o * o * 5}px`; $('#stars').append(e); an(e, [{ transform: 'scale(3)', opacity: 0 }, { transform: 'scale(.85)', opacity: 1, offset: .6 }, { transform: 'scale(1)', opacity: 1 }], 240); snd('tick', .9, Math.pow(2, [0, 2, 4, 7, 12][i] / 12)); snd('star', .28, Math.pow(2, [0, 2, 4, 7, 12][i] / 12)); await at(n > 3 ? 120 : 95); sparks(6, 800 + o * 78, FLOOR - topY - 74, 200, DOT[5], 0, [6, 16]); }
    await mark('1-stars'); await at(300);
    // 2. it strains: each knock lifts the lid higher, sooner after the last
    const K = HITS[n], gaps = Array.from({ length: K }, (_, i) => 430 - 290 * i / Math.max(1, K - 1)); riser(gaps.reduce((a, b) => a + b, 0) / 1000 + .1, .12 + n * .07); cam.k = .05; cam.tz = 1.1 + n * .035;
    an($('#dark'), [{ opacity: .7 }, { opacity: 1 }], gaps.reduce((a, b) => a + b, 0)); an($('#halo'), [{ opacity: 0 }, { opacity: .16 + n * .07 }], gaps.reduce((a, b) => a + b, 0), { easing: 'ease-in' });
    for (let i = 0; i < K; i++) { const q = (i + 1) / K, up = 8 + (12 + n * 3) * q, t = (i % 2 ? 1 : -1) * (1.2 + 2 * q); snd('rattle', .5 + .5 * q, .85 + .5 * q); snd('thud', .35 * q, 1.5 - .4 * q); boom(.18 + .3 * q, 90 + 60 * q, .16); cam.s = 2 + 9 * q; pull = 1.6 * q * q;
      an(lid, [{ transform: 'none' }, { transform: `translateY(${-up}px) rotate(${t}deg)`, offset: .3 }, { transform: `translateY(${-3 * q}px)` }], 200); an(leak, [{ opacity: .35 * q }, { opacity: 1, transform: `scaleY(${1 + q * 1.6})`, offset: .3 }, { opacity: .5 * q, transform: 'none' }], 230); an(bd, [{ transform: 'none' }, { transform: `translateY(${-5 * q}px) rotate(${-t * .5}deg)`, offset: .3 }, { transform: 'none' }], 200); sparks(4 + 9 * q, 800 + R(-w * .35, w * .35), my, 420 * q, DOT[n], 160); dust(3, 800, FLOOR, 160); if (i === K - 1) await mark('2-strains'); await at(gaps[i]); }
    // the held breath
    hush(); pull = 0; cam.s = 0; an(lid, [{ transform: 'translateY(-4px)' }, { transform: 'translateY(6px)' }], 130); an(bd, [{ transform: 'none' }, { transform: 'scale(1.06,.9)' }], 160); an(leak, [{ opacity: .5 }, { opacity: 0 }], 90); an($('#halo'), [{ opacity: .2 }, { opacity: 0 }], 120); await at(150 + n * 26);
    // 3. it bursts
    flash(.36 + n * .08, 200 + n * 50); lid.style.opacity = 0; $('#opened').style.opacity = 1; bd.querySelector('img').style.opacity = 0; leak.style.display = 'none'; an(bd, [{ transform: 'scale(.86,1.24)' }, { transform: 'scale(1.1,.92)', offset: .3 }, { transform: 'scale(.98,1.03)', offset: .6 }, { transform: 'none' }], 520);
    snd(n < 2 ? 'wood' : n < 4 ? 'metal' : 'magic', 1, 1); n > 3 && snd('metal', .8, .8); snd('lock', .9, .9); snd('coins', .9, 1, .08); n > 2 && snd('coins', .7, .85, .3); boom(.6 + n * .16, 170, .5 + n * .14); n === 5 && snd('thunder', .5, .8);
    cam.z = 1.16 + n * .03; cam.tz = 1; cam.k = .1; cam.s = 12 + n * 7; coins(18 + n * 26, 800, my, .72 + n * .07); sparks(30 + n * 32, 800, my, 500 + n * 190, DOT[n], 260); sparks(20 + n * 10, 800, my, 420 + n * 100, WHITE, 300, [8, 22]); splint(8 + n * 5, 800, my, 900 + n * 90, DK[n]); dust(16, 800, FLOOR, 520);
    [...$('#stars').children].forEach((e, i) => an(e, [{ transform: 'none', opacity: 1 }, { transform: `translate(${(i - (n - 1) / 2) * 260}px,-420px) rotate(${R(-200, 200)}deg) scale(1.6)`, opacity: 0 }], 520));
    an($('#pillar'), [{ opacity: .4 + n * .12, transform: 'scaleX(1.4)' }, { opacity: .2 + n * .11, transform: 'scaleX(1)', offset: .3 }, { opacity: .05 * n, transform: 'scaleX(.8)' }], 1100 + n * 200); an($('#rays'), [{ opacity: 0 }, { opacity: .22 + n * .09, offset: .15 }, { opacity: .05 + n * .03 }], 1500 + n * 200); an($('#halo'), [{ opacity: .9 }, { opacity: .32 }], 1200);
    await mark('3-bursts'); await at(420 + n * 60); coins(6 + n * 7, 800, my, .6 + n * .05); await at(160);
    // 4. the finds fly out, face down
    const small = Math.min(.62, 262 / h).toFixed(3), F = IN[n], m = F.length, X = i => 800 + (i - (m - 1) / 2) * 356, best = m - 1, cards = []; an(box, [{ transform: 'none' }, { transform: `translateY(24px) scale(${small})` }], 700, { easing: 'ease-in-out' }); an($('#shade'), [{ transform: 'scale(1)' }, { transform: `scale(${small})` }], 700, { easing: 'ease-in-out' });
    for (let i = 0; i < m; i++) { const f = F[i], s = f[2] || 0, e = document.createElement('div'); e.className = `card c${s} ${s ? '' : 'g'}`; e.style.cssText = `left:${X(i)}px;top:336px;opacity:0;z-index:5;--c:${C[s]};--d:${DK[s]};--w:${WA[s]}`;
      e.innerHTML = `<div class="edge"></div><div class="in"><div class="f bk"><img src="${CL}" alt=""></div><div class="f fr ${f[3] ? 'tall' : ''}"><img src="${A(`f-${s ? f[0] : f[0] > 200 ? 'gold2' : 'gold'}.webp`)}" alt=""><div class="nm">${s ? f[1] : '+0'}</div><div class="ss">${s ? stars(s) : ''}</div></div></div>`; world.insertBefore(e, fx); cards.push(e);
      setTimeout(() => { if (me !== run) return; snd('whoosh', .55, 1.1 + i * .14); const t0 = performance.now(), x0 = 800, y0 = my, x1 = X(i), D = 430; (function fly(now) { if (me !== run) return; const q = Math.min(1, (now - t0) / D), u = 1 - Math.pow(1 - q, 1.7), x = x0 + (x1 - x0) * u + Math.sin(u * 3.14) * (i - (m - 1) / 2) * 60, y = y0 + (336 - y0) * u - Math.sin(u * 3.14) * 190; add({ k: 'dot', c: WHITE, x, y, life: .13, s: 130 }); for (let j = 0; j < 3; j++) add({ k: 'dot', c: WHITE, x: x + R(-14, 14), y: y + R(-14, 14), vx: R(-60, 60), vy: R(-40, 90), life: R(.3, .7), s: R(14, 46) }); if (q < 1) requestAnimationFrame(fly); else { e.style.opacity = 1; an(e, [{ transform: 'scale(.2) rotate(-14deg)' }, { transform: 'scale(1.16) rotate(2deg)', offset: .5 }, { transform: 'none' }], 300); sparks(16, x1, 336, 380, WHITE); snd('card', .8, 1 + i * .08); snd('land', .5, 1.2); boom(.22, 130, .14); cam.s = 5; } })(t0); }, i * 190); }
    await at(430 + (m - 1) * 190 + 420);
    await mark('4-face-down');
    // 5. they turn: the lowest first, the best last
    for (let i = 0; i < m; i++) { const e = cards[i], f = F[i], s = f[2] || 0, big = i === best && s > 2, inn = e.querySelector('.in'), ed = e.querySelector('.edge'), cx = X(i);
      if (big) { // the build-up: the others step back, it comes forward and glows in its colour
        cards.forEach(o => o !== e && an(o, [{ filter: 'brightness(1)', transform: 'none' }, { filter: 'brightness(.35)', transform: 'scale(.93)' }], 350)); an($('#dark'), [{ opacity: 1 }], 300); e.style.zIndex = 9; an(e, [{ transform: 'none' }, { transform: `translate(${800 - cx}px,60px) scale(1.3)` }], 420, { easing: E.back }); snd('whoosh', .6, .75); await at(430); const T = 420 + s * 230; riser(T / 1000, .12 + s * .06); an(ed, [{ opacity: 0 }, { opacity: 1 }], T, { easing: 'ease-in' }); cam.k = .04; cam.tz = 1.05 + s * .02;
        const N = 4 + s * 2; for (let j = 0; j < N; j++) { const q = (j + 1) / N, a = 1 + 4 * q; an(inn, [{ transform: 'none' }, { transform: `rotate(${j % 2 ? a : -a}deg) translateY(${-6 * q}px)`, offset: .4 }, { transform: 'none' }], T / N); snd('tick', .3 + .5 * q, .8 + q); pull = 2.4 * q * q; sparks(3 + 5 * q, 800 + R(-190, 190), 396 + R(-280, 280), 120, DOT[s], 90); await at(T / N * (1.45 - .9 * q)); }
        hush(); pull = 0; cam.s = 0; an(ed, [{ opacity: 1 }, { opacity: .1 }], 90); await at(110 + s * 22);
      } else { an(inn, [{ transform: 'none' }, { transform: 'rotate(-2.5deg)' }, { transform: 'rotate(2.5deg)' }, { transform: 'none' }], 170); await at(170); }
      const D = big ? 420 : 340; snd('card', .9, big ? .8 : 1.1); an(inn, [{ transform: 'rotateY(0) scale(1)' }, { transform: `rotateY(${big ? 450 : 100}deg) scale(1.14)`, offset: .6 }, { transform: `rotateY(${big ? 540 : 180}deg) scale(1)` }], D, { easing: 'cubic-bezier(.3,.2,.3,1)' }); await at(D * .5);
      const px = big ? 800 : cx, py = big ? 396 : 336; snd('t' + s, big ? 1 : .8); sparks(14 + s * (big ? 38 : 12), px, py, 360 + s * (big ? 190 : 80), DOT[s], 60); cam.s = big ? 6 + s * 4 : 4; boom(big ? .4 + s * .1 : .25, 140, big ? .5 : .2);
      if (big) { flash(.3 + s * .1, 420, s === 5 ? '#ffe6a3' : '#fff'); ST.style.setProperty('--r', C[s]); $('#rays').style.top = '396px'; an($('#rays'), [{ opacity: .9, transform: 'scale(.6)' }, { opacity: .16 + s * .07, transform: 'scale(1)' }], 900); an($('#halo'), [{ opacity: 1 }, { opacity: .38 }], 900); an(ed, [{ opacity: 1 }, { opacity: .55 }], 700); cam.z = 1.1; cam.tz = 1; cam.k = .1;
        if (s === 5) for (let j = 0; j < 130; j++) add({ k: 'leaf', c: Math.random() < .5 ? '#ffd766' : '#e79c1c', x: R(-20, 1620), y: R(-700, -10), vx: R(-40, 40), vy: R(150, 300), life: R(3.5, 6.5), s: R(8, 20), r: R(0, 6), vr: R(-5, 5), g: 0 }); }
      else an(ed, [{ opacity: 1 }, { opacity: s > 2 ? .35 : 0 }], 600);
      if (!s) { const t = e.querySelector('.nm'), G = f[0], N = 16; coins(10 + G / 30, cx, 420, .5); snd('few', .9); for (let j = 1; j <= N; j++) { t.textContent = '+' + Math.round(G * (1 - Math.pow(1 - j / N, 2))); snd('tick', .35, 1 + j * .05); await at(28); } an(t, [{ transform: 'scale(1.4)' }, { transform: 'none' }], 260, { easing: E.back }); }
      if (big) await mark('5-best'); await at(big ? 950 + s * 150 : 330);
      if (big) { cards.forEach(o => o !== e && an(o, [{ filter: 'brightness(.35)', transform: 'scale(.93)' }, { filter: 'brightness(1)', transform: 'none' }], 350)); an(e, [{ transform: `translate(${800 - cx}px,60px) scale(1.3)` }, { transform: `translate(${m > 1 ? 12 : 0}px,-8px) scale(1.12)` }], 420, { easing: 'cubic-bezier(.4,0,.2,1)' }); an($('#dark'), [{ opacity: 1 }, { opacity: .6 }], 500); $('#rays').style.left = '800px'; snd('whoosh', .35, 1); await at(430); snd('land', .5, 1); } }
    if (openedRow) openedRow.classList.add('done'); $('#bk').classList.add('on'); await mark('6-end'); busy = false;
  } catch (e) { if (!(e instanceof Gone)) throw e; }
}
const reset = () => { run++; hush(); busy = false; hurry = null; $('#rays').style.top = '560px'; $('#hall').classList.remove('on'); $('#list').classList.remove('off'); snd('click', .6); };
const go = (n, v, row) => { reset(); openedRow = row; busy = true; play(n, v); };
$('#list').innerHTML = [[4, 152], [3, 377], [2, 602]].map(([n, y]) => `<button class="row" style="top:${y - 5}px" data-n="${n}" aria-label="Open the ${n}-star lootbox"></button>`).join('');
$('#list').onclick = e => { const b = e.target.closest('.row'); if (b) go(+b.dataset.n, 1, b); };
$('#bk').onclick = e => { e.stopPropagation(); reset(); if ($('#list').querySelectorAll('.done').length === 3) $('#list').querySelectorAll('.done').forEach(b => b.classList.remove('done')); };
$('#hall').onclick = () => hurry && hurry();
$('#try').innerHTML = [1, 2, 3, 4, 5].map(n => `<div style="--d:${DK[n]}"><p>${'★'.repeat(n)}</p>` + [1, 2, 3].map(v => `<button data-b="${n}${v}" aria-label="Open box ${v} of ${n} stars"><img src="${A(`box-${n}${v}c.webp`)}" alt="" loading="lazy"></button>`).join('') + '</div>').join('');
$('#try').onclick = e => { const b = e.target.closest('[data-b]'); if (b) { $('#fit').scrollIntoView({ block: 'nearest' }); go(+b.dataset.b[0], +b.dataset.b[1], null); } };
const fit = () => { ST.style.transform = `scale(${$('#fit').clientWidth / 1600})`; }; new ResizeObserver(fit).observe($('#fit')); fit();
}
