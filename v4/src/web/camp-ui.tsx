// Shared campaign UI pieces: portraits and figures in three poses, bars, quest cards, the roster bar. Display only.
import { useEffect, useState, type CSSProperties, type DragEvent, type ReactNode } from 'react';
import { checkWho, levelsReady, skillWithAttr, xpToNext } from '../engine/index';
import type { Campaign as Camp, Choice, Quest, QuestRun, Ticket, Unit } from '../engine/types';
import { FAMILY_EMOJI } from '../engine/text';
import { FAMILY_COLOR, loadManifest, spriteTint, type Manifest } from './look';

/** a mage's element tint as a CSS variable: each figure rule composes it with its own filter (`var(--tint,) …`) */
const tintStyle = (u: Unit): CSSProperties | undefined => { const t = spriteTint(u); return t ? ({ ['--tint' as string]: t } as CSSProperties) : undefined; };
import { familyDefense, nodeViews, poseUrl, stars, type Pose } from './camp-look';
import { AiText, aiId } from './text-ai';
import { TERM, familyTip } from './glossary';

export const byId = (camp: Camp, id: string): Unit | undefined => camp.roster.find(u => u.id === id);

export function useManifest(): Manifest | null {
  const [m, setM] = useState<Manifest | null>(null);
  useEffect(() => {   // retry until the sprite list loads (a failed load would leave emoji for the session)
    let live = true;
    const go = () => void loadManifest().then(x => { if (!live) return; if (Object.keys(x).length) setM(x); else setTimeout(go, 2000); });
    go();
    return () => { live = false; };
  }, []);
  return m;
}

export function Portrait({ u, m, pose = 'idle', className = '' }: { u: Unit; m: Manifest | null; pose?: Pose; className?: string }) {
  const [bad, setBad] = useState(false);
  const url = poseUrl(m, u, pose);
  return (
    <div className={`cportrait ${className} ${u.dead ? 'is-dead' : ''}`}>
      {url && !bad ? <img src={url} alt="" draggable={false} onError={() => setBad(true)} style={tintStyle(u)} /> : <span className="emo">{u.emoji}</span>}
    </div>
  );
}

export function Figure({ u, m, pose = 'idle', className = '' }: { u: Unit; m: Manifest | null; pose?: Pose; className?: string }) {
  const [bad, setBad] = useState(false);
  const url = poseUrl(m, u, pose);
  return url && !bad ? <img className={`cfigure ${className}`} src={url} alt="" draggable={false} onError={() => setBad(true)} style={tintStyle(u)} /> : <div className={`cfigure emoji ${className}`}>{u.emoji}</div>;
}

export function Pips({ stress }: { stress: number }) {
  const full = Math.floor(stress / 10);
  return (
    <div className={`cpips ${stress >= 100 ? 'max' : ''}`} title={`Stress ${stress}/100\n${TERM.stress}`}>
      {Array.from({ length: 10 }, (_, i) => <i key={i} className={i < full ? 'on' : ''} />)}
    </div>
  );
}

export function HpBar({ u }: { u: Unit }) {
  const pct = u.maxHp ? Math.max(0, Math.min(100, (u.hp / u.maxHp) * 100)) : 0;
  return (
    <div className={`chp ${u.deathsDoor ? 'dd' : ''}`} title={u.deathsDoor ? TERM.deathsDoor : `${u.hp}/${u.maxHp} HP\n${TERM.hp}`}>
      <div className="chp-fill" style={{ width: `${pct}%` }} />
      <span>{u.deathsDoor ? "Death's Door" : `${u.hp}/${u.maxHp}`}</span>
    </div>
  );
}

export function ChoiceBtn({ c, onPick, cls = 'btn-alt', children }: { c: Choice; onPick: (c: Choice) => void; cls?: string; children?: ReactNode }) {
  return <button className={cls} onClick={() => onPick(c)} title={c.preview?.note ?? c.label}>{children ?? c.label}</button>;
}

export function XpBar({ u }: { u: Unit }) {
  const need = xpToNext(u.level), xp = u.career?.xp ?? 0;
  const pct = need === Infinity ? 100 : Math.min(100, (xp / need) * 100);
  return (
    <div className={`xpbar ${levelsReady(u) > 0 ? 'full' : ''}`} title={TERM.xp}>
      <div className="xp-fill" style={{ width: `${pct}%` }} />
      <span>{need === Infinity ? 'max level' : `XP ${xp}/${need}`}</span>
    </div>
  );
}

