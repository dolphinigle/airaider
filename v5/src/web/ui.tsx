// Shared GUI pieces: faces (image or initials), stars, skill chips, splash panels, battle sprites and the silhouette, HP bars and choice buttons.
// Pure rendering: every button sends a listed choice (D-0201).

import { useEffect, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import type { Choice, Merc } from '../engine/types';
import { isBattleSkill, type SkillName } from '../engine/data';
import { SkillStar, StarRow, type StarSize } from './icons';
import { tip, type TipLines } from './kit/tip';
import { useUnitCard } from './kit/portrait';
import { useSpeakOnShow, type VoiceKey } from './voice';
import { SpriteFx } from './stage/SpriteFx';
import { BATTLE_CM, SKILL_ICON, V3_K, foeFrames, foePlay, frameClass, initials, isV3, mercFace, mercImg, mercPlay, sheetCm, shownCm, stillPose, type Act, type Mood, type Pose, markFull } from './look';

export type Send = (c: Choice) => void;

/** X2 (E-0127: "give it color, make it four adjacent stars"): every star in the GUI is a coloured star row; its number is in the tooltip. */
export function Stars({ n, size = 'sm', tip }: { n: number; size?: StarSize; tip?: string[] }) {
  return n ? <StarRow n={n} size={size} tip={tip} focus /> : null;
}

/** A square face: the head crop of its fixed-set sheet (D-0320, D-0327), initials while it has none or the file is missing; thralls in the warn tone.
 * Its tip (kit/tip.ts): the name, then "Away on the quest" when away; `title` replaces the first line. */
export function Face({ m, name, away, big, title, mood }: { m?: Merc; name?: string; away?: boolean; big?: boolean; title?: string; mood?: Mood }) {
  const n = m?.name ?? name ?? '?', src = mercFace(m, mood), [bad, setBad] = useState('');
  const cls = `face${m?.thrall ? ' cap' : ''}${away ? ' away' : ''}${big ? ' big' : ''}`;
  const t = tip([title ?? n, !title && away && 'Away on the quest']);
  return src && bad !== src ? <img className={cls} src={src} alt={n} {...t} onError={() => setBad(src)} /> : <span className={cls} role="img" {...t}>{initials(n)}</span>;
}

/** D-0344: unlabelled Bio, then Persona. Older saves can have only Bio. */
export function Profile({ m }: { m: Merc }) {
  return <div className="profile">
    {m.backstory && <p className="flav">{m.backstory}</p>}
    {m.persona && <p className="flav">{m.persona}</p>}
  </div>;
}

/** D-0594, D-0598 (the report's look, D-0590): a unit's face with its line to the leader in a speech bubble, the tail at the face. */
export function SpeechBubble({ m, line, testid, voice = 'base' }: { m: Merc; line: string; testid?: string; voice?: VoiceKey | null }) {
  useSpeakOnShow(m, line ? voice : null, `${m.id}:${line}`); // D-0785: the face's sound (a bark plays its own line: null)
  if (!line) return null; // D-0613: a captive has no line
  return <div className="say" data-testid={testid}><Face m={m} big /><p className="sayb">{line}</p></div>;
}

/** A splash panel (Merc card, Reward): the trimmed figure fills the panel's height, standing on its bottom line, centred; every unit
 * at the same size (the designer, 2026-11-14 / 15: "dont shrink splash art", "splashes should stop scaling by unti height"); the
 * silhouette until it has art. Battle sprites still stand at their height in cm. */
export function Splash({ m, name, className, pose }: { m?: Merc; name: string; className: string; pose?: Pose }) {
  const src = mercImg(m, 'splash'), zoomUnit = useUnitCard().zoomUnit;
  // D-0609: a click (or Enter) on a unit's art opens the splash zoom; it stops there, so a clickable card around it does not also fire
  const zoom = m && src && zoomUnit ? () => zoomUnit(m.id) : undefined;
  const press = zoom ? {
    role: 'button', tabIndex: 0, 'aria-label': `${name}: zoom on the art and card`, 'data-zoom': '',
    onClick: (e: MouseEvent) => { e.stopPropagation(); zoom(); },
    onKeyDown: (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); zoom(); } },
  } : {};
  return (
    <div className={`${className} splash${zoom ? ' zoomable' : ''}`} {...press}>
      {src ? <img src={src} alt={`${name}, splash art`} style={{ height: '100%' }} onLoad={markFull} />
        : <Silhouette name={name} tone={m?.thrall ? 'cap' : 'merc'} pose={pose} />}
    </div>
  );
}

/** The sheet's poses in a row (the just-met card: D-0319, D-0327); nothing while the unit has no sheet. Art with frames (v2, v3) shows
 * the attack as its wind-up then its blow, and the serious stance (the designer, 2026-11-14); older art keeps its six cells. */
