// D-1020 (the designer: "the quest finished UI sand end week should VERY CLEARLY show which skills gain XP"): the Skill XP block
// on the Reward and the Base report. A row per unit: its face and name, then a pill per skill it trained or tried to: the skill's
// icon and name, the gain in big green, the sources as chips (⚔ 2 fights, 🎲 check, 🔨 work, 🎓 lesson), a level-up, the bar
// after, and the stop written out ("bar full, waits for Brenna's Lv 7", "no XP: Morale supports Lv 5"). Every fact is text.
import type { GameState } from '../../engine/types';
import { skillXpGroups, type SkillXpView } from '../../engine/index';
import { unitById } from '../look';
import { Gauge, Panel, PortraitCard, num, useUnitCard } from '../kit';
import { SkillIcon } from '../SkillIcon';
import { useXpTicks } from '../sound';

function Pill({ v }: { v: SkillXpView }) {
  return (
    <span className={`sx-pill${v.got ? '' : ' none'}${v.up ? ' up' : ''}`} data-testid="sx-skill" data-skill={v.skill}>
      <span className="sx-top">
        <span className="sx-ic" aria-hidden="true"><SkillIcon skill={v.skill} /></span>
        <b className="sx-name">{v.skill}</b>
        {v.gain && <b className={`sx-gain${v.got ? '' : ' none'}`}>{v.gain}</b>}
        {v.pct != null && <span className="sx-pct" data-testid="sx-pct">+{v.pct}%</span>} {/* D-1103 point 751: the gain as a share of the level's need */}
        {v.why.map(w => <span key={w.k} className="sx-why"><span aria-hidden="true">{w.icon}</span> {w.text}</span>)}
        {!v.why.length && v.whyText && <span className="sx-why">{v.whyText}</span>}
        {v.up && <span className="rw-lvl ready" data-testid="sx-up"><span aria-hidden="true">▲</span>Lv {v.up.from} → {v.up.to}</span>}
      </span>
      {v.need != null && (v.got || v.up) && (
        <span className="sx-bar"><Gauge size="sm" tone="xp" value={Math.min(v.xp, v.need)} max={v.need} /><span className="sx-num">{num(Math.round(v.xp))} / {num(v.need)}{v.fill != null && ` · ${v.fill}%`}</span></span>
      )}
      {v.note && <span className={`sx-note${v.warn ? ' warn' : ''}`}>{v.note}</span>}
    </span>
  );
}

/** `only`: the units to list (the quest's squad); `did`: what each did this week (the report); `rule`: a line under the title. */
export function SkillXpBlock({ s, only, did, rule, title = 'Skill XP' }: { s: GameState; only?: readonly string[]; did?: (id: string) => string; rule?: string; title?: string }) {
  const groups = skillXpGroups(s, only), card = useUnitCard();
  // D-1118: the week's XP adding up, a soft tick a gain (the Reward's block, `only` the squad, is quiet: its homecoming ticks, D-1117)
  useXpTicks(only ? 0 : groups.reduce((n, g) => n + g.rows.filter(v => v.got).length, 0));
  if (!groups.length) return null;
  return (
    <Panel className="sx" testid="skill-xp" icon={<span aria-hidden="true">✦</span>} title={title}>
      {rule && <p className="sx-rule">{rule}</p>}
      {groups.map(g => {
        const m = unitById(s, g.unit);
        return (
          <div key={g.unit} className="sx-row" data-testid="sx-unit" data-unit={g.unit}>
            <span className="sx-who" onClick={m ? () => card.openUnit(g.unit) : undefined}>
              {m && <PortraitCard m={m} size="xs" level={false} name={false} />}
              <span className="sx-wn"><b>{g.name}</b>{did && <span className="sx-did">{did(g.unit)}</span>}</span>
            </span>
            <span className="sx-skills">{g.rows.map(v => <Pill key={v.skill} v={v} />)}</span>
          </div>
        );
      })}
    </Panel>
  );
}
