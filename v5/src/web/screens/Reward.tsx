// Reward (D-0320, D-0304; ui-ai.md "The weekly path"; ui-language.md): the result banner, then the loot strip (gold paid counting
// up, goods, this quest's Unknowns as face-down cards with Open), the checks row (Run.checks: each check's skill, ✓ or ✗ and who
// tried it), then the squad as splash cards with corner badges (injuries, died, can level), each living merc's short comment in a bubble
// (rewardComment: the run call's line, else a stock line) and the skills each used with a mini XP
// gauge (skillBar). The run log stays one collapsed 📜 line. The player may meet a Stranger now (the engine lists reveal / hire /
// keep / pass here). Every number is the run's or an engine read's; every button sends a listed choice.

import { useEffect, useState } from 'react';
import { faceKey, useSpeakOnShow } from '../voice';
import type { Choice, GameState, Merc, Ticket } from '../../engine/types';
import type { SkillName } from '../../engine/data';
import { canLevelUp, levelNote, freePens, joinBlock, manpowerWarn, payOf, payShare, scalePay, penCap, pensFull, rareDrops, rewardComment, skillBar, wage, unitStar, abilityText, attrsText, starColor, QUEST_XP_RULE } from '../../engine/index';
import { KIND_ICON, SKILL_ICON, byId, findChoice, goodIcon, pct, unitById } from '../look';
import { GoodIcon } from '../GoodIcon';
import { ChoiceBtn, Face, Profile, Poses, Splash, Stars } from '../ui';
import { HireBtn, PAY_GOODS_TIP, Rest } from './parts';
import { LeanChips, TicketStar, BaseStar, UnitIcons } from '../icons';
import { NamedTraits } from './common';
import type { ScreenProps } from './props';
import { Badge, Chip, CountUp, Gauge, MoraleArrow, NodeChip, Panel, PortraitCard, num, tip, useUnitCard, type BadgeSpec } from '../kit';
import './results.css';
import { SkillIcon } from '../SkillIcon';
import { SkillXpBlock } from './SkillXpBlock';

const TITLE: Record<string, string> = { win: 'Quest complete', retreat: 'The squad retreats', wipe: 'Wiped out', failed: 'Quest failed' };
/** A check's gain or stake as its share of the card's reward (quest/pay.ts), as the board's path tip writes it. */
const outcome = (s: GameState, o: { kind: string; amount: number }): string => {
  if (o.kind === 'fail') return 'the quest ends';
  const card = payOf(s, s.quest.run!.quest), k = payShare(card, o.amount), x = scalePay(card, k);
  return `${o.kind === 'shrink' ? '−' : '+'}${Math.round(k * 100)}% of the reward: 🪙 ${x.gold}${Object.entries(x.materials).map(([g, n]) => ` · ${goodIcon(g)} ${num(n)}`).join('')}`;
};
const nameOf = (s: GameState, id: string): string => unitById(s, id)?.name ?? s.roster.fallen.find(f => f.id === id)?.name ?? id;

/** A ticket face down (the pull screen's card back): kind icon, its star, the leans it promises; Open is its listed reveal choice. */
function TicketCard({ t, c, send, rare }: { t: Ticket; c?: Choice; send: ScreenProps['send']; rare?: boolean }) {
  const mat = t.kind === 'material';
  return (
    <div className={`rw-ticket rc-${starColor(t.star)}${c ? '' : ' opened'}${rare ? ' rare' : ''}`} data-testid="ticket-card" {...tip([c?.label ?? 'Opened', `Lv ${t.level}`])}>
      {rare && <span className="rw-tbadge"><Badge kind="new" tip={['Rare find']} /></span>}
      <span className="rw-tkind" aria-hidden="true">{KIND_ICON[t.kind] ?? '❔'}</span>
      {mat ? <BaseStar n={t.star} /> : <TicketStar kind={t.kind} star={t.star} size="xs" />}
      <LeanChips leans={t.leans ?? []} material={mat} />
      {c ? <ChoiceBtn c={c} send={send} kind="small">Open</ChoiceBtn> : <span className="rw-topen" aria-label="opened">✓</span>}
    </div>
  );
}

/**
 * The loot strip: the card's reward as paid (the gold counting up from zero, then its build materials, the same chips the card showed, scaled by the share banked and the squad's CHA, both written beside them), then the drops found on
 * the road (goods, this quest's Unknowns), the waiting ones.
 */
