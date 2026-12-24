{ // the reveal of a knight, four ways: straight from sitting, standing up first, leaping up, and standing all along
const root = document.getElementById('reveal'), P = n => ART[n + '.webp'], W = 'southerner-woman--dual-wield-2';
const WAY = { rise: ['Stands up first', 'Sits. Stands up in the cloak, grips it, throws it off.'], leap: ['Leaps up', 'Sits. The cloak flies off, she leaps up out of it and lands celebrating.'], cut: ['Straight', 'Sits. The cloak flies off and she is simply standing there.'], stand: ['Stood all along', 'Stands from the start, throws the cloak off.'] };
root.innerHTML = `<header><div class="seg" id="rvw">${Object.entries(WAY).map(([k, v]) => `<button data-w="${k}">${v[0]}</button>`).join('')}</div><div class="seg"><button id="rvs" aria-pressed="false">Slow motion</button></div><button id="rvp">Reveal</button></header><div id="rvb"><div id="rv" class="c4"></div></div><p class="note" id="rvn"></p>`;
const st = root.querySelector('#rv'), box = root.querySelector('#rvb'), btn = root.querySelector('#rvp'); let way = 'rise', slow = false, run = 0, at = 'wait';
const S = 560 / 778, F = 812, el = (n, h, x, y = F, z = 3) => `<img class="rvi" id="r-${n}" src="${P(n === 'she' ? W + '-7' : 'k-' + n)}" alt="" style="height:${h}px;left:${x}px;bottom:${900 - y}px;z-index:${z}">`;
const q = n => st.querySelector('#r-' + n), wait = ms => new Promise(r => setTimeout(r, slow ? ms * 3 : ms));
const go = (e, k, ms, o = {}) => e.animate(k, { duration: slow ? ms * 3 : ms, fill: 'both', easing: 'ease-out', ...o });
const T = 'translateX(-50%) ';
function reset() {
  run++; at = 'wait'; btn.textContent = 'Reveal'; const sits = way !== 'stand';
  st.innerHTML = `<div class="bg" style="background-image:url(${ART['bg-gate.jpg']})"></div><i class="rvr" id="r-rays"></i><i class="rvg" id="r-glow"></i><i class="rvsh"></i>` + el('sword', 635 * S, 0, F, 2) + el('sit', 628 * S, 800) + el('stand', 560, 800) + el('she', 560, 800, F, 4) + el('fly', 833 * S * .82, 800, F - 60, 6) + `<i class="rvf" id="r-flash"></i><div class="pic c4" id="r-pic"><img src="${ART[W + '-splash.jpg']}" alt="Meera"></div><button class="rvh" aria-label="Reveal"></button>`;
  for (const n of ['stand', 'she', 'fly', 'sword', 'pic', 'flash', 'rays']) q(n).style.opacity = 0; if (!sits) { q('sit').style.opacity = 0; q('stand').style.opacity = 1; }
  root.querySelectorAll('[data-w]').forEach(b => b.setAttribute('aria-pressed', b.dataset.w === way)); root.querySelector('#rvn').textContent = WAY[way][1]; const r = run;
  go(q(sits ? 'sit' : 'stand'), [{ transform: T + 'scale(1)' }, { transform: T + 'scale(1.006,1.014)' }, { transform: T + 'scale(1)' }], 3200, { iterations: Infinity, easing: 'ease-in-out' });
}
async function play() {
  if (at === 'play') return; if (at === 'done') { reset(); await wait(500); } at = 'play'; btn.textContent = 'Playing'; const r = run, ok = () => r === run, sits = way !== 'stand', me = q(sits ? 'sit' : 'stand');
  me.getAnimations().forEach(a => a.cancel()); q('rays').style.opacity = 1; go(q('rays'), [{ opacity: 0, transform: T + 'scale(.3)' }, { opacity: .6, transform: T + 'scale(.9)' }], 1300);
  go(me, [{ transform: T + 'rotate(0)' }, { transform: T + 'translateX(-5px) rotate(-.8deg)' }, { transform: T + 'translateX(5px) rotate(.8deg)' }, { transform: T + 'rotate(0)' }], 150, { iterations: 8, easing: 'linear' }); await wait(1200); if (!ok()) return;
  if (way === 'rise') { // up in one push, then the grip on the cloak is held a moment
    q('sit').style.opacity = 0; q('sword').style.opacity = 1; q('stand').style.opacity = 1; q('sword').style.left = '724px';
    go(q('stand'), [{ transform: T + 'scale(1.1,.66)' }, { transform: T + 'scale(.96,1.05)', offset: .7 }, { transform: T + 'scale(1)' }], 380); await wait(720); if (!ok()) return;
  }
  // the throw
  q('sit').style.opacity = 0; q('stand').style.opacity = 0; if (sits) { q('sword').style.opacity = 1; q('sword').style.left = '724px'; }
  go(q('flash'), [{ opacity: 1 }, { opacity: 0 }], 480); q('fly').style.opacity = 1;
  go(q('rays'), [{ opacity: 1, transform: T + 'scale(1.15)' }, { opacity: .3, transform: T + 'scale(1) rotate(20deg)' }], 1600);
  const low = way === 'leap' || way === 'cut'; go(q('fly'), [{ opacity: 1, transform: T + `translateY(${low ? 110 : 0}px) scale(.8)` }, { opacity: 1, offset: .65 }, { opacity: 0, transform: T + 'translate(-620px,-470px) scale(1.2) rotate(-26deg)' }], 1000, { easing: 'cubic-bezier(.15,.7,.5,1)' });
  const she = q('she'); she.style.opacity = 1;
  if (way === 'leap') { go(she, [{ transform: T + 'translateY(40px) scale(1.12,.62)', filter: 'brightness(3)', easing: 'cubic-bezier(.1,.7,.4,1)' }, { transform: T + 'translateY(-150px) scale(.95,1.06)', filter: 'brightness(1.1)', offset: .48, easing: 'cubic-bezier(.6,0,.9,.4)' }, { transform: T + 'translateY(0) scale(1)', offset: .8 }, { transform: T + 'scale(1.06,.92)', offset: .88 }, { transform: T + 'scale(1)', filter: 'none' }], 820); }
  else go(she, [{ transform: T + 'scale(.88,.84)', filter: 'brightness(4)' }, { transform: T + 'scale(1.03,1.04)', offset: .6 }, { transform: T + 'scale(1)', filter: 'none' }], 460, { easing: 'cubic-bezier(.2,1.4,.4,1)' });
  if (sits) go(q('sword'), [{ opacity: 1, transform: T + 'rotate(0)' }, { opacity: 1, transform: T + 'rotate(-6deg)', offset: .35 }, { opacity: 1, transform: T + 'rotate(-80deg)', offset: .8 }, { opacity: 0, transform: T + 'rotate(-82deg)' }], 1300, { easing: 'ease-in' });
  await wait(1500); if (!ok()) return;
  st.classList.add('blur'); setTimeout(() => st.classList.remove('blur'), 0); st.querySelector('.bg').style.filter = 'blur(6px) brightness(.42)'; const p = q('pic'); p.style.opacity = 1; go(p, [{ opacity: 0, transform: 'translateX(-460px) rotate(-5deg)' }, { opacity: 1, transform: 'none' }], 560, { easing: 'cubic-bezier(.2,1.25,.4,1)' });
  for (const n of ['she', 'rays', 'glow']) go(q(n), [{ left: '800px' }, { left: '1120px' }], 500); go(st.querySelector('.rvsh'), [{ left: '800px' }, { left: '1120px' }], 500);
  await wait(700); if (!ok()) return; at = 'done'; btn.textContent = 'Again';
}
root.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.w) { way = b.dataset.w; reset(); play(); } else if (b.id === 'rvs') { slow = !slow; b.setAttribute('aria-pressed', slow); } else play(); });
const fit = () => { const w = box.clientWidth; if (!w) return; const k = Math.min(w / 1600, Math.max(260, innerHeight - 190) / 900); st.style.transform = `translateX(${(w - 1600 * k) / 2}px) scale(${k})`; box.style.height = 900 * k + 'px'; }; addEventListener('resize', fit); reset(); fit();
}
