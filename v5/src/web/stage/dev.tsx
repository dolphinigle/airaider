// The stage's dev page (D-1115): /stage.html under Vite. A scripted demo with no AI: three rooms of one LOCATION walked through, a curio
// check that opens, one that holds, and a short fight (one merc, two foes, their effects reads: a sweep, a cast, a hit, a kill), with
// the graphics setting, the weather and the hour to play with. window.__stage is the Stage, for scripts.
import { StrictMode, useEffect, useRef, useState, type CSSProperties } from 'react';
import { createRoot } from 'react-dom/client';
import { LOCATION_TYPES, WEATHER_LABEL } from '../../engine/data/locations';
import { StageView } from './StageView';
import { DEMO_FOE, DEMO_LOC, DEMO_MERC, demoBeats, demoPlan } from './demo';
import type { Stage, StageStats } from './stage';
import type { Quality } from './quality';
import type { SoundCue } from './sound';
import { play, unlock } from '../audio/player';

const LOC = DEMO_LOC, MERC = DEMO_MERC, FOE = DEMO_FOE;

function Dev(): JSX.Element {
  const st = useRef<Stage | null>(null), [quality, setQuality] = useState<Quality>((new URLSearchParams(location.search).get('q') as Quality) || 'medium');
  const [hour, setHour] = useState(15), [weather, setWeather] = useState('clear'), [stats, setStats] = useState<StageStats | null>(null), [log, setLog] = useState<string[]>([]), [loop, setLoop] = useState(true);
  const loopRef = useRef(loop); loopRef.current = loop;
  const kinds = ['clear', ...Object.keys(WEATHER_LABEL).filter((k) => k !== 'clear')], allowed = new Set(LOCATION_TYPES[LOC.type]?.weather ?? []);
  const run = async (): Promise<void> => { const s = st.current; if (!s) return; do { await s.play(demoBeats(LOC)); } while (loopRef.current && st.current === s); };
  const ready = (s: Stage): void => {
    st.current = s; (window as unknown as { __stage: Stage }).__stage = s; s.flush = new URLSearchParams(location.search).has('flush');
    s.setPlace({ location: LOC, hour, weather });
    const { rooms, curios } = demoPlan(LOC);
    void s.preload({ rooms, curios, sheets: [MERC, FOE] }).then(run);
  };
  useEffect(() => { st.current?.setHour(hour); }, [hour]);
  useEffect(() => { st.current?.setWeather(weather); }, [weather]);
  useEffect(() => { const id = setInterval(() => { if (st.current) { setStats(st.current.stats()); setHour((h) => (Math.abs(st.current!.getHour() - h) > 0.01 ? st.current!.getHour() : h)); } }, 500); return () => clearInterval(id); }, []);
  useEffect(() => { document.addEventListener('pointerdown', unlock, true); return () => document.removeEventListener('pointerdown', unlock, true); }, []); // D-1118: heard after the first click
  const onSound = (c: SoundCue): void => { play(c); setLog((l) => [`${c.kind === 'once' ? '' : c.kind + ' '}${c.name}${c.muffled ? ' (muffled)' : ''}`, ...l].slice(0, 8)); };
  const hh = Math.floor(hour), mm = Math.round((hour - hh) * 60);
  return (
    <div style={{ maxWidth: new URLSearchParams(location.search).has('full') ? 'none' : 1240, margin: '0 auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: 10, font: '14px Inter, system-ui, sans-serif', color: '#e6e9ef' }}>
      <h1 style={{ font: '600 28px "Barlow Condensed", system-ui, sans-serif', margin: 0 }}>The stage: {LOC.name} <span style={{ color: '#98a1b1', fontSize: 18 }}>({LOC.type}, {LOC.enemy})</span></h1>
      <StageView quality={quality} onReady={ready} onSound={onSound} />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 16px', alignItems: 'center' }}>
        <span>Graphics {(['low', 'medium', 'high'] as Quality[]).map((q) => <button key={q} data-q={q} aria-pressed={q === quality} onClick={() => setQuality(q)} style={btn(q === quality)}>{q}</button>)}</span>
        <label>Weather <select value={weather} onChange={(e) => setWeather(e.target.value)} data-weather>{kinds.map((k) => <option key={k} value={k}>{WEATHER_LABEL[k] ?? k}{allowed.has(k) ? '' : ' (not here)'}</option>)}</select></label>
        <label>Hour <input type="range" min={0} max={24} step={0.25} value={hour} onChange={(e) => setHour(+e.target.value)} data-hour style={{ width: 220, verticalAlign: 'middle' }} /> {String(hh).padStart(2, '0')}:{String(mm).padStart(2, '0')}</label>
        <button style={btn(false)} onClick={() => st.current?.skip()}>Skip</button>
        <label><input type="checkbox" checked={loop} onChange={(e) => setLoop(e.target.checked)} /> repeat</label>
        <span data-stats style={{ fontFamily: 'JetBrains Mono, monospace', color: '#98a1b1' }}>{stats ? `${stats.fps.toFixed(0)} fps · stage ${stats.frameMs.toFixed(1)} ms/frame (draw ${stats.drawMs.toFixed(1)}) · ${stats.parts} parts · room ${st.current?.roomSlug ?? '-'} (${st.current?.cover ?? '-'})` : ''}</span>
      </div>
      <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: '#98a1b1' }}>sound events (heard after a first click): {log.join(' · ')}</div>
    </div>
  );
}
const btn = (on: boolean): CSSProperties => ({ font: 'inherit', padding: '4px 10px', marginLeft: 4, borderRadius: 6, border: '1px solid #2c3441', background: on ? '#1e2a45' : '#1a2029', color: on ? '#8eaaf0' : '#e6e9ef', cursor: 'pointer' });

createRoot(document.getElementById('root')!).render(<StrictMode><Dev /></StrictMode>);
