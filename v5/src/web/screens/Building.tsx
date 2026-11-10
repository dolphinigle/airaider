// Building card (D-0303, D-0307, D-0308, D-0317, D-0320, D-0492; ui-language.md; the designer's "the BUILDING SCREN should be
// revamped"): a game sheet around ONE number. The head: Back, the name, the step Pips (the four step pictures on hover), the
// Prestige in use chip (its Drawer holds Disable and Enable), 🌳 Upgrades (Research) and ⋯ (the theme, Rest). The hero: the current
// step's art and the key number from buildingKey on a Gauge (last week, this week's projection as the ghost, so a worker added moves
// it at once), the goods it makes, its toggles and its relic socket. Then the workers (JobSlots), the production checklist (tick,
// stock against its make-until target), the War Room's Hunt for toggles, and the Captives' Yard's pens or the Training Pit's lessons.
// Display only: every press is a listed choice (or the outside-choice theme and makeUntil commands); every number is the engine's.

import { useRef, useState } from 'react';
import type { BuildingState, Choice, GameState } from '../../engine/types';
import type { BuildingKey } from '../../engine/index';
import { BUILDINGS } from '../../engine/data';
import { PIT, RESOURCE_GLYPH, YARD, activeNodes, assignAdd, figText, workNote, activeTier, buildingKey, captiveLesson, goodGlyph, penCap, pitSeatsFree, pitStudents, pitXp, buildingTree, laneOf, skillGlyph, treeOf, unlockedGoods } from '../../engine/index';
import { focusResearch } from '../researchView';
import { KIND_ICON, buildingImg, byId, findChoice } from '../look';
import { ChoiceBtn } from '../ui';
import { Badge, Chip, CountUp, Drawer, Gauge, IconBtn, Panel, Pips, Popover, PortraitCard, ScreenHead, Slot, Stepper, Toggle, num, signed, tip } from '../kit';
import { JobSlots } from './JobSlots';
import { RelicSocket, Rest } from './parts';
import type { ScreenProps } from './props';
import './building.css';

type Send = ScreenProps['send'];

/** The current step's art, 1:1 (the ground pattern while the file is missing). */
function Art({ name, tier }: { name: string; tier: number }) {
  const src = buildingImg(name, tier), [bad, setBad] = useState('');
  return bad === src ? <span className="bs-noart" aria-hidden="true" /> : <img src={src} alt="" draggable={false} onError={() => setBad(src)} />;
}

/** The step Pips; hovering (or focusing) them shows the four step pictures, the current one lit. */
function Steps({ b, runs }: { b: BuildingState; runs: number }) {
  return (
    <span className="bs-steps" tabIndex={0} data-testid="steps">
      <Pips n={b.tier} max={4} tone="gold" tip={[`Step ${b.tier} of 4`, runs < b.tier ? `runs at step ${runs}: Prestige short` : null]} />
      <span className="bs-strip" aria-hidden="true">
        {[1, 2, 3, 4].map(t => <span key={t} className={`bs-thumb${t === b.tier ? ' cur' : t > b.tier ? ' lock' : ''}`}><Art name={b.name} tier={t} /></span>)}
      </span>
    </span>
  );
}

/** The display scale of the key Gauge: the larger of this week and last week stands at 80% (display only). */
const keyMax = (a: number, b: number): number => Math.max(1, a, b) * 1.25;

/** A good stopped for want of an input, in game words ('🍚 gruel needs 🌾 grain'): buildingKey's blocked. */
const blockedLine = (x: BuildingKey['blocked'][number]): string => `${x.icon} ${x.good} needs ${x.needs.map((g, i) => `${x.icons[i]} ${g}`).join(' and ')}`;

