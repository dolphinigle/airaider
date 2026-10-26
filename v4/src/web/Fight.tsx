// The fight screen (ARCHITECTURE.md "GUI"): renders state, choices() and their previews; animates events. No rules here.
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { abilitySkillText, abilityEstimate, choices, skillLabel } from '../engine/index';
import { AttrTag, InfoDot, ModBadge, ModList, Reach, estStr, useInfoGestures } from './ability-info';
import type { Ability, Choice, ChoicePreview, Command, FightState, GameEvent, GameState, Unit } from '../engine/types';
import { applyEvent, fromFight, rankSpans, rewind, type Chip, type Display, type DUnit } from './display';
import { STATUS_HELP, TERM, familyTip, injuryTip, modTip, plainDescribe, statusTip, traitTip } from './glossary';
import { SoundControl, sfx } from './sound';
import { DMG_COLOR, FAMILY_COLOR, STATUS_NAME, abilityIcon, injuryIcon, isBad, skillIcon, loadManifest, pct, poseScale, poseUrl, spriteTint, spriteUrl, statusEmoji, type Manifest, type Pose } from './look';

export interface Batch { id: number; events: GameEvent[]; before: GameState | null }
export type Speed = 1 | 2 | 0;

interface Floater { id: number; unit: string; text: string; cls: string; style?: CSSProperties }
interface CoinRow { id: number; unit: string; coins: number; heads: number; crit: boolean; for?: string } // for: an extra flip's number (D-0255), none = the hit
interface LogLine { id: number; t: GameEvent['t']; text: string }

const DELAY: Partial<Record<GameEvent['t'], number>> = {
  round: 900, turnOrder: 120, turn: 380, lostTurn: 650, use: 250, flip: 800, miss: 550, damage: 560, heal: 460, shield: 360, status: 300,
  tick: 520, move: 420, swap: 420, deathsDoor: 750, injury: 650, death: 850, corpse: 320, stress: 360, summon: 520, fightEnd: 1000, info: 60,
};

let uid = 1;

function useManifest(): Manifest | null {
  const [m, setM] = useState<Manifest | null>(null);
  useEffect(() => {   // retry until the sprite list loads (a failed load would leave emoji for the session)
    let live = true;
    const go = () => void loadManifest().then(x => { if (!live) return; if (Object.keys(x).length) setM(x); else setTimeout(go, 2000); });
    go();
    return () => { live = false; };
  }, []);
  return m;
}

const unitName = (f: FightState, id: string): string => (id ? f.units[id]?.name ?? id : '');
const abilityOf = (u: Unit | undefined, id: string): Ability | undefined => u?.abilities.find(a => a.id === id);
const primary = (c: Choice): string => (c.cmd.t === 'ability' ? c.cmd.target : c.cmd.t === 'swap' ? c.cmd.with : '');

