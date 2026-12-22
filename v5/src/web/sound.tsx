// Sound in the GUI (the CLI is silent; D-1118): E-0405's picked takes through the one audio player (web/audio/player.ts), and the
// mercs' recorded voice clips (voiceClip, web/voice.ts, D-0785) on its effects bus. The player starts on the first user gesture
// (browsers block audio before one). The stage's cues reach it through the quest player's hook (quest/sound.ts, setStagePlayer) and the
// presentation's (present/sound.ts: the board, the briefing and send-off, the homecoming; D-1117).
// The interface sounds are wired once, here and on the shared kit parts, never screen by screen: every button press clicks, a tab or
// pressed toggle toggles, a primary (go) button confirms, Cancel and Back step back (E-0610), a press on a disabled button denies, the pointer onto a button hovers (very
// soft); the kit's overlays open and close (kit/frames.tsx); toasts notify (kit/toast.tsx); a drag picks up and drops (tray/drag.tsx).
// Mute and the levels are a per-browser convenience in localStorage. Cosmetic only: nothing here reads or changes game state.
import { useEffect, useSyncExternalStore } from 'react';
import { audioState, output, play, probe, setLevels, unlock } from './audio/player';
import { currentRecording, subscribeRecording, library, recordings, unlockMusic } from './audio/music';
import { eventsOf, type SfxOpts, type SoundEvent, type Sfx as OldSfx } from './audio/table';
import { setStagePlayer } from './quest/sound';
import { onPresentSound } from './present/sound';

/** A sound to play: a sounds.json event (E-0405), or one of the earlier synth names, mapped onto the set (audio/table.ts eventsOf). */
export type Sfx = SoundEvent | OldSfx;
export type { SfxOpts };

// ------------------------------------------------------------ prefs (mute, the levels, voices)

interface SoundPrefs { muted: boolean; volume: number; effects: number; ambience: number; music: number; voices: boolean }
const KEY = 'airaider.v5.sound';
const DEFAULT: SoundPrefs = { muted: false, volume: 0.5, effects: 1, ambience: 0.8, music: 0.7, voices: true };
let prefs: SoundPrefs = (() => {
  try { const s = localStorage.getItem(KEY); return s ? { ...DEFAULT, ...(JSON.parse(s) as Partial<SoundPrefs>) } : DEFAULT; } catch { return DEFAULT; }
})();
const subs = new Set<() => void>();
const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
const toPlayer = (): void => setLevels({ muted: prefs.muted, master: prefs.volume, effects: prefs.effects, ambience: prefs.ambience, music: prefs.music });
toPlayer();

export function setSoundPrefs(p: Partial<SoundPrefs>): void {
  prefs = { ...prefs, ...p };
  for (const k of ['volume', 'effects', 'ambience', 'music'] as const) prefs[k] = clamp01(prefs[k]);
  try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* storage off: keep it for the session */ }
  toPlayer();
  subs.forEach(f => f());
}
export function useSoundPrefs(): SoundPrefs {
  return useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f); }; }, () => prefs);
}

// ------------------------------------------------------------ playing

let lastNamed = -1e9; // when a named UI sound last played (it stands in for the generic press sound of the same moment)
const now = (): number => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/** Play a sound now: an event of the set, or an earlier name (a hit by its share of HP `k`, coins by count `n`). */
export function sfx(name: Sfx, o: SfxOpts = {}): void {
  lastNamed = now();
  for (const e of eventsOf(name, o)) play({ name: e, kind: 'once' });
}

// The generic sounds of a press (click, toggle, confirm, open, close) wait a moment: a named sound of the same moment (a pick-up,
// a level-up popup's chime) replaces them, and of several generic ones the most telling plays (a press that opens a panel: open).
const RANK: Partial<Record<SoundEvent, number>> = { click: 0, close: 1, open: 2, toggle: 3, confirm: 3, back: 3 };
const SOFT_MS = 40;
let soft: { name: SoundEvent; at: number } | null = null, softT = 0;
export function uiSoft(name: SoundEvent): void {
  if (!soft || (RANK[name] ?? 0) >= (RANK[soft.name] ?? 0)) soft = { name, at: soft?.at ?? now() };
  if (!softT) softT = +setTimeout(() => {
    softT = 0; const s = soft; soft = null;
    if (s && lastNamed < s.at - 80) play({ name: s.name, kind: 'once' }); // a named sound from 80 ms before the press on: it alone
  }, SOFT_MS);
}

let lastToast = -1e9;
/** A toast's sound (kit/toast.tsx): one per 250 ms, none right after a named sound (the week's end, a level-up popup). */
export function toastSound(name: SoundEvent): void {
  const t = now();
  if (t - lastToast < 250 || t - lastNamed < 400) return;
  lastToast = t;
  play({ name, kind: 'once' });
}