export function TicketChip({ t }: { t: Ticket }) {
  return <span className={`tix ${t.kind}`} title={`${t.line.replace(/^🎟\s*/, '')}\n${t.kind === 'recruit' ? 'A recruit ticket: spend it at the Recruiting Hall to meet a recruit of at least these stars (hiring is free).' : 'A material ticket: spend it at the Mine to find a material of this level and at least these stars (taking it is free), then forge a kit from it at the Forge.'}`}>🎟 {t.kind === 'recruit' ? 'Recruit' : `Lv ${t.level} material`} ≥{stars(t.star)}</span>;
}

export function QuestCard({ q, camp, run, reserved, children, compact }: { q: Quest; camp: Camp; run?: QuestRun | null; reserved?: boolean; children?: ReactNode; compact?: boolean }) {
  const left = q.expires - camp.week + 1;
  const fd = familyDefense(q.family);
  const nodes = nodeViews(q, run);
  return (
    <div className={`qcard ${q.deed ? 'deed' : ''} ${reserved ? 'reserved' : ''} ${compact ? 'compact' : ''}`}>
      <div className="qc-pin" />
      {q.deed && <div className="qc-deed" title="Winning this fulfils the next Prestige deed">📜 DEED</div>}
      <div className="qc-top">
        <AiText id={aiId.quest(q.id)} className="qc-emoji emo">{q.text.emoji}</AiText>
        <div className="qc-titles">
          <div className="qc-title"><AiText id={aiId.quest(q.id)} quill>{q.text.title}</AiText></div>
          <div className="qc-meta"><span title="Quest level: foes are this level. Mercs far above it gain stress.">Lv {q.level}</span> · <span className="qc-stars" title={TERM.questStar}>{stars(q.star)}</span> · <span title={`${q.length}: ${q.nodes.length} stops on the road`}>{q.length}</span></div>
        </div>
      </div>
      <div className="qc-hook"><AiText id={aiId.quest(q.id)}>{q.text.hook}</AiText></div>
      <div className="qc-line">
        {nodes.map((n, i) => (
          <span key={i} className="qc-node-wrap">
            {i > 0 && <span className="qc-dash">─</span>}
            <span className={`qc-node ${n.hidden ? 'hidden' : ''} ${n.done ? 'done' : ''} ${n.now ? 'now' : ''} ${q.nodes[i]!.kind === 'check' && !n.hidden ? 'check' : ''}`} title={nodeTip(q, i, n, camp)}>
              <span className="emo">{n.icon}</span>{n.ticket && <i className="qc-tix emo">🎟</i>}
            </span>
          </span>
        ))}
      </div>
      <div className="qc-facts">
        <span title={`Takes ${q.size} mercs`}>{Array.from({ length: q.size }, (_, i) => <span key={i} className="emo">👤</span>)}</span>
        <span style={{ color: FAMILY_COLOR[q.family] }} title={familyTip(q.family)}><span className="emo">{FAMILY_EMOJI[q.family] ?? ''}</span> {q.family}</span>
        {!run && <span className={left <= 1 ? 'qc-exp soon' : 'qc-exp'} title={left <= 1 ? 'Leaves the board when this week ends (reserve it to keep it)' : `Stays on the board ${left} weeks`}>⏳ {left <= 1 ? 'this week' : `${left} weeks`}</span>}
      </div>
      {!compact && <div className="qc-def">{fd.weak.length > 0 && <>weak to <b>{fd.weak.join('/')}</b></>}{fd.weak.length > 0 && fd.resist.length > 0 && ' · '}{fd.resist.length > 0 && <>resists <b>{fd.resist.join('/')}</b></>}</div>}
      <div className="qc-loot">
        <span className="qc-gold" title="Gold reward, shared out node by node; a retreat keeps what was found"><i className="coin-ico" />{q.gold}</span>
        {q.tickets.map((t, k) => <TicketChip key={k} t={t} />)}
      </div>
      {children && <div className="qc-actions">{children}</div>}
    </div>
  );
}