/** The one key number (ui-language.md section 6) in big type over its Gauge: last week filled, this week's projection as the ghost. */
function KeyNumber({ s, name, cs }: { s: GameState; name: string; cs: Choice[] }) {
  const k = buildingKey(s, name), note = workNote(k, assignAdd(cs, name));
  const big = k.kind === 'need'
    ? <span className={`bs-big${k.serves ? '' : ' short'}`}><span className="bs-ic" aria-hidden="true">{k.serves ? k.icon : '❗'}</span><span className="bs-word">{k.serves ? `serves ${k.need}` : `${k.need} not served`}</span></span>
    : k.kind === 'housing'
      ? <span className="bs-big"><span className="bs-ic" aria-hidden="true">{k.icon}</span><span className="bs-n">{k.value}/{k.slots}</span></span>
      : <span className="bs-big"><span className="bs-ic" aria-hidden="true">{k.icon}</span><span className="bs-n">{k.kind === 'goods' ? '+' : ''}<CountUp n={k.value} /></span>{k.kind !== 'prestige' && <span className="bs-unit">/ wk</span>}
        {Math.abs(k.value - k.last) > 0.05 && <span className={`bs-d ${k.value > k.last ? 'up' : 'down'}`} {...tip(['Against last week', `${num(k.last)} → ${num(k.value)}`])}>{signed(k.value - k.last)}</span>}</span>;
  const [value, last] = k.kind === 'need' ? [k.wp, k.lastWp] : [k.value, k.last];
  const tone = k.kind === 'prestige' ? 'prestige' : k.kind === 'need' ? 'morale' : 'ok';
  return (
    <div className="bs-key" data-testid="key-number" {...tip(k.tip)}>
      <div className="bs-keyrow">
        {big}
        {k.eff != null && <Badge kind="lowEff" tip={['Efficiency', `${Math.round(k.eff * 100)}%`, 'Prestige short or an entry disabled']} />}
        {k.blocked.length > 0 && <span data-testid="key-blocked"><Badge kind="warn" tip={['Out of inputs', ...k.blocked.map(blockedLine)]} /></span>}
      </div>
      {k.kind === 'housing'
        ? <Gauge size="lg" tone="morale" value={k.value} max={Math.max(1, k.slots)} tip={k.tip} />
        : <Gauge size="lg" tone={tone} value={last} ghost={value} max={keyMax(value, last)} tip={k.tip} />}
      {k.kind !== 'housing' && k.kind !== 'none' && (
        <div className="bs-work" data-testid="work-line" {...tip(['Work a week', k.workText, ...k.parts.slice(0, 6).map(p => `${p.kind === 'base' ? '+' + figText(p.value) : p.label === 'Prestige short' ? '×' + p.value.toFixed(2) : '+' + Math.round(p.value * 100) + '%'} ${p.label} (${p.source})`)])}>
          <span aria-hidden="true">{RESOURCE_GLYPH.work}</span><b>{figText(k.wp)}</b><span className="bs-wsplit">base {figText(k.base)} × {k.effMult.toFixed(2)}</span>
          {Math.abs(k.wp - k.lastWp) > 0.005 && <span className={`bs-d ${k.wp > k.lastWp ? 'up' : 'down'}`} {...tip(['Against last week', `${figText(k.lastWp)} → ${figText(k.wp)}`])}>{k.wp > k.lastWp ? '+' : '−'}{figText(Math.abs(k.wp - k.lastWp))}</span>}
        </div>
      )}
      {note && <p className="bs-note" data-testid="work-note">{note}</p>}
      {k.kind === 'goods' && k.goods.length > 1 && (
        <div className="bs-goods">{k.goods.map(g => <Chip key={g.good} size="sm" icon={g.icon} n={g.units} tip={[g.good, `this week ${num(g.units)}`, `last week ${num(g.last)}`]} />)}</div>
      )}
    </div>
  );
}

/** The building's toggles as icon switches (the tree's toggle nodes; a good it uses is its icon). */
function Toggles({ name, cs, send }: { name: string; cs: Choice[]; send: Send }) {
  const ts = cs.filter(c => c.cmd.t === 'toggle');
  if (!ts.length) return null;
  return <span className="bs-toggles">{ts.map(c => {
    const cmd = c.cmd as { toggle: string; on: boolean }, n = treeOf(name).find(x => x.id === cmd.toggle);
    const icon = n?.consumes?.length ? goodGlyph(n.consumes[0]!) : '⚙️';
    return <Toggle key={c.id} on={!cmd.on} icon={icon} c={c} send={send} tip={[n?.label ?? cmd.toggle, n?.consumes?.length ? `uses ${n.consumes.join(' or ')}` : null, c.label]} />;
  })}</span>;
}