const POSES: Pose[] = ['idle', 'walk', 'attack', 'hurt', 'celebrate', 'work'];
const SHEET = ['idle', 'walk', 'windup', 'attack', 'hurt', 'celebrate', 'serious', 'work'];
export function Poses({ m }: { m?: Merc }) {
  if (!mercImg(m, 'idle')) return null;
  const cells = mercPlay(m, 'idle') ? SHEET : POSES;
  // D-1103 point 1205: each pose with its sprite effects (SpriteFx), as the fight draws them
  return <div className="poses">{cells.map(p => { const src = mercImg(m, p as Pose)!; return <span key={p} className="pose" style={{ position: 'relative', display: 'block' }}><img className={`cell ${frameClass(src)}`} src={src} alt={p} {...tip([p === 'windup' ? 'wind-up' : p])} />{m && <SpriteFx m={m} />}</span>; })}</div>;
}

/** A skill as its icon, star row and level (the name and star in the tooltip, X2). */
export function SkillChip({ skill, level, star }: { skill: string; level?: number; star?: number }) {
  return <SkillStar name={skill} star={star ?? 0} battle={isBattleSkill(skill as SkillName)} level={level} />;
}

/** The mock's silhouette style for a character or foe with no sheet: a figure with initials on its chest. */
export function Silhouette({ name, tone, pose }: { name: string; tone: 'merc' | 'foe' | 'boss' | 'cap'; pose?: Pose }) {
  return (
    <svg className={`sil ${tone} pose-${pose ?? 'idle'}`} viewBox="0 0 60 90" role="img" aria-label={name}>
      <circle cx="30" cy="16" r="12" />
      <path d="M8 88 C8 52 14 34 30 32 C46 34 52 52 52 88 Z" />
      <text x="30" y="66" textAnchor="middle">{initials(name)}</text>
    </svg>
  );
}

/** A battle sprite (D-0327): a box one narrow cell wide, its height the stage's sprite height × the unit's cm ÷ BATTLE_CM (v3 art: V3_K,
 * its drawn height is in the picture, × its shown cm ÷ its drawn cm). The image
 * stands on its bottom left corner, so a double-wide pose (attack) reaches right past the box and the body stays put; the silhouette until it has art. */
export function Sprite({ m, pose, name }: { m?: Merc; pose: Act; name?: string }) {
  const play = mercPlay(m, pose), src = mercImg(m, stillPose(pose));
  if (!src) return <Silhouette name={m?.name ?? name ?? '?'} tone={m?.thrall ? 'cap' : 'merc'} pose={stillPose(pose)} />;
  // D-1211, D-1215: v3 and regenerated art at one scale, × the unit's own height over the height its art is drawn at (a height edit rescales at once)
  return <span className="spr" style={{ ['--k' as string]: isV3(m) ? V3_K * shownCm(m) / sheetCm(m) : shownCm(m) / BATTLE_CM }}>
    {play ? <Frames play={play} alt={m?.name ?? name ?? ''} all={unitFrames(m)} /> : <img className={`cell ${frameClass(src)}`} src={src} alt={m?.name ?? name ?? ''} />}
    {m && <SpriteFx m={m} />}
  </span>;
}

/** A foe on an enemy-type sheet (E-0388, look.ts foePlay): a box one canvas wide (640 × 768, the v3 mercs' scale: V3_K × 768 / 512),
 * a boss 1.3× bigger. Every frame stays mounted and only the shown one is visible, as Frames does; the stage mirrors foe art, and the
 * wide frames (attack, cast) stand on the box's right edge so, mirrored, the body stays put and the reach runs left. */
