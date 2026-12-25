// D-1211, D-1215, D-1216 (docs/design/unit-art.md sections 2-3): the merc card's own-look parts. The player's edits (name, height,
// archetype, lore: stored as typed, no AI call; free text, so outside choices like a building theme), the height and trade chips, the
// look the last kept redraw wrote, and the two redraw buttons (D-1103 point 915: Redraw look and splash, Redraw poses and sprites) with
// their progress and the new art waiting beside the old (Keep new / Keep old). Only the redraw buttons call the AI (web/redraw.ts).

import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { BarkOn, Choice, EarnedEpithet, EditField, GameState, LookEdits, Merc } from '../../engine/types';
import { P, ARCHETYPES, ABILITY_NAME_MAX, BIO_MAX, LORE_MAX, lookMax, NAME_MAX, SAY_LINES, SAY_MAX, SHOWN_MAX, TEMPERAMENTS, archetypeName, archetypeShown, artTable, bodyTypesFor, dispositionOf, greetingOf, voiceExamples } from '../../engine/index';
import { bodyShown } from '../../engine/data';
import { BACKGROUNDS } from '../../engine/data';
import { artBase, mercImg, spriteBase } from '../look';
import { ChoiceBtn, Sprite, type Send } from '../ui';
import { Chip, Gauge, IconBtn, Modal, portal, tip, useOverlay } from '../kit';
import { SkillIcon } from '../SkillIcon';
import { bindRedraw, canRedraw, startRedraw, useArtReady, useRedraw } from '../redraw';
import { setBaseOf } from '../../unitart/input';
import { LOOK_ROWS, POSE_ROWS, lookText, poseText } from '../../unitart/edits';

type Field = EditField;
const skinOf = (m: Merc, kind: string): string => m.traits.find(t => t.kind === kind)?.skin ?? '';
/** D-1103 point 1002: the pickers' lists (body type: its race and gender's; background: all). */
const PICKS: Partial<Record<string, (m: Merc) => string[]>> = { body: bodyTypesFor, background: () => Object.keys(BACKGROUNDS).sort(), disposition: () => [...TEMPERAMENTS], // disposition: D-1103 point 1141
  voice: m => (m.thrall ? [...TEMPERAMENTS] : archetypesFor(traitOf(m, 'gender')).map(a => a.name)) }; // voice: point 1259; a thrall's: any disposition's set (point 1402)
const SHOWN: Partial<Record<string, string>> = { backgroundShown: 'background', styleShown: 'style' };
/** D-1103 points 1044, 1083: the written look's lines (an empty one goes back to the drawn text). */
const LOOK_FIELD = new Set<string>([...LOOK_ROWS.map(r => r.field), ...POSE_ROWS.map(r => r.field)]); // point 1258: and the sprite pose lines
/** D-1103 point 1259: the flavor lines (stored as typed; empty goes back to the stock text); the lists take one line each. */
const BARK_FIELD: Record<BarkOn, 'barkJob' | 'barkQuest' | 'barkGift'> = { job: 'barkJob', quest: 'barkQuest', gift: 'barkGift' };
const LIST_FIELD = new Set<string>(['speechExamples', 'barkJob', 'barkQuest', 'barkGift']);
const FLAVOR_FIELD = new Set<string>([...LIST_FIELD, 'speech', 'persona', 'voice', 'greeting']);
const traitOf = (m: Merc, kind: string): string => m.traits.find(t => t.kind === kind)?.name ?? '';
const cap = (x: string): string => x.charAt(0).toUpperCase() + x.slice(1);
/** The archetypes a unit may take (its gender's or any), as the unit names them (the gendered word where there is one). */
const archetypesFor = (gender: string): { name: string; shown: string }[] => ARCHETYPES
  .filter(a => a.gender === 'any' || a.gender === gender)
  .map(a => ({ name: a.name, shown: cap(archetypeShown(((gender === 'man' || gender === 'woman') && a.words?.[gender]) || a.name)) })) // point 1142: the plain name
  .sort((a, b) => a.shown.localeCompare(b.shown));