function Loot({ s, cs, send }: Pick<ScreenProps, 's' | 'cs' | 'send'>) {
  const run = s.quest.run!, paid = run.paid ?? run.banked.gold;
  const [shown, setShown] = useState(0);
  useEffect(() => setShown(paid), [paid]);
  const [more, setMore] = useState(false);
  const rv = (id: string): Choice | undefined => findChoice(cs, 'reveal', c => c.ticket === id);
  const all = byId(cs, 'rvall');
  const mine = new Set(run.banked.tickets.map(t => t.id));
  const rare = new Set(rareDrops(run.banked.tickets).map(x => x.ticket.id));
  const waiting = s.roster.tickets.filter(t => !mine.has(t.id) && rv(t.id));
  const po = run.payout, card = payOf(s, run.quest), part = po && Math.abs(po.share - 1) > 1e-6;
  const goldTip = ['Gold paid home', `🪙 ${card.gold} on the card for a full win`, part ? `× ${pct(po.share)}: the share of the reward banked` : null,
    po ? `× ${po.cha.toFixed(2)}: the squad's CHA and traits` : null, `🪙 ${paid} in gold`, card.kind === 'materials' ? `the chips beside it: ${PAY_GOODS_TIP}` : 'all in gold'];
  const payGood = ([g, n]: [string, number]) => (
    <span key={g} data-testid="reward-pay-good" data-good={g}><Chip icon={<GoodIcon good={g} />} n={n} tip={[`${num(n)} ${g}`, 'build materials', 'the reward the card stated']} /></span>);
  const drops = Object.entries(run.banked.goods).length + run.banked.tickets.length > 0;
  return (
    <div className="rw-loot" data-testid="loot">
      <span className="k-chip lg t-gold rw-gold" role="img" data-testid="reward-gold" {...tip(goldTip)}><span className="k-ic" aria-hidden="true">🪙</span><span className="k-n">+<CountUp n={shown} float={false} /></span></span>
      {Object.entries(po?.materials ?? {}).map(payGood)}
      {part && <span data-testid="reward-share"><Chip size="sm" icon="📜" text={`${pct(po.share)} of the reward`} tip={['The share banked', 'the fights won and the checks set it']} /></span>}
      {po && Math.abs(po.cha - 1) > 1e-6 && <span data-testid="reward-cha"><Chip size="sm" icon="💖" text={`CHA × ${po.cha.toFixed(2)}`} tone={po.cha >= 1 ? 'ok' : 'bad'} tip={["The squad's CHA and traits", `× ${po.cha.toFixed(2)} on the gold and materials`]} /></span>}
      {drops && <span className="rw-found">found:</span>}
      {Object.entries(run.banked.goods).map(([g, n]) => <Chip key={g} icon={<GoodIcon good={g} />} n={n} tip={[g, 'found on the road']} />)}
      {run.banked.tickets.map(t => <TicketCard key={t.id} t={t} c={rv(t.id)} send={send} rare={rare.has(t.id)} />)}
      {more && waiting.map(t => <TicketCard key={t.id} t={t} c={rv(t.id)} send={send} />)}
      {waiting.length > 0 && <span data-testid="waiting"><Chip icon="🎴" n={waiting.length} text={more ? 'waiting ▴' : 'more waiting ▸'} onClick={() => setMore(x => !x)}
        tip={['Unknowns waiting', 'from earlier weeks; open them here or on Unknowns']} /></span>}
      {all && <ChoiceBtn c={all} send={send} kind="small go">Open all</ChoiceBtn>}
    </div>
  );
}

/** One node per check as it resolved: the skill's icon ringed with its odds, ✓ or ✗, the goer's face; odds and effect in the tip. */
function Checks({ s }: { s: GameState }) {
  const run = s.quest.run!, cs = run.checks ?? [];
  if (!cs.length) return null;
  return (
    <div className="rw-checks" data-testid="checks">
      {cs.map((c, i) => {
        const n = run.quest.nodes[c.node], m = unitById(s, c.unit), who = nameOf(s, c.unit);
        const lines = [`${SKILL_ICON[c.skill] ?? ''} ${c.skill} check: ${c.pass ? 'passed' : 'failed'}`, `${who} at ${pct(c.chance)}`,
          n?.kind === 'check' ? (c.pass ? `pass: ${outcome(s, n.pass)}` : `fail: ${outcome(s, n.fail)}`) : null, c.ends ? '☠ it ended the quest' : null];
        return (
          <span key={i} className={`rw-check ${c.pass ? 'pass' : 'fail'}`} data-pass={c.pass ? '1' : '0'}>
            <NodeChip icon={<SkillIcon skill={c.skill} />} state="done" pct={c.chance * 100} corner={c.pass ? '✓' : '✗'} mark={c.ends ? '☠' : undefined} tip={lines} />
            {m ? <PortraitCard m={m} size="xs" level={false} tip={lines} /> : <span className="rw-who">{who.split(' ')[0]}</span>}
          </span>
        );
      })}
    </div>
  );
}

