// The base (DD's hamlet): buildings around a night square, their screens (Shop.tsx), the merc sheet. The engine holds which screen is
// open (Campaign.open, opened with an `open` command); a building with no `open` choice right now shows its look with the choices it has.
import { useState, type CSSProperties, type ReactNode } from 'react';
import { able, levelsReady, P, roman, squadSize, TITLES } from '../engine/index';
import type { Campaign as Camp, Choice, Command, Unit } from '../engine/types';
import { acceptBlock, bedsInfo, forgePrice, gearMax, prestigeInfo, slots } from '../engine/base';
import type { Manifest } from './look';
import { BUILDINGS, buildingOf, type BKey } from './camp-look';
import { TERM } from './glossary';
import { ChoiceBtn, QuestCard, RosterBar, byId, weekBadge } from './camp-ui';
import { BuildingArt, SPOTS, TownBackdrop, artRatio } from './Town';
import { BScreen, Barracks, Care, Forge, LeaveTown, MercDetail, Merchant, Mine, Prestige, Recruiting, Training, type Cmds } from './Shop';

type Pick = (c: Choice) => void;
const B_NAME = (k: BKey): string => (k === 'prestige' ? 'Prestige' : BUILDINGS.find(b => b.key === k)!.name);
export const placeKey = (place: string): BKey | null => (place === 'Prestige' ? 'prestige' : BUILDINGS.find(b => b.name === place)?.key ?? null);
const isOpen = (c: Choice): c is Choice & { cmd: Extract<Command, { t: 'open' }> } => c.cmd.t === 'open';
export const openChoice = (cs: Choice[], place: string | null): Choice | undefined => cs.find(c => isOpen(c) && c.cmd.place === place);

/** a choice's building for the base view; a merc's week action goes to its building (back to rest: the one it leaves) */
function homeOf(c: Choice, camp: Camp): BKey | null {
  if (c.cmd.t === 'setAction') {
    const a = c.cmd.action === 'rest' ? camp.actions?.[c.cmd.merc] : c.cmd.action;
    return a === 'infirmary' ? 'infirmary' : a === 'tavern' ? 'tavern' : null;
  }
  if (isOpen(c)) return null;
  return buildingOf(c);
}

// ------------------------------------------------------------ the hub

