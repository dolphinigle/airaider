// The local AI proxy (placeholder): holds the OpenAI key so the browser never sees it (v4's server/main.ts is the model).
//   GET /ai/ping → { ok, providers }
// Run: npm run ai-proxy (npm run gui starts it beside Vite). Port 3212 (AI_PROXY_PORT to change); v4's 3211 is never touched.
import { createServer } from 'node:http';

const PORT = Number(process.env.AI_PROXY_PORT ?? 3212);

createServer((req, res) => {
  const send = (code: number, j: unknown): void => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(j)); };
  if (req.method === 'GET' && req.url === '/ai/ping') return send(200, { ok: false, providers: {} });
  send(404, { error: 'not found' });
}).listen(PORT, '127.0.0.1', () => console.log(`AI proxy (placeholder) on http://127.0.0.1:${PORT}`));
