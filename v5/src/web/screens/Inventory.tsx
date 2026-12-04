// D-0970, D-0976: the Inventory, a plain screen (the layout is not a design question now). The list: one tile a stack (a placeholder
// icon by kind, the name with its stars as symbols, the gold, the count; rarity is the frame's colour, no word: D-1103 point 994's minimal text), rarest first (inventoryView).
// A tile opens its stack (the listed iv choice): its line and every target, the valid ones as buttons with the odds in words, the
// others dimmed with the reason written out (itemTargets). D-1238: an orb says it is used on the Relic menu (a button there). A target asks to confirm, then sends its listed iu choice; the use's
// change shows in the reveal popup (the 'used' event). Reads engine helpers and listed choices only.

import { useState } from 'react';
import { inventoryLine, inventoryOpen, inventoryView, itemSellGold, itemTargets, relicMenuOpen, stackOf, type InvRow } from '../../engine/index';
import { isOrb } from '../../engine/inventory';
import { walkToRelics } from './parts';
import { starNum, starSyms } from '../icons';
import type { Choice, GameEvent, ItemKind } from '../../engine/types';
import { ScreenHead } from './common';
import { RewardPopup } from '../RewardPopup';
import type { ScreenProps } from './props';
import './inventory.css';

/** Placeholder icons by kind (D-0970: images come later, once the full list exists). */
export const ITEM_ICON: Record<ItemKind, string> = {
  raise: '⭐', addSkill: '📗', skillXp: '📘', attrTrade: '⚖️', heal: '🧪', rerollAttack: '🎲', annul: '✂️', reroll: '🔄', exalt: '✨', // reroll, exalt: D-1237's relic orbs
};

/** The rarity word on its colour chip (the GUI's 13 tokens, inventory.css). */
export function RarityChip({ word, color }: { word: string; color: string }) {
  return <span className={`rar rar-${color}`} data-testid="rarity">{word}</span>;
}

function Tile({ r, c, open, send }: { r: InvRow; c?: Choice; open: boolean; send: ScreenProps['send'] }) {
  return (
    <button type="button" className={`inv-tile rar-edge-${r.color}${open ? ' open' : ''}`} data-testid="inv-tile" disabled={!c && !open} onClick={() => c && send(c)}>
      <span className="inv-ic" aria-hidden="true">{ITEM_ICON[r.item.kind] ?? '❔'}</span>
      <span className="inv-name">{r.name.replace(/\s*\d½?★$/, '')}</span>
      <span className="inv-st">{r.star != null ? starNum(r.star) : ' '}</span>
      <span className="inv-meta"><span className="inv-gold" data-testid="inv-gold">🪙 {r.gold}</span><b className="inv-n">×{r.n}</b>
        <span className={`inv-tg${!isOrb(r.item) && !r.targets ? ' none' : ''}`}>{isOrb(r.item) ? '🏺' : `🎯 ${r.targets}`}</span></span>
    </button>
  );
}

type Used = Extract<GameEvent, { t: 'used' }>;
/** The last use's reveal: kept outside the screen, since the last of a stack sends the screen back to the list (a new screen key). */
let pending: Used | null = null;