/** What a field holds now, as its editor starts. */
function current(m: Merc, field: Field): string {
  if (field === 'name') return m.name;
  if (field === 'ability') return (m.battle[0] ?? m.improvised)?.name ?? '';
  if (field === 'height') return m.heightCm != null ? String(m.heightCm) : '';
  if (field === 'lore') return m.lore ?? '';
  if (field === 'bio') return m.backstory ?? '';
  if (field === 'title') return m.title ?? '';
  if (field === 'body') return traitOf(m, 'build');
  if (field === 'background') return traitOf(m, 'background');
  if (field === 'disposition') return dispositionOf(m);
  if (field === 'speechExamples') return voiceExamples(m).join('\n'); // point 1259
  if (field === 'speech' || field === 'persona' || field === 'greeting') return m[field] ?? '';
  if (field === 'voice') return m.thrall ? m.thrallVoice ?? dispositionOf(m) : archetypeName(m.voice ?? m.archetypes?.[0] ?? '') ?? '';
  if (field === 'barkJob' || field === 'barkQuest' || field === 'barkGift') return (m.barks?.[field === 'barkJob' ? 'job' : field === 'barkQuest' ? 'quest' : 'gift'] ?? []).join('\n');
  if (field === 'backgroundShown' || field === 'styleShown') return skinOf(m, SHOWN[field]!);
  return (m.archetypes ?? []).map(a => archetypeName(a) ?? '').filter(Boolean).join(', ');
}

/**
 * A pencil beside a fact; pressed, an inline editor in its place: Enter or ✓ sends the edit, Esc or ✕ closes. The height takes a
 * whole cm in the race's range (the engine clamps); the archetype one or two from the list; the lore up to LORE_MAX letters.
 */
