// FT-060: the save slots' pure helper (src/web/saves.ts), on an in-memory store: list, save, overwrite, load, delete, the quota message
// and a failed save leaving the slot as it was.
import { describe, expect, it } from 'vitest';
import { newGame } from '../src/engine/index';
import { SLOTS, autosNewest, readAuto, writeAuto, deleteSlot, isQuota, listSlots, metaKey, readSlot, savedAtText, slotKey, slotLine, writeSlot, type KV } from '../src/web/saves';

const mem = (limit = Infinity): KV & { m: Map<string, string> } => {
  const m = new Map<string, string>();
  return {
    m,
    getItem: k => m.get(k) ?? null,
    setItem: (k, v) => {
      const used = [...m].reduce((t, [kk, vv]) => t + (kk === k ? 0 : vv.length), 0);
      if (used + v.length > limit) { const e = new Error('full'); e.name = 'QuotaExceededError'; throw e; }
      m.set(k, v);
    },
    removeItem: k => { m.delete(k); },
  };
};

describe('save slots (FT-060)', () => {
  const g = newGame({ seed: 7 });
  it('lists every slot empty at first', () => {
    expect(listSlots(mem())).toEqual(Array(SLOTS).fill(null));
  });
  it('saves, lists its meta, loads the same game back and deletes it', () => {
    const kv = mem(), at = new Date(2026, 11, 6, 14, 5).getTime();
    expect(writeSlot(kv, 2, { ...g, week: 9, gold: 321 }, '  My company ', at)).toBeNull();
    const list = listSlots(kv);
    expect(list[0]).toBeNull();
    expect(list[1]).toEqual({ n: 2, name: 'My company', week: 9, gold: 321, mercs: g.roster.mercs.length, seed: 7, savedAt: at });
    expect(readSlot(kv, 2)?.week).toBe(9);
    expect(slotLine(2, list[1]!)).toBe(`2. My company · week 9 · 321 gold · ${g.roster.mercs.length} mercs · seed 7 · saved 2026-12-06 14:05`);
    deleteSlot(kv, 2);
    expect(listSlots(kv)[1]).toBeNull();
    expect(readSlot(kv, 2)).toBeNull();
  });
  it('names an unnamed slot by its number and overwrites in place', () => {
    const kv = mem();
    writeSlot(kv, 1, g, '');
    expect(listSlots(kv)[0]?.name).toBe('Slot 1');
    writeSlot(kv, 1, { ...g, week: 4 }, 'Later');
    expect(listSlots(kv)[0]).toMatchObject({ name: 'Later', week: 4 });
  });
  it('refuses a slot outside 1..SLOTS and a stored game that is not a v5 save', () => {
    const kv = mem();
    expect(writeSlot(kv, 0, g)).toMatch(/no slot 0/);
    expect(writeSlot(kv, SLOTS + 1, g)).toMatch(/no slot/);
    kv.setItem(slotKey(3), JSON.stringify({ v: 4 }));
    expect(readSlot(kv, 3)).toBeNull();
    kv.setItem(metaKey(3), '{broken');
    expect(listSlots(kv)[2]).toBeNull();
  });
  it('a full store: a clear message, and the slot stays as it was', () => {
    const size = JSON.stringify(g).length;
    const kv = mem(size + 50); // room for one game, not its meta line beside it
    expect(writeSlot(kv, 1, g, 'first')).not.toBeNull(); // the game fits, its meta does not: rolled back
    expect(kv.m.size).toBe(0);
    const big = mem(size * 2); // one game and its meta, not a second game
    expect(writeSlot(big, 1, g, 'first')).toBeNull();
    const err = writeSlot(big, 2, g, 'second');
    expect(err).toMatch(/^Not enough storage for this save \(about \d+ KB\)\. Delete a slot or export the save to a file/);
    expect(listSlots(big)[1]).toBeNull();
    expect(readSlot(big, 2)).toBeNull();
    expect(listSlots(big)[0]?.name).toBe('first');
  });
  it('knows the browsers\' quota errors and a full disk', () => {
    expect(isQuota({ name: 'QuotaExceededError' })).toBe(true);
    expect(isQuota({ name: 'NS_ERROR_DOM_QUOTA_REACHED' })).toBe(true);
    expect(isQuota({ code: 22 })).toBe(true);
    expect(isQuota({ code: 'ENOSPC' })).toBe(true);
    expect(isQuota(new Error('x'))).toBe(false);
    expect(isQuota(null)).toBe(false);
  });
  it('writes the saved time as local date and minute', () => {
    expect(savedAtText(new Date(2026, 0, 2, 3, 4).getTime())).toBe('2026-01-02 03:04');
  });
  it('point 1288: the week autosaves keep the last 3 weeks, the oldest overwritten, beside the manual slots', () => {
    const kv = mem();
    for (const week of [4, 5, 6, 7, 8]) expect(writeAuto(kv, { ...g, week }, 1000 + week)).toBeNull();
    const autos = autosNewest(kv);
    expect(autos.map(m => m.week)).toEqual([8, 7, 6]);
    expect(readAuto(kv, autos[0]!.n)?.week).toBe(8);
    expect(listSlots(kv)).toEqual(Array(SLOTS).fill(null)); // the manual slots untouched
  });
});
