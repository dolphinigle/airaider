// A poster's window as a cached still (D-1117): one off-screen Stage at High draws the scene (the room at the quest's hour and weather, the
// prize, the foe line with the boss's aura), steps a second so the weather and particles fill in, and hands back a picture; then it is
// destroyed. One at a time (a queue), cached by the scene for the session, so the board costs no live canvas per poster.
import { Stage } from '../stage/stage';
import { PRIZE_AT, sceneKey, type Scene } from './scene';
import type { StageBeat } from '../stage/stage';

const cache = new Map<string, Promise<string | null>>();
let queue: Promise<unknown> = Promise.resolve();
const STILL_W = 960; // CSS px of the off-screen canvas (the stage caps its backing at the art's 1824)

/** The beats that set a scene up (the posters' still, the briefing stage): the room, the prize, the foes standing. */
export function sceneBeats(sc: Scene): StageBeat[] {
  return [
    { t: 'room', room: sc.room },
    ...(sc.prize ? [{ t: 'curio' as const, curio: sc.prize, x: PRIZE_AT.x, scale: PRIZE_AT.scale }] : []),
    ...(sc.foes.length ? [{ t: 'spawn' as const, actors: sc.foes, enter: 'stand' as const }] : []),
  ];
}

async function render(sc: Scene): Promise<string | null> {
  if (typeof document === 'undefined') return null;
  const cv = document.createElement('canvas'); cv.width = STILL_W; cv.height = Math.round((STILL_W * 1024) / 1824);
  if (!cv.getContext('2d')) return null;
  const st = new Stage(cv, { quality: 'high', hud: false });
  try {
    st.setPlace({ location: sc.location, hour: sc.hour, weather: sc.weather, ...(sc.rooms ? { rooms: sc.rooms } : {}) });
    await st.preload({ rooms: [sc.room] });             // the room is the picture: without it, no still
    const prize = sc.prize && (await st.preload({ curios: [sc.prize] }).then(() => true, () => false)) ? sc.prize : null;
    await st.preload({ sheets: sc.foes.map(f => f.sheet) }).catch(() => undefined); // a foe without a sheet is left out (spawn skips it)
    await Promise.race([st.play(sceneBeats({ ...sc, prize })), new Promise(r => setTimeout(r, 4000))]);
    st.paused = true;                                   // the loop stops stepping; we step it ourselves
    await new Promise(r => setTimeout(r, 30));          // a late image's then() lands
    for (let i = 0; i < 45; i++) st.step(1 / 30);       // the weather and the particles fill in
    st.draw();
    return cv.toDataURL('image/jpeg', 0.86);
  } catch { return null; } finally { st.destroy(); }
}

/** The scene's still (a data URL), or null when the art cannot load or there is no canvas. */
export function sceneStill(sc: Scene): Promise<string | null> {
  const key = sceneKey(sc), hit = cache.get(key);
  if (hit) return hit;
  const p = queue.then(() => render(sc), () => render(sc));
  queue = p.catch(() => null);
  cache.set(key, p);
  return p;
}