export function Fight(props: {
  game: GameState; batch: Batch | null; speed: Speed; setSpeed: (s: Speed) => void;
  onCommand: (cmd: Command) => void; onMenu: () => void; logOpen: boolean; setLogOpen: (b: boolean) => void;
  meta?: string; renderAfter?: () => ReactNode; // campaign: the top bar's quest line and its own after-fight screen
}) {
  const { game, batch, speed } = props;
  const f = game.fight!;
  const m = useManifest();
  const [disp, setDisp] = useState<Display>(() => fromFight(f));
  const [playingState, setPlaying] = useState(false);
  const [played, setPlayed] = useState<number | null>(null); // the batch whose events are queued
  const playing = playingState || (!!batch && batch.id !== played); // a fresh batch counts as playing before its effect runs
  const [tick, setTick] = useState(0);
  const queue = useRef<GameEvent[]>([]);
  const [log, setLog] = useState<LogLine[]>([]);
  const [floaters, setFloaters] = useState<Floater[]>([]);
  const [coins, setCoins] = useState<CoinRow | null>(null);
  const [banner, setBanner] = useState<{ id: number; text: string; side: string } | null>(null);
  const [big, setBig] = useState<{ id: number; text: string; cls: string } | null>(null);
  const [focus, setFocus] = useState<string[]>([]); // units targeted by the action now playing
  const bodies = useRef<Record<string, HTMLDivElement | null>>({});
  const [poses, setPoses] = useState<Record<string, Pose>>({}); // D-0210: attacking pose during the lunge, damaged pose during the shake
  const poseTok = useRef<Record<string, number>>({});
  const speedRef = useRef(speed);
  speedRef.current = speed;

  // ------------------------------------------------------------ playback
  useEffect(() => {
    if (!batch) return;
    const b = batch.before;
    const same = !!b?.fight && b.screen === 'fight' && !b.fight.result && b.skirmish?.fights === game.skirmish?.fights;
    queue.current = [...batch.events];
    if (!same) setLog([]);
    setDisp(same ? fromFight(b!.fight!) : rewind(fromFight(f), batch.events));
    setPlaying(true);
    setPlayed(batch.id);
    setTick(t => t + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [batch?.id]);

  const pushLog = (es: GameEvent[]): void => {
    const add = es.map(e => ({ id: uid++, t: e.t, text: e.text }));
    setLog(l => [...l, ...add].slice(-400));
  };
  const finish = (): void => {
    pushLog(queue.current);
    poseTok.current = {}; setPoses({});
    queue.current = [];
    setDisp(fromFight(f));
    setPlaying(false);
    setCoins(null); setBanner(null); setFocus([]);
  };

  useEffect(() => {
    if (!playingState) return;
    if (speedRef.current === 0) { finish(); return; }
    const e = queue.current.shift();
    if (!e) { finish(); return; }
    setDisp(d => applyEvent(d, e, f));
    pushLog([e]);
    fx(e);
    const t = setTimeout(() => setTick(x => x + 1), (DELAY[e.t] ?? 150) / speedRef.current);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick, playingState]);

  const float = (unit: string, text: string, cls: string, style?: CSSProperties): void => {
    const id = uid++;
    setFloaters(fs => [...fs, { id, unit, text, cls, style }]);
    setTimeout(() => setFloaters(fs => fs.filter(x => x.id !== id)), 1500 / Math.max(1, speedRef.current));
  };
  const anim = (id: string, frames: Keyframe[], ms: number): void => {
    bodies.current[id]?.animate(frames, { duration: ms / Math.max(1, speedRef.current), easing: 'ease-out' });
  };
  /** hold a pose for ms, then back to the base pose (a later pose on the same unit wins) */
  const pose = (unit: string, p: Pose, ms: number): void => {
    const tok = (poseTok.current[unit] = uid++);
    setPoses(s => ({ ...s, [unit]: p }));
    setTimeout(() => {
      if (poseTok.current[unit] !== tok) return;
      delete poseTok.current[unit];
      setPoses(s => { const n = { ...s }; delete n[unit]; return n; });
    }, ms / Math.max(1, speedRef.current));
  };

  /** the sound for an event, scaled to the playback speed (fx only runs at 1x / 2x: Instant skips playback, so it is silent) */
  function sound(e: GameEvent): void {
    const rate = speedRef.current;
    if (!rate) return;
    const u = 'unit' in e ? f.units[e.unit] : undefined;
    switch (e.t) {
      case 'round': sfx('round', { rate }); break;
      case 'turn': sfx('turn', { rate, foe: u?.side === 'foe' }); break;
      case 'use': if (e.targets.some(t => f.units[t]?.side !== u?.side)) sfx('swing', { rate }); break;
      case 'flip': sfx('coins', { rate, n: e.coins }); break;
      case 'miss': sfx('miss', { rate }); break;
      case 'damage':
        if (e.amount > 0) sfx(e.crit ? 'crit' : 'hit', { rate, k: (e.dot ? 0.5 : 1) * Math.min(1, (e.amount / Math.max(1, u?.maxHp ?? 30)) * 2.5) });
        else if (e.absorbed) sfx('shield', { rate });
        break;
      case 'heal': if (e.amount > 0) sfx('heal', { rate }); break;
      case 'shield': sfx('shield', { rate }); break;
      case 'status':
        if (e.change === 'gained') sfx(isBad(e.status) ? 'statusBad' : 'statusGood', { rate });
        else if (e.change === 'resisted' || e.change === 'warded') sfx('shield', { rate });
        break;
      case 'tick': if (e.status === 'regen') sfx('heal', { rate }); else sfx('hit', { rate, k: 0.1 }); break;
      case 'lostTurn': sfx('statusBad', { rate }); break;
      case 'deathsDoor': sfx('deathsDoor', { rate }); break;
      case 'death': sfx('death', { rate }); break;
      case 'fightEnd': sfx(e.result === 'win' ? 'win' : 'loss', { rate }); break;
      default: break;
    }
  }

  function fx(e: GameEvent): void {
    sound(e);
    switch (e.t) {
      case 'round': setBig({ id: uid++, text: `Round ${e.round}`, cls: 'round' }); break;
      case 'turn': setFocus([]); setCoins(null); break;
      case 'use': {
        const u = f.units[e.unit];
        const ab = abilityOf(u, e.ability);
        setBanner({ id: uid++, text: ab?.name ?? e.ability, side: u?.side ?? 'merc' });
        setFocus(e.targets.filter(t => t !== e.unit));
        const enemy = e.targets.some(t => f.units[t]?.side !== u?.side);
        // designer: no wind-up, the attacker lunges at once (faster fights); it holds through the flip and the hit
        const dx = (u?.side === 'merc' ? 1 : -1) * (enemy ? 90 : 24), ms = 1300;
        anim(e.unit, [{ transform: 'translateX(0) scale(1)' }, { transform: `translateX(${dx}px) scale(1.07)`, offset: 0.15 }, { transform: `translateX(${dx}px) scale(1.07)`, offset: 0.8 }, { transform: 'translateX(0) scale(1)' }], ms);
        pose(e.unit, 'attack', ms * 0.85);
        break;
      }
      case 'flip': setCoins({ id: uid++, unit: e.unit, coins: e.coins, heads: e.heads, crit: e.crit, ...(e.for ? { for: e.for } : {}) }); break;
      case 'miss': float(e.target, e.why === 'dodge' ? 'Dodged' : 'Miss', 'miss'); break;
      case 'damage': {
        const col = DMG_COLOR[e.type] ?? '#fff';
        float(e.unit, `${e.crit ? 'CRIT ' : ''}−${e.amount}`, e.crit ? 'dmg crit' : e.dot ? 'dmg dot' : 'dmg', e.crit ? undefined : { color: col });
        if (e.absorbed) float(e.unit, `🛡 −${e.absorbed}`, 'shieldf small');
        anim(e.unit, [{ transform: 'translateX(0)', filter: 'brightness(1)' }, { transform: 'translateX(-10px)', filter: 'brightness(2.6) drop-shadow(0 0 18px #ff2a2a)', offset: 0.15 }, { transform: 'translateX(9px)', offset: 0.35 }, { transform: 'translateX(-6px)', offset: 0.55 }, { transform: 'translateX(3px)', offset: 0.75 }, { transform: 'translateX(0)', filter: 'brightness(1)' }], e.crit ? 650 : 480);
        if (e.amount > 0 || e.absorbed) pose(e.unit, 'hurt', e.crit ? 800 : 620);
        break;
      }
      case 'heal': if (e.amount > 0) { float(e.unit, `+${e.amount}`, 'heal'); anim(e.unit, [{ filter: 'brightness(1)' }, { filter: 'brightness(1.6) drop-shadow(0 0 16px #5dff8a)' }, { filter: 'brightness(1)' }], 600); } break;
      case 'shield': float(e.unit, `+${e.amount} 🛡`, 'shieldf'); break;
      case 'status': {
        const name = STATUS_NAME[e.status] + (e.plus ? '+' : '');
        if (e.change === 'gained') float(e.unit, `${statusEmoji(e.status)} ${name}`, isBad(e.status) ? 'status bad' : 'status good');
        else if (e.change === 'resisted') float(e.unit, `Resisted ${name}`, 'status resist');
        else if (e.change === 'warded') float(e.unit, `Warded ${name}`, 'status resist');
        break;
      }
      case 'tick': {
        float(e.unit, `${statusEmoji(e.status)} ${e.status === 'regen' ? '+' : '−'}${e.amount}`, e.status === 'regen' ? 'heal' : 'dmg dot');
        if (e.status !== 'regen') { anim(e.unit, [{ filter: 'brightness(1)' }, { filter: 'brightness(0.6) sepia(1) hue-rotate(-30deg) saturate(4)' }, { filter: 'brightness(1)' }], 500); pose(e.unit, 'hurt', 520); }
        break;
      }
      case 'lostTurn': float(e.unit, e.why === 'stun' ? '💫 Stunned' : '❄ Frozen', 'status bad'); break;
      case 'deathsDoor': float(e.unit, "DEATH'S DOOR", 'dd'); break;
      case 'injury': float(e.unit, `🩹 ${e.injury}`, 'status bad'); break;
      case 'death': float(e.unit, '✝', 'deathf'); break;
      case 'stress': if (e.amount) float(e.unit, `${e.amount > 0 ? '+' : ''}${e.amount} stress`, 'stressf'); break;
      case 'summon': anim(e.unit, [{ opacity: 0, transform: 'translateY(30px)' }, { opacity: 1, transform: 'translateY(0)' }], 600); break;
      case 'fightEnd': setBig({ id: uid++, text: e.result === 'win' ? 'Victory' : e.result === 'retreat' ? 'Retreat' : 'Defeat', cls: e.result }); break;
      default: break;
    }
  }

  useEffect(() => { if (!big) return; const t = setTimeout(() => setBig(null), 1100 / Math.max(1, speed)); return () => clearTimeout(t); }, [big?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!banner) return; const t = setTimeout(() => setBanner(null), 1300 / Math.max(1, speed)); return () => clearTimeout(t); }, [banner?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // ------------------------------------------------------------ choices and targeting
  const idle = !playing;
  const ended = !!f.result || game.screen === 'fightEnd';
  const cs = useMemo(() => (idle ? choices(game) : []), [game, idle]);
  const acting = idle && !ended && f.acting ? f.units[f.acting] : undefined;
  const [sel, setSel] = useState<string | null>(null);
  const [hoverAb, setHoverAb] = useState<string | null>(null);
  const [hoverUnit, setHoverUnit] = useState<string | null>(null);
  const [picker, setPicker] = useState<{ unit: string; list: Choice[] } | null>(null);
  const [confirmRetreat, setConfirmRetreat] = useState(false);
  const [peek, setPeek] = useState(false); // a finished fight: hide the after screen to look at the field as it ended

  const usableIds = useMemo(() => new Set(cs.flatMap(c => (c.cmd.t === 'ability' ? [c.cmd.ability] : []))), [cs]);
  useEffect(() => { // a new merc turn: arm its first usable ability (DD style)
    if (!acting) return;
    setSel(acting.equipped.find(id => usableIds.has(id)) ?? null);
    setHoverAb(null); setPicker(null); setConfirmRetreat(false);
  }, [acting?.id, game]); // eslint-disable-line react-hooks/exhaustive-deps

  const active = hoverAb ?? sel;
  const activeChoices = active === 'swap' ? cs.filter(c => c.cmd.t === 'swap') : cs.filter(c => c.cmd.t === 'ability' && c.cmd.ability === active);
  const byPrimary = useMemo(() => {
    const out: Record<string, Choice[]> = {};
    for (const c of activeChoices) (out[primary(c)] ??= []).push(c);
    return out;
  }, [activeChoices]);
  const lit = new Set(Object.keys(byPrimary));
  const hoverChoice = hoverUnit && byPrimary[hoverUnit] ? byPrimary[hoverUnit]![0]! : null;
  const splash = new Set(hoverChoice?.preview?.targets ?? (hoverChoice?.cmd.t === 'swap' ? [hoverChoice.cmd.with, hoverChoice.cmd.unit] : []));

  const send = (c: Choice): void => { if (c.cmd.t === 'ability' || c.cmd.t === 'swap') sfx('click'); setPicker(null); setHoverUnit(null); setHoverAb(null); props.onCommand(c.cmd); };
  const clickUnit = (id: string): void => {
    const list = byPrimary[id];
    if (!list?.length) return;
    if (list.length === 1) send(list[0]!); else setPicker({ unit: id, list });
  };

  // threat flags: which mercs the foes' shown intents point at
  const threatened = new Set<string>();
  if (idle && !ended) for (const u of Object.values(f.units)) for (const it of u.intents ?? []) if (it.shown) threatened.add(it.target);

  // ------------------------------------------------------------ render
  const spans = { merc: rankSpans(disp.lines.merc, f), foe: rankSpans(disp.lines.foe, f) };
  const onLine = new Set([...disp.lines.merc, ...disp.lines.foe]);
  const shown = Object.values(f.units).filter(u => onLine.has(u.id));
  const sk = game.skirmish;
  const curActing = disp.acting ? f.units[disp.acting] : undefined;
  const panelUnit = acting ?? (curActing?.side === 'merc' ? curActing : undefined);

  return (
    <div className={`fight ${playing ? 'is-playing' : ''}`} style={{ ['--spd' as string]: String(Math.max(1, speed)) }}>
      <Backdrop />
      <header className="topbar">
        <div className="tb-left">
          <span className="tb-round">Round {disp.round}</span>
          <span className="tb-meta">{props.meta ?? `Lv ${game.level} · ${sk?.kind} #${sk?.fights} · ${sk?.wins}W ${sk?.losses}L`}</span>
        </div>
        <TurnStrip f={f} m={m} disp={disp} />
        <div className="tb-right">
          <div className="seg" role="group" aria-label="Speed">
            {([1, 2, 0] as Speed[]).map(s => (
              <button key={s} className={speed === s ? 'on' : ''} onClick={() => props.setSpeed(s)}>{s === 0 ? 'Instant' : `${s}×`}</button>
            ))}
          </div>
          <SoundControl />
          <button className="btn-small" disabled={!playing} onClick={finish}>Skip ⏭</button>
          <button className={`btn-small ${props.logOpen ? 'on' : ''}`} onClick={() => props.setLogOpen(!props.logOpen)}>Log</button>
          <button className="btn-small" onClick={props.onMenu}>Menu</button>
        </div>
      </header>

      <main className={`stage ${playing && focus.length ? 'in-action' : ''}`} onMouseLeave={() => setHoverUnit(null)}>
        <div className="side-label merc">Your squad</div>
        <div className="side-label foe">{sk?.pack ? 'The enemy' : 'Foes'}</div>
        {shown.map(u => {
          const d = disp.units[u.id];
          if (!d) return null;
          const span = spans[u.side][u.id]!;
          return (
            <UnitView key={u.id} u={u} d={d} f={f} m={m} span={span} pose={d.corpse || d.dead ? 'idle' : poses[u.id] ?? 'idle'}
              acting={disp.acting === u.id && !ended}
              lit={idle && lit.has(u.id)} splash={idle && splash.has(u.id)} focus={focus.includes(u.id)}
              threat={threatened.has(u.id)} hovered={hoverUnit === u.id} showIntents={idle && !ended}
              floaters={floaters.filter(x => x.unit === u.id)} coins={coins?.unit === u.id ? coins : null}
              bodyRef={el => { bodies.current[u.id] = el; }}
              onEnter={() => setHoverUnit(u.id)} onLeave={() => setHoverUnit(h => (h === u.id ? null : h))} onClick={() => clickUnit(u.id)}
              picker={picker?.unit === u.id ? <Picker list={picker.list} f={f} onPick={send} onClose={() => setPicker(null)} /> : null}
            />
          );
        })}
        {banner && <div key={banner.id} className={`ab-banner ${banner.side}`}>{banner.text}</div>}
        {big && <div key={big.id} className={`big-banner ${big.cls}`}>{big.text}</div>}
      </main>

      <footer className="panel">
        <MercCard u={panelUnit} f={f} m={m} foeActing={!!curActing && curActing.side === 'foe' && playing ? curActing : undefined} />
        <div className="actions">
          {acting ? (
            <>
              <div className="abilities">
                {acting.equipped.map(id => {
                  const ab = abilityOf(acting, id);
                  if (!ab) return null;
                  return (
                    <AbilityButton key={id} ab={ab} u={acting} f={f} game={game} usable={usableIds.has(id)} selected={sel === id}
                      choices={cs.filter(c => c.cmd.t === 'ability' && c.cmd.ability === id)}
                      onHover={h => setHoverAb(h ? id : null)} onClick={() => { setSel(id); setPicker(null); }}
                    />
                  );
                })}
                {Array.from({ length: Math.max(0, 4 - acting.equipped.length) }, (_, i) => (
                  <div key={'empty' + i} className="ab-wrap"><div className="ab-btn empty" /><div className="ab-name muted">—</div></div>
                ))}
              </div>
              <div className="moves">
                <button className={`move-btn ${sel === 'swap' ? 'selected' : ''}`} disabled={!cs.some(c => c.cmd.t === 'swap')}
                  onClick={() => { setSel('swap'); setPicker(null); }} onMouseEnter={() => setHoverAb('swap')} onMouseLeave={() => setHoverAb(null)}
                  title="Swap places with an adjacent ally (uses the turn)">⇄ Swap</button>
                <button className="move-btn" onClick={() => { const c = cs.find(x => x.cmd.t === 'pass'); if (c) send(c); }} title="End this merc's turn">⏳ Pass</button>
                <button className={`move-btn danger ${confirmRetreat ? 'armed' : ''}`}
                  onClick={() => { if (!confirmRetreat) { setConfirmRetreat(true); return; } const c = cs.find(x => x.cmd.t === 'retreat'); if (c) send(c); }}
                  title="End the fight; the squad flees (+stress)">{confirmRetreat ? 'Really flee?' : '🏳 Retreat'}</button>
              </div>
            </>
          ) : (
            ended && idle
              ? <div className="waiting">The fight is over.{peek && <button className="btn-main" onClick={() => setPeek(false)}>Results ▸</button>}</div>
              : <div className="waiting">{curActing ? `${curActing.name} acts…` : 'The foes stir…'}</div>
          )}
        </div>
        <TargetCard f={f} m={m} unitId={hoverUnit} choice={hoverChoice} disp={disp} active={acting && active ? (active === 'swap' ? 'Swap' : abilityOf(acting, active)?.name ?? null) : null} />
      </footer>

      {props.logOpen && <LogPanel log={log} onClose={() => props.setLogOpen(false)} />}
      {idle && ended && !peek && (
        <>
          {props.renderAfter ? props.renderAfter() : <AfterFight game={game} m={m} cs={cs} onPick={send} onMenu={props.onMenu} />}
          <button className="btn-small peek-btn" onClick={() => setPeek(true)} title="Hide this to see the field as the fight ended">👁 View the field</button>
        </>
      )}
    </div>
  );
}

// ------------------------------------------------------------ backdrop

function Backdrop() {
  return (
    <div className="backdrop" aria-hidden>
      <div className="wall" />
      <div className="arch" />
      <div className="floor" />
      <div className="torch t1"><div className="sconce" /><div className="flame" /><div className="glow" /></div>
      <div className="torch t2"><div className="sconce" /><div className="flame" /><div className="glow" /></div>
      <div className="torch t3"><div className="sconce" /><div className="flame" /><div className="glow" /></div>
      <div className="fog" />
      <div className="vignette" />
    </div>
  );
}

// ------------------------------------------------------------ units

function Sprite({ u, m, className }: { u: Unit; m: Manifest | null; className?: string }) {
  const [bad, setBad] = useState(false);
  const url = spriteUrl(m, u);
  if (!url || bad) return <div className={`emoji-sprite ${className ?? ''}`}>{u.emoji}</div>;
  const tint = spriteTint(u);
  return <img className={className} src={url} alt="" draggable={false} onError={() => setBad(true)} style={tint ? { filter: tint } : undefined} />;
}

/** a unit's figure in its three poses (D-0210), scaled together from the base pose's height and anchored at the feet;
 *  all three stay loaded so a pose swap never flickers. The attacking pose keeps its back edge where the base pose stands. */
function PoseSprite({ u, m, pose }: { u: Unit; m: Manifest | null; pose: Pose }) {
  const [bad, setBad] = useState(false);
  if (!poseUrl(m, u) || bad) return <div className="emoji-sprite">{u.emoji}</div>;
  const tint = spriteTint(u);
  return (
    <>
      {(['idle', 'attack', 'hurt'] as Pose[]).map(p => {
        const sc = poseScale(m, u, p);
        const style = { ['--iwh' as string]: String(sc?.idleWH ?? 0.667), ['--ph' as string]: String(sc?.h ?? 1), visibility: p === pose ? 'visible' : 'hidden', ...(tint ? { filter: `${tint} drop-shadow(0 6px 10px rgba(0, 0, 0, 0.8))` } : {}) } as CSSProperties;
        return <img key={p} className={`psprite ${p === 'attack' ? 'back' : 'mid'}`} src={poseUrl(m, u, p)!} alt="" draggable={false} style={style} onError={p === 'idle' ? () => setBad(true) : undefined} />;
      })}
    </>
  );
}

function UnitView(p: {
  u: Unit; d: DUnit; f: FightState; m: Manifest | null; span: [number, number]; pose: Pose; acting: boolean; lit: boolean; splash: boolean; focus: boolean;
  threat: boolean; hovered: boolean; showIntents: boolean; floaters: Floater[]; coins: CoinRow | null; picker: ReactNode;
  bodyRef: (el: HTMLDivElement | null) => void; onEnter: () => void; onLeave: () => void; onClick: () => void;
}) {
  const { u, d, f } = p;
  const c = (p.span[0] + p.span[1]) / 2;
  const sign = u.side === 'merc' ? '-' : '+';
  const style: CSSProperties = {
    left: `calc(50% ${sign} var(--gap) ${sign} ${c - 0.5} * var(--slot))`,
    width: `calc(${u.size} * var(--slot))`,
  };
  const wide = u.size === 2;
  const cls = ['unit', u.side, wide ? 'wide' : '', p.acting ? 'acting' : '', p.lit ? 'lit' : '', p.splash ? 'splash' : '', p.focus ? 'focus' : '',
    d.dead ? 'dead' : '', d.corpse ? 'corpse' : '', d.gone ? 'gone' : '', d.dd ? 'dd' : '', p.hovered ? 'hovered' : '', p.picker ? 'picking' : ''].filter(Boolean).join(' ');
  const hpPct = d.maxHp ? Math.max(0, Math.min(100, (d.hp / d.maxHp) * 100)) : 0;
  const shPct = d.maxHp ? Math.min(100, (d.shield / d.maxHp) * 100) : 0;
  const intents = p.showIntents ? (u.intents ?? []).filter(i => i.shown) : [];
  const gun = u.load != null || u.mods?.includes('Loaded Gun');
  const loaded = gun && (u.intents ?? []).some(i => i.big);
  const stars = u.side === 'foe' && (u.star ?? 1) > 1 ? '★'.repeat(u.star!) : '';
  const shownMods = u.side === 'foe' ? (u.mods ?? []).filter(x => x !== 'Crew' && x !== 'Loaded Gun') : [];
  return (
    <div className={cls} style={style} onMouseEnter={p.onEnter} onMouseLeave={p.onLeave} onClick={p.onClick}>
      <div className="floor-ring" />
      <div className="overhead">
        {p.acting && <div className="turn-arrow">▼</div>}
        {p.threat && !p.acting && u.side === 'merc' && <div className="threat" title="A foe's shown attack is aimed here">⚑</div>}
        {gun && !d.corpse && <div className={`gun ${loaded ? 'loaded' : ''}`} title={loaded ? 'Loaded: the Big Shot fires this round at every merc. Stun the boss to cancel it.' : `The crew loads the gun each round (${u.load ?? 0}/4). Kill the crew to slow it; at 4 the boss fires a Big Shot at every merc.`}>{loaded ? '🔫 LOADED' : `🔫 ${u.load ?? 0}/4`}</div>}
        {intents.map((it, i) => {
          const ab = abilityOf(u, it.ability);
          const area = ab?.target.area && ab.target.area !== 'one' ? `${ab.target.area === 'all' ? 'all' : ab.target.area} ` : '';
          return (
            <div key={i} className={`intent ${it.big ? 'big' : ''}`} title={`${it.big ? 'BIG SHOT, shown in advance' : 'Shown in advance'}: ${ab?.name ?? it.ability} aims at ${unitName(f, it.target)}${area ? ` (${area.trim()})` : ''}.${ab?.hit?.dmg != null ? ` About ${Math.round(ab.hit.dmg)} damage a hit before Block, Defense and the damage cap.` : ''}${ab ? `\n${plainDescribe(ab)}` : ''}`}>
              ⚑ {ab?.name ?? it.ability} → {area}{unitName(f, it.target)}{ab?.hit?.dmg != null ? ` · ~${Math.round(ab.hit.dmg)}${ab.hit.hits && ab.hit.hits > 1 ? '×' + ab.hit.hits : ''} dmg` : ''}
            </div>
          );
        })}
        {p.coins && <Coins key={p.coins.id} c={p.coins} />}
        <div className="floaters">
          {p.floaters.map((x, i) => <div key={x.id} className={`floater ${x.cls}`} style={{ ...x.style, ['--i' as string]: String(i) }}>{x.text}</div>)}
        </div>
      </div>
      <div className="body" ref={p.bodyRef}>
        <PoseSprite u={u} m={p.m} pose={p.pose} />
      </div>
      <div className="plate">
        <div className="uname">
          <span style={u.side === 'foe' && u.family ? { color: FAMILY_COLOR[u.family] } : undefined}>{d.corpse ? `✝ ${u.name}` : u.name}</span>
          {stars && <span className="stars">{stars}</span>}
        </div>
        {!d.corpse && shownMods.length > 0 && <div className="umods">{shownMods.map((x, i) => <span key={x} title={modTip(x)}>{i ? ' · ' : ''}{x}</span>)}</div>}
        <div className={`hpbar ${d.dd ? 'ddbar' : ''}`} title={d.dd ? TERM.deathsDoor : d.corpse ? 'A corpse: it holds the rank until cleared. Hitting it is no kill.' : `${d.hp}/${d.maxHp} HP${d.shield ? ` · 🛡 ${d.shield} shield: soaks damage first` : ''}`}>
          <div className="hpfill" style={{ width: `${hpPct}%` }} />
          {shPct > 0 && <div className="shfill" style={{ width: `${shPct}%` }} />}
          <span className="hptext">{d.dd ? "DEATH'S DOOR" : d.corpse ? `corpse ${d.hp}` : `${d.hp}/${d.maxHp}`}{d.shield > 0 ? `  🛡${d.shield}` : ''}</span>
        </div>
        {u.side === 'merc' && <StressPips stress={d.stress} />}
        <div className="chips">
          {d.injuries > 0 && <span className="chip bad" title={`${d.injuries} of ${3} injuries\n${u.injuries.map(injuryTip).join('\n')}`}>🩹<b>{d.injuries}</b></span>}
          {d.chips.map(ch => <StatusChip key={ch.key + ':' + ch.born} ch={ch} />)}
        </div>
      </div>
      {p.picker}
    </div>
  );
}

function StatusChip({ ch }: { ch: Chip }) {
  return (
    <span className={`chip ${isBad(ch.status) ? 'bad' : 'good'} ${ch.born ? 'pop' : ''}`} title={statusTip(ch.status, `${STATUS_NAME[ch.status]}${ch.plus ? '+' : ''}`, ch.count, ch.turns)}>
      <span className="emo">{statusEmoji(ch.status)}</span>{ch.plus ? '+' : ''}{ch.count && <b>{ch.count}</b>}{ch.turns != null && <i className="chip-t">{ch.turns}t</i>}
    </span>
  );
}

function StressPips({ stress }: { stress: number }) {
  const full = Math.floor(stress / 10);
  return (
    <div className={`stress ${stress >= 100 ? 'max' : ''}`} title={`Stress ${stress}/100\n${TERM.stress}`}>
      {Array.from({ length: 10 }, (_, i) => <i key={i} className={i < full ? 'on' : ''} />)}
      <span>{stress}</span>
    </div>
  );
}

function Coins({ c }: { c: CoinRow }) {
  const n = c.coins;
  return (
    <div className={`coins ${c.crit ? 'crit' : ''}`}>
      <div className="coin-row">
        {Array.from({ length: n }, (_, i) => (
          <span key={i} className={`coin ${i < c.heads ? 'heads' : 'tails'}`} style={{ animationDelay: `calc(${Math.min(i, 20) * 45}ms / var(--spd))` }}>
            {i < c.heads ? '✦' : ''}
          </span>
        ))}
      </div>
      <div className="coin-sum">{c.heads}/{n} heads{c.for ? ` for ${c.for}` : ''}{c.crit ? ' · CRIT!' : ''}</div>
    </div>
  );
}

function commonPrefix(xs: string[]): string {
  if (xs.length < 2) return '';
  let p = xs[0]!;
  for (const x of xs) while (!x.startsWith(p)) p = p.slice(0, -1);
  p = p.slice(0, p.lastIndexOf(' ') + 1);
  while ((p.match(/\(/g) ?? []).length > (p.match(/\)/g) ?? []).length) p = p.slice(0, p.lastIndexOf('(')); // never split a bracket: "Move Ally (step fwd)" / "(step back)" → head "Move Ally"
  return p.trim() ? p : '';
}

function Picker({ list, f, onPick, onClose }: { list: Choice[]; f: FightState; onPick: (c: Choice) => void; onClose: () => void }) {
  const head = commonPrefix(list.map(c => c.label));
  return (
    <div className="picker" onClick={e => e.stopPropagation()}>
      <div className="picker-head"><span>{head.trim() || 'Choose'}</span> <button className="x" onClick={onClose}>✕</button></div>
      {list.map(c => (
        <button key={c.id} className="picker-item" onClick={() => onPick(c)}>
          <span className="picker-main">{c.label.slice(head.length) || c.label}</span>
          {c.preview && <span className="picker-pv"><PreviewLine p={c.preview} f={f} /></span>}
        </button>
      ))}
    </div>
  );
}

// ------------------------------------------------------------ turn strip

function TurnStrip({ f, m, disp }: { f: FightState; m: Manifest | null; disp: Display }) {
  const ids = disp.order.filter(id => f.units[id] && !disp.units[id]?.dead && !disp.units[id]?.corpse);
  return (
    <div className="turnstrip" aria-label="Turn order">
      <span className="ts-label">Turn order</span>
      {ids.slice(0, 12).map((id, i) => {
        const u = f.units[id]!;
        return (
          <div key={id + i} className={`ts-item ${u.side} ${i === 0 ? 'now' : ''}`} title={`${i === 0 ? 'Acting now: ' : `${i + 1}. `}${u.name} (${u.side === 'merc' ? 'yours' : 'foe'})`}>
            <Sprite u={u} m={m} className="ts-img" />
          </div>
        );
      })}
      {!ids.length && <span className="ts-label">—</span>}
    </div>
  );
}

// ------------------------------------------------------------ bottom panel

function MercCard({ u, f, m, foeActing }: { u?: Unit; f: FightState; m: Manifest | null; foeActing?: Unit }) {
  const who = foeActing ?? u;
  if (!who) return <div className="merc-card empty" />;
  const rank = f.lines[who.side].indexOf(who.id) + 1;
  return (
    <div className={`merc-card ${who.side}`}>
      <div className="portrait"><Sprite u={who} m={m} className="portrait-img" /></div>
      <div className="mc-info">
        <div className="mc-name">{who.name}</div>
        <div className="mc-sub">{who.side === 'merc' ? `Level ${who.level} · rank ${rank}` : `${who.family ?? ''} ${who.role ?? ''} · Lv ${who.level}`}</div>
        {who.stats && (
          <div className="mc-stats">
            {Object.entries(who.stats).map(([k, v]) => <span key={k} title={STAT_TIP[k] ?? k}><em>{k}</em>{v}</span>)}
          </div>
        )}
        <div className="mc-line">
          <span className="hpnum">❤ {who.deathsDoor ? "Death's Door" : `${who.hp}/${who.maxHp}`}</span>
          {who.side === 'merc' && <span className="stressnum" title={TERM.stress}>Stress {who.stress}</span>}
          {who.shield > 0 && <span className="shnum">🛡 {who.shield}</span>}
        </div>
        {who.side === 'merc' && (who.mods?.length || who.injuries.length) ? (
          <div className="mc-traits">
            {(who.mods ?? []).map(t => <span key={t} className="trait" title={traitTip(t)}>{t}</span>)}
            {who.injuries.map(t => <span key={t} className="trait inj" title={injuryTip(t)}><span className="emo">{injuryIcon(t)}</span> {t}</span>)}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function AbilityButton(p: { ab: Ability; u: Unit; f: FightState; game: GameState; usable: boolean; selected: boolean; choices: Choice[]; onHover: (h: boolean) => void; onClick: () => void }) {
  const { ab, u, f } = p;
  const cd = u.cooldowns[ab.id] ?? 0;
  const lim = ab.cost?.usesFight ?? ab.cost?.usesQuest;
  const used = ab.cost?.usesFight != null ? u.uses[ab.id] ?? 0 : u.questUses?.[ab.id] ?? 0;
  const rank = f.lines.merc.indexOf(u.id) + 1;
  const why = p.usable ? '' : cd > 0 ? `Cooldown: ${cd} round${cd > 1 ? 's' : ''}` : lim != null && used >= lim ? 'Used up' : !ab.from.includes(rank as 1) ? `Not usable from rank ${rank}` : 'No target in reach';
  const [hover, setHover] = useState(false);
  const est = abilityEstimate(u, ab, p.game); // D-0212: the plain estimate, right on the button
  const req = { u, ab, state: p.game };
  const gest = useInfoGestures(req);
  const estLine = est.dmg ? <div className="ab-est" title="Damage: lowest–highest roll (hover a target for its exact numbers; ⓘ for the average)"><small>dmg</small> {estStr(est.dmg)}</div>
    : est.heal ? <div className="ab-est heal" title="Heal: lowest–highest roll"><small>heal</small> {estStr(est.heal)}</div>
    : est.shield ? <div className="ab-est shield" title="Shield: lowest–highest roll"><small>shield</small> {estStr(est.shield)}</div> : null;
  return (
    <div className="ab-wrap" onMouseEnter={() => { setHover(true); p.onHover(true); if (p.usable) sfx('hover'); }} onMouseLeave={() => { setHover(false); p.onHover(false); }}>
      <button className={`ab-btn ${p.usable ? '' : 'off'} ${p.selected ? 'selected' : ''}`} data-sfx={p.usable ? 'arm' : 'deny'} onClick={() => p.usable && p.onClick()} aria-disabled={!p.usable} {...gest}>
        <span className="ab-icon">{abilityIcon(ab)}</span>
        {abilityIcon(ab) !== skillIcon(ab) && <span className="ab-skill" title={abilitySkillText(ab, u)}>{skillIcon(ab)}</span>}
        <span className="ab-ranks">{[4, 3, 2, 1].map(r => <i key={r} className={`${ab.from.includes(r as 1) ? 'on' : ''} ${r === rank ? 'here' : ''}`} />)}</span>
        {cd > 0 && <span className="ab-cd" title={`On cooldown: usable again in ${cd} round${cd > 1 ? 's' : ''}`}>⌛{cd}</span>}
        <ModBadge ab={ab} tip={false} className="ab-mods" />
        {lim != null && <span className="ab-uses" title={`${Math.max(0, lim - used)} of ${lim} uses left this ${ab.cost?.usesFight != null ? 'fight' : 'quest'}`}>{Math.max(0, lim - used)}/{lim}</span>}
      </button>
      <InfoDot req={req} />
      <div className="ab-name">{ab.name}</div>
      {estLine}
      {hover && <AbilityTip ab={ab} u={u} f={f} why={why} choices={p.choices} plain={est} />}
    </div>
  );
}

function AbilityTip({ ab, u, f, why, choices: cs, plain }: { ab: Ability; u: Unit; f: FightState; why: string; choices: Choice[]; plain: ReturnType<typeof abilityEstimate> }) {
  const first = cs[0]?.preview;
  const byT = new Map<string, NonNullable<ChoicePreview['est']>>(); // every target's exact estimate, from the engine's previews
  for (const c of cs) for (const [id, e] of Object.entries(c.preview?.estBy ?? {})) if (!byT.has(id)) byT.set(id, e);
  const targets = new Set(cs.map(primary));
  return (
    <div className="ab-tip">
      <div className="tip-title">{abilityIcon(ab)} {ab.name}{ab.base && <small className="tip-base"> · {ab.base}</small>}</div>
      <Reach ab={ab} />
      <div className="tip-skill">{skillLabel(ab)}<AttrTag ab={ab} u={u} /></div>
      <ModList ab={ab} className="tip-mods" />
      <div className="tip-desc">{plainDescribe(ab, u)}</div>
      {plain.dmg && <div className="pv-dmg sm">{estStr(plain.dmg)} <small>damage, before the target's Defense and statuses</small></div>}
      {why ? <div className="tip-why">{why}</div> : first && (
        <div className="tip-pv">
          <CoinsLine p={first} />
          {[...byT].slice(0, 4).map(([id, e]) => <div key={id} className="pv-land">{unitName(f, id)}: <b>{estStr(e)}</b> dmg</div>)}
          {byT.size > 4 && <div className="pv-hint">and {byT.size - 4} more: hover a target</div>}
          {first.healEst && <div className="pv-heal">+{estStr(first.healEst)} <small>heal</small></div>}
          {first.shieldEst && <div className="pv-shield">+{estStr(first.shieldEst)} <small>shield</small></div>}
          {first.land?.filter(l => l.pct < 1).map((l, i) => <div key={i} className="pv-land">{l.what}: {pct(l.pct)} to land on {unitName(f, l.unit)}</div>)}
          {first.note && <div className="pv-note">{first.note}</div>}
          <div className="pv-hint">{targets.size} target choice{targets.size === 1 ? '' : 's'} · click to arm, then click a lit target · ⓘ or right-click: full details</div>
        </div>
      )}
      {why && <div className="pv-hint">ⓘ or right-click: full details</div>}
    </div>
  );
}

function CoinsLine({ p }: { p: ChoicePreview }) {
  if (p.coins == null) return null;
  return (
    <div className="pv-coins"><span className="mini-coin" /> {p.coins} coin{p.coins === 1 ? '' : 's'} · {pct(p.headsPct ?? 0)} heads each
      {p.coinsText && <div className="pv-coins-src" title="Where the coins come from: the attribute (of two: 80% of the stronger, 20% of the weaker) plus the skill level (D-0218, D-0277)">{p.coinsText}</div>}
    </div>
  );
}

function PreviewLine({ p, f }: { p: ChoicePreview; f: FightState }) {
  const bits: string[] = [];
  if (p.estBy && Object.keys(p.estBy).length > 1) bits.push(Object.entries(p.estBy).map(([id, r]) => `${unitName(f, id)} ${estStr(r)}`).join(', '));
  else if (p.est) bits.push(`${estStr(p.est)} dmg`);
  if (p.healEst) bits.push(`heal ${estStr(p.healEst)}`);
  if (p.shieldEst) bits.push(`shield ${estStr(p.shieldEst)}`);
  for (const l of p.land ?? []) bits.push(`${l.what} ${pct(l.pct)}`);
  if (p.note) bits.push(p.note);
  return <>{bits.join(' · ')}</>;
}

function TargetCard({ f, m, unitId, choice, disp, active }: { f: FightState; m: Manifest | null; unitId: string | null; choice: Choice | null; disp: Display; active: string | null }) {
  const u = unitId ? f.units[unitId] : undefined;
  const d = unitId ? disp.units[unitId] : undefined;
  if (!u || !d) {
    return (
      <div className="target-card hint">
        {active ? <><div className="tc-armed">Armed: <b>{active}</b></div><div>Lit units (gold or red ring) are valid targets. Hover one to see the odds; click it to act.</div><div className="tc-tip">Pick another ability below to re-arm. Hover any icon, bar or chip for what it means.</div></> : <div>Hover a unit to inspect it. Hover any icon, bar or chip for what it means.</div>}
      </div>
    );
  }
  const p = choice?.preview;
  return (
    <div className={`target-card ${u.side}`}>
      <div className="tc-head">
        <div className="tc-portrait"><Sprite u={u} m={m} className="portrait-img" /></div>
        <div>
          <div className="tc-name" style={u.family ? { color: FAMILY_COLOR[u.family] } : undefined}>{u.name} {u.side === 'foe' && (u.star ?? 1) > 1 && <span className="stars">{'★'.repeat(u.star!)}</span>}</div>
          <div className="tc-sub">{u.side === 'foe' ? `${u.family ?? ''} ${u.boss ? 'boss' : u.role ?? ''}` : `Level ${u.level} merc`} · {d.corpse ? `corpse ${d.hp} HP` : d.dd ? "Death's Door" : `${d.hp}/${d.maxHp} HP`}{d.shield ? ` · 🛡${d.shield}` : ''}</div>
          {(u.mods ?? []).length > 0 && <div className="tc-mods">{(u.mods ?? []).map((x, i) => <span key={x} title={u.side === 'foe' ? modTip(x) : traitTip(x)}>{i ? ' · ' : ''}{x}</span>)}</div>}
          {u.side === 'foe' && u.family && <div className={`tc-fam ${choice ? 'one' : ''}`} title={familyTip(u.family)}>{familyTip(u.family).replace(/^[^:]+: /, '')}</div>}
        </div>
      </div>
      {choice && (
        <div className="tc-pv">
          <div className="tc-pv-title">{choice.label}</div>
          {p && <CoinsLine p={p} />}
          {p?.estBy && Object.keys(p.estBy).length > 1
            ? Object.entries(p.estBy).map(([id, r]) => <div key={id} className="pv-dmg sm">{unitName(f, id)}: {r.min === r.max ? r.min : `${r.min}–${r.max}`} <small>dmg</small></div>)
            : p?.est && <div className="pv-dmg" title="Lowest–highest roll, with this target's Defense, Block, Vulnerable and the rest">{p.est.min === p.est.max ? p.est.min : `${p.est.min}–${p.est.max}`} <small>damage</small></div>}
          {p?.healEst && <div className="pv-heal">+{estStr(p.healEst)} <small>heal</small></div>}
          {p?.shieldEst && <div className="pv-shield">+{estStr(p.shieldEst)} <small>shield</small></div>}
          {p?.land?.filter(l => l.pct < 1).map((l, i) => <div key={i} className="pv-land">{l.what}: <b>{pct(l.pct)}</b> to land on {unitName(f, l.unit)}</div>)}
          {p?.note && <div className="pv-note">{p.note}</div>}
        </div>
      )}
      {!choice && (
        <div className="tc-status">
          {d.chips.length === 0 && d.injuries === 0 && <span className="muted">No statuses</span>}
          {d.dd && <div className="bad" title={TERM.deathsDoor}>💀 Death's Door: the next hit is another injury</div>}
          {d.injuries > 0 && <div className="bad" title={u.injuries.map(injuryTip).join('\n')}>🩹 {d.injuries}/3 injuries: {u.injuries.join(', ')}</div>}
          {d.chips.map(ch => <div key={ch.key} className={isBad(ch.status) ? 'bad' : 'good'} title={statusTip(ch.status, STATUS_NAME[ch.status], ch.count, ch.turns)}>{statusEmoji(ch.status)} {STATUS_NAME[ch.status]}{ch.plus ? '+' : ''} {ch.count}{ch.turns != null ? ` a turn · ${ch.turns} turn${ch.turns === 1 ? '' : 's'} left` : ''} <small className="tc-help">{STATUS_HELP[ch.status]}</small></div>)}
          {(u.intents ?? []).filter(i => i.shown).map((it, i) => <div key={'i' + i} className="intent-line">⚑ intends {abilityOf(u, it.ability)?.name ?? it.ability} → {unitName(f, it.target)}{it.big ? ' (BIG)' : ''}</div>)}
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------ log and after-fight

function LogPanel({ log, onClose }: { log: LogLine[]; onClose: () => void }) {
  const end = useRef<HTMLDivElement | null>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [log.length]);
  return (
    <aside className="log">
      <div className="log-head">Chronicle <button className="x" onClick={onClose}>✕</button></div>
      <div className="log-body">
        {log.map(l => <div key={l.id} className={`ll ll-${l.t}`}>{l.text}</div>)}
        <div ref={end} />
      </div>
    </aside>
  );
}

function AfterFight({ game, m, cs, onPick, onMenu }: { game: GameState; m: Manifest | null; cs: Choice[]; onPick: (c: Choice) => void; onMenu: () => void }) {
  const f = game.fight!, sk = game.skirmish!;
  const res = f.result ?? 'loss';
  const same = cs.filter(c => c.cmd.t === 'newFight' && !c.cmd.fresh);
  const fresh = cs.filter(c => c.cmd.t === 'newFight' && c.cmd.fresh);
  return (
    <div className="after">
      <div className="after-box">
        <h1 className={`after-title ${res}`}>{res === 'win' ? 'Victory' : res === 'retreat' ? 'Retreat' : 'Defeat'}</h1>
        <div className="after-sub">{sk.kind} fight #{sk.fights} · record {sk.wins}W {sk.losses}L</div>
        <div className="after-squad">
          {sk.squad.map(u => (
            <div key={u.id} className={`as-merc ${u.dead ? 'dead' : ''}`}>
              <div className="as-portrait"><Sprite u={u} m={m} className="portrait-img" /></div>
              <div className="as-name">{u.name}</div>
              {u.dead ? <div className="as-dead">✝ Fallen</div> : (
                <>
                  <div className="as-hp">❤ {u.deathsDoor ? "Death's Door" : `${u.hp}/${u.maxHp}`}</div>
                  <StressPips stress={u.stress} />
                  {u.injuries.length > 0 && <div className="as-inj">🩹 {u.injuries.join(', ')}</div>}
                </>
              )}
            </div>
          ))}
        </div>
        {same.length > 0 && (
          <div className="after-group">
            <h3>Press on with this squad</h3>
            <div className="after-btns">{same.map(c => <button key={c.id} className="btn-main" onClick={() => onPick(c)}>{c.cmd.t === 'newFight' ? kindLabel(c.cmd.kind) : c.label}</button>)}</div>
            <div className="after-note">Wounds, stress, injuries and the dead carry over.</div>
          </div>
        )}
        <div className="after-group">
          <h3>Hire a fresh squad</h3>
          <div className="after-btns">{fresh.map(c => <button key={c.id} className="btn-alt" onClick={() => onPick(c)}>{c.cmd.t === 'newFight' ? kindLabel(c.cmd.kind) : c.label}</button>)}</div>
        </div>
        <button className="btn-link" onClick={onMenu}>Back to the start screen</button>
      </div>
    </div>
  );
}

const kindLabel = (k?: string): string => (k === 'boss' ? '☠ Boss fight' : k === 'room' ? '🚪 Room fight' : '🕯 Hallway fight');

const STAT_TIP: Record<string, string> = {
  STR: 'Strength: coins for STR skills (heavy weapons, Fire…)', DEX: 'Dexterity: coins for DEX skills, and speed coins for turn order',
  CON: 'Constitution: max HP, and coins for CON skills', INT: 'Intelligence: coins for INT skills', CHA: 'Charisma: coins for CHA skills',
  LUK: 'Luck: speed coins and crits',
};

export { Reach } from './ability-info';