/** A run of soft XP ticks (the XP a report hands out adding up): `n` ticks, 70 ms apart, at most 8. */
export function useXpTicks(n: number): void {
  useEffect(() => {
    const ts = Array.from({ length: Math.min(8, n) }, (_, i) => setTimeout(() => play({ name: 'xp-tick', kind: 'once' }), 250 + i * 70));
    return () => ts.forEach(clearTimeout);
  }, [n]);
}

// ------------------------------------------------------------ recorded voice clips (D-0785)

const clips = new Map<string, Promise<AudioBuffer | null>>();
let voiceSrc: AudioBufferSourceNode | null = null, voiceEnd = 0;
const VOICE_GAIN = 0.85, LATE_S = 1; // a clip that took longer than this to load is stale and stays silent

function clip(c: AudioContext, url: string): Promise<AudioBuffer | null> {
  let p = clips.get(url);
  if (!p) {
    p = fetch(url).then(r => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status))))).then(b => c.decodeAudioData(b)).catch(() => null);
    clips.set(url, p);
  }
  return p;
}
/** One voice at a time: a clip while another plays is dropped, unless `cut` (it stops the one playing). Missing files stay silent. */
export function voiceClip(url: string, cut = false): void {
  const o = output('effects');
  if (!o || prefs.muted || prefs.volume <= 0 || !prefs.voices) return;
  const { ctx: c, out } = o, at = c.currentTime;
  if (!cut && at < voiceEnd) return;
  void clip(c, url).then(buf => {
    if (!buf || c.currentTime - at > LATE_S || (!cut && c.currentTime < voiceEnd)) return;
    if (cut && voiceSrc) { try { voiceSrc.stop(); } catch { /* already ended */ } }
    const src = c.createBufferSource(), g = c.createGain();
    src.buffer = buf; src.playbackRate.value = 1 + (Math.random() - 0.5) * 0.03; g.gain.value = VOICE_GAIN;
    src.connect(g).connect(out); src.start();
    voiceSrc = src; voiceEnd = c.currentTime + buf.duration;
  });
}
/** fetch and decode clips ahead (a quest's squad), so the first line plays on time */
export function preloadVoice(urls: readonly string[]): void {
  const o = output('effects');
  if (o) for (const u of urls) void clip(o.ctx, u);
}

// ------------------------------------------------------------ wiring: the first gesture, presses, hovers

/** A Cancel or Back button by its own words ("✕ Cancel", "← Company"); a plain Close or × keeps the panel's closing sound. */
export const isBack = (words: string): boolean => /^\s*←/.test(words) || /^[^\p{L}]*(cancel|back)\b/iu.test(words);
const PRESS = 'button, [role="button"], [role="tab"], select, summary, input[type="checkbox"], input[type="radio"]';
let installed = false;
/** once: start audio on the first gesture, plug the player into the stage's hook, and sound every press. A button picks its own
 *  sound with data-sfx="<event>" (or none with data-sfx=""). */
export function installSound(): void {
  if (installed || typeof document === 'undefined') return;
  installed = true;
  setStagePlayer(play);
  onPresentSound(play); // the board's posters, briefing, send-off and the homecoming (D-1117), their stages' cues too
  (window as unknown as { __audio?: unknown }).__audio = { state: audioState, probe }; // for scripts (test/gui/sound.mjs)
  const start = (): void => { unlock(); unlockMusic(); };
  document.addEventListener('pointerdown', start, true);
  document.addEventListener('keydown', start, true);
  document.addEventListener('pointerdown', e => { // a press on a disabled button: refused
    const el = (e.target as Element | null)?.closest?.('button, [role="button"]');
    if (el && ((el as HTMLButtonElement).disabled || el.getAttribute('aria-disabled') === 'true')) sfx('deny');
  }, true);
  document.addEventListener('click', e => {
    start();
    const el = (e.target as Element | null)?.closest?.(PRESS) as HTMLElement | null;
    if (!el || (el as HTMLButtonElement).disabled) return;
    const want = el.dataset.sfx;
    if (want === '') return;
    if (want) { sfx(want as Sfx); return; }
    const toggle = el.getAttribute('role') === 'tab' || el.hasAttribute('aria-pressed') || el.matches('input[type="checkbox"], input[type="radio"]');
    uiSoft(toggle ? 'toggle' : el.matches('.go, .k-go') ? 'confirm' : isBack(el.getAttribute('aria-label') ?? el.textContent ?? '') ? 'back' : 'click');
  }, true);
  let hovered: Element | null = null, hoverAt = 0;
  document.addEventListener('pointerover', e => { // the pointer onto a button (a mouse, no button held): very soft, at most every 80 ms
    if (e.pointerType !== 'mouse' || e.buttons) return;
    const el = (e.target as Element | null)?.closest?.('button:not(:disabled), [role="button"], [role="tab"]') ?? null;
    if (el === hovered) return;
    hovered = el;
    const t = now();
    if (el && t - hoverAt > 80) { hoverAt = t; play({ name: 'hover', kind: 'once' }); }
  }, true);
}