/** The make-until rule (D-0324), in the stock gauge's tip. */
const MAKE_RULE = 'Makes the lowest-stock ticked good below its target until the week\'s work is spent; with no target, as stock allows.';

/** One production row: the tick Toggle, the stock Gauge with the target tick, the target Stepper (+ is mk<n>, the number opens makeUntil) and × (mk<n>x). */
function GoodRow({ s, b, g, cs, send, blocked }: { s: GameState; b: BuildingState; g: string; cs: Choice[]; send: Send; blocked?: BuildingKey['blocked'][number] }) {
  const tick = findChoice(cs, 'tick', x => x.good === g), on = b.ticks.includes(g);
  const up = findChoice(cs, 'makeUntil', x => x.good === g && x.n != null), clear = findChoice(cs, 'makeUntil', x => x.good === g && x.n == null);
  const stock = s.stock[g] ?? 0, target = b.targets?.[g];
  const edit = (v: number): void => { if (v >= 0) send({ id: 'makeUntil', label: `Make ${g} until ${v}`, cmd: { t: 'makeUntil', building: b.name, good: g, n: v } }); };
  return (
    <div className={`bs-good${on ? '' : ' off'}`} data-testid="good-row" data-good={g}>
      <Toggle on={on} icon={goodGlyph(g)} c={tick} send={send} tip={[g, on ? 'Made here: tap to stop' : 'Not made: tap to make']} />
      <Gauge size="md" tone="ok" value={stock} max={Math.max(1, stock, target ?? 0) * 1.25} target={target} label={num(stock)}
        tip={[g, `stock ${num(stock)}`, target != null ? `make until ${num(target)}` : 'no target', blocked ? blockedLine(blocked) : null, MAKE_RULE]} />
      {blocked && <span className="bs-need" data-testid="good-blocked" {...tip(['Out of inputs', blockedLine(blocked)])}><Badge kind="warn" tip={['Out of inputs', blockedLine(blocked)]} /><span className="bs-needic" aria-hidden="true">{blocked.icons.join('')}</span></span>}
      {on && <span className="bs-target"><Stepper value={target ?? '–'} plusC={up} send={send} onEdit={edit} tip={['Make until', target != null ? num(target) : 'no target', 'Tap the number to type one']} /></span>}
      {clear && <button type="button" className="bs-x" aria-label={`Clear the ${g} target`} {...tip([clear.label], { named: true })} onClick={() => send(clear)}>×</button>}
    </div>
  );
}

function Production({ s, b, cs, send }: { s: GameState; b: BuildingState; cs: Choice[]; send: Send }) {
  const goods = unlockedGoods(s, b);
  if (!goods.length || !cs.some(c => c.cmd.t === 'tick')) return null;
  const blocked = buildingKey(s, b.name).blocked;
  return <Panel className="bs-prod" testid="production">{goods.map(g => <GoodRow key={g} s={s} b={b} g={g} cs={cs} send={send} blocked={blocked.find(x => x.good === g)} />)}</Panel>;
}

/** The War Room's Hunt for: a Toggle per reward kind (the tg choices), then with goods on, a Toggle per wanted good. */
function HuntFor({ s, cs, send }: { s: GameState; cs: Choice[]; send: Send }) {
  const kinds = cs.filter(c => c.cmd.t === 'target'), goods = cs.filter(c => c.cmd.t === 'targetGood');
  if (!kinds.length && !goods.length) return null;
  const want = s.quest.target.good;
  const KICON: Record<string, string> = { gold: RESOURCE_GLYPH.gold, recruit: KIND_ICON.recruit!, captive: KIND_ICON.captive!, goods: '📦' };
  const wanted = [...new Set([...(want ? [want] : []), ...goods.map(c => (c.cmd as { good: string | null }).good).filter((x): x is string => !!x)])];
  return (
    <Panel title="Hunt for" icon="🎯" testid="hunt-for">
      <span className="bs-toggles">{kinds.map(c => {
        const cmd = c.cmd as { kind: string; on: boolean };
        return <Toggle key={c.id} on={!cmd.on} icon={KICON[cmd.kind] ?? '❔'} c={c} send={send} tip={[cmd.kind.charAt(0).toUpperCase() + cmd.kind.slice(1), c.label]} />;
      })}</span>
      {wanted.length > 0 && <span className="bs-toggles">{wanted.map(g => {
        const c = g === want ? goods.find(x => (x.cmd as { good: string | null }).good === null) : goods.find(x => (x.cmd as { good: string | null }).good === g);
        return <Toggle key={g} on={g === want} icon={goodGlyph(g)} c={c} send={send} tip={[g, g === want ? 'Wanted next week' : 'Want it next week']} />;
      })}</span>}
    </Panel>
  );
}

