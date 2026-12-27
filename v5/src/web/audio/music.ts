// The browser streams the same packaged Ogg files as Godot through the Music bus.
import catalog from '../../../../v6/apps/game/music/library.json';
import { output } from './player';

interface Recording {
  id: string; title: string; artist: string; license: string; license_url?: string; source: string; entry_seconds?: number; credit_note?: string;
  terrain?: string; // a victory cue's quest terrain (D-1103 point 1840); none: a cue for any place
}
interface Pair { id: string; terrain: string; exploration: Recording; battle: Recording }
interface Catalog {
  credits: Record<string, { label: string; url: string }>;
  hold: (Recording & { seasons: string[] })[];
  victory: Recording[];
  quest: Pair[];
  routes: Record<string, string>;
  raid?: Record<string, Recording>; // D-1103 point 3071: a raid's battle recording by its raiders' slug ("bandits"); none: the stronghold's
}
// A running v5 client can receive the new player before a catalog update.
export const library: Catalog = { ...catalog, victory: catalog.victory ?? [] };
// A battle recording may accompany several related named-site scores (D-1252).
export const recordings = [...new Map([...library.hold, ...library.victory, ...Object.values(library.raid ?? {}),
  ...library.quest.flatMap(pair => [pair.exploration, pair.battle])].map(track => [track.id, track])).values()];
const pairs = new Map(library.quest.map(pair => [pair.id, pair]));
/** D-1103 point 3071 (the designer: "raider at the gates should have different music dpeending on the raider"): a raid fought at home
 *  is a place of its own to the music, by its raiders ("raid/bandits"). */
export const raidPlace = (foeType: string): string => RAID + foeType.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const RAID = 'raid/', RAID_TERRAIN = 'stronghold';
/** The quest score a place plays: its own, else its terrain's; a raid at home takes the stronghold's. */
const pairAt = (at: string): Pair | undefined =>
  pairs.get(at.startsWith(RAID) ? library.routes[RAID_TERRAIN]! : library.routes[at] ?? library.routes[at.split('/')[0]!]!);
const FADE = 1.1; // seconds, as in the approved listening demo

interface Voice {
  track: Recording;
  media: HTMLAudioElement; gain: GainNode; source: MediaElementAudioSourceNode;
  from: number; to: number; at: number; park?: ReturnType<typeof setTimeout>;
}
const bags = new Map<string, Recording[]>(), lastHold = new Map<string, string>();
let season: string | null = null, place: string | null = null;
let active: Voice | null = null, voices = new Map<string, Voice>();
let gap: ReturnType<typeof setTimeout> | undefined;
// D-1103 point 1163 (the designer: "for base music, if the season havent changed, it should resume from the base music played last
// time before you go quests"): the home track and where it was when a quest took over, resumed on the way back in the same season.
let resume: { season: string; track: Recording; time: number } | null = null;

let victoryKey: string | null = null;
let victoryCue: Recording | null = null;
const lastVictory = new Map<string, number>();
let playing: Recording | null = null;
const listeners = new Set<() => void>();
export const currentRecording = () => playing;
export function subscribeRecording(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
function announce(recording: Recording | null) {
  if (playing === recording) return;
  playing = recording;
  for (const listener of listeners) listener();
}

function nextHold(inSeason: string) {
  let bag = bags.get(inSeason);
  if (!bag?.length) {
    bag = library.hold.filter(track => track.seasons.includes(inSeason));
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j]!, bag[i]!];
    }
    if (bag.length > 1 && bag.at(-1)?.id === lastHold.get(inSeason)) {
      [bag[0], bag[bag.length - 1]] = [bag.at(-1)!, bag[0]!];
    }
    bags.set(inSeason, bag);
  }
  const track = bag.pop();
  if (track) lastHold.set(inSeason, track.id);
  return track;
}

// Anchor the new ramp to the actual envelope, including a reversal within the previous fade.
function ramp(v: Voice, to: number) {
  clearTimeout(v.park);
  const now = v.gain.context.currentTime;
  const progress = Math.min(1, Math.max(0, (now - v.at) / FADE));
  v.from += (v.to - v.from) * progress;
  v.to = to;
  v.at = now;
  v.gain.gain.cancelScheduledValues(now);
  v.gain.gain.setValueAtTime(v.from, now);
  v.gain.gain.linearRampToValueAtTime(to, now + FADE);
}

function retire(v: Voice) {
  v.media.onplaying = v.media.onerror = v.media.onended = null;
  ramp(v, 0);
  v.park = setTimeout(() => {
    v.media.pause();
    v.media.removeAttribute('src');
    v.media.load();
    v.source.disconnect();
    v.gain.disconnect();
  }, FADE * 1000);
}