// ------------------------------------------------------------ the control (the ⚙ settings drawer, shell.tsx)

function Level({ icon, name, value, set, done, off, tipText }: { icon: string; name: string; value: number; set: (v: number) => void; done?: () => void; off?: boolean; tipText?: string }) {
  return (
    <label className={`snd-row${off ? ' off' : ''}`} data-tip={tipText ?? `${name}\n${Math.round(value * 100)}%`}>
      <span className="snd-ic" aria-hidden="true">{icon}</span><span className="snd-name">{name}</span>
      <input type="range" className="snd-vol" min={0} max={100} step={5} value={Math.round(value * 100)} aria-label={name} disabled={off}
        onChange={e => set(Number(e.target.value) / 100)} onPointerUp={done} onKeyUp={done} />
    </label>
  );
}

export function NowPlaying({ location = 'settings' }: { location?: 'settings' | 'bar' | 'quest' }) {
  const track = useSyncExternalStore(subscribeRecording, currentRecording);
  if (!track) return null;
  const name = `${track.title} — ${track.artist}`;
  return <span className={location === 'settings' ? 'snd-track' : location === 'bar' ? 'tb-track' : 'qp-track'} title={name}>
    {location === 'settings' ? 'Now playing · ' : <span aria-label="Now playing">♫ </span>}{name}
  </span>;
}

export function SoundControl() {
  const p = useSoundPrefs();
  const off = p.muted || p.volume <= 0;
  return (
    <div className={`snd ${off ? 'off' : ''}`}>
      <span className="snd-top">
        <button type="button" className="btn small" data-sfx="" aria-pressed={off} aria-label={off ? 'Sound off: turn on' : 'Sound on: mute'} data-testid="sound-mute"
          data-tip={off ? 'Sound off\nPress to turn on' : 'Sound on\nPress to mute'}
          onClick={() => { setSoundPrefs({ muted: !off, volume: p.volume <= 0 ? 0.5 : p.volume }); if (off) setTimeout(() => sfx('toggle'), 30); }}>
          <span>{off ? '🔇' : p.volume < 0.4 ? '🔈' : p.volume < 0.75 ? '🔉' : '🔊'}</span>
        </button>
        <button type="button" className="btn small" aria-pressed={!p.voices} aria-label={p.voices ? 'Voices on: turn off' : 'Voices off: turn on'}
          data-tip={p.voices ? 'Merc voices on\nPress to turn off' : 'Merc voices off\nPress to turn on'} onClick={() => setSoundPrefs({ voices: !p.voices })}>
          <span>{p.voices ? '🗣' : '🤐'}</span>
        </button>
      </span>
      <Level icon="🔊" name="Volume" value={p.volume} set={v => setSoundPrefs({ volume: v, muted: false })} done={() => sfx('click')} />
      <Level icon="⚔" name="Effects" value={p.effects} set={v => setSoundPrefs({ effects: v })} done={() => sfx('click')} />
      <Level icon="🌧" name="Ambience" value={p.ambience} set={v => setSoundPrefs({ ambience: v })} />
      <Level icon="🎵" name="Music" value={p.music} set={v => setSoundPrefs({ music: v })} />
      <NowPlaying />
      <details><summary>Music credits</summary>
        <small>Recordings level-adjusted and encoded for the game. The spring Guitar Quartet recording uses a game-specific stem balance.</small>
        <ul>{recordings.map(t => <li key={t.id}>
          <a href={t.source} target="_blank" rel="noreferrer">{t.title}</a> — {t.artist}{library.credits[t.artist] && <> · <a href={library.credits[t.artist]!.url}
            target="_blank" rel="noreferrer">{library.credits[t.artist]!.label}</a></>} · <a
            href={t.license_url ?? (t.license === 'CC0 1.0' ? 'https://creativecommons.org/publicdomain/zero/1.0/' : 'https://creativecommons.org/licenses/by/' + t.license.split(' ').at(-1) + '/')}
            target="_blank" rel="noreferrer">{t.license}</a>{t.credit_note && <> · {t.credit_note}</>}
        </li>)}</ul>
      </details>
    </div>
  );
}