/** The Prestige in use chip and its Drawer: each entry with its cost and Disable or Enable (dis/en choices). */
function InUse({ s, name, cs, send }: { s: GameState; name: string; cs: Choice[]; send: Send }) {
  const [open, setOpen] = useState(false);
  const entries = s.base.prestige.entries.filter(e => e.building === name);
  if (!entries.length) return null;
  const used = entries.filter(e => !e.disabled).reduce((a, e) => a + e.cost, 0);
  return (
    <>
      <Chip icon={RESOURCE_GLYPH.prestige} n={used} text="in use" tone="prestige" onClick={() => setOpen(true)} tip={['Prestige in use here', `${entries.length} entr${entries.length === 1 ? 'y' : 'ies'}`, 'Tap for Disable and Enable']} />
      <Drawer open={open} onClose={() => setOpen(false)} title="Prestige in use" icon={RESOURCE_GLYPH.prestige} testid="inuse-drawer">
        <div className="bs-entries">{entries.map(e => {
          const c = findChoice(cs, e.disabled ? 'enable' : 'disable', x => x.entry === e.id);
          return (
            <div key={e.id} className={`bs-entry${e.disabled ? ' off' : ''}`}>
              <span className="bs-elabel">{e.label.replace(`${name}: `, '')}</span>
              <Chip size="sm" icon={RESOURCE_GLYPH.prestige} n={e.cost} tone="prestige" tip={['Prestige', `${e.cost} in use`]} />
              {!e.disabled && e.eff < 1 && <Badge kind="lowEff" tip={['Efficiency', `${Math.round(e.eff * 100)}%`]} />}
              <ChoiceBtn c={c} send={send} kind="small" title={e.disabled ? c?.label : 'It stays built, goes dark and frees its Prestige; nothing refunds.'} why={e.disabled ? `Needs ◆${e.cost} free` : ''}>{e.disabled ? 'Enable' : 'Disable'}</ChoiceBtn>
            </div>
          );
        })}</div>
      </Drawer>
    </>
  );
}

// The theme command carries free text, so it is outside choices() by design (index.ts OUTSIDE_CHOICES); the base module checks it.
function Theme({ s, name, send }: { s: GameState; name: string; send: Send }) {
  const b = s.base.buildings[name]!, [text, setText] = useState('');
  return (
    <div className="bs-theme">
      {b.theme && <p><b>{b.theme.title}</b> <span className="flav">"{b.theme.text}"</span></p>}
      <form className="row" onSubmit={e => { e.preventDefault(); if (text.trim()) { send({ id: 'theme', label: 'Set theme', cmd: { t: 'theme', building: name, text: text.trim() } }); setText(''); } }}>
        <input className="txt" value={text} maxLength={200} placeholder="a smoky dwarven forge…" aria-label="Theme" onChange={e => setText(e.target.value)} />
        <button type="submit" className="btn small" disabled={!text.trim()}>Theme</button>
      </form>
    </div>
  );
}

/** The open choices the sheet draws itself (Back, 🌳 Upgrades, the Smithy's Forge, the Yard's Pens); the rest go to ⋯. */
const SHOWN = ['back', 'research', 'forge', 'pens'];
const HANDLED = ['buy', 'toggle', 'tick', 'assign', 'unassign', 'placeRelic', 'unplaceRelic', 'disable', 'enable', 'target', 'targetGood', 'makeUntil', 'pitLesson'];

