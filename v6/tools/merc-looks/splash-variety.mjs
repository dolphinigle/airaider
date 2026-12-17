// A new illustration gets a written moment of its own. Stock and commissioned looks retain theirs.
const shapes = new Set('kneel perch crouch lunge pitch arch twist reach stride spring brace recline'.split(' '));
const low = { kneel: 'kneeling', perch: 'sitting', crouch: 'crouching', recline: 'sitting' };
const count = (map, key) => { map[key] = (map[key] ?? 0) + 1; };
const plain = text => text.toLowerCase().replace(/\b(he|she|his|her|their|the|a|an)\b/g, '').replace(/[^a-z]+/g, ' ').trim();

export function checkSplashVariety(rows) {
  const actions = new Set(), siblings = new Map(), skills = new Map();
  const shapesUsed = {}, views = {}, moments = {};
  for (const { id, skill, splash, action, splashScene } of rows) {
    const { kind, view, shape } = splashScene ?? {};
    const line = plain((splash ?? action ?? '').split(';')[0]);
    if (!id || !skill || !line || !shapes.has(shape) || !/^(low|high|side|level)-(left|right)$/.test(view)
        || !['work', 'combat', 'quiet'].includes(kind)) throw new Error('Missing splash direction for ' + id);
    if (actions.has(line)) throw new Error('Repeated splash action at ' + id);
    actions.add(line);
    const key = id.replace(/-\d+$/, '');
    if (!siblings.has(key)) siblings.set(key, { shapes: new Set(), views: new Set() });
    const group = siblings.get(key);
    if (group.shapes.has(shape) || group.views.has(view)) throw new Error('Repeated splash shape or view in ' + key);
    group.shapes.add(shape);
    group.views.add(view);
    count(shapesUsed, shape);
    count(views, view);
    count(moments, kind);
    if (!skills.has(skill)) skills.set(skill, []);
    skills.get(skill).push(shape);
  }
  for (const [skill, poses] of skills) {
    if (new Set(poses).size < Math.min(4, Math.ceil(poses.length / 2))) {
      throw new Error('Too few splash silhouettes across ' + skill);
    }
  }
  return { count: rows.length, groups: siblings.size, shapes: shapesUsed, views, moments };
}

export function stageSplashDirections(looks, previous, ...tables) {
  const directed = new Map();
  for (const table of tables) for (const [id, direction] of Object.entries(table)) {
    if (!looks[id] || directed.has(id) || looks[id].legacyKey || looks[id].designerApproved) {
      throw new Error('Invalid splash target ' + id);
    }
    directed.set(id, direction);
  }
  const rows = [];
  for (const [id, look] of Object.entries(looks)) {
    if (look.legacyKey || look.designerApproved || (look.origin && look.origin !== 'new')) continue;
    const direction = directed.get(id);
    if (!direction) {
      if (!previous[id] || previous[id].splashScene?.view) throw new Error('Author a splash for ' + id);
      continue;
    }
    const { action, shape, view, kind } = direction;
    if (!action?.trim() || /[;\n]/.test(action)) throw new Error('Invalid splash action ' + id);
    if (typeof look.splash === 'string') look.splash = look.splash.replace(/^[^;]+/, () => action);
    else look.action = action;
    const { location } = look.splashScene ?? {};
    look.splashScene = { kind, phase: shape, shape, view, ...(location && { location }),
      ...(low[shape] && { posture: low[shape] }) };
    rows.push({ ...look, id });
  }
  return checkSplashVariety(rows);
}
