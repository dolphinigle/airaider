{
const $ = i => document.getElementById(i), PIC = {}, KIN = {}; let order = [];
for (const s of WALL) for (const p of s.pics) { PIC[p.id] = p; p.sec = s.name; order.push(p.id) }
for (const g of PLAY.kin) for (const id of g.ids) KIN[id] = g.ids;
// a picture is a window on a sheet: [file, x, y, w, h, sheet's w, sheet's h] (pack.py)
const cut = (el, id, k, lazy) => { const [f, x, y, w, h, W, H] = PIC[id][k]; let m = el.querySelector('img'); if (!m) { m = new Image(); if (lazy) m.loading = 'lazy'; m.alt = ''; el.append(m) } el.classList.add('cut'); el.style.aspectRatio = `${w}/${h}`; m.style.cssText = `width:${W / w * 100}%;height:${H / h * 100}%;left:${-x / w * 100}%;top:${-y / h * 100}%`; const u = `p/${f}.webp`; if (m.getAttribute('src') !== u) m.src = u; return el };
const small = id => cut(document.createElement('span'), id, 's', 1), name = id => PLAY.names[id] || PIC[id]?.cap || id;
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('fm-' + k)) ?? d } catch { return d } }, set(k, v) { try { localStorage.setItem('fm-' + k, JSON.stringify(v)) } catch { } } };
let notes = store.get('notes', {});

// ---- the wall
const wall = $('secs');
WALL.forEach((s, i) => {
  const a = document.createElement('a'); a.href = '#s' + i; a.textContent = s.name; a.onclick = e => { e.preventDefault(); $('s' + i).scrollIntoView() }; $('jump').append(a);
  const el = document.createElement('section'); el.id = 's' + i; el.innerHTML = '<h2></h2><div class="grid"></div>'; el.firstChild.textContent = s.name + ' '; const n = document.createElement('span'); n.textContent = s.pics.length; el.firstChild.append(n);
  for (const p of s.pics) { const b = document.createElement('button'), m = document.createElement('div'), c = document.createElement('em'); m.className = 'box'; m.append(small(p.id)); if (p.w / p.h < 16 / 9) m.firstChild.classList.add('tall'); c.textContent = p.cap; b.append(m, c); b.dataset.id = p.id; b.onclick = () => big(p.id); el.lastChild.append(b) }
  wall.append(el);
});
const none = document.createElement('p'); none.id = 'none'; none.hidden = true; none.textContent = 'No screen has that name.'; wall.append(none);
$('size').value = store.get('size', 190); const size = () => { wall.style.setProperty('--w', $('size').value + 'px'); store.set('size', +$('size').value) }; $('size').oninput = size; size();
$('find').oninput = () => { const q = $('find').value.trim().toLowerCase(); let any = 0; for (const s of wall.querySelectorAll('section')) { let k = 0; for (const b of s.querySelectorAll('.grid button')) { const p = PIC[b.dataset.id], on = !q || (p.cap + ' ' + p.sec).toLowerCase().includes(q); b.hidden = !on; k += on } s.hidden = !k; any += k } none.hidden = !!any };

// ---- one picture large
let cur; const box = $('big-box');
function big(id) { cur = id; $('big-name').textContent = PIC[id].cap; cut($('big-img'), id, 'f'); $('big-img').setAttribute('aria-label', PIC[id].cap); $('big-img').style.setProperty('--r', PIC[id].w / PIC[id].h); $('big-img').style.setProperty('--w', PIC[id].w + 'px'); box.className = ''; $('big-play').hidden = !PLAY.spots[id]; if (!$('big').open) $('big').showModal() }
const step = d => { const L = order.filter(i => !wall.querySelector(`[data-id="${i}"]`).hidden); big(L[(L.indexOf(cur) + d + L.length) % L.length]) };
$('big-prev').onclick = () => step(-1); $('big-next').onclick = () => step(1); $('big-shut').onclick = () => $('big').close(); $('big-img').onclick = () => box.classList.toggle('whole');
$('big-play').onclick = () => { $('big').close(); go(cur); location.hash = 'play' }; $('big-note').onclick = () => note(cur);
$('big').onkeydown = e => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1) };

// ---- notes
let on; const mark = () => { const k = Object.keys(notes); $('n-count').textContent = k.length; for (const b of wall.querySelectorAll('.grid em')) b.classList.toggle('noted', !!notes[b.parentNode.dataset.id]) };
function note(id) { on = id; $('note-name').textContent = PIC[id].cap; $('note-text').value = notes[id] || ''; $('note').showModal(); $('note-text').focus() }
$('note-text').oninput = () => { const v = $('note-text').value; if (v.trim()) notes[on] = v; else delete notes[on]; store.set('notes', notes); mark() }; $('note-shut').onclick = () => $('note').close();
const list = () => { const k = order.filter(i => notes[i]); $('notes-none').hidden = !!k.length; $('notes-copy').hidden = !k.length; $('notes-list').replaceChildren(...k.map(i => { const li = document.createElement('li'), b = document.createElement('button'), d = document.createElement('div'), t = document.createElement('b'); b.append(small(i)); b.setAttribute('aria-label', PIC[i].cap); b.onclick = () => { $('notes').close(); note(i) }; t.textContent = PIC[i].cap; d.append(t, notes[i]); li.append(b, d); return li })) };
$('notes-open').onclick = () => { list(); $('notes').showModal() }; $('notes-shut').onclick = () => $('notes').close();
$('notes-copy').onclick = async () => { const t = order.filter(i => notes[i]).map(i => `${PIC[i].cap} (${i}): ${notes[i]}`).join('\n'); try { await navigator.clipboard.writeText(t); $('notes-copy').textContent = 'Copied' } catch { $('notes-copy').textContent = 'Copy was refused' } setTimeout(() => $('notes-copy').textContent = 'Copy all', 1600) };
mark();

