// D-1103 point 1559: the image AI picked in the settings, per browser (localStorage), sent with each unit art redraw (web/redraw.ts).
import { DEFAULT_ART_WRITER, DEFAULT_IMAGE_GEN, DEFAULT_IMAGE_PICK, IMAGE_GEN_PICKS, parseArtWriter, type ArtWriter, type ImageGen } from '../ai/imagegen';

const KEY = 'airaider.v5.imageGen.2'; // .2: D-1103 point 2455's new defaults replace the old picks once
export interface ImageGenPref { pick: string }
const DEFAULT_PREF: ImageGenPref = { pick: DEFAULT_IMAGE_PICK }; // D-1103 point 1569: an old Grok pick reads as the default
const listeners = new Set<() => void>();

export function imageGenPref(): ImageGenPref {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<ImageGenPref> | null;
    if (v && IMAGE_GEN_PICKS.some(p => p.id === v.pick)) return { pick: v.pick! };
  } catch { /* no storage, or a bad value */ }
  return DEFAULT_PREF;
}
export function setImageGenPref(p: ImageGenPref): void {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* ignore */ }
  for (const f of listeners) f();
}
export const onImageGenPref = (f: () => void): (() => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
/** The image AI a redraw asks for: the pick, else the default. */
export function imageGen(): ImageGen {
  const p = imageGenPref();
  return IMAGE_GEN_PICKS.find(x => x.id === p.pick)?.gen() ?? DEFAULT_IMAGE_GEN;
}

// D-1103 point 1560: the look and pose writer picked in the settings, per browser
const WKEY = 'airaider.v5.artWriter.2';
export function artWriter(): ArtWriter {
  try { return parseArtWriter(localStorage.getItem(WKEY)) ?? DEFAULT_ART_WRITER; } catch { return DEFAULT_ART_WRITER; }
}
export function setArtWriter(w: ArtWriter): void {
  try { localStorage.setItem(WKEY, w); } catch { /* ignore */ }
  for (const f of listeners) f();
}
