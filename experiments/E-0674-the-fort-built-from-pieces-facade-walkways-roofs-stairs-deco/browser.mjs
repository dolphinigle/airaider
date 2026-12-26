// the one way a check here opens a browser: on the graphics card, so the processor stays free (OpenGL; the Vulkan way once failed to start). The page itself stands still for a check (navigator.webdriver) and draws only when something changed.
import { createRequire } from 'module'; const real = createRequire(new URL('../../v5/package.json', import.meta.url))('playwright').chromium;
export const chromium = { launch: (o = {}) => real.launch({ ...o, args: [...(o.args || []), '--use-gl=angle', '--use-angle=gl-egl', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization'] }) };
