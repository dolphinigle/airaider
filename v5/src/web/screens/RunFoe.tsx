// The quest player's foe card (the designer, 2026-12-04: "for quest add ability to click on enemy which should pause and show their stats,
// and splash if applicable"): a click on a foe on the stage pauses the run and opens this card over it; closing it plays on. Display only:
// every number is the fight's own (the Foe as dealt and named by makeFoes, its live HP and statuses from the stage's bars), the words the
// engine's (the ability's rule, the archetype's job, the quest's counter mods and elite mod). The picture is the boss's splash where its
// sheet has one (foe-arch.json `splash`: bosses only), else the foe's own idle frame, else its type's.

import { useState } from 'react';
import type { Foe, Quest } from '../../engine/types';
import { ARCHETYPE, ELITE_TEXT, typeLabel } from '../../engine/data';
import { P, modChips } from '../../engine/index';
import { foeAbility, starF } from '../../engine/fight';
import { MOD_ICON, TYPE_ICON, foeTypeImg } from '../look';
import { foeArchSheet } from '../stage';
import { foeBossImage } from '../stage/assets';
import { Gauge, Modal, tip } from '../kit';
import { ImageZoom } from '../zoom';
import { SkillIcon } from '../SkillIcon';
import { MOD_ICON as ABILITY_MOD_ICON } from './Merc';

/** What the card reads off the stage for a foe: its HP bar and its status pills (null: not on the stage, e.g. after the fight). */
export interface FoeLive { hp: number; max: number; down: boolean; status: string[] }

const pc = (x: number): string => `${Math.round(x * 100)}%`;
const stars = (n: number): string => `★${Math.floor(n)}${n % 1 ? '½' : ''}`;

/** An ability mod on a foe in plain words with its number (P.foes.abilityMods, as the sim reads it for a foe). */
function modWords(mod: string): string {
  const AM = P.foes.abilityMods;
  switch (mod) {
    case 'Potent': return `hits ${pc(AM.Potent!.hit! - 1)} harder (already in its hit)`;
    case 'Keen': return `crits ${pc(AM.Keen!.crit!)} of the time; a crit hits ×${P.fight.critMult}`;
    case 'Quick': return `attacks ${pc(1 - AM.Quick!.cd!)} faster (already in its timer)`;
    case 'Heavy': return `attacks ${pc(AM.Heavy!.cd! - 1)} slower but hits ×${AM.Heavy!.hit} (already in its hit and timer)`;
    case 'Guarded': return 'blocks part of the next hit it takes, each use';
    case 'Leeching': return 'heals itself a little each use';
    case 'Poisonous': return `each hit poisons for ${pc(AM.Poisonous!.dot!)} more over ${P.foes.dotSeconds}s`;
    case 'Stunning': return "knocks the front merc's attack back";
    case 'Weakening': return `the front merc hits ${pc(AM.Weakening!.weak!)} weaker for a while`;
    case 'Strengthening': return `another foe hits ${pc(AM.Strengthening!.str!)} harder for a while`;
    case 'Berserking': return `hits up to ${pc(AM.Berserking!.scale!)} harder as it gets hurt`;
    case 'Executioner': return `hits up to ${pc(AM.Executioner!.scale!)} harder on hurt mercs`;
    default: return '';
  }
}
/** A starred mod (already in its HP, hit or timer, fight/foes.ts dealLine) in plain words with its factor. */
function starWords(m: NonNullable<Foe['starred']>[number]): string {
  const f = Math.round(starF(m.star) * 100) / 100;
  switch (m.mod) {
    case 'Tough': return `×${f} HP (already in its HP)`;
    case 'Resistant': return `takes ${pc(1 / starF(m.star))} of every hit`;
    case 'Strong': return `hits ×${f} (already in its hit)`;
    case 'Fast': return `attacks ×${f} as often (already in its timer)`;
    case 'Poisonous': return 'its hits poison';
    default: return '';
  }
}

/** The foe's picture: the boss's splash (or its boss idle), else its own archetype's idle frame (its version's where cut). */
export const foeCardImg = (q: Quest, f: Foe): string =>
  f.boss ? foeBossImage(q.foeType, f.arch) : `${foeArchSheet(q.foeType, f.arch, '', f.ver ?? 'normal').base}-idle.webp`;

