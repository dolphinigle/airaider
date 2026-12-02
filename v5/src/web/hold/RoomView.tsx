// D-1103 point 918, the designer: "the image at the top should be replaced with the room image with its sprite, corridor decorations etc":
// the building card's picture is the hold's own world cropped to the room: the room's art, its pillars and corridor, the decorations and
// stairs in front, the season's weather and the mercs at their posts, drawn by the hold's World (Hold.tsx) at the hold's default view
// (painted, full front, no labels). Display only.
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameState } from '../../engine/types';
import { baseBiome, seasonAt } from '../../engine/index';
import { useHoldData } from './art';
import { CORR_H, CORR_TOP, PILLAR, RH, RW, groundLine } from './geom';
import { sceneOf } from './scene';
import { skyOf } from './Backdrop';
import { useLife } from './Life';
import { World } from './Hold';
import './hold.css';

const PAD = { x: PILLAR.w / 2 + 12, top: 46, bot: CORR_H - CORR_TOP + 2 }; // around the room: half a pillar and a margin each side, the roof's overhang, the corridor's overhang under the floor line (not the room below)

export function RoomView({ s, name }: { s: GameState; name: string }) {
  const data = useHoldData(), season = seasonAt(s, s.week).index + 1;
  const { frame: fr, items } = useMemo(() => sceneOf(s, { art: 'painted', fg: 'full', layer: 'rooms', season, biome: baseBiome(s), anchors: data.anchors, gates: data.gates }), [s, season, data.anchors, data.gates]);
  const room = items.find(i => i.name === name && i.layer === 1);
  const box = useRef<HTMLDivElement | null>(null), world = useRef<HTMLDivElement | null>(null), [w, setW] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el); setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  const life = useLife({ s, fr, items, on: true, breaks: false, root: world });
  const cw = RW + 2 * PAD.x, ch = RH + PAD.top + PAD.bot, S = w / cw || 1;
  const x0 = (room?.rect.x ?? 0) - PAD.x, y0 = (room?.rect.y ?? 0) - PAD.top;
  return (
    <div className="hold hrv" data-testid="room-view" data-art="painted" data-lab="off" data-layer="rooms" data-fg="full">
      <div className="hstage hrv-st" ref={box} style={{ aspectRatio: `${cw} / ${ch}`, background: skyOf(season) }}>
        {room && w > 0 && <div className="hworld" ref={world}
          style={{ width: fr.w, height: fr.h, transform: `translate(${-x0 * S}px, ${-y0 * S}px) scale(${S})`, ['--s' as string]: S, ['--inv' as string]: 1 / S, ['--par' as string]: '0px' }}>
          <World items={items} ground={groundLine(fr)} w={fr.w} season={season} painted fx={{}} hits={NONE} sources={data.particles} posts={life.posts} walkers={life.walkers} />
        </div>}
      </div>
    </div>
  );
}
const NONE = new Set<string>();
