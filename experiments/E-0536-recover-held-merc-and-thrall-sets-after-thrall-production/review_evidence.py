"""Prove that a saved Luna read completed on the original recovery inputs."""

from datetime import datetime
import hashlib
import json
from pathlib import Path

MODEL = 'gpt-6-luna'
PREPARED = {'spec.json', 'concept.json', 'template.png', 'splash-prompt.txt', 'sheet-prompt.txt'}
ROLES = ('idle idle-b walk walk-b work work-b rest rest-b leisure serious celebrate hurt '
         'windup attack splash face face-happy face-serious face-shocked').split()
EXPORTS = {f'u-{role}.webp' for role in ROLES}
ALPHA_DERIVATION = {'splash-alpha-254.json', 'u-splash.source-alpha254.webp'}
VISUAL_LAYOUT = 'sprite-visual-layout.json'


def file(directory, name):
    if Path(name).name != name:
        raise ValueError('Evidence must be a file in the look directory')
    path = directory / name
    if path.is_symlink() or not path.is_file():
        raise ValueError('Evidence is missing or not a regular file')
    return path


def read(directory, name):
    return json.loads(file(directory, name).read_text())


def matches(directory, expected):
    for name, digest in expected.items():
        computed = hashlib.sha256()
        with file(directory, name).open('rb') as stream:
            for block in iter(lambda: stream.read(1024 * 1024), b''):
                computed.update(block)
        if computed.hexdigest() != digest:
            return False
    return True


def completed_read(source: Path, binding: dict) -> bool:
    """Validate completed evidence. The answer can be malformed, because completion is distinct from acceptance."""
    try:
        if (source.resolve(strict=True) != source
                or (source / 'sprite-read-inflight.json').exists()
                or (source / 'sprite-read-inflight.json').is_symlink()):
            return False
        request = read(source, 'sprite-review-request.json')
        prepared = read(source, 'sprite-prepared.json')
        receipt = read(source, 'sprite-read.json')
        if (request['model'] != MODEL or request['effort'] != 'medium'
                or not datetime.fromisoformat(request['at']).tzinfo
                or not matches(source, {'sprite-prepared.json': request['code_evidence_sha256']})
                or ('review_profile' in request and request['review_profile'] != prepared.get('review_profile'))
                or {name: value for name, value in receipt.items() if name not in ('call', 'answer')} != prepared):
            return False

        inputs = binding['prepared_sha256']
        natives = binding['original_native']
        expected_sources = {**inputs, 'splash.png': natives['splash'], 'sheet.png': natives['sheet']}
        if (set(inputs) != PREPARED or set(natives) != {'splash', 'sheet'}
                or prepared['policy'] != 'merc-sprite-review-v4' or prepared['sources'] != expected_sources
                or set(prepared['sha256']) != EXPORTS):
            return False

        prompt_path = file(source, 'sprite-review-prompt.txt')
        prompt_bytes = prompt_path.read_bytes()
        call = receipt['call']
        images = prepared['images']
        order = prepared.get('image_order', list(images))
        if (not isinstance(receipt['answer'], str) or not receipt['answer'].strip()
                or call['model'] != MODEL or call['system'] != prepared['system']
                or call['user'] != prompt_bytes.decode('utf-8').removesuffix('\n')
                or call['images'] != len(images) or not images or len(order) != len(images)
                or set(order) != set(images) or type(call['tokens_out']) is not int or call['tokens_out'] <= 0
                or type(call['ms']) is not int or call['ms'] <= 0
                or hashlib.sha256(prompt_bytes).hexdigest() != prepared['prompt_sha256']):
            return False

        alpha = prepared.get('alpha_derivation', {})
        if alpha and set(alpha) != ALPHA_DERIVATION:
            return False
        if (set(images) & (EXPORTS | set(expected_sources) | ALPHA_DERIVATION)
                or any(Path(name).suffix not in ('.png', '.jpg') for name in images)):
            return False
        artifacts = {**expected_sources, **prepared['sha256'], **images, **alpha,
                     'sprite-cut-report.json': prepared['cut_sha256']}
        if prepared.get('visual_view'):
            artifacts[VISUAL_LAYOUT] = prepared['visual_layout_sha256']
        return matches(source, artifacts)
    except (KeyError, AttributeError, TypeError, ValueError, OSError):
        return False
