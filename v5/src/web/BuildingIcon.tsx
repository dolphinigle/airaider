// D-1103 point 1050 (the designer: "each building should have an ICON. its placed in front of the, seg [garden] in layers etc" / "the icons
// should have transparent abckground for the buildings btw, so that according to the tier the background is colored differently"): a
// building's glyph (engine buildingGlyph; a drawn icon with a transparent background can take its place) on a badge in its tier's colour,
// the star rows' tier colours (kit.css .k-pc.tierN): T1 bronze, T2 green, T3 blue, T4 purple, T5 gold.

import { buildingGlyph } from '../engine/index';

export function BuildingIcon({ name, tier, className }: { name: string; tier?: number; className?: string }) {
  const g = buildingGlyph(name);
  if (!g) return null;
  const t = Math.max(1, Math.min(5, Math.round(tier ?? 1)));
  return <span className={`bic t${t}${className ? ` ${className}` : ''}`} aria-hidden="true" data-tier={t}>{g}</span>;
}