export function FoeCard({ q, f, live, onClose }: { q: Quest; f: Foe; live: FoeLive | null; onClose: () => void }) {
  const ab = foeAbility(f), arch = f.arch ? ARCHETYPE[f.arch] : undefined;
  const kind = f.boss ? 'Boss' : f.ver === 'elite' ? 'Elite' : 'Foe';
  const hp = live ? live.hp : f.hp, max = live ? live.max : f.maxHp;
  const own = [...(f.mods ?? []).map(m => ({ key: m, icon: ABILITY_MOD_ICON[m] ?? '✦', name: m, text: modWords(m) })),
    ...(f.starred ?? []).map(m => ({ key: `*${m.mod}`, icon: ABILITY_MOD_ICON[m.mod] ?? '★', name: `${m.mod} ${stars(m.star)}`, text: starWords(m) }))];
  const all = [...modChips(q).map(c => ({ key: c.mod, icon: MOD_ICON[c.mod] ?? '❔', name: c.mod, text: c.text })),
    ...(q.elite ? [{ key: q.elite, icon: '☠', name: q.elite, text: ELITE_TEXT[q.elite] }] : [])];
  const img = foeCardImg(q, f), [big, setBig] = useState<string | null>(null);
  return (
    <Modal open onClose={onClose} title={f.name} icon={f.boss ? '☠' : '⚔'} testid="run-foe">
      <div className="qp-foe" data-foe={f.id}>
        <div className={`qp-fart${f.boss ? ' boss' : ''}`}>
          {/* point 967: a press zooms the picture (the splash, or the figure) */}
          <button type="button" className="qp-fzoom" data-testid="run-foe-zoom" aria-label={`Zoom: ${f.name}`} {...tip(['Zoom', 'see the picture large'], { named: true })}
            onClick={e => setBig((e.currentTarget.querySelector('img') as HTMLImageElement | null)?.currentSrc || img)}>
            <img src={img} alt={f.name} data-testid="run-foe-img" onError={e => { const el = e.currentTarget, alt = foeTypeImg(q.foeType, 'idle', f.boss); if (!el.src.endsWith(alt)) el.src = alt; }} />
            <span className="qp-fzoom-ic" aria-hidden="true">⤢</span>
          </button>
        </div>
        <ImageZoom src={big} alt={f.name} onClose={() => setBig(null)} />
        <div className="qp-ffacts">
          <span className={`qp-fkind${f.boss ? ' boss' : f.ver === 'elite' ? ' elite' : ''}`}>{kind} · {q.foeType}{live?.down ? ' · down' : ''}</span>
          <dl className="qp-frows">
            <dt>Level</dt><dd data-testid="run-foe-level">Lv {q.level}</dd>
            {arch && <><dt>Kind</dt><dd><SkillIcon skill={arch.cls} /> {arch.name} · {arch.cls} · {arch.role}</dd></>}
            <dt>HP</dt>
            <dd className="qp-fhp" data-testid="run-foe-hp"><Gauge size="sm" tone="hpFoe" value={hp} max={Math.max(1, max)} label={`${Math.round(hp)} / ${Math.round(max)}`} /></dd>
            <dt>Attack</dt>
            <dd data-testid="run-foe-attack"><span><b>{ab.name}</b>: hits {f.hit} every {Math.round(f.timer * 100) / 100}s</span><small>{ab.rule}</small></dd>
            {(q.weak || q.resist) && <><dt>Damage</dt><dd className="qp-ftypes">
              {q.weak && <span className="qp-fweak">▲ {TYPE_ICON[q.weak]} Weak to {typeLabel(q.weak)} (×{P.fight.typeWeak})</span>}
              {q.resist && <span className="qp-fres">▼ {TYPE_ICON[q.resist]} Resists {typeLabel(q.resist)} (×{P.fight.typeResist})</span>}
            </dd></>}
            {live && live.status.length > 0 && <><dt>Now</dt><dd>{live.status.join(', ')}</dd></>}
          </dl>
          {arch?.job && <p className="qp-fjob">{arch.job}</p>}
          {own.length > 0 && <section><h3>Its mods</h3><ul className="qp-fmods" data-testid="run-foe-mods">{own.map(m => <li key={m.key}><span aria-hidden="true">{m.icon}</span><b>{m.name}</b>{m.text && <small>{m.text}</small>}</li>)}</ul></section>}
          {all.length > 0 && <section><h3>On every foe this quest</h3><ul className="qp-fmods">{all.map(m => <li key={m.key}><span aria-hidden="true">{m.icon}</span><b>{m.name}</b>{m.text && <small>{m.text}</small>}</li>)}</ul></section>}
          <p className="qp-fnote">The fight is paused while this is open.</p>
        </div>
      </div>
    </Modal>
  );
}
