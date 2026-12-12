"""Recognize an image-free structured moderation refusal without requesting an image."""

import json
import re

import pilot

receipt = pilot.receipt
ROUTER = re.compile(
    r'^([^\s]+) ERROR codex_core::tools::router: error=image generation failed: http 400\b.*?Some\((.+)\)$',
    re.M,
)


def moderation(work, role, inputs):
    request, outcome = receipt.outcome(work, role, inputs)
    names = set(outcome['sha256'])
    base = {f'{role}.attempt', f'{role}-worker.txt', f'{role}-worker.log'}
    if outcome['returncode'] not in (65, 76) or names not in (base, base | {f'{role}.hold'}):
        return None
    log = (work / f'{role}-worker.log').read_text()
    report = (work / f'{role}-worker.txt').read_text()
    rows = ROUTER.findall(log)
    sessions = receipt.SESSION.findall(log)
    if (len(rows) != 1 or len(sessions) != 1
            or log.count('ERROR codex_core::tools::router: error=image generation failed:') != 1
            or receipt.GENERATED.search(log) or receipt.GENERATED.search(report)):
        return None
    for root in pilot.previous.CACHE_ROOTS:
        cache = root / sessions[0]
        if receipt.exists(cache) and (cache.is_symlink() or not cache.is_dir() or any(cache.iterdir())):
            return None
    stamp, payload = rows[0]
    try:
        error = json.loads(json.loads(payload))['error']
        accepted = (error['type'] == 'image_generation_user_error'
                    and error['code'] == 'moderation_blocked'
                    and error['moderation_details']['moderation_stage'] == 'input'
                    and receipt.epoch(request['at']) <= receipt.epoch(stamp) <= receipt.epoch(outcome['at']))
    except (ValueError, KeyError, TypeError):
        return None
    if not accepted:
        return None
    return {'role': role, 'session': sessions[0], 'observed_at': stamp, 'provider_error': error,
            'role_evidence_sha256': receipt.hashes(work, [*sorted(names),
                                   f'{role}-request.json', f'{role}-outcome.json'])}
