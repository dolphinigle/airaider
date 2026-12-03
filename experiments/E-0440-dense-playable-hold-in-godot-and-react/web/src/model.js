// Pure hold rules for the mock: only what the fixture defines.
// Room output = posted count * room.rate. Forecast per good = sum of room outputs - demand.

export const GOODS = ['Food', 'Timber', 'Iron', 'Cloth'];

export function initialPostings(fixture) {
  const m = {};
  for (const c of fixture.crew) m[c.id] = c.room || '';
  return m;
}

export function occupants(fixture, postings, roomId) {
  return fixture.crew.filter((c) => postings[c.id] === roomId);
}

export function roomOutput(room, count) {
  return count * room.rate;
}

export function forecast(fixture, postings) {
  const out = {};
  for (const g of GOODS) out[g] = 0;
  for (const r of fixture.rooms) {
    const n = occupants(fixture, postings, r.id).length;
    out[r.good] = (out[r.good] || 0) + roomOutput(r, n);
  }
  const f = {};
  for (const g of Object.keys(out)) f[g] = out[g] - (fixture.demand[g] || 0);
  for (const g of Object.keys(fixture.demand)) if (!(g in f)) f[g] = -fixture.demand[g];
  return f;
}

// Why the Assign button is off, or null when it can act.
export function assignBlock(fixture, postings, personId, roomId) {
  if (!personId) return 'Select a person in the company list.';
  if (!roomId) return 'Select a room on the left.';
  const room = fixture.rooms.find((r) => r.id === roomId);
  if (postings[personId] === roomId) return `Already posted to ${room.name}.`;
  if (occupants(fixture, postings, roomId).length >= room.capacity) return `${room.name} is full (${room.capacity}/${room.capacity}).`;
  return null;
}

export function releaseBlock(postings, personId) {
  if (!personId) return 'Select a person in the company list.';
  if (!postings[personId]) return 'Already free.';
  return null;
}

// Search matches a person's name or role.
export function matches(person, query) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return person.name.toLowerCase().includes(q) || (person.role || '').toLowerCase().includes(q);
}

export function signed(n) {
  return n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '±0';
}