/** ⋯: the theme (with the AI on) and every listed choice the sheet draws nowhere else (Rest). */
function Menu({ s, name, cs, send, aiOn }: { s: GameState; name: string; cs: Choice[]; send: Send; aiOn: boolean }) {
  const [open, setOpen] = useState(false);
  const at = useRef<HTMLSpanElement>(null);
  const theme = aiOn && name !== 'Dormitory';
  const rest = cs.filter(c => !SHOWN.includes(c.id) && !HANDLED.includes(c.cmd.t));
  if (!theme && !rest.length) return null;
  return (
    <span className="bs-menu" ref={at} data-testid="building-more">
      <IconBtn icon="⋯" tip={['More']} onClick={() => setOpen(o => !o)} />
      <Popover anchor={at} open={open} onClose={() => setOpen(false)} title="More" testid="building-menu">
        {theme && <Theme s={s} name={name} send={send} />}
        <Rest cs={cs} send={c => { setOpen(false); send(c); }} handled={HANDLED} skip={SHOWN} open />
      </Popover>
    </span>
  );
}

/** D-0428: the Captives' Yard's pens (faces on Pips, the door to the Pens screen) and the Training Pit's captive lessons. */
function Captives({ s, name, cs, send }: { s: GameState; name: string; cs: Choice[]; send: Send }) {
  const [at, setAt] = useState<HTMLElement | null>(null), [who, setWho] = useState<string | null>(null);
  if (name === YARD) {
    const pens = byId(cs, 'pens'), n = s.roster.pens.length, cap = penCap(s);
    return (
      <Panel title="Pens" icon="⛓️" right={<ChoiceBtn c={pens} send={send} kind="small go">Open ▸</ChoiceBtn>} testid="yard-pens">
        <div className="bs-crow">
          <Pips n={n} max={cap} tip={['Captives in the pens', `${n} of ${cap}`]} />
          {s.roster.pens.map(c => <PortraitCard key={c.id} m={c} size="xs" level={false} tip={[c.name, 'captive']} />)}
        </div>
      </Panel>
    );
  }
  if (name !== PIT) return null;
  const seated = pitStudents(s), free = pitSeatsFree(s), xp = pitXp(s);
  // every lesson choice (Train for a captive in the pens, Switch for a seated one); a free seat's '+' lists the unseated captives',
  // a seated captive's face its own Switch choices (listed even with every seat taken)
  const train = cs.filter(c => c.cmd.t === 'pitLesson' && (c.cmd as { skill: string | null }).skill);
  const sat = new Set(seated.map(c => c.id)), unitOf = (c: Choice): string => (c.cmd as { unit: string }).unit;
  const fresh = train.filter(c => !sat.has(unitOf(c))), shown = who ? train.filter(c => unitOf(c) === who) : fresh;
  const openFor = (el: HTMLElement, id: string | null): void => { setWho(id); setAt(el); };
  return (
    <Panel title="Captive lessons" icon="🎓" right={<Chip size="sm" icon="✦" n={xp} text="/ wk" tone="xp" tip={['Skill XP a week', `${xp} for each captive in a lesson`, 'Skill XP only: a captive has no level']} />} testid="pit-lessons">
      <div className="bs-crow">
        {seated.map(c => {
          const l = captiveLesson(s, c), stop = findChoice(cs, 'pitLesson', x => x.unit === c.id && x.skill === null), sk = c.pitSkill!;
          const sw = train.some(x => unitOf(x) === c.id);
          return (
            <span key={c.id} className="bs-seat" data-testid="pit-seat">
              {(() => {
                const face = <PortraitCard m={c} size="sm" level={false} name={false} tip={[c.name, `${skillGlyph(sk)} ${sk} ${c.skills[sk]?.level ?? ''}`, l.why ? `paused: ${l.why}` : `+${l.xp} XP a week`, sw ? 'Tap to switch the skill' : null]}
                  badges={l.why ? [{ kind: 'warn', tip: ['Paused', l.why] }] : undefined} />;
                return sw ? <button type="button" className="bs-seatbtn" data-testid="pit-switch" aria-label={`Switch ${c.name}'s lesson`} onClick={e => openFor(e.currentTarget, c.id)}>{face}</button> : face;
              })()}
              <span className="bs-seatsk">{skillGlyph(sk)}{c.skills[sk]?.level}</span>
              {stop && <button type="button" className="jb-x" aria-label={`Stop ${c.name}'s lesson`} {...tip([stop.label], { named: true })} onClick={() => send(stop)}>×</button>}
            </span>
          );
        })}
        {Array.from({ length: free }, (_, i) => fresh.length
          ? <Slot key={i} state="empty" size="sm" label="Train a captive" testid="pit-plus" onClick={e => openFor(e.currentTarget, null)} />
          : <span key={i} className="jb-off"><Slot state="empty" size="sm" label={s.roster.pens.length ? 'No skill to teach' : 'No captives in the pens'} /></span>)}
      </div>
      <Popover anchor={at} open={!!at} onClose={() => setAt(null)} title={who ? 'Switch' : 'Train'} testid="pit-pop">
        <div className="jb-picks">{shown.map(c => {
          const cmd = c.cmd as { unit: string; skill: string }, m = s.roster.pens.find(x => x.id === cmd.unit), pv = c.preview as { level?: number; xp?: number; why?: string } | undefined;
          return (
            <button key={c.id} type="button" className="jb-pick" {...tip([c.label], { named: true })} onClick={() => { setAt(null); send(c); }}>
              {m && <PortraitCard m={m} size="xs" level={false} />}
              <span className="jb-pname">{m?.name ?? cmd.unit}</span>
              <span className="jb-plv">{skillGlyph(cmd.skill)}{pv?.level ?? ''}</span>
              {pv?.xp != null && <Chip size="sm" icon="✦" n={pv.xp} tone="xp" tip={['Skill XP a week', `${pv.xp}`]} />}
              {pv?.why && <Badge kind="warn" tip={['Paused', pv.why]} />}
            </button>
          );
        })}</div>
      </Popover>
    </Panel>
  );
}

