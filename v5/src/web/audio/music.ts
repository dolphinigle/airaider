// D-1234: stream the same mastered recordings as the Godot client through v5's music bus.
import library from '../../../../v6/apps/game/music/library.json';
import { output } from './player';

export { library };
interface HoldTrack { id: string; seasons: string[]; seasonal_mixes?: boolean }
const FADE = 0.65;
const battle = new Map(library.battle.map(track => [track.location, track]));
let bag: HoldTrack[] = [], lastHold = '';
let season: string | null = null, location: string | null = null;
let scene = '', timer: ReturnType<typeof setTimeout> | undefined;
let active: { media: HTMLAudioElement; gain: GainNode; source: MediaElementAudioSourceNode } | null = null;

function nextHold() {
  if (!bag.length) bag = [...library.hold];
  const weight = (t: HoldTrack) => t.id === lastHold && bag.length > 1 ? 0 : t.seasons.includes(season!) ? 2 : 1;
  let draw = Math.random() * bag.reduce((sum, t) => sum + weight(t), 0);
  let index = lastHold ? -1 : bag.findIndex(t => t.seasonal_mixes);
  if (index < 0) index = bag.findIndex(t => (draw -= weight(t)) < 0);
  const track = bag.splice(index, 1)[0]!;
  lastHold = track.id;
  return track.seasonal_mixes ? track.id + '-' + season : track.id;
}

function retire() {
  const old = active;
  active = null;
  if (!old) return;
  old.media.onended = old.media.onerror = null;
  const t = old.gain.context.currentTime;
  old.gain.gain.cancelScheduledValues(t);
  old.gain.gain.setValueAtTime(old.gain.gain.value, t);
  old.gain.gain.linearRampToValueAtTime(0, t + FADE);
  setTimeout(() => {
    old.media.pause();
    old.media.removeAttribute('src');
    old.media.load();
    old.source.disconnect();
    old.gain.disconnect();
  }, FADE * 1000);
}

function playScene() {
  const bus = output('music');
  if (!bus || !scene) return;
  const cue = battle.get(scene);
  const id = cue?.id ?? nextHold();
  const media = new Audio();
  const source = bus.ctx.createMediaElementSource(media), gain = bus.ctx.createGain();
  source.connect(gain).connect(bus.out);
  gain.gain.value = 0;
  active = { media, gain, source };
  media.onplaying = () => {
    if (active?.media === media) gain.gain.setTargetAtTime(1, bus.ctx.currentTime, FADE / 3);
  };
  const after = (delay: number) => {
    if (active?.media !== media) return;
    retire();
    timer = setTimeout(() => { timer = undefined; playScene(); }, delay);
  };
  media.onended = () => after(cue ? 0 : 12000 + Math.random() * 16000);
  media.onerror = () => after(15000);
  // Vite includes every matching Ogg in the build and the browser fetches just the current selection.
  media.src = new URL(`../../../../v6/apps/game/music/audio/${id}.ogg`, import.meta.url).href;
  media.currentTime = cue?.entry_seconds ?? 0;
  void media.play().catch(() => { /* The next gesture retries a browser-blocked play. */ });
}

function sync() {
  const next = location ? (battle.has(location) ? location : location.split('/')[0]!) : season ? 'hold' : '';
  const known = next === 'hold' || battle.has(next) ? next : '';
  if (known !== scene) {
    clearTimeout(timer);
    timer = undefined;
    retire();
    scene = known;
  }
  if (!active && timer === undefined) playScene();
}

export function setHoldMusic(value: string | null) { season = value; sync(); }
export function setFightMusic(value: string | null) { location = value; sync(); }
export function unlockMusic() {
  if (active?.media.paused && !active.media.ended) void active.media.play().catch(() => {});
  else sync();
}