export function RosterBar({ camp, m, onClick, badge, selected, draggable, label, extra, ranks }: {
  camp: Camp; m: Manifest | null; onClick: (u: Unit) => void; badge: (u: Unit) => { text: string; cls: string } | null;
  selected?: (u: Unit) => boolean; draggable?: (u: Unit) => boolean; label?: string; extra?: (u: Unit) => ReactNode; ranks?: boolean;
}) {
  const list = [...camp.roster.filter(u => !u.dead), ...camp.roster.filter(u => u.dead)];
  return (
    <footer className="roster">
      <div className="roster-label">{label ?? 'Roster'} <span>{camp.roster.filter(u => !u.dead).length}</span></div>
      <div className="roster-list">
        {list.map(u => {
          const b = badge(u);
          const drag = draggable?.(u) ?? false;
          return (
            <div key={u.id} className={`rcard ${u.dead ? 'dead' : ''} ${selected?.(u) ? 'sel' : ''} ${drag ? 'can-drag' : ''}`} onClick={() => onClick(u)}
              draggable={drag} onDragStart={(e: DragEvent) => { e.dataTransfer.setData('text/merc', u.id); e.dataTransfer.effectAllowed = 'move'; }}>
              <div className="rc-pwrap"><Portrait u={u} m={m} pose={u.dead || u.deathsDoor ? 'hurt' : 'idle'} />{ranks && !u.dead && <RankFit u={u} />}</div>
              <div className="rc-info">
                <div className="rc-name"><AiText id={aiId.recruit(u.id)}>{u.name}</AiText></div>
                <div className="rc-lv">Lv {u.level} <span className="stars" title={TERM.mercStar}>{stars(u.star ?? 1)}</span>{b && <span className={`rc-badge ${b.cls}`}>{b.text}</span>}</div>
                {!u.dead && <HpBar u={u} />}
                {!u.dead && <div className="rc-row"><Pips stress={u.stress} />{u.injuries.length > 0 && <span className="rc-inj" title={u.injuries.join(', ')}>🩹{u.injuries.length}</span>}</div>}
              </div>
              {extra?.(u)}
            </div>
          );
        })}
      </div>
    </footer>
  );
}

export function weekBadge(camp: Camp, u: Unit): { text: string; cls: string } | null {
  if (u.dead) return { text: '✝ Fallen', cls: 'dead' };
  const at = camp.plan?.squad.indexOf(u.id) ?? -1;
  if (at >= 0) return { text: `⚔ Rank ${at + 1}`, cls: 'quest' };
  const a = camp.actions?.[u.id] ?? camp.plan?.actions[u.id];
  if (a === 'infirmary') return { text: `⚕ ${camp.treat?.[u.id] ?? 'Infirmary'}`, cls: 'infirmary' };
  if (a === 'tavern') return { text: '🍺 Tavern', cls: 'tavern' };
  if (u.stress >= 100) return { text: 'Refuses quests', cls: 'bad' };
  if (camp.phase === 'shop' && levelsReady(u) > 0) return { text: '⬆ Level up', cls: 'lvl' };
  if (camp.phase === 'week' || camp.phase === 'prep') return { text: '💤 Rest', cls: 'rest' };
  if (levelsReady(u) > 0) return { text: '⬆ Level up', cls: 'lvl' };
  return null;
}

/** a node's tooltip: what waits there and what it holds */
function nodeTip(q: Quest, i: number, n: ReturnType<typeof nodeViews>[number], camp: Camp): string {
  const node = q.nodes[i]!;
  const what = n.hidden ? '??? Unknown: a fight or a check, revealed when the squad gets there'
    : node.kind === 'check' ? `${skillWithAttr(node.check!.skill)} check: the merc with the best odds flips coins; pass for a reward, fail for a cost`
    : node.kind === 'rest' ? 'Healing point: the squad heals to full HP' : node.kind === 'boss' ? 'Boss fight: the quest\'s end' : node.kind === 'room' ? 'Room: a fight against a full pack (4 ranks)' : 'Fight: a hallway pack (3 foes)';
  const who = !n.hidden && node.kind === 'check' ? `\n${checkWho(camp.roster, q.level, q.star, node.check!.skill)}` : '';
  return `${what}${who}${n.ticket ? '\n🎟 holds a ticket' : ''}`;
}

/** which ranks a merc's equipped attacks work from (display only, read from the cards): rank 4 left, rank 1 right, as on the field.
 *  A support card's rider attack works only from `rider.atkFrom` (its own `from` is where the support part works). */
export function rankFit(u: Unit): Set<number> {
  const out = new Set<number>();
  for (const id of u.equipped) { const a = u.abilities.find(x => x.id === id); if (a?.hit || a?.rider) for (const r of a.rider?.atkFrom ?? a.from) out.add(r); }
  return out;
}
/** how many equipped cards each rank can use (index = rank), as Darkest Dungeon's position pips: brighter = more cards there */
export function rankUses(u: Unit): number[] {
  const n = [0, 0, 0, 0, 0];
  for (const id of u.equipped) { const a = u.abilities.find(x => x.id === id); if (a) for (const r of a.from) n[r]!++; }
  return n;
}
export function RankFit({ u, at }: { u: Unit; at?: number }) {
  const fit = rankFit(u), uses = rankUses(u);
  return (
    <span className={`rankfit ${at && !fit.has(at) ? 'bad' : ''}`} title={`${[4, 3, 2, 1].map(r => `Rank ${r}: ${uses[r]} of ${u.equipped.length} cards`).join('\n')}${at && !fit.has(at) ? `\nNo attack works from rank ${at}: move this merc` : ''}`}>
      {[4, 3, 2, 1].map(r => <i key={r} className={`n${Math.min(4, uses[r]!)} ${at === r ? 'at' : ''}`} />)}
    </span>
  );
}