/** A skill the merc used on the run: its icon and a mini XP gauge (skillBar: level, the XP held, the next level's). */
function SkillXp({ m, k }: { m: Merc; k: string }) {
  const b = skillBar(m, k as SkillName), held = !!m.skills[k as SkillName]; // a check tried in a skill the merc lacks earns no XP
  const lines = held
    ? [`${k} ${b.level}`, b.need != null ? `XP ${num(b.xp)} of ${num(b.need)}` : 'top level', b.frozen ? 'XP stops: above what Morale supports' : b.full ? 'bar full: held for the next level' : null]
    : [k, 'not learned: no XP'];
  return (
    <span className={`rw-skill${held ? '' : ' unheld'}`} {...tip(lines)}>
      <span className="rw-sic" aria-hidden="true"><SkillIcon skill={k} /></span>
      <Gauge size="sm" tone="xp" value={!held ? 0 : b.need == null ? 1 : b.xp} max={b.need ?? 1} />
    </span>
  );
}

/** Ready to level up (glowing), or held by Morale (the numbers and next week's projection); nothing while the XP bar is still filling. */
function LevelLine({ s, m }: { s: GameState; m: Merc }) {
  const n = levelNote(s, m);
  if (!n.state) return null;
  const ready = n.state === 'ready';
  return (
    <span className={`rw-lvl ${ready ? 'ready' : 'held'}`} data-testid={ready ? 'lvl-ready' : 'lvl-held'}
      {...tip(ready ? [n.line, 'press Level up on the Merc card'] : [n.line, `${n.stat} comes from the goods the base serves`])}>
      <span aria-hidden="true">{ready ? '⤒' : '🔒'}</span>
      {ready ? 'Ready to level up' : <>Needs {n.stat} {num(n.need ?? 0)}<span className="rw-lvl-next"> · has <MoraleArrow now={n.morale} after={n.projected} /></span></>}
    </span>
  );
}

/** A squad member's splash card: corner badges (🩹 injuries, ☠ died, ⤒ can level), their comment in a speech bubble under the art, the name, the skills used with their XP bars. */
function Victor({ s, id, say }: { s: GameState; id: string; say?: string }) {
  const run = s.quest.run!, m = s.roster.mercs.find(x => x.id === id), card = useUnitCard(); // D-0545: the splash opens the card popup
  const name = nameOf(s, id), dead = run.deaths.includes(id), inj = run.injuries[id] ?? [];
  useSpeakOnShow(m, say ? faceKey(run.result === 'win' ? 'happy' : 'serious') : null, `${id}:${say}`); // D-0785
  const badges: BadgeSpec[] = [
    ...(inj.length ? [{ kind: 'hurt' as const, n: inj.length, tip: ['Injured', ...inj] }] : []),
    ...(m && !dead && canLevelUp(m) ? [{ kind: 'level' as const, tip: ['Can level up'] }] : []),
  ];
  const used = [...new Set((run.skillUse[id] ?? []).map(u => u.replace(/^fight:/, '')))]; // a weak ability trains its base skill (D-0331)
  return (
    <figure className={`rw-card${dead ? ' dead' : ''}`} data-testid="victor" data-card={m ? id : undefined} style={m ? { cursor: 'pointer' } : undefined} onClick={m ? () => card.openUnit(id) : undefined}
      onContextMenu={m ? e => { e.preventDefault(); card.openUnit(id); } : undefined}>
      <span className="rw-badges">
        {dead && <span className="k-badge b-bad" role="img" {...tip(['Died', ...inj])}><span className="k-bg" aria-hidden="true">☠</span></span>}
        {badges.map(b => <Badge key={b.kind} kind={b.kind} n={b.n} tip={b.tip} />)}
      </span>
      <Splash m={m} name={name} className="rw-splash" pose={dead ? 'hurt' : run.result === 'win' ? 'celebrate' : 'idle'} />
      {say && <span className="rw-say" data-testid="reward-say" role="status" aria-label={`${name} says`}><Face m={m} name={name} mood={run.result === 'win' ? 'happy' : 'serious'} />{say}</span>}
      <figcaption>
        <b className="rw-name">{name}</b>
        {m && !dead && <LevelLine s={s} m={m} />}
        {m && used.length > 0 && <span className="rw-skills">{used.map(k => <SkillXp key={k} m={m} k={k} />)}</span>}
      </figcaption>
    </figure>
  );
}

