import { existsSync } from 'node:fs';
import type { Merc } from '../engine/types';
import { setBaseOf } from '../unitart/input';

export const localSetBase = (m: Merc): string | null => setBaseOf(m, base =>
  existsSync(new URL(`../../public/${base}.spec.json`, import.meta.url)) &&
  existsSync(new URL(`../../public/${base}-idle.webp`, import.meta.url)));
