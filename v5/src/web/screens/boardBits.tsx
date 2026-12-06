// The quest board's drawn bits, shared by the contract posters (Board.tsx) and the fetch quests (Fetch.tsx, D-1103 point 1139): the coin,
// an empty squad seat, and a reward drop as its picture (its icon, count, stars and rarity frame).

import type { ReactNode } from 'react';
import type { Drop } from '../../engine/types';
import { itemLabel, itemText, ticketShown, RARITY_COLOR, LOOT_RARITY, dropLabel, dropWords } from '../../engine/index';
import { KIND_ICON, PROPS, subtypeImg, typeImg } from '../look';
import { GoodIcon } from '../GoodIcon';
import { StarRow } from '../icons';
import { tip } from '../kit';

/** Drawn marks (no emoji): the coin, a skull, an empty squad seat. */
export const Coin = ({ size = 28 }: { size?: number }) => <svg className="qb-coin" width={size} height={size} viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#e2b13c" /><circle cx="20" cy="20" r="13" fill="none" stroke="#a87a18" strokeWidth="2.5" /><circle cx="20" cy="20" r="18" fill="none" stroke="#7a560e" strokeWidth="2" /></svg>;
const SKULL_D = 'M12 2C7 2 3.5 5.6 3.5 10.2c0 2.8 1.3 4.6 3 5.8V19a1 1 0 0 0 1 1h1.6v-2h1.8v2h2.2v-2h1.8v2h1.6a1 1 0 0 0 1-1v-3c1.7-1.2 3-3 3-5.8C20.5 5.6 17 2 12 2Zm-3.4 11a2 2 0 1 1 0-4 2 2 0 0 1 0 4Zm6.8 0a2 2 0 1 1 0-4 2 2 0 0 1 0 4Z';
export const Skull = ({ on }: { on: boolean }) => <svg className={`qb-skull${on ? ' on' : ''}`} viewBox="0 0 24 24" aria-hidden="true"><path d={SKULL_D} /></svg>;
export const Seat = () => <span className="qb-seat" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" /></svg></span>;

/** A drop of the reward as its picture: a material's icon and count, a lootbox's chest, an Unknown's kind; its stars and rarity frame.
 *  `note` (a fetch quest's loot) replaces the tip's quest line ("comes home when its node is passed"). */
export function Loot({ d, short, note, testid = 'reward-drop' }: { d: Drop; short?: boolean; note?: string; testid?: string }) {
  const rar = RARITY_COLOR[d.tier] ?? 'grey';
  const [pic, label, stars, lines]: [ReactNode, string, number, string[]] =
    d.kind === 'goods' ? [<GoodIcon good={d.good} />, `${d.qty} ${d.good}`, 0, [`${d.qty} ${d.good}`, 'part of the reward: a build material, comes home whole when its node is passed']]
    : d.kind === 'box' ? [<img src={PROPS.chest} alt="" draggable={false} />, 'Lootbox', d.box.star, [`${dropWords(d)} (${LOOT_RARITY[d.tier] ?? 'Common'})`, 'part of the reward: opened the moment its node is passed; what is inside shows then']]
    : d.kind === 'item' ? [<img src={subtypeImg('potion')} alt="" draggable={false} />, itemLabel(d.item), 0, [itemLabel(d.item), itemText(d.item), 'part of the reward: a consumable, comes home when its node is passed']]
    : [d.ticket.kind === 'relic' ? <img src={typeImg()} alt="" draggable={false} /> : <Seat />, d.ticket.kind[0]!.toUpperCase() + d.ticket.kind.slice(1), d.ticket.star,
      [`${KIND_ICON[d.ticket.kind] ?? ''} ${ticketShown(d.ticket)}`, 'part of the reward: an Unknown, comes home when its node is passed']];
  return <span className={`qb-loot rar-${rar}${short ? ' short' : ''}`} data-testid={testid} data-kind={d.kind} {...(d.kind === 'goods' ? { 'data-good': d.good } : {})} {...tip(note ? [...lines.slice(0, -1), note] : lines)}>
    <span className="qb-lpic">{pic}</span>{short ? (d.kind === 'goods' ? <b>{d.qty}</b> : null) : <span className="qb-lname"><b>{label}</b>{stars ? <StarRow n={stars} size="xs" tip={false} /> : null}</span>}</span>;
}

