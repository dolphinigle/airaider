// The one hover system (ui-language.md section 3, "Tip"): `data-tip` read by the #tip layer (TipLayer in icons.tsx: instant on
// hover and focus, long-press on touch, first line bold). It replaces every native title=. Line 1 is the name; the next lines are
// the number's sources, then at most one short sentence.

/** Tip lines: falsy entries are dropped, so a caller can write `[name, away && 'Away']`. */
export type TipLines = readonly (string | false | null | undefined)[];

/** The attribute the #tip layer reads (TipLayer looks up `closest('[data-tip]')`). */
export const TIP_ATTR = 'data-tip';

export interface TipAttrs { 'data-tip'?: string; 'aria-label'?: string; 'aria-description'?: string }

/** Tooltip props for any element: `data-tip` (the lines joined by newlines) and an aria-label with the same words. No lines, no
 * props. `named`: the element already has its own visible name (a button's text), so the words go to aria-description and the
 * button keeps its name for screen readers and `getByRole`. */
export function tip(lines: TipLines | undefined, opts: { named?: boolean } = {}): TipAttrs {
  const t = (lines ?? []).filter((x): x is string => typeof x === 'string' && x.trim() !== '');
  if (!t.length) return {};
  return opts.named ? { 'data-tip': t.join('\n'), 'aria-description': t.join('. ') } : { 'data-tip': t.join('\n'), 'aria-label': t.join('. ') };
}
