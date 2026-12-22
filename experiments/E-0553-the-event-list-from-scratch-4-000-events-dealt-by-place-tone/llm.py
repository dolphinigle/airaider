# E-0553: one Opus call through the local claude CLI on the subscription login (as tools/pools.mts), plain text in and out.
import subprocess, json, os, tempfile
BIN = os.path.expanduser('~/.local/bin/claude'); BIN = BIN if os.path.exists(BIN) else 'claude'
def ask(system, user, effort='medium', timeout=1800, model='opus', writes=True):  # writes=False: a reader, tagger or place list, never an event writer
    import guide
    if writes and guide.missing(system): raise SystemExit(f'STOP: this writer has no event writing guide (missing: {guide.missing(system)}). Put guide.text() in its system prompt; a call that writes no events passes writes=False.')
    env = {k: v for k, v in os.environ.items() if k != 'ANTHROPIC_API_KEY' and not k.startswith('CLAUDE')}; env['CLAUDE_CODE_MAX_OUTPUT_TOKENS'] = '64000'
    p = subprocess.run([BIN, '-p', '--model', model, '--effort', effort, '--system-prompt', system, '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands'],
                       input=user, capture_output=True, text=True, timeout=timeout, env=env, cwd=tempfile.gettempdir())
    try: j = json.loads(p.stdout)
    except Exception: raise RuntimeError(f'exit {p.returncode} {p.stderr[-300:]} {p.stdout[-300:]}')
    if j.get('is_error'): raise RuntimeError(str(j.get('result'))[:400])
    return j['result'], j.get('usage', {}).get('output_tokens', 0)
def lines(text):  # the JSON lines of a reply, whatever stands round them
    out = []
    for l in text.splitlines():
        l = l.strip().rstrip(',')
        if l.startswith('{'):
            try: out.append(json.loads(l))
            except Exception: pass
    return out