export function Edit({ m, field, send, what, children, initial }: { m: Merc; field: Field; send: Send; what: string; children: ReactNode; initial?: string }) {
  const [open, setOpen] = useState(false), [v, setV] = useState('');
  const t = field === 'height' ? artTable(traitOf(m, 'race'), traitOf(m, 'gender')) : undefined;
  const start = (): void => { setV(initial ?? current(m, field)); setOpen(true); };
  const ok = field === 'lore' || LOOK_FIELD.has(field) || FLAVOR_FIELD.has(field) || !!SHOWN[field] || (field === 'archetype' ? !!v.split(',')[0]?.trim() : !!v.trim()); // an empty lore clears it
  const save = (): void => {
    if (!ok) return;
    send({ id: 'edit', label: `Change ${what}`, cmd: { t: 'edit', merc: m.id, field, value: v } });
    setOpen(false);
  };
  const long = LOOK_FIELD.has(field) || field === 'lore' || field === 'bio' || (FLAVOR_FIELD.has(field) && field !== 'voice'); // the long text fields (point 1090; the flavor lines, point 1259)
  const keys = (e: React.KeyboardEvent): void => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); save(); } else if (e.key === 'Escape') setOpen(false); };
  if (!open) return <span className="mc-ed">{children}<span data-testid={`edit-${field}`}><IconBtn icon="✏️" size="sm" tip={[`Change ${what}`, 'no AI: stored as you type it']} onClick={start} /></span></span>;
  let input: ReactNode;
  if (field === 'archetype') {
    const list = archetypesFor(traitOf(m, 'gender')), [a = '', b = ''] = v.split(',').map(x => x.trim());
    const pick = (i: 0 | 1, x: string): void => setV([i === 0 ? x : a, i === 1 ? x : b].filter(Boolean).join(', '));
    input = <>
      <select className="txt" aria-label="Archetype" value={a} autoFocus onKeyDown={keys} onChange={e => pick(0, e.target.value)}>
        {!a && <option value="">Pick one</option>}{list.map(x => <option key={x.name} value={x.name}>{x.shown}</option>)}
      </select>
      <select className="txt" aria-label="Second archetype" value={b} onKeyDown={keys} onChange={e => pick(1, e.target.value)}>
        <option value="">No second</option>{list.filter(x => x.name !== a).map(x => <option key={x.name} value={x.name}>{x.shown}</option>)}
      </select>
    </>;
  } else if (PICKS[field]) {
    const list = PICKS[field]!(m);
    input = <select className="txt" aria-label={cap(what)} value={v} autoFocus onKeyDown={keys} onChange={e => setV(e.target.value)}>
      {!list.includes(v) && <option value="">Pick one</option>}{list.map(x => <option key={x} value={x}>{field === 'body' ? bodyShown(x) : field === 'voice' ? cap(archetypeShown(x)) : x}</option>)}
    </select>;
  } else if (long) { // D-1103 point 1090 (the designer: "pls fix the textboxes when i edit the look, theyre really small"): a full-width box that grows with the text
    input = <textarea className="txt mc-edbox" autoFocus aria-label={cap(what)} value={v} onKeyDown={keys} onChange={e => setV(e.target.value)}
      rows={Math.min(14, Math.max(5, Math.ceil(v.length / 80) + 2))} maxLength={LOOK_FIELD.has(field) ? lookMax(field) : LIST_FIELD.has(field) ? (SAY_MAX + 1) * SAY_LINES : FLAVOR_FIELD.has(field) ? SAY_MAX : field === 'bio' ? BIO_MAX : LORE_MAX}
      placeholder={field === 'lore' ? 'what the next redraw should show, e.g. a scar over one eye, red hair' : LOOK_FIELD.has(field) ? 'empty: back to the drawn text'
        : LIST_FIELD.has(field) ? `one line each, up to ${SAY_LINES}; empty: the stock lines` : FLAVOR_FIELD.has(field) ? 'empty: none, or the stock line' : undefined} />;
  } else {
    input = <input className="txt" autoFocus aria-label={cap(what)} value={v} onKeyDown={keys} onChange={e => setV(e.target.value)}
      {...(field === 'height' ? { type: 'number', min: t?.minCm, max: t?.maxCm, step: 1 } : { maxLength: field === 'name' ? NAME_MAX : field === 'ability' ? ABILITY_NAME_MAX : SHOWN[field] ? SHOWN_MAX : LOOK_FIELD.has(field) ? lookMax(field) : LORE_MAX })}
      placeholder={String(field) === 'lore' ? 'what the next redraw should show, e.g. a scar over one eye, red hair' : LOOK_FIELD.has(field) ? 'empty: back to the drawn text' : SHOWN[field] ? traitOf(m, SHOWN[field]!) : undefined} />;
  }
  if (long) return ( // point 1090: the long fields edit in a window with room to read and write (the card's column is narrow)
    <span className="mc-ed">{children}
      <Modal open onClose={() => setOpen(false)} title={`Change ${what}`} icon="✏️" wide testid={`editing-${field}`}>
        <div className="mc-edwin">
          {input}
          <span className="mc-edacts"><small className="note">Enter saves · Shift+Enter a new line{LIST_FIELD.has(field) ? ' (one line each)' : ''} · Esc cancels</small>
            <button type="button" className="btn small" onClick={() => setOpen(false)}>✕ Cancel</button>
            <button type="button" className="btn small go" data-testid="edit-save" disabled={!ok} onClick={save}>✓ Save</button></span>
        </div>
      </Modal>
    </span>
  );
  return (
    <span className={`mc-ed open${long ? ' long' : ''}`} data-testid={`editing-${field}`}>
      {input}{field === 'height' && <small className="note">{t ? `cm (${t.minCm} to ${t.maxCm})` : 'cm'}</small>}
      <IconBtn icon="✓" size="sm" kind="go" tip={['Save']} onClick={ok ? save : undefined} why="Type something first" />
      <IconBtn icon="✕" size="sm" tip={['Cancel']} onClick={() => setOpen(false)} />
    </span>
  );
}

/** The height (editable) and the trade the work pose shows (D-1211, fixed): two chips beside the who icons. */
export function SizeChips({ m, send }: { m: Merc; send?: Send }) {
  const t = artTable(traitOf(m, 'race'), traitOf(m, 'gender'));
  const h = m.heightCm != null && <Chip size="sm" icon="📏" text={`${m.heightCm} cm`} tip={['Height', t ? `their people stand ${t.minCm} to ${t.maxCm} cm` : null, 'Tall and Short follow it']} />;
  return <>
    {h && (send ? <Edit m={m} field="height" send={send} what="height">{h}</Edit> : h)}
    {m.job && <Chip size="sm" icon={<SkillIcon skill={m.job} />} text={`Trade: ${m.job}`} tip={['Trade', `${m.job}: what they are drawn working at`]} />}
  </>;
}

