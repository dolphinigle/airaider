// E-0440 web mock smoke (HOLD_SMOKE=/abs/result.json).
// Inputs: Chromium input events from the main process (webContents.sendInputEvent mouse
// move/down/up, wheel, keyDown/char/keyUp) aimed at the on-screen centre of each control.
// They pass through Chromium hit testing and React's event system, but they are not X11 / OS
// pointer events, and the driver finds targets from DOM rects (and the Pixi sprite bounds), not
// by reading pixels. Assertions read app state (window.__hold) and the rendered DOM text.
import { GOODS } from './model.js';
import { TOP_PLATE, BOTTOM_PLATE } from './cutaway.js';

const host = window.host;
const frames = (n = 2) => new Promise((res) => { const f = () => (--n <= 0 ? res() : requestAnimationFrame(f)); requestAnimationFrame(f); });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const settle = async () => { await frames(3); await sleep(80); };
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];
const centre = (el) => { const b = el.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; };
const S = () => window.__hold.state();

export async function runSmoke(fixture) {
  const t0 = performance.now();
  const steps = [];
  const shots = {};
  let ok = true;
  const check = (name, pass, detail) => { steps.push({ name, pass: !!pass, detail }); if (!pass) ok = false; };
  const click = async (el, label) => {
    if (!el) throw new Error(`no element for ${label}`);
    const p = centre(el);
    await host.click(p.x, p.y);
    await settle();
    return p;
  };
  const type = async (text) => { for (const ch of text) { await host.key(ch); } await settle(); };
  const shot = async (name) => { const r = await host.capture(name); shots[name || 'initial'] = r.file; };
  const deltaText = (g) => $(`.stock[data-good="${g}"] .stock-delta`).textContent;

  // Wait for textures and the measured layout.
  for (let i = 0; i < 200 && !window.__holdReady; i++) await sleep(50);
  check('cutaway ready', window.__holdReady, 'Pixi textures loaded and tiles laid out');
  await sleep(400);
  await settle();
  await shot(''); // result.png: before any input

  const initial = JSON.parse(JSON.stringify(S().postings));
  const iona = fixture.crew.find((c) => c.name === 'Iona');
  const lodge = fixture.rooms.find((r) => r.id === 'hunterslodge');
  const farm = fixture.rooms.find((r) => r.id === 'farm');
  const count = (roomId) => Object.values(S().postings).filter((r) => r === roomId).length;
  const f0 = S().forecast;

  // Static layout checks at 1280x720.
  const vw = window.innerWidth, vh = window.innerHeight;
  const outside = $$('button, input').filter((el) => {
    const b = el.getBoundingClientRect();
    if (el.closest('.roster')) return false; // the list scrolls; checked below
    return b.left < 0 || b.top < 0 || b.right > vw + 0.5 || b.bottom > vh + 0.5;
  }).map((el) => el.textContent || el.getAttribute('aria-label'));
  check('viewport 1280x720', vw === 1280 && vh === 720, `${vw}x${vh}`);
  check('no control outside the window', outside.length === 0, outside);
  const clipped = $$('.room-name, .out, .occ b, .stock-delta, .stock-amt, .buttons button').filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.textContent);
  check('no clipped room or header text', clipped.length === 0, clipped);
  check('initial selection', S().selectedRoom === 'hunterslodge' && S().selectedPerson === null, { room: S().selectedRoom, person: S().selectedPerson });
  check('12 rooms, 24 people in fixture order',
    $$('.room').map((e) => e.dataset.room).join() === fixture.rooms.map((r) => r.id).join() &&
    $$('.person').map((e) => e.dataset.person).join() === fixture.crew.map((c) => c.id).join(),
    { rooms: $$('.room').length, people: $$('.person').length });
  const sprites = fixture.rooms.map((r) => [r.id, window.__hold.cutaway().workerCount(r.id), count(r.id)]);
  check('one worker sprite per posted person', sprites.every(([, a, b]) => a === b), sprites);
  // Sprites stand between the name plate and the stats plate, inside their own tile.
  const cut = window.__hold.cutaway();
  const bandIssues = [];
  const spriteBoxes = [];
  for (const w of cut.workerSprites) {
    const r = cut.tiles.get(w.roomId).rect;
    const b = w.sprite.getBounds();
    const box = { room: w.roomId, person: w.personId, x: Math.round(b.x - r.x), y: Math.round(b.y - r.y), w: Math.round(b.width), h: Math.round(b.height), tex: [w.sprite.texture.width, w.sprite.texture.height] };
    spriteBoxes.push(box);
    if (b.x < r.x - 1 || b.x + b.width > r.x + r.w + 1 || b.y < r.y + TOP_PLATE - 2 || b.y + b.height > r.y + r.h - BOTTOM_PLATE + 2) bandIssues.push(box);
  }
  check('worker sprites inside their room band', bandIssues.length === 0, { issues: bandIssues, sample: spriteBoxes.slice(0, 4) });
  check('Iona starts free', iona && initial[iona.id] === '', iona && initial[iona.id]);

  // 1. Search "Iona" by typing into the search box.
  await click($('.search input'), 'search');
  await type('Iona');
  const listed = $$('.person').map((e) => e.dataset.person);
  check('search Iona', S().query === 'Iona' && $('.search input').value === 'Iona' && listed.includes('iona') && listed.every((id) => fixture.crew.find((c) => c.id === id).name.includes('Iona') || fixture.crew.find((c) => c.id === id).role.includes('Iona')), { value: $('.search input').value, listed });

  // 2. Available filter (combines with the query).
  await click($('.filter [data-filter="available"]'), 'available');
  check('filter Available', S().filter === 'available' && $$('.person').map((e) => e.dataset.person).join() === 'iona', $$('.person').map((e) => e.dataset.person));

  // 3. Select Iona, assign to Hunter's Lodge (the initial room).
  await click($('.person[data-person="iona"]'), 'Iona row');
  check('select Iona', S().selectedPerson === 'iona', S().selectedPerson);
  await shot('selected');
  const lodgeBefore = count('hunterslodge');
  await click($('[data-action="assign"]'), 'assign');
  const f1 = S().forecast;
  check('assign Iona to Hunter’s Lodge', S().postings.iona === 'hunterslodge' && count('hunterslodge') === lodgeBefore + 1
    && f1.Food === f0.Food + lodge.rate && $('.room[data-room="hunterslodge"] .occ b').textContent === `${lodgeBefore + 1}/${lodge.capacity}`
    && deltaText('Food').startsWith(f1.Food > 0 ? `+${f1.Food}` : '') && window.__hold.cutaway().workerCount('hunterslodge') === lodgeBefore + 1,
  { posting: S().postings.iona, food: [f0.Food, f1.Food], header: deltaText('Food'), tile: $('.room[data-room="hunterslodge"] .occ b').textContent });
  check('Available list drops posted Iona, selection kept', !$('.person[data-person="iona"]') && S().selectedPerson === 'iona', $$('.person').length);
  await shot('assigned');

  // 4. Transfer: click the Farm tile on top of a worker sprite, then Assign.
  const roomsBox = $('.rooms').getBoundingClientRect();
  const sp = window.__hold.cutaway().spritePoint('farm');
  const pt = sp ? { x: roomsBox.left + sp.x, y: roomsBox.top + sp.y } : centre($('.room[data-room="farm"]'));
  const hit = document.elementFromPoint(pt.x, pt.y);
  await host.click(pt.x, pt.y); await settle();
  check('room click through a worker sprite selects Farm', S().selectedRoom === 'farm' && hit?.closest('.room')?.dataset.room === 'farm',
    { point: [Math.round(pt.x), Math.round(pt.y)], overSprite: sp?.personId, hitElement: hit?.className, selected: S().selectedRoom });
  const farmBefore = count('farm');
  await click($('[data-action="assign"]'), 'assign');
  const f2 = S().forecast;
  check('transfer Iona to Farm', S().postings.iona === 'farm' && count('farm') === farmBefore + 1 && count('hunterslodge') === lodgeBefore
    && f2.Food === f0.Food + farm.rate, { posting: S().postings.iona, food: f2.Food });
  await shot('transferred');

  // 5. Release.
  await click($('[data-action="release"]'), 'release');
  check('release Iona', S().postings.iona === '' && count('farm') === farmBefore && S().forecast.Food === f0.Food && $('.person[data-person="iona"]'),
    { posting: S().postings.iona, food: S().forecast.Food });

  // 6. A full room cannot take a worker: select the full Spinning Room, Assign is disabled, a click does nothing.
  const fullRoom = fixture.rooms.find((r) => count(r.id) >= r.capacity);
  if (fullRoom) {
    const before = JSON.stringify(S().postings);
    await click($(`.room[data-room="${fullRoom.id}"]`), fullRoom.name);
    const btn = $('[data-action="assign"]');
    await host.click(centre(btn).x, centre(btn).y); await settle();
    check(`full ${fullRoom.name} refuses Iona`, S().selectedRoom === fullRoom.id && btn.disabled && JSON.stringify(S().postings) === before
      && $('.hint').textContent.includes('full'), { disabled: btn.disabled, hint: $('.hint').textContent });
    await shot('full-room');
  } else check('full room present', false, 'no full room in fixture');

  // 7. Reset (after a fresh change so it has something to undo).
  await click($('.room[data-room="hunterslodge"]'), 'lodge');
  await click($('[data-action="assign"]'), 'assign');
  check('re-assign before reset', S().postings.iona === 'hunterslodge', S().postings.iona);
  await click($('[data-action="reset"]'), 'reset');
  check('reset restores fixture', JSON.stringify(S().postings) === JSON.stringify(initial)
    && GOODS.every((g) => S().forecast[g] === f0[g]), { food: S().forecast.Food });
  await shot('reset');

  // 8. Keyboard: Tab from the search box reaches the filter with a visible focus ring; Space toggles it.
  await click($('.search input'), 'search');
  for (let i = 0; i < 4; i++) await host.key('Backspace');
  await settle();
  await host.key('Tab'); await settle();
  const focused = document.activeElement;
  const ring = focused && getComputedStyle(focused).outlineStyle;
  await host.key('Tab', ['shift']); await host.key('Tab', ['shift']); await host.key('Tab', ['shift']); await settle();
  const back = document.activeElement?.dataset?.filter || document.activeElement?.className;
  check('keyboard focus is visible', focused?.matches('input, button') && ring === 'solid' && S().query === '',
    { first: focused?.getAttribute('aria-label') || focused?.textContent, outline: ring, afterShiftTab: back, query: S().query });
  await host.key('Tab'); await host.key('Tab'); await settle();
  await shot('keyboard-focus');

  // 9. All filter, scroll the list to the end with the wheel: the last row shows whole.
  await click($('.filter [data-filter="all"]'), 'all');
  const list = $('.roster');
  for (let i = 0; i < 8; i++) await host.wheel(centre(list).x, centre(list).y, 240);
  await sleep(250); await settle();
  const lb = list.getBoundingClientRect();
  const last = $$('.person').at(-1).getBoundingClientRect();
  check('last roster row reachable and unclipped', S().filter === 'all' && list.scrollTop > 0 && last.bottom <= lb.bottom + 0.5 && last.top >= lb.top,
    { scrollTop: list.scrollTop, lastBottom: last.bottom, listBottom: lb.bottom, rows: $$('.person').length });
  await shot('list-end');

  const result = {
    ok, engine: 'Electron + React + PixiJS', versions: host.config.versions,
    inputMethod: 'Chromium input events via webContents.sendInputEvent (mouse move/down/up, wheel, key down/char/up) at DOM-rect or Pixi-sprite-bound centres; not OS-level pointer events; no pixel reading for targeting',
    assertions: 'app state via window.__hold plus rendered DOM text',
    elapsedMs: Math.round(performance.now() - t0), steps, screenshots: shots,
  };
  await host.writeResult(JSON.stringify(result));
  host.quit(ok ? 0 : 1);
}