export function Hub({ camp, cs, m, onPick, onCmds, onSheet, local, setLocal }: { camp: Camp; cs: Choice[]; m: Manifest | null; onPick: Pick; onCmds: Cmds; onSheet: (id: string) => void; local: BKey | null; setLocal: (k: BKey | null) => void }) {
  const eopen = camp.open ?? null;
  const engineMerc = eopen?.startsWith('merc:') ? eopen.slice(5) : null;
  const engineKey = eopen && !engineMerc ? placeKey(eopen) : null;
  const back = openChoice(cs, null);
  const [deadSel, setDeadSel] = useState<string | null>(null); // the fallen have no engine screen: a read-only look
  const [leave, setLeave] = useState(false);
  const per = Object.fromEntries(BUILDINGS.map(b => [b.key, [] as Choice[]])) as Record<BKey, Choice[]>;
  if (!eopen) for (const c of cs) { const k = homeOf(c, camp); if (k) per[k].push(c); }
  const orders = eopen ? [] : cs.filter(c => !homeOf(c, camp) && !isOpen(c) && c.cmd.t !== 'setAction');
  const endWeek = orders.find(c => c.cmd.t === 'continue');
  const living = camp.roster.filter(u => !u.dead);
  const ready = living.filter(u => levelsReady(u) > 0).length;
  const booked = (a: string): number => living.filter(u => camp.actions?.[u.id] === a).length;
  // the Mine's work you can do now (D-0216): a material ticket to pull, a pulled material you can take; the Forge's: a material whose forge fee you have
  const forgeFee = (m: { level: number; star: number }): number => forgePrice(Math.min(m.level, gearMax(camp)), m.star);
  const mineTix = camp.tickets.filter(x => x.kind === 'material').length, mineWait = (camp.pending ?? []).filter(p => p.kind === 'material').length;
  const mineBuy = (camp.pending ?? []).filter(p => p.kind === 'material' && !acceptBlock(camp, p)).length;
  const forgeNow = (camp.materials ?? []).filter(m => camp.gold >= forgeFee(m)).length;
  const shortNoTicket = camp.phase === 'shop' && living.length < squadSize(camp.tier) && !camp.tickets.some(x => x.kind === 'recruit') && !(camp.pending ?? []).some(x => x.kind === 'recruit');
  const forgeShort = (camp.materials ?? []).filter(m => camp.gold < forgeFee(m)).map(forgeFee);

  const click = (k: BKey): void => { setDeadSel(null); const c = openChoice(cs, B_NAME(k)); if (c) onPick(c); else setLocal(k); };
  const status = (k: BKey): { text: string; hot: boolean } => {
    const can = !!openChoice(cs, B_NAME(k)) || per[k].length > 0;
    switch (k) {
      case 'board': return camp.phase === 'week' ? { text: `${camp.board.length} quest${camp.board.length === 1 ? '' : 's'}${camp.reserve ? ' + reserve' : ''}`, hot: true } : { text: 'new quests next week', hot: false };
      case 'barracks': return { text: bedsInfo(camp), hot: false };
      case 'recruit': { const t = camp.tickets.filter(x => x.kind === 'recruit').length, p = (camp.pending ?? []).filter(x => x.kind === 'recruit').length; return { text: `${t} 🎟${p ? ` · ${p} waiting` : ''}`, hot: can && (t > 0 || p > 0) }; }
      case 'infirmary': return { text: `${booked('infirmary')}/${slots(camp, 'Infirmary')} beds booked`, hot: per.infirmary.length > 0 && living.some(u => u.injuries.length) };
      case 'tavern': return { text: `${booked('tavern')}/${slots(camp, 'Tavern')} seats booked`, hot: false };
      case 'merchant': return { text: `${(camp.stock ?? []).length} wares`, hot: can && shortNoTicket };
      case 'forge': { const mt = (camp.materials ?? []).length; return { text: mt ? `${mt} material${mt === 1 ? '' : 's'}` : `Lv ${camp.buildings.Forge ?? 1}`, hot: can && forgeNow > 0 }; }
      case 'mine': return { text: mineTix || mineWait ? `${mineTix} 🎟${mineWait ? ` · ${mineWait} waiting` : ''}` : `${Math.round((camp.mineAcc ?? 0) * 100)}% dug`, hot: can && (mineTix > 0 || mineBuy > 0) };
      case 'training': return { text: ready ? `${ready} ready to level` : 'no one ready', hot: can && ready > 0 };
      default: return { text: '', hot: false };
    }
  };
  // the Barracks screen also holds the merc sheet: the engine's merc screen ('merc:<id>') shows inside it
  const inBarracks = !!engineMerc || engineKey === 'barracks' || local === 'barracks' || !!deadSel;
  const panel = inBarracks ? 'barracks' : engineKey ?? local;
  const panelCs = eopen ? cs.filter(c => c !== back) : panel ? per[panel] : [];
  const close = (): void => { if (eopen && back) onPick(back); setLocal(null); setDeadSel(null); };
  const selectMerc = (id: string | null): void => {
    const u = id ? byId(camp, id) : null;
    if (u?.dead) { setDeadSel(u.id); if (engineMerc) onPick(back!); if (!engineKey) setLocal('barracks'); return; }
    setDeadSel(null);
    const cmds: Command[] = [];
    if (eopen) cmds.push({ t: 'open', place: null });
    if (id) cmds.push({ t: 'open', place: `merc:${id}` });
    else if (camp.phase === 'shop') cmds.push({ t: 'open', place: 'Barracks' });
    else setLocal('barracks');
    if (cmds.length) onCmds(cmds);
  };
  const [hov, setHov] = useState<string | null>(null);
  // what now: the next useful steps, each a click away (display only: read from the state and the choices)
  const todo: { text: ReactNode; k?: BKey }[] = [];
  const pi = prestigeInfo(camp);
  if (camp.phase === 'week') {
    const refuse = living.filter(u => u.stress >= 100 && camp.actions?.[u.id] !== 'tavern');
    const hurt = living.filter(u => u.injuries.length && camp.actions?.[u.id] !== 'infirmary');
    if (refuse.length) todo.push({ text: <>🍺 {refuse.map(u => u.name).join(', ')} at 100 stress refuse{refuse.length === 1 ? 's' : ''} quests: book the <b>Tavern</b></>, k: 'tavern' });
    if (hurt.length) todo.push({ text: <>⚕ {hurt.map(u => u.name).join(', ')} {hurt.length === 1 ? 'is' : 'are'} injured: the <b>Infirmary</b> treats one injury (costs that merc's week)</>, k: 'infirmary' });
    const tense = living.filter(u => u.stress >= 50 && u.stress < 100 && camp.actions?.[u.id] !== 'tavern');
    if (tense.length && !refuse.length) todo.push({ text: <>🍺 {tense.map(u => u.name).join(', ')} {tense.length === 1 ? 'is' : 'are'} stressed: a <b>Tavern</b> week helps</>, k: 'tavern' });
    const goable = living.filter(u => able(u) && camp.actions?.[u.id] !== 'tavern' && camp.actions?.[u.id] !== 'infirmary').length, need = squadSize(camp.tier);
    if (goable < need) todo.push({ text: <>👤 Only {goable} merc{goable === 1 ? '' : 's'} can go; quests take {need}. Take the week off at the board, then hire in the shop phase: the <b>Merchant</b> always sells a plain recruit ticket</>, k: 'board' });
    else todo.push(camp.board.length || camp.reserve ? { text: <>📜 Pick a quest at the <b>Notice Board</b>; mercs who stay home rest (−{P.camp.rest} stress)</>, k: 'board' } : { text: <>No quests left: take the week off at the board</>, k: 'board' });
  } else {
    if (shortNoTicket) todo.push({ text: <>👤 {living.length} of the {squadSize(camp.tier)} mercs a quest takes: buy a recruit ticket at the <b>Merchant</b>, then hire at the <b>Recruiting Hall</b></>, k: 'merchant' });
    if (ready) todo.push({ text: <>⬆ {ready} merc{ready === 1 ? '' : 's'} must level up at the <b>Training Hall</b> before you leave town</>, k: 'training' });
    const rt = camp.tickets.filter(x => x.kind === 'recruit').length, rp = (camp.pending ?? []).filter(x => x.kind === 'recruit').length;
    if (rt || rp) todo.push({ text: <>🎟 {rt ? `${rt} recruit ticket${rt === 1 ? '' : 's'} to pull` : `${rp} recruit${rp === 1 ? '' : 's'} waiting`} at the <b>Recruiting Hall</b></>, k: 'recruit' });
    if (mineTix || mineWait) todo.push({ text: <>⛏ {mineTix ? `${mineTix} material ticket${mineTix === 1 ? '' : 's'} to pull` : `${mineWait} material${mineWait === 1 ? '' : 's'} waiting`} at the <b>Mine</b></>, k: 'mine' });
    if (forgeNow) todo.push({ text: <>⛓ {forgeNow} material{forgeNow === 1 ? '' : 's'} at the <b>Forge</b>: better kits raise the coin cap</>, k: 'forge' });
    else if (forgeShort.length) todo.push({ text: <>⛓ A material waits at the <b>Forge</b>: save {Math.min(...forgeShort)} gold for the forge fee</>, k: 'forge' });
    if (!pi.block) todo.push({ text: <>🚩 Prestige {roman(pi.next)} is ready: raise the <b>banner</b></>, k: 'prestige' });
    else if (pi.met && !pi.auto) todo.push({ text: <>🚩 Prestige {roman(pi.next)}'s deed is done: save {pi.price} gold for it</>, k: 'prestige' });
    todo.push({ text: <>🛒 The <b>Merchant</b> sells tickets; then <b>Leave town</b> (top right)</>, k: 'merchant' });
  }
  const selUnit = engineMerc ? byId(camp, engineMerc) ?? null : deadSel ? byId(camp, deadSel) ?? null : null;
  return (
    <div className="hub">
      <div className="town">
        <TownBackdrop />
        <PrestigeBanner camp={camp} hot={camp.phase === 'shop' && !pi.block} onClick={() => click('prestige')} />
        {SPOTS.map(s => {
          const k = s.key as Exclude<BKey, 'prestige'>;
          const style: CSSProperties = { left: `${s.left}%`, bottom: `${s.bottom}%`, height: `${s.h}%`, zIndex: s.z, aspectRatio: String(artRatio(k)) };
          return (
            <div key={s.key} className={`bld bld-${s.key} ${status(s.key).hot ? 'hot' : ''} ${hov === s.key ? 'hov' : ''}`} style={style} onClick={() => click(s.key)}
              onMouseEnter={() => setHov(s.key)} onMouseLeave={() => setHov(h => (h === s.key ? null : h))}>
              <BuildingArt k={k} lit />
              {s.key === 'tavern' && <div className="smoke"><i /><i /><i /></div>}
              {s.key === 'forge' && <div className="sparks"><i /><i /><i /><i /></div>}
            </div>
          );
        })}
        {SPOTS.map(s => { // the signs hang in their own layer, above every roof (a front building never hides a back one's sign)
          const b = BUILDINGS.find(x => x.key === s.key)!, st = status(s.key), k = s.key as Exclude<BKey, 'prestige'>;
          const style: CSSProperties = { left: `${s.left}%`, bottom: `${s.bottom}%`, height: `${s.h}%`, aspectRatio: String(artRatio(k)) };
          return (
            <div key={s.key} className={`bld-tag tag-${s.key} ${st.hot ? 'hot' : ''} ${hov === s.key ? 'hov' : ''}`} style={style}>
              <div className="sign" title={b.blurb} onClick={() => click(s.key)} onMouseEnter={() => setHov(s.key)} onMouseLeave={() => setHov(h => (h === s.key ? null : h))}>
                <span className="sign-ico emo">{b.icon}</span>
                <span className="sign-name">{b.name}<small>{camp.buildings[b.name] != null ? ` ${roman(camp.buildings[b.name]!)}` : ''}</small></span>
                <span className="sign-sub">{st.text}</span>
                {st.hot && <span className="sign-bang" aria-hidden>!</span>}
              </div>
            </div>
          );
        })}
        <div className="hub-hint">
          <div className="hh-head">{camp.phase === 'week' ? `Week ${camp.week}: plan the week` : 'Shop phase: spend freely, it costs no merc-week'}</div>
          <ol className="hh-list">
            {todo.map((t, i) => <li key={i} className={t.k ? 'go' : ''} onClick={t.k ? () => click(t.k!) : undefined}>{t.text}</li>)}
          </ol>
        </div>
        <div className="hub-orders">
          {orders.filter(c => c !== endWeek).map(c => <ChoiceBtn key={c.id} c={c} onPick={onPick} />)}
          {endWeek && <button className="btn-main end-week" onClick={() => setLeave(true)}>🌙 Leave town ▸ week {camp.week + 1}</button>}
        </div>
      </div>
      <RosterBar camp={camp} m={m} onClick={u => (u.dead ? selectMerc(u.id) : onSheet(u.id))} badge={u => weekBadge(camp, u)} />
      {panel === 'board' && <Board camp={camp} cs={panelCs} onPick={onPick} onClose={close} />}
      {panel === 'barracks' && (
        <BScreen k="barracks" camp={camp} cs={engineKey === 'barracks' ? panelCs : []} onPick={onPick} onClose={close} wide
          onUpgrade={() => onCmds([...(eopen ? [{ t: 'open', place: null } as Command] : []), { t: 'open', place: 'Barracks' }, { t: 'upgrade', building: 'Barracks' }])}>
          <Barracks camp={camp} sel={selUnit} cs={engineMerc ? panelCs : []} m={m} onPick={onPick} onCmds={onCmds} onSelect={selectMerc} />
        </BScreen>
      )}
      {panel && panel !== 'board' && panel !== 'barracks' && <BuildingView k={panel} camp={camp} cs={panelCs} m={m} onPick={onPick} onClose={close} />}
      {leave && endWeek && <LeaveTown camp={camp} cs={cs} endWeek={endWeek} onPick={c => { setLeave(false); onPick(c); }} onCancel={() => setLeave(false)} />}
    </div>
  );
}

/** a building's screen; every choice it doesn't draw still shows as a plain button, so nothing the engine offers is unreachable */
function BuildingView({ k, camp, cs, m, onPick, onClose }: { k: BKey; camp: Camp; cs: Choice[]; m: Manifest | null; onPick: Pick; onClose: () => void }) {
  const drawn: Record<string, string[]> = {
    training: ['levelUp'], recruit: ['pull', 'accept', 'dismiss'], infirmary: ['setAction'], tavern: ['setAction'], merchant: ['buy'],
    forge: ['forge', 'hone'], prestige: ['prestige'], mine: ['pull', 'accept', 'dismiss'],
  };
  const mine = cs.filter(c => c.cmd.t !== 'upgrade' && !(drawn[k] ?? []).includes(c.cmd.t));
  let body: ReactNode = null;
  switch (k) {
    case 'training': body = <Training camp={camp} cs={cs} m={m} onPick={onPick} />; break;
    case 'recruit': body = <Recruiting camp={camp} cs={cs} m={m} onPick={onPick} />; break;
    case 'infirmary': case 'tavern': body = <Care k={k} camp={camp} cs={cs} m={m} onPick={onPick} />; break;
    case 'merchant': body = <Merchant camp={camp} cs={cs} onPick={onPick} />; break;
    case 'forge': body = <Forge camp={camp} cs={cs} m={m} onPick={onPick} />; break;
    case 'mine': body = <Mine camp={camp} cs={cs} onPick={onPick} />; break;
    case 'prestige': body = <Prestige camp={camp} buy={cs.find(c => c.cmd.t === 'prestige')} onPick={onPick} />; break;
    default: break;
  }
  return (
    <BScreen k={k} camp={camp} cs={cs} onPick={onPick} onClose={onClose} wide={k === 'forge' || k === 'prestige' || k === 'training'}>
      {body}
      {mine.length > 0 && <div className="bp-loose">{mine.map(c => <ChoiceBtn key={c.id} c={c} onPick={onPick} />)}</div>}
    </BScreen>
  );
}

function PrestigeBanner({ camp, onClick, hot }: { camp: Camp; onClick: () => void; hot?: boolean }) {
  return (
    <div className={`pbanner ${hot ? 'hot' : ''}`} onClick={onClick} title={TERM.prestige}>
      <div className="pb-pole" />
      <div className="pb-cloth">
        <div className="pb-tier">{roman(camp.tier)}</div>
        <div className="pb-title">{TITLES[camp.tier] ?? 'Legendary'}</div>
        <div className="pb-emblem emo">⚔</div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------ the Notice Board

function Board({ camp, cs, onPick, onClose }: { camp: Camp; cs: Choice[]; onPick: Pick; onClose: () => void }) {
  const skip = cs.find(c => c.cmd.t === 'skipQuest');
  const free = camp.roster.filter(u => able(u) && camp.actions?.[u.id] !== 'infirmary' && camp.actions?.[u.id] !== 'tavern').length;
  const used = new Set<Choice>(skip ? [skip] : []);
  const card = (q: (typeof camp.board)[number], reserved: boolean) => {
    const take = cs.find(c => c.cmd.t === 'plan' && c.cmd.quest === q.id);
    const res = cs.find(c => c.cmd.t === 'reserve' && c.cmd.quest === q.id);
    if (take) used.add(take);
    if (res) used.add(res);
    return (
      <QuestCard key={q.id} q={q} camp={camp} reserved={reserved}>
        {take ? <button className="qc-take" onClick={() => onPick(take)}>Take quest</button>
          : <div className="qc-why">{camp.phase !== 'week' ? 'Next week' : `Needs ${q.size} free mercs (${free} free)`}</div>}
        {res && <button className="qc-res" onClick={() => onPick(res)} title={res.label}>📌 Reserve</button>}
      </QuestCard>
    );
  };
  const cards = [...camp.board.map(q => card(q, false))];
  const reserveCard = camp.reserve ? card(camp.reserve, true) : null;
  const extra = cs.filter(c => !used.has(c));
  return (
    <div className="overlay" onClick={onClose}>
      <div className="boardwrap" onClick={e => e.stopPropagation()}>
        <div className="board-head">
          <h2>Notice Board</h2>
          <span className="board-sub">Week {camp.week} · quests at Lv {[...new Set(camp.board.map(q => q.level))].join(' / ') || '—'} · squads of {squadSize(camp.tier)}</span>
          {extra.map(c => <ChoiceBtn key={c.id} c={c} onPick={onPick} cls="btn-small upg">{c.cmd.t === 'upgrade' ? `⬆ ${c.label.split(':')[0]}` : c.label}</ChoiceBtn>)}
          <button className="x big" onClick={onClose}>✕</button>
        </div>
        <div className="board-cork">
          {cards}
          {camp.board.length === 0 && <div className="board-empty">{camp.phase === 'week' ? 'The board is bare this week.' : 'New quests go up next week.'}</div>}
          <div className="reserve-slot">
            <div className="rs-label">📌 Reserved</div>
            {reserveCard ?? <div className="rs-empty">Reserve one quest to keep it for a later week.</div>}
          </div>
        </div>
        <div className="board-foot">
          {skip ? <ChoiceBtn c={skip} onPick={onPick}>💤 Take no quest: everyone rests this week</ChoiceBtn> : <span />}
          <button className="btn-link" onClick={onClose}>Back to the square</button>
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------ the merc sheet outside the base (embark, road, reckoning): a read-only look

export function MercSheet({ u, camp, m, cs, onPick, onCmds, onClose }: { u: Unit; camp: Camp; m: Manifest | null; cs: Choice[]; onPick: Pick; onCmds: Cmds; onClose: () => void }) {
  return (
    <div className="bs-ov" onClick={onClose}>
      <div className="bs sheet-only" onClick={e => e.stopPropagation()}>
        <button className="x big sheet-x" onClick={onClose}>✕</button>
        <MercDetail u={u} camp={camp} m={m} cs={cs} onPick={onPick} onCmds={onCmds} />
      </div>
    </div>
  );
}
