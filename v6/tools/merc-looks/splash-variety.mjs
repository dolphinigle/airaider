// E-0213 reviews pictures across tables. This checks only that each new
// illustration has its own plan and action, then stages it after the setting.
export function stageSplashDirections(looks, previous, ...tables) {
  const directed = new Map();
  for (const table of tables) for (const [id, direction] of Object.entries(table)) {
    if (!looks[id] || directed.has(id) || looks[id].legacyKey || looks[id].designerApproved) {
      throw new Error('Invalid splash target ' + id);
    }
    directed.set(id, direction);
  }
  for (const [id, look] of Object.entries(looks)) {
    if (look.legacyKey || look.designerApproved || (look.origin && look.origin !== 'new')) continue;
    const direction = directed.get(id);
    if (!direction) {
      if (!previous[id] || previous[id].splashScene?.plan) throw new Error('Author a splash for ' + id);
      continue;
    }
    const { plan, action, posture } = direction;
    if (!plan?.trim() || !action?.trim() || /[;\n]/.test(action)) throw new Error('Incomplete splash for ' + id);
    if (posture && !['sitting', 'crouching', 'kneeling'].includes(posture)) throw new Error('Unknown low framing for ' + id);
    if (typeof look.splash === 'string') look.splash = look.splash.replace(/^[^;]+/, () => action);
    else look.action = action;
    const { location } = look.splashScene ?? {};
    look.splashScene = { plan, ...(location && { location }), ...(posture && { posture }) };
  }
}

// Like the original variety dump, display the final actions without tags or plans.
// Read each race/gender table and then the same job across all tables.
export function splashReview(looks, targets) {
  const tables = {}, jobs = {};
  for (const [id, look] of Object.entries(looks)) {
    const [table] = id.split('/');
    const job = look.style || look.skill;
    const line = [id, look.splash ?? look.action];
    if (!line[1]) continue;
    (tables[table] ??= []).push(line);
    (jobs[job] ??= []).push(line);
  }
  const relevant = groups => Object.fromEntries(Object.entries(groups)
    .filter(([,rows]) => rows.some(([id]) => targets.has(id))));
  return { tables: relevant(tables), jobs: relevant(jobs) };
}
