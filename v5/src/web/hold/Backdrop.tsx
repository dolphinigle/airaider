// The hold's backdrop (D-1200: the sky drawn by code per season, the season's weather in code; E-0426 round 10's look): the sky fills
// the stage behind the world; the weather falls in the world's open sky, in front of the panorama and behind the hold (Q7), 46 pieces
// (80 for snow) on a seeded scatter so they stay put between renders. Chibi shows the sky only (D-1199: the scenery goes).

import { memo } from 'react';

/** The sky's two stops per season (spring, summer, autumn, winter; E-0426 H10 SKY). */
const SKY: Record<number, [string, string]> = { 1: ['#8cc4ea', '#e6f4f7'], 2: ['#5aa6e8', '#d7eef8'], 3: ['#9fb6c9', '#f1dfc0'], 4: ['#a9b8c8', '#eef2f5'] };
/** The season's two sky stops, top and bottom (the homecoming's Entrance is drawn over them too). */
export const skyStops = (season: number): [string, string] => SKY[season] ?? SKY[1]!;
export const skyOf = (season: number): string => { const [a, b] = skyStops(season); return `linear-gradient(${a}, ${b})`; };

const KIND: Record<number, string> = { 1: 'petal', 2: 'mote', 3: 'leaf', 4: 'flake' };

/** The season's weather over the world's sky band (0..ground), in world units; each piece's own size is screen pixels (--inv). */
export const Weather = memo(function Weather({ season, w, ground }: { season: number; w: number; ground: number }) {
  const kind = KIND[season] ?? 'petal', n = kind === 'flake' ? 80 : 46, k = w / 1300;
  let seed = 11;
  const rnd = (): number => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const bits = Array.from({ length: n }, (_, i) => {
    const x = rnd() * w, y = 40 + rnd() * Math.max(0, ground - 120), d = 6 + rnd() * 7, del = -rnd() * d;
    const dx = (kind === 'mote' ? (rnd() - 0.5) * 60 : 40 + rnd() * 80) * k, dy = (kind === 'mote' ? -30 - rnd() * 40 : 160 + rnd() * 160) * k;
    const rot = kind === 'leaf' || kind === 'petal' ? 200 + rnd() * 300 : 0;
    return <i key={i} className={`wx ${kind}${kind === 'leaf' && i % 3 === 0 ? ' dark' : ''}`}
      style={{ left: x, top: y, animationDuration: `${d}s`, animationDelay: `${del}s`, ['--dx' as string]: `${dx}px`, ['--dy' as string]: `${dy}px`, ['--rot' as string]: `${rot}deg` }} />;
  });
  return <div className="hwx" aria-hidden="true" style={{ width: w, height: ground }}>{bits}</div>;
});
