# E-0553: one Opus call through the local claude CLI on the subscription login (as tools/pools.mts), plain text in and out.
import subprocess, json, os, re, sys, tempfile, time
BIN = os.path.expanduser('~/.local/bin/claude'); BIN = BIN if os.path.exists(BIN) else 'claude'
def ask(system, user, effort='medium', timeout=1800, model='opus', writes=True):
    if not os.environ.get('RUN'): return once(system, user, effort, timeout, model, writes)
    broken = 0
    while True:  # the full run (RUN=1): a usage limit waits ten minutes at a time, anything else is tried four times
        try: return once(system, user, effort, timeout, model, writes)
        except (RuntimeError, subprocess.TimeoutExpired) as e:
            limit = re.search(r'limit|overload|quota|\b429\b|\b529\b', str(e)[:600], re.I) and not isinstance(e, subprocess.TimeoutExpired); broken += not limit
            print(time.strftime('%H:%M'), 'WAIT' if limit else f'AGAIN {broken}', str(e)[-200:].replace(chr(10), ' '), file=sys.stderr, flush=True)
            if broken > 3: raise
            time.sleep(600 if limit else 45)
def once(system, user, effort, timeout, model, writes):  # writes=False: a reader, tagger or place list, never an event writer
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