// ---- the game
let at = null, home = PLAY.home, trail = [], turn = {}, tid;
const pick = t => { if (t === 'home') return home; if (t === 'back') return trail.length ? null : home; const L = t.split('|'); if (L.length === 1) return t; const k = turn[t] = (turn[t] ?? -1) + 1; return pick(L[k % L.length]) };
function fit() { const s = $('stage').getBoundingClientRect(), p = PIC[at]; if (!p || !s.width) return; const k = Math.min(s.width / p.w, s.height / p.h); $('pic').style.width = p.w * k + 'px'; $('pic').style.height = p.h * k + 'px' }
function show(id) {
  if (at && at !== id) { const w = $('was'); cut(w, at, 'f'); w.classList.remove('go'); void w.offsetWidth; if (PIC[at].w * PIC[id].h === PIC[id].w * PIC[at].h) w.classList.add('go') }
  at = id; if (PLAY.homes.includes(id)) home = id; if (PLAY.grow[id] && home === 'fort-3-starter') home = PLAY.grow[id]; cut($('now'), id, 'f'); $('now').setAttribute('aria-label', name(id)); $('gone').hidden = true; $('name').textContent = name(id); store.set('at', id); fit();
  $('spots').replaceChildren(...(PLAY.spots[id] || []).map(([x, y, w, h, say, to, why]) => { const b = document.createElement('button'); b.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${h}%`; b.setAttribute('aria-label', say); if (w > 99) b.className = 'any'; else { const c = []; if (y + h > 88) c.push('up'); if (x + w > 84) c.push('left'); else if (x < 12) c.push('right'); if (!to) c.push('off'); b.className = c.join(' '); const i = document.createElement('i'); i.textContent = say; b.append(i) } b.onclick = () => { if (to) jump(to); if (why) gone(why) }; return b }));
  $('kin').replaceChildren(...(KIN[id] || []).map(k => { const b = document.createElement('button'); b.textContent = name(k); if (k === id) b.setAttribute('aria-current', 'true'); b.onclick = () => go(k, 1); return b })); $('kin').querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  $('b-back').disabled = !trail.length; for (const [, , , , , to] of PLAY.spots[id] || []) if (to && !/^(home|back)$/.test(to)) { for (const t of to.split('|')) if (PIC[t]) { const m = new Image(); m.src = `p/${PIC[t].f[0]}.webp` } }
}
function go(id, same) { if (at && at !== id && !same) trail.push(at); show(id) }
function back() { if (trail.length) show(trail.pop()) }
const jump = to => { const id = pick(to); id ? go(id) : back() };
function gone(why) { const g = $('gone'); g.textContent = why; g.hidden = false; clearTimeout(tid); tid = setTimeout(() => g.hidden = true, 5000) }
const all = f => { $('play').classList.toggle('show', f); $('b-show').setAttribute('aria-pressed', f) }; let held = false;
$('b-show').onclick = () => all(held = !held); $('b-back').onclick = back; $('b-home').onclick = () => go(home); $('b-start').onclick = () => go('title'); $('b-note').onclick = () => note(at);
$('stage').onclick = e => { if (e.target.closest('#spots button')) return; all(true); setTimeout(() => all(held), 700) };
$('b-full').onclick = async () => { try { document.fullscreenElement ? await document.exitFullscreen() : await $('play').requestFullscreen() } catch { gone('This browser does not allow full screen here.') } };
addEventListener('keydown', e => { if ($('play').hidden || document.querySelector('dialog[open]') || /INPUT|TEXTAREA/.test(e.target.tagName)) return; if (e.key === 'Escape' || e.key === 'Backspace') { e.preventDefault(); back() } if (e.key === 'b') all(held = !held); if (e.key === 'n') { e.preventDefault(); note(at) } });
new ResizeObserver(fit).observe($('stage'));

// ---- which view
const view = () => { const p = location.hash === '#play'; $('wall').hidden = p; $('play').hidden = !p; $('tools').hidden = p; $('v-play').toggleAttribute('aria-current', p); $('v-all').toggleAttribute('aria-current', !p); if (p) { if (!at) { const s = store.get('at', 'title'); show(PLAY.spots[s] ? s : 'title') } scrollTo(0, 0); fit() } };
addEventListener('hashchange', view); view(); window.GAME = { go, get at() { return at } };
}