export function FoeSprite({ type, pose, cast, down, boss, name }: { type?: string; pose: Act; cast?: boolean; down?: boolean; boss?: boolean; name: string }) {
  const play = foePlay(type, pose, cast, down)!, key = play.src.join('|');
  const [i, setI] = useState(0);
  useEffect(() => {
    setI(0);
    const n = play.src.length;
    if (n < 2 || (play.loop && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    let k = 0;
    const t = window.setInterval(() => { k++; if (!play.loop && k >= n - 1) { setI(n - 1); window.clearInterval(t); } else setI(k % n); }, play.ms);
    return () => window.clearInterval(t);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const shown = play.src[Math.min(i, play.src.length - 1)];
  return <span className="spr fspr" style={{ ['--k' as string]: V3_K * 1.5 * (boss ? 1.3 : 1) }}>
    {foeFrames(type).map(s => <img key={s} className={`cell${/-(attack|cast)\.webp$/.test(s) ? ' fw' : ''}`} src={s} alt={s === shown ? name : ''} style={s === shown ? undefined : { visibility: 'hidden' }} />)}
  </span>;
}

/** Every frame a unit can show, fetched and decoded once and kept (the stage swaps a merc's pose to frames it has not shown yet, a hurt
 * or a wind-up; an image not yet loaded draws nothing, so the merc blinked out for a moment). */
const KEPT = new Map<string, HTMLImageElement>();
export function preloadArt(srcs: (string | null | undefined)[]): void {
  for (const src of srcs) {
    if (!src || KEPT.has(src)) continue;
    const img = new Image(); img.src = src; img.decode?.().catch(() => {}); KEPT.set(src, img);
  }
}
const STAGE_ACTS: Act[] = ['idle', 'walk', 'attack', 'hurt', 'celebrate', 'work', 'serious', 'leisure', 'rest'];
/** Every distinct frame file of a unit with v2 or v3 art (empty without). */
const unitFrames = (m: Merc | undefined): string[] => [...new Set(STAGE_ACTS.flatMap(a => mercPlay(m, a)?.src ?? []))];
export function preloadUnit(m: Merc | undefined): void {
  if (!m) return;
  preloadArt(STAGE_ACTS.flatMap(a => mercPlay(m, a)?.src ?? [mercImg(m, stillPose(a))]));
  preloadArt((['neutral', 'happy', 'serious', 'shocked'] as Mood[]).map(md => mercFace(m, md)));
}

/** D-0565 to D-0567: a v2 unit's frames for one act (look.ts mercPlay), all loaded and stacked so a swap never flickers; a loop
 * cycles them, a one-shot (the attack) steps through once and holds the last. Reduced motion holds the first frame of a loop. `fx`:
 * the unit whose sprite effects draw over the shown frame (SpriteFx, D-1103 point 1205). */
export function Frames({ play, alt, className = 'cell', all, fx }: { play: { src: string[]; ms: number; loop: boolean }; alt: string; className?: string; all?: string[]; fx?: Merc }) {
  const [i, setI] = useState(0), key = play.src.join('|');
  useEffect(() => {
    setI(0);
    const n = play.src.length;
    if (n < 2 || (play.loop && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    let k = 0;
    const t = window.setInterval(() => { k++; if (!play.loop && k >= n - 1) { setI(n - 1); window.clearInterval(t); } else setI(k % n); }, play.ms);
    return () => window.clearInterval(t);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  // `all` (the stage): every frame of the unit stays mounted and only the shown one is visible, so a pose change never waits on a load
  const shown = play.src[Math.min(i, play.src.length - 1)];
  return <>{(all ?? play.src).map(s => <img key={s} className={`${className} ${frameClass(s)}`} src={s} alt={s === shown ? alt : ''} style={s === shown ? undefined : { visibility: 'hidden' }} />)}{fx && <SpriteFx m={fx} />}</>;
}

export function HpBar({ hp, max, foe }: { hp: number; max: number; foe?: boolean }) {
  const w = max > 0 ? Math.max(0, Math.min(100, (100 * hp) / max)) : 0;
  return <div className={`hpb${foe ? ' foe' : ''}`} role="img" {...tip(['HP', `${Math.round(hp)} / ${max}`])}><i style={{ width: `${w}%` }} /></div>;
}

/** A button for one listed choice; disabled (with a reason) when the engine did not list it. Its tip (kit/tip.ts): `title`, else the
 * choice's label when the button shows other words; disabled, the reason. A tip that would repeat the button's own text is left out. */
export function ChoiceBtn({ c, send, kind, children, why, title, more }: { c: Choice | undefined; send: Send; kind?: string; children?: ReactNode; why?: string; title?: string; more?: TipLines }) {
  const shown = children ?? c?.label ?? why;
  const line = c ? (title ?? c.label) : why;
  return (
    <button type="button" className={`btn${kind ? ' ' + kind : ''}`} disabled={!c} {...tip([line !== shown && line, ...(more ?? [])], { named: true })} onClick={() => c && send(c)}>
      {shown}
    </button>
  );
}

/** Every choice of the open screen as buttons, grouped (the stub screens' body, and a full-parity fallback). */
export function ChoiceList({ cs, send, skip = [] }: { cs: Choice[]; send: Send; skip?: string[] }) {
  const groups = new Map<string, Choice[]>();
  for (const c of cs) if (!skip.includes(c.id)) { const g = c.group ?? 'actions'; groups.set(g, [...(groups.get(g) ?? []), c]); }
  if (!groups.size) return <p className="note">Nothing to do here right now.</p>;
  return (
    <div className="clist">
      {[...groups].map(([g, list]) => (
        <div key={g} className="cgroup">
          <span className="uh">{g}</span>
          <div className="row">{list.map(c => <button key={c.id} type="button" className="btn small" onClick={() => send(c)} {...tip([`[${c.id}]`], { named: true })}>{c.label}</button>)}</div>
        </div>
      ))}
    </div>
  );
}
