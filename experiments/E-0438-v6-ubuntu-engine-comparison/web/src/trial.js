// Trial driver (TRIAL_OUT set). Drives the real controls through Chromium input events,
// warms up one full 12 s loop (stills are taken only there), measures two full loops of
// real monotonic inter-frame times, then finishes at the report and writes the JSON.
const REQUIRED = ['particles', 'flipbook', 'bloom', 'ribbon', 'heatHaze', 'outlineAura', 'tintFlash', 'weaponGlow',
  'lightning', 'wardRing', 'frostProjectile', 'fire', 'poison', 'scorch', 'hitStop', 'shake', 'weather', 'parallax',
  'lighting', 'impact'];

const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()));
const frames = async (n) => { for (let i = 0; i < n; i++) await nextFrame(); };
async function until(cond, label, maxMs = 20000) {
  const t0 = performance.now();
  while (performance.now() - t0 < maxMs) { if (cond()) return; await nextFrame(); }
  throw new Error(`trial: timed out waiting for ${label}`);
}

async function pressKey(engine, name, keyCode, log) {
  await engine.host.key(keyCode);
  log.push({ control: name, via: `keyboard ${keyCode} (webContents.sendInputEvent)`, t: Math.round(performance.now()) });
}

async function useControl(engine, name, keyCode, log) {
  if (engine.cfg.input === 'keyboard') return pressKey(engine, name, keyCode, log);
  return clickControl(engine, name, log);
}

async function clickControl(engine, name, log) {
  const el = document.querySelector(`[data-trial="${name}"]`);
  if (!el) throw new Error(`trial: control missing ${name}`);
  const r = el.getBoundingClientRect();
  const x = r.left + r.width / 2; const y = r.top + r.height / 2;
  await engine.host.click(x, y);
  log.push({ control: name, via: 'mouse (webContents.sendInputEvent)', x: Math.round(x), y: Math.round(y), t: Math.round(performance.now()) });
}

function stats(a) {
  if (!a.length) return null;
  const s = [...a].sort((x, y) => x - y);
  const q = (p) => s[Math.min(s.length - 1, Math.floor(p * (s.length - 1)))];
  const mean = a.reduce((x, y) => x + y, 0) / a.length;
  return {
    count: a.length, mean: +mean.toFixed(3), p50: +q(0.5).toFixed(3), p95: +q(0.95).toFixed(3), p99: +q(0.99).toFixed(3),
    max: +s[s.length - 1].toFixed(3), min: +s[0].toFixed(3), fps: +(1000 / mean).toFixed(2),
    over20ms: a.filter((x) => x > 20).length, over33ms: a.filter((x) => x > 33.4).length,
  };
}