export function Inventory({ s, cs, send, act, toast }: ScreenProps) {
  const [ask, setAsk] = useState<Choice | null>(null);
  const [shown, setShownState] = useState<Used | null>(() => pending);
  const setShown = (u: Used | null): void => { pending = u; setShownState(u); };
  if (!inventoryOpen(s)) return <section className="screen"><ScreenHead title="Inventory" icon="🎒" cs={cs} send={send} /><p className="note inv-lock">🔒 {inventoryLine(s)}</p></section>;
  const rows = inventoryView(s), key = s.screen.id, it = key ? stackOf(s, key) : undefined, row = rows.find(r => r.key === key);
  const opener = (r: InvRow): Choice | undefined => cs.find(c => c.cmd.t === 'open' && c.cmd.screen === 'inventory' && c.cmd.id === r.key);
  const list = cs.find(c => c.id === 'ivl'), sell = cs.find(c => c.id === 'ivs'); // D-1103 point 315: sell one for half its value
  const ts = it && !isOrb(it) ? itemTargets(s, key!) : [];
  const useOf = (k: number): Choice | undefined => cs.find(c => c.id === `iu${k + 1}`);
  const confirm = (): void => {
    const c = ask;
    setAsk(null);
    if (!c) return;
    const r = act(c.cmd);
    if (!r) return;
    toast(r.events);
    const u = r.events.find((e): e is Used => e.t === 'used');
    if (u) setShown(u);
  };
  return (
    <section className="screen inv" data-testid="inventory">
      <ScreenHead title="Inventory" icon="🎒" cs={cs} send={send} right={<span className="note">{inventoryLine(s)}</span>} />
      {!rows.length && <p className="note">Empty. The Prestige ladder&apos;s small rungs pay consumables.</p>}
      <div className="inv-grid" data-testid="inv-grid">
        {rows.map(r => <Tile key={r.key} r={r} c={opener(r)} open={r.key === key} send={send} />)}
      </div>
      {it && row && (
        <div className="box inv-open" data-testid="inv-open">
          <div className="inv-ohead">
            <span className="inv-ic big" aria-hidden="true">{ITEM_ICON[row.item.kind] ?? '❔'}</span>
            <div>
              <h3 className="inv-oname">{starSyms(row.name)} <span className="inv-gold" data-testid="inv-gold">🪙 {row.gold}</span> <b>×{row.n}</b></h3>
              <p className="inv-otext">{starSyms(row.text)}</p>
            </div>
            {sell && <button type="button" className="btn small" data-testid="inv-sell" onClick={() => { const r = act(sell.cmd); if (r) toast(r.events); }}>Sell one · 🪙 {itemSellGold(it)}</button>}
            {list && <button type="button" className="btn small" onClick={() => send(list)}>All consumables</button>}
          </div>
          {isOrb(it) ? <p className="note inv-orb" data-testid="inv-orb-note">🏺 Drag it onto a relic in the Relic menu.{relicMenuOpen(s) && <> <button type="button" className="btn small go" data-testid="inv-to-relics" onClick={() => walkToRelics(cs, act)}>🏺 Relic menu ▸</button></>}</p> : <>
          <h4 className="uh">Pick a target</h4>
          <ul className="inv-targets">
            {ts.map((t, k) => {
              const c = useOf(k);
              return t.ok && c ? (
                <li key={k}><button type="button" className="inv-target" data-testid="inv-target" onClick={() => setAsk(c)}>
                  <b>{t.label}</b><span className="inv-odds">{starSyms(t.odds)}</span></button></li>
              ) : (
                <li key={k} className="inv-target off" data-testid="inv-target-off"><b>{t.label}</b><span className="inv-why">{starSyms(t.why ?? 'not now')}</span></li>
              );
            })}
          </ul></>}
          {ask && (
            <div className="inv-confirm" data-testid="inv-confirm" role="dialog" aria-label="Confirm">
              <p>{starSyms(ask.label)}</p>
              <p className="note">It is used up. No undo.</p>
              <div className="row"><button type="button" className="btn go" data-testid="inv-confirm-go" onClick={confirm}>Use it</button>
                <button type="button" className="btn" onClick={() => setAsk(null)}>Cancel</button></div>
            </div>
          )}
        </div>
      )}
      <RewardPopup open={!!shown} onClose={() => setShown(null)} compact testid="inv-reveal" sound="success" title={starSyms(shown?.item ?? '')}
        art={<span aria-hidden="true">✨</span>} headline={shown ? starSyms(shown.change) : undefined} lines={shown ? [`On ${shown.target}.`] : []} button="Nice!" />
    </section>
  );
}
