// Engine bridge: owns the Pixi Application, the frame loop and the fight clock.
// React talks to the sim store; this module watches the store and drives the scene.
import { Application, Assets } from 'pixi.js';
import { initialState, createStore, makeFixtureRecipes } from './sim.js';
import { FightScene, PARTICLE_BUDGET } from './render/scene.js';

const W = 1280; const H = 720;

function tinyStore(state) {
  const subs = new Set();
  return {
    get: () => state,
    set(patch) { state = { ...state, ...patch }; subs.forEach((f) => f()); },
    subscribe(f) { subs.add(f); return () => subs.delete(f); },
  };
}

export async function boot(stageEl) {
  const host = window.host || { config: { mode: 'interactive', quality: 'medium', assetsBase: '/assets/' } };
  const cfg = host.config;
  const base = cfg.assetsBase;
  const [fixture, anchors] = await Promise.all([
    fetch(base + 'fixture.json').then((r) => r.json()),
    fetch(base + 'anchors.json').then((r) => r.json()),
  ]);
  if (fixture.width !== W || fixture.height !== H) throw new Error('fixture resolution drift');

  const app = new Application();
  await app.init({
    width: W, height: H, resolution: cfg.renderScale || 1, autoDensity: false, antialias: false,
    preference: 'webgl', powerPreference: 'high-performance', backgroundColor: 0x000000,
    autoStart: false, sharedTicker: false, hello: false,
  });
  app.ticker.stop();
  app.canvas.id = 'pixi';
  stageEl.appendChild(app.canvas);

  Assets.setPreferences({ preferWorkers: false });
  const poses = ['idle', 'windup', 'attack', 'hurt'];
  const urls = { hall: base + 'hall.png' };
  for (const n of ['brann', 'orc']) for (const p of poses) urls[`${n}-${p}`] = base + `${n}-${p}.png`;
  const loaded = await Assets.load(Object.values(urls));
  const tex = (k) => loaded[urls[k]];
  const art = { hall: tex('hall'), anchors, brann: {}, orc: {} };
  for (const n of ['brann', 'orc']) for (const p of poses) {
    art[n][p] = tex(`${n}-${p}`);
    const want = anchors[n][p].size;
    if (art[n][p].width !== want[0] || art[n][p].height !== want[1]) throw new Error(`frame size drift ${n}-${p}`);
  }

  const recipes = makeFixtureRecipes(fixture);
  const fresh = () => ({ ...initialState(fixture), quality: cfg.quality });
  const store = createStore(fresh());
  const scene = new FightScene(app, art, fixture, recipes);
  scene.setQuality(cfg.quality);

  const hud = tinyStore({ beat: -1, loop: 0, beatName: '', fps: 0, particles: 0 });
  const loopSeconds = fixture.beats.length * fixture.beatSeconds;
  const engine = {
    app, scene, store, hud, fixture, recipes, cfg, host, fresh,
    loopSeconds,
    fightLoops: cfg.mode === 'trial' ? 3 : 1, // trial: 1 warm-up + 2 measured loops
    fightStart: null,
    frameHooks: new Set(),
    lastFrame: null,
    fightTime: 0,
  };

  // Store -> renderer wiring.
  let prev = store.get();
  store.subscribe(() => {
    const s = store.get();
    if (s.quality !== prev.quality) scene.setQuality(s.quality);
    if (s.screen === 'fight' && prev.screen !== 'fight') engine.fightStart = performance.now();
    if (s.screen !== 'fight') engine.fightStart = null;
    prev = s;
  });

  // Letterbox the fixed 1280x720 stage into any window size (fullscreen).
  const fit = () => {
    const k = Math.min(window.innerWidth / W, window.innerHeight / H);
    document.documentElement.style.setProperty('--fit', String(k));
  };
  window.addEventListener('resize', fit); fit();

  let fpsAcc = 0; let fpsN = 0; let fpsT = performance.now();
  const frame = () => {
    const now = performance.now(); // monotonic, real inter-frame time
    const dtMs = engine.lastFrame == null ? 16.7 : now - engine.lastFrame;
    engine.lastFrame = now;
    const dt = Math.min(0.05, dtMs / 1000);
    const s = store.get();
    let fightTime = 0;
    if (s.screen === 'fight' && engine.fightStart != null) {
      fightTime = (now - engine.fightStart) / 1000;
      const total = (s.fight?.loops || 1) * loopSeconds;
      if (fightTime >= total) { store.dispatch({ type: 'fightDone' }); fightTime = total; }
    }
    engine.fightTime = fightTime;
    const fighting = store.get().screen === 'fight';
    scene.update(dt, fighting ? 'fight' : 'idle', fightTime);
    app.render();
    if (fighting) {
      const beat = Math.floor(fightTime / fixture.beatSeconds) % recipes.length;
      const loop = Math.floor(fightTime / loopSeconds);
      const h = hud.get();
      if (h.beat !== beat || h.loop !== loop) hud.set({ beat, loop, beatName: recipes[beat].name });
    } else if (hud.get().beat !== -1) hud.set({ beat: -1, beatName: '' });
    for (const f of engine.frameHooks) f(now, dtMs, fighting, fightTime);
    fpsAcc += dtMs; fpsN++;
    if (now - fpsT > 500) { hud.set({ fps: Math.round(1000 / (fpsAcc / fpsN)), particles: scene.stats.visible }); fpsAcc = 0; fpsN = 0; fpsT = now; }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  engine.budget = () => PARTICLE_BUDGET[store.get().quality];
  engine.webgl = () => {
    const gl = app.renderer.gl;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    return {
      rendererType: app.renderer.name || app.renderer.type,
      webglVersion: app.renderer.context?.webGLVersion,
      vendor: gl.getParameter(gl.VENDOR),
      renderer: gl.getParameter(gl.RENDERER),
      unmaskedVendor: ext ? gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) : null,
      unmaskedRenderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : null,
      version: gl.getParameter(gl.VERSION),
      drawingBuffer: [gl.drawingBufferWidth, gl.drawingBufferHeight],
    };
  };
  return engine;
}