/** 🌳 Upgrades: the card's `research` choice, opening Research on this building; the count of what it can buy now as a Badge. */
function Upgrades({ s, name, cs, send }: { s: GameState; name: string; cs: Choice[]; send: Send }) {
  const go = byId(cs, 'research');
  if (!go) return null;
  const ready = buildingTree(s, name).ready; // the same count as Research's rail and the Base tile's ▲N
  return <span data-testid="card-upgrades"><IconBtn icon="🌳" tip={['Upgrades', ready ? `▲${ready} can be bought now` : 'nothing to buy now']} badge={ready || undefined} c={go} send={c => { focusResearch(laneOf(name), name); send(c); }} /></span>;
}

export function Building({ s, cs, send, aiOn }: ScreenProps) {
  const name = s.screen.id ?? '', b = s.base.buildings[name], def = BUILDINGS[name];
  if (!b || !def) return <section className="screen"><ScreenHead title={name || 'Building'} cs={cs} send={send} /><p className="note">Not built.</p></section>;
  const runs = activeTier(activeNodes(s, b));
  const relic = !b.rooms.length ? <RelicSocket s={s} cs={cs} send={send} slot={{ kind: 'building', building: name }} /> : null;
  return (
    <section className="screen bsheet" data-testid="building-card">
      <ScreenHead title={<span className="bs-title">{name}<Steps b={b} runs={runs} /></span>} cs={cs} send={send}
        right={<>{byId(cs, 'forge') && <span data-testid="card-forge"><ChoiceBtn c={byId(cs, 'forge')} send={send} kind="small go">🔨 Forge ▸</ChoiceBtn></span>}<InUse s={s} name={name} cs={cs} send={send} /><Upgrades s={s} name={name} cs={cs} send={send} /><Menu s={s} name={name} cs={cs} send={send} aiOn={aiOn} /></>} />
      <div className="bs-hero">
        <span className="bs-art" {...tip([name, b.theme?.title ?? null, def.base.text && !/^(Unlocks around tier|Keep from tier)/.test(def.base.text) ? def.base.text : null])}><Art name={name} tier={b.tier} /></span>
        <Panel className="bs-headline">
          <KeyNumber s={s} name={name} cs={cs} />
          {(relic || cs.some(c => c.cmd.t === 'toggle')) && <div className="bs-mods"><Toggles name={name} cs={cs} send={send} />{relic}</div>}
        </Panel>
      </div>
      <div className="bs-body">
        {b.jobs.length > 0 && <Panel className="bs-workers" testid="workers"><JobSlots s={s} b={b} cs={cs} send={send} /></Panel>}
        <Production s={s} b={b} cs={cs} send={send} />
        <HuntFor s={s} cs={cs} send={send} />
        <Captives s={s} name={name} cs={cs} send={send} />
      </div>
    </section>
  );
}
