"""Checkpoint exact verified deliveries before indexing them for consumption."""

import fcntl
import json
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory

MEDIA = Path('v6/thrall-looks')


def publish(run, key, work, producer, checkpoint):
    verify = run / 'runtime/v6/tools/thrall-looks/thrall_review.py'
    proof = json.loads(subprocess.check_output([sys.executable, verify, 'verify', work],
                                               env=producer.ENV, text=True))
    if proof['look'] != key or len(proof['sha256']) != 21:
        raise ValueError(f'{key}: expected a verified delivery of 19 images, FX and spec')
    expected = proof['sha256']
    for role in ('splash', 'sheet'):
        native = f'{role}.png'
        receipt = producer.read(work / f'{role}-outcome.json')
        if receipt['returncode'] or checkpoint.digest(work / native) != receipt['sha256'][native]:
            raise ValueError(f'{key}: reviewed native source differs from the draw receipt')
    checkpoint.PRIVATE.mkdir(parents=True, exist_ok=True)
    with (checkpoint.PRIVATE / 'watch.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        relative = MEDIA / key
        target = checkpoint.ASSET_REPO / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        if not target.exists():
            with TemporaryDirectory(dir=target.parent, prefix='.thrall-delivery-') as temporary:
                delivery = Path(temporary) / 'delivery'
                delivery.mkdir()
                for name, sha in expected.items():
                    shutil.copyfile(work / name, delivery / name)
                    if checkpoint.digest(delivery / name) != sha:
                        raise ValueError(f'{key}: exact export changed during staging')
                delivery.rename(target)
        actual = {part.name: checkpoint.digest(part) for part in target.iterdir() if part.is_file()}
        if actual != expected:
            raise ValueError(f'{key}: existing shared art bytes differ')
        paths = {str(relative / name): sha for name, sha in expected.items()}
        checkpoint.publish_media(paths)
        pushed = checkpoint.remote_tip(checkpoint.ASSET_REF, cwd=checkpoint.ASSET_REPO)
        paths_local = checkpoint.run(
            'git', 'hash-object', '--no-filters', '--stdin-paths', cwd=checkpoint.ASSET_REPO,
            input=''.join(f'{name}\n' for name in paths),
        ).stdout.splitlines()
        if checkpoint.media_tree(pushed, list(paths)) != dict(zip(paths, paths_local, strict=True)):
            raise ValueError(f'{key}: origin/main does not contain the reviewed exports')
        index = run / 'verified-index.json'
        registry = producer.read(index, {})
        entry = {'media': str(relative), 'mediaCommit': pushed, 'cm': proof['cm'],
                 'drawnCm': proof['drawn_cm'], 'portraitReview': proof['portraits'],
                 'source': f'E-0506:{key}', 'sha256': expected}
        if key in registry and registry[key] != entry:
            raise ValueError(f'{key}: verified index has a conflicting entry')
        registry[key] = entry
        producer.marker(index, registry)
