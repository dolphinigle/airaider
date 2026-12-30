"""One Opus call through the local claude command on the subscription, plain text in and out. A usage limit waits ten minutes at a time."""
import json, os, re, subprocess, sys, tempfile, time
BIN = os.path.expanduser('~/.local/bin/claude'); BIN = BIN if os.path.exists(BIN) else 'claude'
USED = []


def once(system, user, effort, timeout):
    env = {k: v for k, v in os.environ.items() if k != 'ANTHROPIC_API_KEY' and not k.startswith('CLAUDE')}; env['CLAUDE_CODE_MAX_OUTPUT_TOKENS'] = '64000'
    p = subprocess.run([BIN, '-p', '--model', 'opus', '--effort', effort, '--system-prompt', system, '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands'],
                       input=user, capture_output=True, text=True, timeout=timeout, env=env, cwd=tempfile.gettempdir())
    try: j = json.loads(p.stdout)
    except Exception: raise RuntimeError(f'exit {p.returncode} {p.stderr[-300:]} {p.stdout[-300:]}')
    if j.get('is_error'): raise RuntimeError(str(j.get('result'))[:400])
    USED.append((j.get('usage', {}).get('output_tokens', 0), j.get('total_cost_usd', 0))); return j['result']


def ask(system, user, effort='low', timeout=1200):
    broken = 0
    while True:
        try: return once(system, user, effort, timeout)
        except (RuntimeError, subprocess.TimeoutExpired) as e:
            limit = re.search(r'limit|overload|quota|\b429\b|\b529\b', str(e)[:600], re.I) and not isinstance(e, subprocess.TimeoutExpired); broken += not limit
            print(time.strftime('%H:%M'), 'waits, a limit' if limit else f'again {broken}', str(e)[-160:].replace('\n', ' '), file=sys.stderr, flush=True)
            if broken > 2: raise
            time.sleep(600 if limit else 20)