function clearScene() {
  if (active && season && !place && !victoryCue && library.hold.includes(active.track as never)) resume = { season, track: active.track, time: active.media.currentTime };
  clearTimeout(gap);
  gap = undefined;
  for (const v of voices.values()) retire(v);
  voices = new Map();
  announce(null);
  active = null;
  victoryKey = null;
  victoryCue = null;
}

// Local media can still take a moment to buffer. Keep the outgoing cue audible
// until its partner starts, then park it only after both sides have crossed.
function beginFade(incoming: Voice) {
  if (active !== incoming) return;
  announce(incoming.track);
  if (incoming.to !== 1) ramp(incoming, 1);
  for (const other of voices.values()) {
    if (other === incoming || other.media.paused) continue;
    if (other.to === 0 && other.park !== undefined) continue;
    ramp(other, 0);
    other.park = setTimeout(() => { other.media.pause(); other.park = undefined; }, FADE * 1000);
  }
}

function sync() {
  if (gap !== undefined) return;
  const bus = output('music');
  if (!bus) return;
  let track: Recording | undefined;
  if (victoryCue) {
    track = victoryCue;
  } else if (place) {
    // D-1103 point 1837 (the designer: "just use the battle music for the entier quest"; "quests are too short to have two music"):
    // one track, the score's battle recording, plays through every room of the quest (was: exploration, crossfading to battle in fights).
    track = (place.startsWith(RAID) ? library.raid?.[place.slice(RAID.length)] : undefined) ?? pairAt(place)?.battle;
  } else if (season && !active) {
    if (resume && resume.season !== season) resume = null;
    track = resume?.track ?? nextHold(season);
  }
  if (!track) return;
  let v = voices.get(track.id);
  if (v && v === active) return;
  if (!v) {
    const media = new Audio();
    const source = bus.ctx.createMediaElementSource(media), gain = bus.ctx.createGain();
    source.connect(gain).connect(bus.out);
    const attack = victoryCue ? 1 : 0;
    gain.gain.value = attack;
    const created: Voice = { track, media, gain, source, at: bus.ctx.currentTime, from: attack, to: attack };
    v = created;
    voices.set(track.id, created);
    media.onplaying = () => beginFade(created);
    const after = (delay: number) => {
      if (active !== created) return;
      if (track === victoryCue) {
        victoryCue = null;
        delay = 0; // Start the seasonal rotation as soon as the fanfare finishes.
      }
      voices.delete(track.id);
      retire(created);
      active = null;
      announce(null);
      gap = setTimeout(() => { gap = undefined; sync(); }, delay);
    };
    media.onended = () => after(12000 + Math.random() * 16000);
    media.onerror = () => after(15000);
    media.loop = !!place;
    media.src = new URL(`../../../../v6/apps/game/music/audio/${track.id}.ogg`, import.meta.url).href;
    media.currentTime = resume?.track === track ? resume.time : track.entry_seconds ?? 0;
    if (resume?.track === track) resume = null;
  }
  active = v;
  clearTimeout(v.park);
  v.park = undefined;
  if (!v.media.paused && v.media.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) beginFade(v);
  void v.media.play().catch(() => { /* User gesture retries blocked playback. */ });
}

export function setGameMusic(homeSeason: string | null, questPlace: string | null) {
  // D-1103 point 1301 (the designer: "it is still playing in spring. i think theres a bug where season change doesnt change the bg music"):
  // a new season at home fades the old season's song out for one of its own (was: only home vs quest changed it)
  if (victoryCue || place !== questPlace || season !== homeSeason) clearScene();
  season = homeSeason;
  place = questPlace;
  sync();
}

// D-1103 point 1840 (the designer: "best if the music depends on the locaiton, like how quest music depends on location"): a win plays a
// cue of its quest's terrain (the terrain of the score its place routes to), rotating through that terrain's cues; a terrain with none
// draws from the cues for any place.
function victoryCues(questPlace: string | null): [string, Recording[]] {
  const terrain = (questPlace && pairAt(questPlace)?.terrain) || '';
  const own = terrain ? library.victory.filter(cue => cue.terrain === terrain) : [];
  if (own.length) return [terrain, own];
  const general = library.victory.filter(cue => !cue.terrain);
  return ['', general.length ? general : library.victory];
}

// Playback and the reward screen share the quest ID, including across the treasure room.
export function setVictoryMusic(questId: string, homeSeason: string, questPlace: string | null = null) {
  if (victoryKey !== questId) {
    clearScene();
    place = null;
    victoryKey = questId;
    const [key, cues] = victoryCues(questPlace);
    if (cues.length) {
      const last = lastVictory.get(key);
      const at = last === undefined ? Math.floor(Math.random() * cues.length) : (last + 1) % cues.length;
      lastVictory.set(key, at);
      victoryCue = cues[at]!;
    }
  }
  season = homeSeason;
  sync();
}

export function unlockMusic() {
  if (active?.media.paused && !active.media.ended) void active.media.play().catch(() => {});
  else sync();
}