/** The archetype line and the lore line under the bio, each with its pencil (the bio itself is never rewritten, D-1216). */
export function WhoLines({ m, send }: { m: Merc; send: Send }) {
  const arch = (m.archetypes ?? []).map(a => cap(archetypeShown(a))).join(', '); // point 1142: the plain name
  const bg = m.traits.find(t => t.kind === 'background'), st = m.traits.find(t => t.kind === 'style');
  return <>
    {m.traits.some(t => t.kind === 'avatar') && <p className="mc-line" data-testid="merc-title"><span aria-hidden="true">👑</span> <Edit m={m} field="title" send={send} what="title">
      <span {...tip(['Title', 'your avatar: what the company calls you'])}>Title: {m.title || 'none'}</span></Edit></p>}
    <p className="mc-line" data-testid="merc-archetype"><span aria-hidden="true">🎭</span> <Edit m={m} field="archetype" send={send} what="archetype">
      <span {...tip(['Archetype', 'steers how the next redraw dresses and poses them'])}>Archetype: {arch || 'none'}</span></Edit></p>
    {/* D-1103 point 1002: the body type, the background and what it is shown as, the style's shown-as: each with its pencil */}
    {/* D-1103 point 1141: a thrall's (or captive's) disposition, the thrall table's temperament: the AI's lines and the redraw read it */}
    {(m.thrall || m.captive) && <p className="mc-line" data-testid="merc-disposition"><span aria-hidden="true">⛓</span> <Edit m={m} field="disposition" send={send} what="disposition">
      <span {...tip(['Disposition', 'how they bear being held: their lines and the next redraw follow it'])}>Disposition: {dispositionOf(m) || 'none'}</span></Edit></p>}
    {m.traits.some(t => t.kind === 'build') && <p className="mc-line" data-testid="merc-body"><span aria-hidden="true">🧍</span> <Edit m={m} field="body" send={send} what="body type">
      <span {...tip(['Body type', 'how they are drawn: the next redraw draws it; no effect on skills'])}>Body type: {bodyShown(traitOf(m, 'build'))}</span></Edit></p>}
    {bg && <p className="mc-line" data-testid="merc-background"><span aria-hidden="true">🧳</span> <Edit m={m} field="background" send={send} what="background">
      <span {...tip(['Background', 'skewed their skills when recruited; changing it re-deals nothing'])}>Background: {bg.name}</span></Edit>
      {' '}<Edit m={m} field="backgroundShown" send={send} what="what the background is shown as"><span className="note">shown as {bg.skin ?? bg.name}</span></Edit></p>}
    {st && <p className="mc-line" data-testid="merc-style"><span aria-hidden="true">⚔️</span> Style: {st.name}
      {' '}<Edit m={m} field="styleShown" send={send} what="what the style is shown as"><span className="note">shown as {st.skin ?? st.name}</span></Edit></p>}
    <p className="mc-line" data-testid="merc-lore"><span aria-hidden="true">🎨</span> <Edit m={m} field="lore" send={send} what="image generation instructions">
      {m.lore ? <span className="mc-lore">Image generation instructions: {m.lore}</span> : <span className="note">Add image generation instructions</span>}</Edit></p>
  </>;
}

/** D-1103 point 1044: shared arts' written looks, asked of the art server once a page (null: none, or the server is off). */
const SET_LOOKS = new Map<string, LookEdits | null>();
/** The written look its art was drawn from, every line the splash reads (point 1083): its own kept redraw's spec, else its shared art's
 *  (the server reads that art's spec). */
function useDrawnLook(m: Merc): LookEdits | null {
  const base = m.artSet || m.thrall || m.captive ? null : setBaseOf(m), [, bump] = useState(0);
  useEffect(() => {
    if (!base || SET_LOOKS.has(base)) return;
    SET_LOOKS.set(base, null);
    void fetch(`/ai/art/look?set=${encodeURIComponent(base)}`).then(r => (r.ok ? r.json() as Promise<LookEdits> : null)).catch(() => null)
      .then(j => { SET_LOOKS.set(base, j); bump(x => x + 1); });
  }, [base]);
  const own = m.artSet && m.look?.spec ? lookText(m.look.spec) : null;
  if (own?.body && own.face) return { ...own, ...poseText(m.look!.spec) }; // point 1258: and the sprite pose lines
  return base ? SET_LOOKS.get(base) ?? null : null;
}

/** The look its art was drawn from: what the last kept redraw wrote (D-1211: family and colours), then "Edit the look", a fold with every
 *  line the splash is drawn from (D-1103 points 1044, 1083), each the player may rewrite; the next Splash (or Sprites) redraw draws it. */
