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


def read_luna(images, prompt, system, timeout=180, meta=None):
    """Read local image paths, in their supplied order. Return the answer text."""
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
