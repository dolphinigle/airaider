// Pure week simulation: no DOM, no Pixi. React reads it, the renderer reads the fight script.

export const SCREENS = ['jobs', 'quest', 'fight', 'report'];

// The eight fight recipes, in order. Who strikes whom and with what element;
// the renderer turns each into visuals (render/recipes.js).
export const RECIPES = [
  { id: 'fire-slash', name: 'fire slash', attacker: 'brann', defender: 'orc', element: 'fire' },
  { id: 'fire-axe', name: 'fire axe', attacker: 'orc', defender: 'brann', element: 'fire' },
  { id: 'frost-shot', name: 'frost shot', attacker: 'brann', defender: 'orc', element: 'frost' },
  { id: 'spirit-ward', name: 'spirit ward', attacker: 'orc', defender: 'brann', element: 'spirit', blocked: true },
  { id: 'storm-bolt', name: 'storm bolt', attacker: 'brann', defender: 'orc', element: 'storm' },
  { id: 'heavy-chop', name: 'heavy chop', attacker: 'orc', defender: 'brann', element: 'physical', heavy: true },
  { id: 'poison-hit', name: 'poison hit', attacker: 'brann', defender: 'orc', element: 'poison' },
  { id: 'elite-aura', name: 'elite aura', attacker: 'orc', defender: 'brann', element: 'aura' },
];

export function makeFixtureRecipes(fixture) {
  // The fixture names the beats; keep its order and fail loudly on drift.
  return fixture.beats.map((name) => {
    const r = RECIPES.find((x) => x.name === name);
    if (!r) throw new Error(`fixture beat without recipe: ${name}`);
    return r;
  });
}

export function initialState(fixture) {
  const c = fixture.company;
  return {
    screen: 'jobs',
    week: c.week,
    gold: c.gold,
    food: c.food,
    wages: c.wages,
    questPay: c.questPay,
    huntFood: c.huntFood,
    hunter: null, // unit id on the Hunter job
    focus: 0, // keyboard focus on the jobs list
    units: [
      { id: 'brann', name: fixture.actors[0].name, role: 'Northern swordsman' },
    ],
    quest: { id: 'orc-hall', title: 'The orc in the old hall', pay: c.questPay, party: ['brann'], committed: false },
    fight: null, // { loops, skipped }
    report: null,
    quality: 'medium',
    fullscreen: false,
  };
}

// What the week will produce if it ended now: the production preview.
export function preview(s) {
  const food = s.hunter ? s.huntFood : 0;
  return {
    food,
    gold: s.questPay - s.wages,
    nextGold: s.gold + s.questPay - s.wages,
    nextFood: s.food + food,
  };
}

export function reduce(s, a) {
  switch (a.type) {
    case 'assignHunter':
      if (s.screen !== 'jobs') return s;
      return { ...s, hunter: s.hunter === a.unit ? null : a.unit };
    case 'openQuest':
      if (s.screen !== 'jobs') return s;
      return { ...s, screen: 'quest' };
    case 'backToJobs':
      if (s.screen !== 'quest') return s;
      return { ...s, screen: 'jobs' };
    case 'send':
      if (s.screen !== 'quest') return s;
      return { ...s, screen: 'fight', quest: { ...s.quest, committed: true }, fight: { loops: a.loops || 1, skipped: false } };
    case 'skipFight':
    case 'fightDone': {
      if (s.screen !== 'fight') return s;
      const p = preview(s);
      return {
        ...s,
        screen: 'report',
        fight: { ...s.fight, skipped: a.type === 'skipFight' },
        report: {
          week: s.week + 1,
          gold: p.nextGold,
          food: p.nextFood,
          lines: [
            { label: 'Quest pay', gold: s.questPay },
            { label: 'Wages', gold: -s.wages },
            { label: s.hunter ? 'Hunter (Brann)' : 'Hunter (empty)', food: p.food },
          ],
          outcome: 'Victory',
        },
        week: s.week + 1,
        gold: p.nextGold,
        food: p.nextFood,
      };
    }
    case 'restart':
      return { ...a.fresh, quality: s.quality, fullscreen: s.fullscreen };
    case 'quality':
      return { ...s, quality: a.quality };
    case 'fullscreen':
      return { ...s, fullscreen: a.on };
    default:
      return s;
  }
}

// Tiny external store for useSyncExternalStore.
export function createStore(state) {
  const subs = new Set();
  return {
    get: () => state,
    dispatch(a) {
      const next = reduce(state, a);
      if (next !== state) { state = next; subs.forEach((f) => f()); }
    },
    subscribe(f) { subs.add(f); return () => subs.delete(f); },
  };
}