export function LookLine({ m, send }: { m: Merc; send?: Send }) {
  const l = m.look?.look, drawn = useDrawnLook(m), edits = m.lookEdits ?? {};
  const rowsOf = <R extends { key: keyof LookEdits }>(list: readonly R[]) => list.flatMap(r => { const text = edits[r.key] ?? drawn?.[r.key]; return text || (drawn && r.key !== 'animal' && r.key !== 'tail') ? [{ ...r, text: text ?? '', edited: edits[r.key] != null }] : []; });
  const rows = rowsOf(LOOK_ROWS), poses = rowsOf(POSE_ROWS); // point 1258: the sprite pose lines, a fold of their own
  const nEdited = rows.filter(r => r.edited).length, nPosed = poses.filter(r => r.edited).length;
  if (!l && !rows.length) return null;
  return (
    <div className="mc-look" data-testid="merc-look">
      {l && <><span><b>Look</b> {l.look}</span>
      <span className="mc-swatches">{l.colours.map(c => <span key={c.name + c.hex} className="mc-sw"><i style={{ background: c.hex || 'transparent' }} aria-hidden="true" />{c.name}</span>)}</span></>}
      {rows.length > 0 && <details className="mc-lookedit" data-testid="look-edit" open={nEdited > 0 || undefined}>
        <summary>✏️ Edit the look <small className="note">{rows.length} lines the splash is drawn from{nEdited ? ` · ${nEdited} edited: Redraw splash only draws them` : ''}</small></summary>
        <dl className="mc-lookrows">
          {rows.map(r => {
            const body = <span>{r.text || <i className="note">none</i>}{r.edited && <small className="note" data-testid="look-edited"> (edited)</small>}</span>;
            return <div key={r.key} className="mc-lookrow" data-testid={`look-${r.key}`}><dt>{r.label}</dt>
              <dd>{send ? <Edit m={m} field={r.field} send={send} what={`the art's ${r.label.toLowerCase()}`} initial={r.text}>{body}</Edit> : body}</dd></div>;
          })}
        </dl>
      </details>}
      {/* D-1103 point 1258 (the designer: "make pose generation work like splash: thers an "pose only" button and you can edit the poses") */}
      {poses.length > 0 && <details className="mc-lookedit" data-testid="pose-edit" open={nPosed > 0 || undefined}>
        <summary>✏️ Edit the poses <small className="note">{poses.length} lines the sprites are drawn from{nPosed ? ` · ${nPosed} edited: Redraw sprites only draws them` : ''}</small></summary>
        <dl className="mc-lookrows">
          {poses.map(r => {
            const body = <span>{r.text || <i className="note">none yet: Pose only writes it</i>}{r.edited && <small className="note" data-testid="look-edited"> (edited)</small>}</span>;
            return <div key={r.key} className="mc-lookrow" data-testid={`pose-${r.key}`}><dt>{r.label}</dt>
              <dd>{send ? <Edit m={m} field={r.field} send={send} what={`the ${r.label.toLowerCase()} pose`} initial={r.text}>{body}</Edit> : body}</dd></div>;
          })}
        </dl>
      </details>}
    </div>
  );
}

/** D-1103 point 1259 (the designer: "also make everything flavor about merc and thralls editalbe. in particular speech samples"): the
 *  unit's voice, each line with its pencil (stored as typed, no AI call): the speech samples first, then its way of speaking, the persona,
 *  and for a merc (D-0613: a thrall or captive greets no one and has no job lines) its voice set, greeting and the lines it says when
 *  given a job, sent on a quest or given a relic. An empty edit goes back to the stock text. */
