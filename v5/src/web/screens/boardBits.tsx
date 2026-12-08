// The quest board's drawn bits, shared by the contract posters (Board.tsx) and the fetch quests (Fetch.tsx, D-1103 point 1139): the coin,
// an empty squad seat, and a reward drop as its picture (its icon, count, stars and rarity frame).

import type { CSSProperties, ReactNode } from 'react';
import type { DealFaction, Drop } from '../../engine/types';
import type { FactionDef } from '../../engine/data/factions';
import { itemLabel, itemText, ticketShown, RARITY_COLOR, LOOT_RARITY, dropLabel, dropWords, factionOf } from '../../engine/index';
import { KIND_ICON, PROPS, subtypeImg, typeImg } from '../look';
import { GoodIcon } from '../GoodIcon';
import { StarRow } from '../icons';
import { tip } from '../kit';

/** Drawn marks (no emoji): the coin, a skull, an empty squad seat. */
export const Coin = ({ size = 28 }: { size?: number }) => <svg className="qb-coin" width={size} height={size} viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#e2b13c" /><circle cx="20" cy="20" r="13" fill="none" stroke="#a87a18" strokeWidth="2.5" /><circle cx="20" cy="20" r="18" fill="none" stroke="#7a560e" strokeWidth="2" /></svg>;
const SKULL_D = 'M12 2C7 2 3.5 5.6 3.5 10.2c0 2.8 1.3 4.6 3 5.8V19a1 1 0 0 0 1 1h1.6v-2h1.8v2h2.2v-2h1.8v2h1.6a1 1 0 0 0 1-1v-3c1.7-1.2 3-3 3-5.8C20.5 5.6 17 2 12 2Zm-3.4 11a2 2 0 1 1 0-4 2 2 0 0 1 0 4Zm6.8 0a2 2 0 1 1 0-4 2 2 0 0 1 0 4Z';
export const Skull = ({ on }: { on: boolean }) => <svg className={`qb-skull${on ? ' on' : ''}`} viewBox="0 0 24 24" aria-hidden="true"><path d={SKULL_D} /></svg>;
export const Seat = () => <span className="qb-seat" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" /></svg></span>;

/** D-1103 point 1199 (E-0469 direction A, "wax seal"): one parchment for every quest and side quest. A faction's request carries a ribbon in its
 *  banner's colours with its name (white words with the black outline) and its wax seal pressed on the ribbon's right end; company work is the plain sheet with a brass tack.
 *  The ribbon's fill is the banner's darker colour (the Woods' white field would hide it), its edges the other. */
const lum = (hex: string): number => { const n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
export const ribbonColours = (f: FactionDef): [string, string] => (lum(f.banner[0]) > 0.8 ? [f.banner[1], f.banner[0]] : [f.banner[0], f.banner[1]]);
export const FactionRibbon = ({ d, tipLines }: { d: DealFaction; tipLines?: string[] }) => {
  const f = factionOf(d);
  if (!f) return null;
  const [fill, edge] = ribbonColours(f);
  return <span className="qb-fribbon" data-testid="faction-band" data-faction={f.id} style={{ '--f0': fill, '--f1': edge } as CSSProperties} {...tip(tipLines ?? [f.name, `banner: ${f.mark}`])}>
    <b data-testid="faction-name">{f.name}</b><img className="qb-wax" src={`img/factions/seal-${f.id}.webp`} alt="" aria-hidden="true" draggable={false} /></span>;
};
/** D-1103 point 1245 (the designer: "the faction quests are still not very visible. should make the background color for the quest change too from
 *  yellow to their colors"): a faction's poster's paper and frame in its ribbon's colours (board.css .qb-poster.fac); none for company work. */
export const factionPaper = (d: DealFaction | undefined): CSSProperties | undefined => {
  const f = d ? factionOf(d) : undefined;
  if (!f) return undefined;
  const [fill, edge] = ribbonColours(f);
  return { '--f0': fill, '--f1': edge } as CSSProperties;
};
/** D-1103 point 1255 (the designer: "the background should be a lighter version or something??? not exactly the same color?? ... or make it black
 *  with white text is fine too"): a faction whose ribbon is near-black and grey (the Dragon Throne, the Orc Horde) sends its work on dark paper, a
 *  shade lighter than its ribbon, in light ink (board.css .qb-poster.fac.dark); a tint of that black would be a muddy grey. */
export const factionDark = (d: DealFaction | undefined): boolean => {
  const f = d ? factionOf(d) : undefined;
  if (!f) return false;
  const hex = ribbonColours(f)[0], n = parseInt(hex.slice(1), 16), ch = [n >> 16, (n >> 8) & 255, n & 255];
  return lum(hex) < 0.25 && Math.max(...ch) - Math.min(...ch) < 40;
};
export const Tack = () => <img className="qb-tack" src="img/factions/tack.webp" alt="" aria-hidden="true" draggable={false} />;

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

