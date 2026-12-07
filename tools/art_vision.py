"""Lean image reads for Codex art work, via the ChatGPT subscription."""
import json
import os
from pathlib import Path
import subprocess
import tempfile
from threading import Timer
from time import monotonic

MODEL = 'gpt-6-luna'


def use_luna():
    return os.getenv('AIRAIDER_VISION') == 'luna' or bool(os.getenv('CODEX_THREAD_ID'))


def vision_model():
    """E-0473: AIRAIDER_VISION=haiku sends every offline art check to Haiku on the Claude login (the cheap vision rule)."""
    return 'haiku' if os.getenv('AIRAIDER_VISION') == 'haiku' else MODEL


def read_haiku(images, prompt, system, timeout=240, meta=None):
    """One Haiku read through the claude CLI (stream-json, base64 images, no tools, settings or MCP). Return the answer text."""
    import base64
    started = monotonic()
    kinds = {'.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp'}
    content = [{'type': 'image', 'source': {'type': 'base64', 'media_type': kinds[Path(p).suffix.lower()],
                                            'data': base64.b64encode(Path(p).read_bytes()).decode()}} for p in images]
    message = {'type': 'user', 'message': {'role': 'user', 'content': [*content, {'type': 'text', 'text': prompt}]}}
    env = {k: v for k, v in os.environ.items() if k not in ('ANTHROPIC_API_KEY', 'OPENAI_API_KEY')}
    if meta is not None:
        meta.update(system=system, user=prompt, model='haiku', images=len(images), tokens_in=0, tokens_out=0, ms=0)
    with tempfile.TemporaryDirectory(prefix='airaider-vision-') as folder:
        out = subprocess.run(['claude', '-p', '--model', 'haiku', '--input-format', 'stream-json', '--output-format', 'stream-json',
                              '--verbose', '--tools', '', '--strict-mcp-config', '--disable-slash-commands', '--no-session-persistence',
                              '--system-prompt', system], input=json.dumps(message) + '\n', capture_output=True, text=True,
                             cwd=folder, env=env, timeout=timeout)
    results = [json.loads(line) for line in out.stdout.splitlines() if line.strip().startswith('{')]
    results = [r for r in results if r.get('type') == 'result']
    if meta is not None:
        meta['ms'] = round((monotonic() - started) * 1000)
    if not results or results[-1].get('is_error') or not results[-1].get('result'):
        raise RuntimeError(('Haiku read failed: ' + (out.stderr or out.stdout))[-300:])
    if meta is not None:
        usage = results[-1].get('usage') or {}
        meta.update(tokens_in=usage.get('input_tokens', 0), tokens_out=usage.get('output_tokens', 0),
                    cli_cost_usd=results[-1].get('total_cost_usd', 0))
    return results[-1]['result']


def read_luna(images, prompt, system, timeout=180, meta=None):
    """Read local image paths, in their supplied order. Return the answer text."""
    if os.getenv('AIRAIDER_VISION') == 'haiku':
        return read_haiku(images, prompt, system, meta=meta)
    images = [Path(p).resolve(strict=True) for p in images]
    env = os.environ.copy()
    for key in ('OPENAI_API_KEY', 'CODEX_API_KEY', 'OPENAI_BASE_URL'):
        env.pop(key, None)
    started = monotonic()
    if meta is not None:
        meta.update(system=system, user=prompt, model=MODEL, images=len(images), tokens_in=0, tokens_out=0, ms=0)
    with tempfile.TemporaryDirectory(prefix='airaider-vision-') as folder:
        instructions = Path(folder) / 'instructions.txt'
        instructions.write_text(system)
        args = [
            env.get('CODEX_BIN') or 'codex', 'exec', '--ignore-user-config', '--ignore-rules',
            '--ephemeral', '--skip-git-repo-check', '--sandbox', 'read-only',
            '--disable', 'shell_tool', '--disable', 'multi_agent', '--enable', 'skip_host_skill_discovery',
            '-c', 'forced_login_method="chatgpt"', '-c', 'model_provider="openai"',
            '-c', 'model_reasoning_effort="medium"', '-c', 'web_search="disabled"',
            '-c', f'model_instructions_file={json.dumps(str(instructions))}',
            '--model', MODEL, *(f'--image={path}' for path in images), '--json', '-',
        ]
        with tempfile.TemporaryFile(mode='w+t') as diagnostics:
            with subprocess.Popen(args, cwd=folder, env=env, text=True, stdin=subprocess.PIPE,
                                  stdout=subprocess.PIPE, stderr=diagnostics) as process:
                timer = Timer(timeout, process.kill)
                timer.start()
                try:
                    process.stdin.write(prompt)
                    process.stdin.close()
                    answer = None
                    for line in process.stdout:
                        event = json.loads(line)
                        if event['type'] == 'item.completed' and event['item']['type'] == 'agent_message':
                            answer = event['item']['text']
                        if event['type'] == 'turn.completed' and answer:
                            if meta is not None:
                                usage = event.get('usage') or {}
                                meta.update(tokens_in=usage.get('input_tokens', 0), tokens_out=usage.get('output_tokens', 0))
                            return answer
                        if event['type'] == 'turn.failed':
                            raise RuntimeError(str(event.get('error', 'Luna read failed'))[:300])
                    diagnostics.seek(0)
                    raise RuntimeError(diagnostics.read()[-300:] or 'Luna returned no completed read')
                finally:
                    if meta is not None:
                        meta['ms'] = round((monotonic() - started) * 1000)
                    timer.cancel()
                    process.terminate()


def read_luna_bytes(images, prompt, system, meta=None):
    with tempfile.TemporaryDirectory(prefix='airaider-vision-input-') as folder:
        files = []
        for index, (data, media_type) in enumerate(images):
            path = Path(folder) / f"image-{index}.{media_type.split('/')[-1]}"
            path.write_bytes(data)
            files.append(path)
        return read_luna(files, prompt, system, meta=meta)


if __name__ == '__main__':
    import sys

    print(read_luna(sys.argv[2:], sys.stdin.read(), sys.argv[1]))
