// The local AI proxy (stage 6, D-0322; v4's, ARCHITECTURE.md "AI"): holds the OpenAI key so the browser never sees it, and runs the claude CLI for
// Sonnet (D-0211) and Haiku (D-0275) (queued per provider and machine-wide, src/ai/claude.ts).
//   GET  /ai/ping  → { ok: some provider can answer, model, providers: { luna: key loaded, sonnet, haiku: claude CLI found }, art }
//   POST /ai/chat  { prompt, model, provider? } → { text, tokensIn, tokensOut, model?, listUsd? } (one OpenAI call, or one claude call)
//   POST /ai/log   an AiCallRecord → appended to saves/ai-calls.jsonl
//   GET  /ai/log?n=N → the last N records (default 200, at most 1000), newest first (the GUI's AI log)
//   DELETE /ai/log → { ok, moved }: empties the log (designer 2026-12-06); the calls move to saves/ai-calls.old.jsonl, the one copy kept
//   POST /ai/crash a GUI crash report (error, stack, screen, the saves) → appended to saves/crashes.jsonl, for Claude to read
//   POST /ai/art/start { input: ArtInput, part?: 'look' | 'lookonly' | 'sprites' | 'splash', current?: { art, look }, set?: string } → { job }: one unit art regenerate (D-1215,
//        server/unitart.ts; one at a time, about 3 minutes); part: D-1103 point 915's two buttons (the merc's kept art and look in current;
//        point 923: set, the shared art a merc with none of its own shows, img/units/<race>-<gender>/<key>, for 'sprites'). Point 1242:
//        no part draws the splash and the sprites at once; a unit's first 'look' is splash-only (its sprites stay the shared ones)
//        Every call it makes lands in the AI log (saves/ai-calls.jsonl, kinds art-*)
//   GET  /ai/art/look?set=img/units/… → { name, body, face, ... }: the written look a shared art was drawn from, every line the splash reads (D-1103 points 1044, 1083, the merc card)
//   GET  /ai/art/job?id=… → { step, of, label, done, error?, result?: { look, art?, edits? } } ('lookonly', point 1083: edits, no art) (jobs kept an hour; a reload loses the id, not the run)
//   /ai/ping's `art` is true when the regenerate can run: the OpenAI key, the claude CLI (Haiku reads) and python3 with numpy and PIL
// Run: npm run ai-proxy (npm run gui starts it beside Vite). Port 3212 (AI_PROXY_PORT to change); v4's 3211 is never touched.

import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { appendFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { P } from '../src/engine/params';
import { callOpenai } from '../src/ai/openai';
import { callClaude, claudeBin } from '../src/ai/claude';
import { loadKey, logToFile, resetLog, tailLog } from '../src/ai/node';
import { callXai } from '../src/ai/xai';
import { callGrokCli, grokBin } from '../src/ai/grokcli';
import { DEFAULT_ART_WRITER, DEFAULT_IMAGE_GEN, parseArtWriter, parseImageGen } from '../src/ai/imagegen';
import { callCodex, codexBin } from '../src/ai/codex';
import { PROVIDERS, isClaudeProvider, isCodexProvider, isProvider } from '../src/ai/providers';
import type { AiCallRecord, AiPrompt } from '../src/ai/types';
import type { ArtInput } from '../src/unitart/input';
import { artReady, getJob, partFor, regenerate, SET_BASE, setWrittenLook, startJob, STEP_LABELS, type RegenOpts, type RegenPart } from './unitart';

const PORT = Number(process.env.AI_PROXY_PORT ?? 3212);
const key = loadKey(), xai = loadKey('XAI_API_KEY'), claude = claudeBin(), codex = codexBin(), grokCli = grokBin(), art = artReady(key, claude);

const CRASHES = resolve(dirname(fileURLToPath(import.meta.url)), '../saves/crashes.jsonl');
const body = (req: IncomingMessage, max = 2e6): Promise<string> => new Promise((ok, no) => {
  let s = '';
  req.on('data', c => { s += c; if (s.length > max) { no(new Error('too big')); req.destroy(); } });
  req.on('end', () => ok(s)); req.on('error', no);
});
const send = (res: ServerResponse, code: number, j: unknown): void => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(j)); };