function Met({ s, m, cs, send }: { s: GameState; m: Merc } & Pick<ScreenProps, 'cs' | 'send'>) {
  const hire = findChoice(cs, 'hire', c => c.unit === m.id), keep = findChoice(cs, 'keep', c => c.unit === m.id), pass = findChoice(cs, 'pass', c => c.unit === m.id);
  return (
    <div className="metcard">
      <Splash m={m} name={m.name} className="metsplash" />
      <div>
        <b>{m.name}</b> <Stars n={unitStar(m)} /> {m.captive ? <Chip size="sm" icon="⛓" tip={['Captive', 'no wage']} /> : <Chip size="sm" icon="🪙" n={wage(m)} tip={['Wage', `Lv ${m.level}`]} />}
        <div><UnitIcons m={m} /></div>
        <NamedTraits m={m} />
        <p className="note">{abilityText(m)} · {attrsText(m)}</p>
        <div className="row"><LeanChips leans={m.leans ?? []} /></div>
        <Profile m={m} />
        <Poses m={m} />
        <div className="row">
          {!m.captive && <HireBtn s={s} c={hire} send={send} kind="small go" why={joinBlock(s, 'merc')}>Hire</HireBtn>}
          {m.captive && <ChoiceBtn c={keep} send={send} kind="small go" why={pensFull(s)}>{`Keep ⛓ ${s.roster.pens.length}/${penCap(s)}`}</ChoiceBtn>}
          <ChoiceBtn c={pass} send={send} kind="small">Let go</ChoiceBtn>
        </div>
        {!m.captive && hire && manpowerWarn(s, 'merc') && <p className="warnline" data-testid="manpower-warn">👥 {manpowerWarn(s, 'merc')}</p>}
      </div>
    </div>
  );
}

export function Reward({ s, cs, send }: ScreenProps) {
  const run = s.quest.run, next = byId(cs, 'next');
  const cta = <div className="row end"><ChoiceBtn c={next} send={send} kind="go big">Continue ▸</ChoiceBtn></div>;
  if (!run) return <section className="screen rw">{cta}</section>;
  const win = run.result === 'win';
  return (
    <section className="screen rw">
      <div className={`victory2 rw-banner ${win ? 'win' : 'loss'}`}>
        <div className="vtitle">{TITLE[run.result ?? ''] ?? run.result}</div>
        <div className="vsub">{run.quest.title}</div>
      </div>
      <Loot s={s} cs={cs} send={send} />
      {rareDrops(run.banked.tickets).map(x => ( // D-0426 item 4: a rare find's moment (the engine's headline)
        <Panel key={x.ticket.id} className={`find rare-drop rw-rare ${x.ticket.kind}`} testid="rare-drop"
          icon={<span className="find-icon">{KIND_ICON[x.ticket.kind]}<Badge kind="new" tip={['Rare find', `Lv ${x.ticket.level}`]} /></span>} title={x.headline} />
      ))}
      <Checks s={s} />
      <SkillXpBlock s={s} only={run.squad.filter(id => !run.deaths.includes(id))} rule={QUEST_XP_RULE} /> {/* D-1020 */}
      {/* each living merc's short comment (the designer, 2026-11-09): the run call's line, else the stock line */}
      {(() => {
        const notes = run.squad.filter(id => !run.deaths.includes(id)).map(id => s.roster.mercs.find(x => x.id === id)).filter((m): m is Merc => !!m).map(m => ({ m, n: levelNote(s, m) }));
        const ready = notes.filter(x => x.n.state === 'ready'), held = notes.filter(x => x.n.state === 'held');
        return ready.length + held.length > 0 && (
          <div className="rw-lvsum" data-testid="lvl-summary" role="status">
            {ready.length > 0 && <span className="ready" {...tip(ready.map(x => x.m.name))}>⤒ {ready.length} ready to level up</span>}
            {held.length > 0 && <span className="held" {...tip(held.map(x => x.n.line))}>🔒 {held.length} held by {held[0]!.n.stat}</span>}
          </div>
        );
      })()}
      <div className="rw-squad">{run.squad.map(id => <Victor key={id} s={s} id={id} say={rewardComment(s, run, id) ?? undefined} />)}</div>
      {s.roster.met.length > 0 && (
        <Panel className="rw-met" testid="met">
          {s.roster.met.some(m => !m.captive) && joinBlock(s, 'merc') && <p className="warnline" data-testid="hire-block">{joinBlock(s, 'merc')}</p>}
          {s.roster.met.some(m => m.captive) && freePens(s) <= 0 && <p className="warnline">{pensFull(s)}</p>}
          {s.roster.met.map(m => <Met key={m.id} s={s} m={m} cs={cs} send={send} />)}
        </Panel>
      )}
      <details className="rw-log"><summary {...tip(['The run, as it went', `${run.log.length} lines`])}>📜 {run.log.length}</summary><div className="log">{run.log.map((l, i) => <div key={i}>{l}</div>)}</div></details>
      <Rest cs={cs} send={send} handled={['reveal', 'hire', 'keep', 'pass', 'continue']} />
      {cta}
    </section>
  );
}
