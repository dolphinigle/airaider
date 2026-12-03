import 'pixi.js/unsafe-eval'; // CSP without unsafe-eval: Pixi's no-eval shader/uniform paths
import { createRoot } from 'react-dom/client';
import { version as reactVersion } from 'react';
import { VERSION as pixiVersion } from 'pixi.js';
import { boot } from './engine.js';
import { App } from './ui/App.jsx';
import { runTrial } from './trial.js';

boot(document.getElementById('stage')).then((engine) => {
  engine.versions = { pixi: pixiVersion, react: reactVersion };
  createRoot(document.getElementById('ui-root')).render(<App engine={engine} />);
  if (engine.cfg.mode === 'trial') runTrial(engine);
}).catch((e) => {
  document.getElementById('ui-root').textContent = `Boot failed: ${e?.stack || e}`;
  console.error(e);
  const h = window.host;
  if (h?.config?.mode === 'trial') h.writeResult(JSON.stringify({ ok: false, errors: [String(e?.stack || e)] })).then(() => h.quit(2));
});