export function VoiceLines({ s, m, send }: { s: GameState; m: Merc; send: Send }) {
  const say = voiceExamples(m), held = !!(m.thrall || m.captive), mute = !!m.captive, greet = greetingOf(s, m); // D-1103 point 1388: a thrall's greeting and lines edit as a merc's; a captive has none
  const row = (id: string, icon: string, label: string, text: ReactNode, field: EditField, what: string, why: string) =>
    <p className="mc-line" data-testid={`merc-${id}`}><span aria-hidden="true">{icon}</span> <Edit m={m} field={field} send={send} what={what}><span {...tip([label, why])}>{label}: {text}</span></Edit></p>;
  const BARK: [BarkOn, string][] = [['job', 'Given a job'], ['quest', 'Sent on a quest'], ['gift', 'Given a relic']];
  const voice = archetypeName(m.voice ?? m.archetypes?.[0] ?? '');
  return <>
    {row('speech-samples', '💬', 'Speech samples', say.length ? say.map(x => `“${x}”`).join(' · ') : <span className="note">none: a stock line</span>, 'speechExamples', 'speech samples',
      'how they talk: the AI writes their lines in this voice; the first is the card\'s line')}
    <details className="mc-lookedit" data-testid="voice-edit">
      <summary>🗣️ Voice and lines <small className="note">{mute ? 'how they speak, their persona' : 'how they speak, their persona, greeting and lines'}</small></summary>
      {row('speech-tone', '🎙️', 'Way of speaking', m.speech || <span className="note">plain</span>, 'speech', 'way of speaking', 'a tone, then a habit after a semicolon: the AI\'s lines follow it')}
      {row('persona', '🎭', 'Persona', m.persona || <span className="note">none</span>, 'persona', 'persona', 'who they are in a few words: the AI reads it')}
      {!held && voice && row('voice', '🔊', 'Voice', cap(archetypeShown(voice)), 'voice', 'voice', 'the archetype whose voice clips they speak with')}
      {m.thrall && row('voice', '🔊', 'Voice', m.thrallVoice ? m.thrallVoice : <>{dispositionOf(m)} <span className="note">(its disposition's)</span></>, 'voice', 'voice', 'the disposition whose voice clips they speak with; it stays when the disposition changes')}
      {!mute && row('greeting', '👋', 'Greeting', m.greeting ? `“${m.greeting}”` : greet ? <>“{greet}” <span className="note">(stock)</span></> : <span className="note">stock</span>, 'greeting', 'greeting', 'their first words to you')}
      {!mute && BARK.map(([on, label]) => { const xs = m.barks?.[on]?.filter(Boolean) ?? [];
        return <span key={on}>{row(`bark-${on}`, '💭', label, xs.length ? xs.map(x => `“${x}”`).join(' · ') : <span className="note">the stock lines</span>, BARK_FIELD[on], `lines when ${label.toLowerCase()}`, 'one of these is said as it happens')}</span>; })}
    </details>
  </>;
}

/** Point 922: the pictures a redraw makes, as the compare view names them: the splash, then every sprite frame (the files' order). */
const FRAMES: [string, string][] = [['idle', 'Idle'], ['idle-b', 'Idle 2'], ['walk', 'Walk'], ['walk-b', 'Walk 2'], ['work', 'Work'], ['work-b', 'Work 2'],
  ['rest', 'Rest'], ['rest-b', 'Rest 2'], ['leisure', 'Leisure'], ['serious', 'Angry'], ['sad', 'Sad'], ['talk', 'Talk'], ['celebrate', 'Celebrate'], ['hurt', 'Surprised'], ['windup', 'Wind-up'], ['attack', 'Attack']];
const LOOKS: [string, string][] = [['splash', 'Splash'], ...FRAMES];
const pic = (m: Merc, f: string): string | null => { const b = f === 'splash' ? artBase(m) : spriteBase(m); return b ? `${b}-${f}.webp` : null; }; // point 1242: a splash-only set's frames are the shared ones
const hideBroken = (e: React.SyntheticEvent<HTMLImageElement>): void => { e.currentTarget.style.visibility = 'hidden'; }; // older art lacks some frames

/** Point 922, the designer: "also need to be able to preview / zoom on the new sprites before you decide to keep or not": one picture
 *  large, the current beside the new; the tabs (or ← →) step through the splash and every frame. Esc, × or the backdrop close it. */
function ArtZoom({ m, newM, at, setAt, onClose }: { m: Merc; newM: Merc; at: string; setAt: (f: string) => void; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  useOverlay(true, onClose, box, true);
  const i = Math.max(0, LOOKS.findIndex(x => x[0] === at)), label = LOOKS[i]![1];
  useEffect(() => {
    const k = (e: KeyboardEvent): void => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault(); setAt(LOOKS[(i + (e.key === 'ArrowRight' ? 1 : LOOKS.length - 1)) % LOOKS.length]![0]);
    };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [i, setAt]);
  return portal(
    <div className="k-layer k-modal-layer sz-layer">
      <div className="k-backdrop sz-backdrop" onClick={onClose} aria-hidden="true" />
      <div ref={box} className="az" role="dialog" aria-modal="true" aria-label={`${m.name}: the new art beside the current`} tabIndex={-1} data-testid="art-zoom" data-frame={at}>
        <button type="button" className="k-ibtn sm k-plain k-x sz-x" aria-label="Close" {...tip(['Close', 'Esc'], { named: true })} onClick={onClose}><span className="k-ic" aria-hidden="true">×</span></button>
        <h3 className="az-title">{m.name}: {label} <small className="note">← → for the next</small></h3>
        <div className={`az-pair${at === 'attack' ? ' wide' : ''}${at === 'splash' ? ' az-splash' : ''}`}>
          <figure><img key={`o-${at}`} src={pic(m, at) ?? ''} alt={`${m.name}, current ${label}`} onError={hideBroken} /><figcaption>Now</figcaption></figure>
          <figure><img key={`n-${at}`} src={pic(newM, at) ?? ''} alt={`${m.name}, new ${label}`} data-testid="art-zoom-new" onError={hideBroken} /><figcaption>New</figcaption></figure>
        </div>
        <div className="az-tabs" role="tablist">
          {LOOKS.map(([f, l]) => <button key={f} type="button" role="tab" aria-selected={f === at} className={`btn small${f === at ? ' on' : ''}`} onClick={() => setAt(f)}>{l}</button>)}
        </div>
      </div>
    </div>,
  );
}

/**
 * The art column's own-look part: the unit's idle figure at its shown height (a height edit resizes it at once); for a merc or a thrall
 * (D-1103 point 1055; not a captive, D-0911), the redraw buttons with their progress; and new art waiting: the old and new splash side by side, the new figure
 * beside the old, the check line, Keep new / Keep old (the listed artKeep choices).
 */
export function ArtPanel({ s, cs, send, m }: { s: GameState; cs: Choice[]; send: Send; m: Merc }) {
  const job = useRedraw(m.id), ready = useArtReady(), can = !m.captive, /* D-1103 point 1055: a thrall redraws as a merc does; a captive keeps its art */ pose = canRedraw(m, 'sprites');
  useEffect(() => bindRedraw(m.id, s.week, send));
  const nw = m.artNew, newM: Merc | undefined = nw ? { ...m, artSet: nw.art } : undefined;
  const [zoom, setZoom] = useState<string | null>(null);
  const keepNew = cs.find(c => c.cmd.t === 'artKeep' && c.cmd.merc === m.id && c.cmd.keep === 'new'), keepOld = cs.find(c => c.cmd.t === 'artKeep' && c.cmd.merc === m.id && c.cmd.keep === 'old');
  if (!mercImg(m, 'idle') && !can) return null;
  return (
    <div className="mc-redraw" data-testid="art-panel">
      {nw && newM && <div className="mc-new" data-testid="art-new">
        <b>New art is ready</b>
        <div className="mc-pair">
          <figure><button type="button" className="mc-zoomable" {...tip(['Current splash', 'click: see it large'])} onClick={() => setZoom('splash')}><img src={mercImg(m, 'splash')!} alt={`${m.name}, current splash`} /></button><figcaption>Now</figcaption></figure>
          <figure><button type="button" className="mc-zoomable" {...tip(['New splash', 'click: see it large'])} onClick={() => setZoom('splash')}><img src={mercImg(newM, 'splash')!} alt={`${m.name}, new splash`} data-testid="art-new-splash" /></button><figcaption>New</figcaption></figure>
        </div>
        <div className="mc-frames" data-testid="art-new-frames" aria-label="The new sprites">
          {FRAMES.map(([f, l]) => <button key={f} type="button" className={`mc-frame${f === 'attack' ? ' wide' : ''}`} data-frame={f} {...tip([`New ${l}`, 'click: see it large, the current beside it'])} onClick={() => setZoom(f)}>
            <img src={pic(newM, f) ?? ''} alt={`${m.name}, new ${l}`} onError={hideBroken} />
          </button>)}
        </div>
        {zoom && <ArtZoom m={m} newM={newM} at={zoom} setAt={setZoom} onClose={() => setZoom(null)} />}
        {!nw.art.checks.ok && <p className="warnline small" data-testid="art-checks" {...tip(['What the checks found', ...nw.art.checks.flags])}>Some frames may be cut off; you can redraw again</p>}
        <span className="row">
          <ChoiceBtn c={keepNew} send={send} kind="small go">Keep new</ChoiceBtn>
          <ChoiceBtn c={keepOld} send={send} kind="small">Keep old</ChoiceBtn>
        </span>
      </div>}
      <div className="mc-figs">
        {mercImg(m, 'idle') && <figure className="mc-fig"><Sprite m={m} pose="idle" name={m.name} />{nw && <figcaption>Now</figcaption>}</figure>}
        {newM && <figure className="mc-fig"><Sprite m={newM} pose="idle" name={`${m.name}, new`} /><figcaption>New</figcaption></figure>}
      </div>
      {can && m.artSet && !nw && !m.artSet.checks.ok && <p className="note small">Some frames may be cut off; you can redraw again</p>}
      {can && !nw && (job  // new art waiting: pick Keep new or Keep old first, then redraw (a second redraw would overwrite the unkept one)
        ? <div className="mc-job" data-testid="redraw-progress">
            <Gauge tone="xp" value={job.step} max={Math.max(1, job.of)} tip={['Redrawing', 'about 2 minutes; you can leave this card']} />
            <small>{job.step ? `Step ${job.step} of ${job.of}: ${job.label}` : 'Starting the redraw'}</small>
          </div>
        : <div className="mc-job">
            <span className="row">
              <button type="button" className="btn small" data-testid="redraw-look" disabled={ready !== true}
                {...tip(['Redraw look and splash', 'a new look, outfit and colours: the splash and faces; the sprites stay (Redraw poses and sprites draws them from the splash)', 'keeps who they are; you pick the old or the new after'])}
                onClick={() => void startRedraw(m, s.week, send, 'look')}>🎨 Redraw look and splash</button>
              <button type="button" className="btn small" data-testid="redraw-lookonly" disabled={ready !== true || !canRedraw(m, 'lookonly')}
                {...tip(['Look only', 'writes a new look (concept, outfit, colours, pose, faces) into Edit the look, no picture yet', 'edit any line, then Redraw splash only draws it; the art stays'])}
                onClick={() => void startRedraw(m, s.week, send, 'lookonly')}>📝 Look only</button>
              <button type="button" className="btn small" data-testid="redraw-splash" disabled={ready !== true || !canRedraw(m, 'splash')}
                {...tip(['Redraw splash only', 'the splash and faces again from the written look in Edit the look as it reads now, your edits included', 'no new look; the sprites stay; you pick the old or the new after'])}
                onClick={() => void startRedraw(m, s.week, send, 'splash')}>🖼️ Redraw splash only</button>
            </span>
            {/* D-1103 point 1258 (the designer: "make pose generation work like splash: thers an "pose only" button and you can edit the poses"):
                the poses' row as the look's: write and draw, write only (into Edit the poses), draw only (from those lines) */}
            <span className="row">
              <button type="button" className="btn small" data-testid="redraw-sprites" disabled={ready !== true || !pose}
                {...tip(['Redraw poses and sprites', 'new poses on the same look: the sprites are drawn again from the current splash, which stays', 'you pick the old or the new after'])}
                onClick={() => void startRedraw(m, s.week, send, 'sprites')}>🏃 Redraw poses and sprites</button>
              <button type="button" className="btn small" data-testid="redraw-poseonly" disabled={ready !== true || !canRedraw(m, 'poseonly')}
                {...tip(['Pose only', 'writes new poses (idle, rest, work, talk, attack...) into Edit the poses, no picture yet', 'edit any line, then Redraw sprites only draws them; the art stays'])}
                onClick={() => void startRedraw(m, s.week, send, 'poseonly')}>📝 Pose only</button>
              <button type="button" className="btn small" data-testid="redraw-sheet" disabled={ready !== true || !canRedraw(m, 'sheet')}
                {...tip(['Redraw sprites only', 'the sprites again from the current splash and the poses in Edit the poses as they read now, your edits included', 'no new poses; the splash stays; you pick the old or the new after'])}
                onClick={() => void startRedraw(m, s.week, send, 'sheet')}>🖼️ Redraw sprites only</button>
            </span>
            {m.artSet?.splashOnly && <small className="note" data-testid="art-splash-only">Its own sprites are not drawn yet: it shows the shared ones until Redraw poses and sprites</small>}
            <small className="note">{ready === false ? 'Art drawing is off: no AI key or tools'
              : pose ? 'At the default art AI · Look and splash, Splash only: about $0.055 · Poses and sprites, Sprites only: about $0.07 · Look only, Pose only: no picture · a few minutes each'
                : 'At the default art AI · Look and splash first: about $0.055 · then Poses and sprites from that splash: about $0.07 · a few minutes each'}</small>
          </div>)}
    </div>
  );
}