createServer(async (req, res) => {
  try {
    if (req.method === 'GET' && req.url === '/ai/ping') return send(res, 200, { ok: !!key || !!claude || !!codex, model: P.ai.model, providers: { luna: !!key, sonnet: !!claude, haiku: !!claude, 'codex-luna': !!codex, 'codex-sol': !!codex, grok: !!xai, 'grok-sub': !!grokCli }, art });
    if (req.method === 'POST' && req.url === '/ai/chat') {
      const { prompt, model, provider } = JSON.parse(await body(req)) as { prompt: AiPrompt; model?: string; provider?: string };
      if (isCodexProvider(provider)) {
        if (!codex) return send(res, 503, { error: 'no codex CLI (sign in with ChatGPT)' });
        return send(res, 200, await callCodex(prompt, provider, model ?? PROVIDERS[provider].model));
      }
      if (provider === 'grok') { // D-1103 point 1546: the talk's Grok, only when the player switched it on
        if (!xai) return send(res, 503, { error: 'no XAI_API_KEY' });
        return send(res, 200, await callXai(xai, prompt, model ?? PROVIDERS.grok.model));
      }
      if (provider === 'grok-sub') { // D-1103 point 1554: the talk's Grok on the subscription, through the grok CLI
        if (!grokCli) return send(res, 503, { error: 'no grok CLI (install Grok Build and log in)' });
        return send(res, 200, await callGrokCli(prompt, model ?? PROVIDERS['grok-sub'].model));
      }
      if (isClaudeProvider(provider)) {
        if (!claude) return send(res, 503, { error: 'no claude CLI' });
        return send(res, 200, await callClaude(prompt, provider, model ?? PROVIDERS[provider].model));
      }
      if (provider != null && !isProvider(provider)) return send(res, 400, { error: `unknown provider ${provider}` });
      if (!key) return send(res, 503, { error: 'no OPENAI_API_KEY' });
      return send(res, 200, await callOpenai(key, prompt, model ?? P.ai.model));
    }
    if (req.method === 'POST' && req.url === '/ai/art/start') { // D-1215: the unit art regenerate
      const { input, part, current, set, gen: genRaw, writer: wRaw } = JSON.parse(await body(req)) as { input?: ArtInput; part?: RegenPart; current?: RegenOpts['current']; set?: unknown; gen?: unknown; writer?: unknown };
      const writer = wRaw == null ? DEFAULT_ART_WRITER : parseArtWriter(wRaw); // D-1103 point 1560: the look and pose writer picked in the settings
      if (!writer) return send(res, 400, { error: 'unknown look writer' });
      if (writer === 'grok' && !xai) return send(res, 503, { error: 'The Grok writer needs XAI_API_KEY in the .env file' });
      if ((writer === 'sonnet' || writer === 'haiku') && !claude) return send(res, 503, { error: 'The Claude writer needs the claude CLI' });
      if (writer === 'grok-sub' && !grokCli) return send(res, 503, { error: 'The Grok (subscription) writer needs the grok CLI' });
      if ((writer === 'codex-luna' || writer === 'codex-sol') && !codex) return send(res, 503, { error: 'The Codex writer needs the codex CLI' });
      const gen = genRaw == null ? DEFAULT_IMAGE_GEN : parseImageGen(genRaw); // D-1103 point 1559: the image AI picked in the settings
      if (!gen) return send(res, 400, { error: 'unknown image AI' });
      if (gen.provider === 'grok' && !xai) return send(res, 503, { error: 'The Grok image AI needs XAI_API_KEY in the .env file' });
      if (!art || !key) return send(res, 503, { error: 'The art regenerate needs the OpenAI key, the claude CLI and python3 on the server' });
      if (!input || typeof input.id !== 'string' || typeof input.heightCm !== 'number' || !(input.heightCm > 0 && input.heightCm < 1000) || typeof input.race !== 'string') return send(res, 400, { error: 'no unit given' });
      if (part != null && !(part in STEP_LABELS)) return send(res, 400, { error: `unknown part ${String(part)}` });
      const cur = current?.art && typeof current.art.base === 'string' ? current : undefined, shared = typeof set === 'string' && SET_BASE.test(set) ? set : undefined;
      return send(res, 200, { job: startJob(onStep => regenerate(input, { key, gen, writer, ...(xai ? { xaiKey: xai } : {}), onStep, log: logToFile, ...(part ? { part } : {}), ...(cur ? { current: cur } : {}), ...(shared ? { set: shared } : {}) }), Date.now(), STEP_LABELS[partFor(part)].length) });
    }
    if (req.method === 'GET' && req.url?.split('?')[0] === '/ai/art/look') { // D-1103 point 1044: the written look a shared art was drawn from, for the merc card
      const set = new URL(req.url, 'http://x').searchParams.get('set') ?? '';
      const w = SET_BASE.test(set) ? setWrittenLook(set) : null;
      return w ? send(res, 200, w) : send(res, 404, { error: 'no written look for that art' });
    }
    if (req.method === 'GET' && req.url?.split('?')[0] === '/ai/art/job') {
      const job = getJob(new URL(req.url, 'http://x').searchParams.get('id') ?? '');
      return job ? send(res, 200, job) : send(res, 404, { error: 'no such job (the server restarted, or it is over an hour old)' });
    }
    if (req.method === 'GET' && req.url?.split('?')[0] === '/ai/log') { // designer 2026-10-26: AI query/response log, as v3's AI ledger
      const q = new URL(req.url, 'http://x').searchParams.get('n'), n = q ? Number(q) : 200;
      return send(res, 200, tailLog(Number.isFinite(n) ? Math.min(1000, Math.max(1, Math.floor(n))) : 200).reverse());
    }
    if (req.method === 'DELETE' && req.url === '/ai/log') return send(res, 200, { ok: true, moved: resetLog() });
    if (req.method === 'POST' && req.url === '/ai/log') { logToFile(JSON.parse(await body(req)) as AiCallRecord); return send(res, 200, { ok: true }); }
    if (req.method === 'POST' && req.url === '/ai/crash') { // the GUI's crash reports, the saves included
      const rec = JSON.parse(await body(req, 2e7)) as Record<string, unknown>;
      mkdirSync(dirname(CRASHES), { recursive: true });
      appendFileSync(CRASHES, JSON.stringify({ at: new Date().toISOString(), ...rec }) + '\n');
      console.log(`crash logged: ${String(rec.message ?? '').slice(0, 120)}`);
      return send(res, 200, { ok: true });
    }
    send(res, 404, { error: 'not found' });
  } catch (e) { send(res, 500, { error: e instanceof Error ? e.message : String(e) }); }
}).listen(PORT, '127.0.0.1', () => console.log(`AI proxy on http://127.0.0.1:${PORT} (Luna: ${key ? 'key loaded' : 'no key'} · Sonnet, Haiku: ${claude ? 'claude CLI found' : 'no claude CLI'} · Codex: ${codex ? 'CLI found; ChatGPT login required' : 'no CLI'} · Art regenerate: ${art ? 'ready' : 'off'}${key || claude || codex ? '' : ': the game uses fallback text'})`));