export async function runTrial(engine) {
  const { host, store, scene, fixture, recipes } = engine;
  const log = [];
  const errors = [];
  const stills = [];
  const pending = [];
  const capture = (name) => { const p = host.capture(name).then((r) => stills.push({ name, ...r })).catch((e) => errors.push(`capture ${name}: ${e}`)); pending.push(p); return p; };
  try {
    await frames(30);
    await capture('jobs');
    await frames(5);

    // The actual controls: assign the hunter, open the quest, commit and send.
    await useControl(engine, 'assign-hunter', 'H', log);
    await until(() => store.get().hunter === 'brann', 'hunter assigned');
    await frames(10);
    const previewText = document.querySelector('[data-trial="preview"]')?.innerText ?? '';
    await useControl(engine, 'open-quest', 'Q', log);
    await until(() => store.get().screen === 'quest', 'quest screen');
    await frames(10);
    await useControl(engine, 'send', 'Return', log);
    await until(() => store.get().screen === 'fight', 'fight screen');

    const loop = engine.loopSeconds;
    const warm = loop; const end = loop * 3;
    const frameMs = [];
    const beats = recipes.map((r, i) => ({ index: i, name: r.name, attacker: r.attacker, defender: r.defender, frames: 0, effects: new Set(), poses: { brann: new Set(), orc: new Set() }, pMin: Infinity, pMax: 0, pSum: 0, fxMax: 0 }));
    const shots = [
      { name: 'fire-axe', t: 1 * fixture.beatSeconds + 0.62 },
      { name: 'storm-bolt', t: 4 * fixture.beatSeconds + 0.6 },
      { name: 'busy-fire-slash', t: 0 * fixture.beatSeconds + 0.75 },
    ];
    let prevNow = null; let prevIn = false; let measureStart = null; let measureEnd = null;
    const visibleAll = [];
    const hook = (now, _dtMs, fighting, ft) => {
      if (!fighting) return;
      // Stills only during the warm-up loop.
      if (ft < warm) for (const s of shots) if (!s.done && ft >= s.t) { s.done = true; capture(s.name); }
      const inWin = ft >= warm && ft < end;
      if (inWin) {
        if (measureStart == null) measureStart = now;
        if (prevIn && prevNow != null) frameMs.push(+(now - prevNow).toFixed(3));
        measureEnd = now;
        const bi = Math.floor(ft / fixture.beatSeconds) % recipes.length;
        const b = beats[bi];
        b.frames++;
        for (const e of scene.effects) b.effects.add(e);
        b.poses.brann.add(scene.brann.pose); b.poses.orc.add(scene.orc.pose);
        const v = scene.stats.visible;
        b.pMin = Math.min(b.pMin, v); b.pMax = Math.max(b.pMax, v); b.pSum += v; b.fxMax = Math.max(b.fxMax, scene.stats.fxVisible);
        visibleAll.push(v);
      }
      prevIn = inWin; prevNow = now;
    };
    engine.frameHooks.add(hook);
    await until(() => store.get().screen === 'report', 'report screen', 60000);
    engine.frameHooks.delete(hook);
    await frames(20);
    await capture('report');
    await Promise.all(pending);

    const s = store.get();
    const gpu = await host.gpuInfo().catch((e) => ({ error: String(e) }));
    const webgl = engine.webgl();
    const ws = await host.windowState();
    const softRe = /swiftshader|llvmpipe|softpipe|software|basic render/i;
    const covered = new Set(); beats.forEach((b) => b.effects.forEach((e) => covered.add(e)));
    const expectGold = fixture.company.gold + fixture.company.questPay - fixture.company.wages;
    const expectFood = fixture.company.food + (s.hunter ? fixture.company.huntFood : 0);
    const result = {
      engine: 'electron-pixi-react',
      versions: { ...host.config.versions, ...engine.versions },
      platform: host.config.platform,
      commandLineSwitches: host.config.commandLine,
      quality: s.quality,
      particleBudget: engine.budget(),
      resolution: { canvas: [engine.app.canvas.width, engine.app.canvas.height], drawingBuffer: webgl.drawingBuffer, window: ws, devicePixelRatio: window.devicePixelRatio },
      vsync: 'Chromium default (no --disable-gpu-vsync / --disable-frame-rate-limit)',
      gpu: {
        webgl,
        electron: gpu,
        software: softRe.test(`${webgl.unmaskedRenderer} ${webgl.renderer} ${gpu.glRenderer}`),
      },
      controls: log,
      productionPreview: previewText.replace(/\s+/g, ' ').trim(),
      timing: {
        source: 'performance.now() at the start of each requestAnimationFrame callback (monotonic wall clock)',
        beatSeconds: fixture.beatSeconds, loopSeconds: loop, warmupLoops: 1, measuredLoops: 2,
        measuredWindowMs: measureStart != null ? +(measureEnd - measureStart).toFixed(1) : 0,
        screenshotIoInWindow: false,
      },
      frameStats: stats(frameMs),
      frameMs,
      particles: { visibleMin: Math.min(...visibleAll), visibleMax: Math.max(...visibleAll), visibleMean: +(visibleAll.reduce((a, b) => a + b, 0) / Math.max(1, visibleAll.length)).toFixed(1) },
      beats: beats.map((b) => ({
        index: b.index, name: b.name, attacker: b.attacker, defender: b.defender, frames: b.frames,
        effects: [...b.effects].sort(), poses: { brann: [...b.poses.brann], orc: [...b.poses.orc] },
        particlesVisible: { min: b.pMin, max: b.pMax, mean: +(b.pSum / Math.max(1, b.frames)).toFixed(1) }, fxParticlesMax: b.fxMax,
      })),
      effectsCovered: [...covered].sort(),
      effectsMissing: REQUIRED.filter((e) => !covered.has(e)),
      stills,
      endState: { screen: s.screen, week: s.week, gold: s.gold, food: s.food, hunterAssigned: s.hunter === 'brann', fightSkipped: !!s.fight?.skipped },
      expected: { week: fixture.company.week + 1, gold: expectGold, food: expectFood },
      errors,
    };
    result.ok = s.screen === 'report' && s.week === result.expected.week && s.gold === expectGold && s.food === expectFood
      && result.effectsMissing.length === 0 && frameMs.length > 0 && errors.length === 0;
    await host.writeResult(JSON.stringify(result, null, 1));
    await host.quit(result.ok ? 0 : 2);
  } catch (e) {
    errors.push(String(e?.stack || e));
    await host.writeResult(JSON.stringify({ engine: 'electron-pixi-react', ok: false, errors, controls: log }, null, 1));
    await host.quit(2);
  }
}
