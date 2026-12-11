"""Bind one post-reset continuation to the confirmed E-0497 image refusal."""
import argparse
from datetime import datetime, timezone
import json
from pathlib import Path
import re
import shutil
import sys
from time import time

import pilot

PRIOR = pilot.RAW / 'thrall-pilot-v4'
NEXT = pilot.RAW / 'thrall-pilot-v5'
PLAN_SHA = '4c37c623608064b43f1a6c170986afe5b9e7244bb83290986ab0cdf7ca91dd2e'
RECEIPT = NEXT / 'natural-reset-continuation.json'
FIRST_LOOK = 'wolfkin-man/thrall-cooking-2'
MAX_REQUESTS = 20


def refusal():
    work = PRIOR / FIRST_LOOK
    text = (work / 'splash-worker.log').read_text()
    errors = [line for line in text.splitlines()
              if 'ERROR codex_core::tools::router: error=image generation failed: http 429' in line]
    if len(errors) != 1:
        raise ValueError('Expected exactly one captured image tool refusal')
    encoded, _ = json.JSONDecoder().raw_decode(errors[0].split('Some(', 1)[1])
    payload = json.loads(encoded)['error']
    matched = re.search(r'^session id: ([0-9a-f-]+)$', text, re.M)
    if (not matched or payload['type'] != 'usage_limit_reached'
            or payload['limit_window_minutes'] != 1440 or not isinstance(payload['resets_at'], int)):
        raise ValueError('The prior image refusal does not identify the same provider reset')
    session = matched.group(1)
    cache = Path.home() / '.codex/generated_images' / session
    if cache.exists() and any(path.is_file() for path in cache.rglob('*')):
        raise ValueError('Reconcile the original session image cache before continuation')
    return {'http_status': 429, 'observed_utc': errors[0].split()[0], 'worker_session': session,
            'provider_error': payload, 'generated_cache': str(cache)}


def evidence():
    pilot.RUN = PRIOR
    original = pilot.check_plan(PLAN_SHA)
    prior_stats = pilot.status(original)
    if (prior_stats['requests'] != {'splash': 1, 'sheet': 0} or prior_stats['luna_receipts'] != 0
            or prior_stats['results'] != {'splash': 1, 'unstarted': 7} or next(iter(original['fresh'])) != FIRST_LOOK):
        raise ValueError('The original cohort does not match its one refused splash request')
    for key in original['fresh']:
        work = PRIOR / key
        extras = [path.name for path in work.glob('*.png') if path.name != 'template.png']
        if extras:
            raise ValueError(f'{key}: reconcile original native or candidate images first: {extras}')
    receipt = refusal()
    original_names = ('started.json', 'finished.json', 'quota-before.json', 'quota-after.json', 'plan.json',
                      *(f'{FIRST_LOOK}/{name}' for name in ('splash-request.json', 'splash-outcome.json', 'splash.attempt',
                           'splash-worker.log', 'splash-worker.txt', 'draw.log', 'result.json')))
    original_hashes = pilot.hashes(PRIOR, original_names)
    outcome = pilot.read(PRIOR / FIRST_LOOK / 'splash-outcome.json')
    for name in ('splash-worker.log', 'splash-worker.txt'):
        if original_hashes[f'{FIRST_LOOK}/{name}'] != outcome['sha256'][name]:
            raise ValueError('The prior image refusal receipt changed')
    pilot.RUN = NEXT
    plan = pilot.check_plan(PLAN_SHA)
    if plan != original:
        raise ValueError('The continuation must use the previously reviewed cohort and exact input bytes')
    maximum = 1 + plan['maximum_image_requests']
    if maximum > MAX_REQUESTS or plan['maximum_image_requests'] != 16 or plan['maximum_luna_reads'] != 8:
        raise ValueError('The planned continuation exceeds the approved pilot')
    resets_at = receipt['provider_error']['resets_at']
    style = ['v5/src/unitart/prompts.ts', 'v6/tools/merc-looks/prompts.ts',
             str(pilot.trial.TEMPLATE.relative_to(pilot.REPO)), str(Path(__file__).resolve().relative_to(pilot.REPO))]
    return {'prior_plan_sha256': PLAN_SHA, 'plan_sha256': PLAN_SHA,
            'prior_refusal': receipt, 'prior_sha256': original_hashes, 'style_sha256': pilot.hashes(pilot.REPO, style),
            'maximum_total_requests': maximum, 'maximum_new_images': 16, 'maximum_combined_reads': 8,
            'earliest_start_epoch': resets_at + 60,
            'earliest_start_utc': datetime.fromtimestamp(resets_at + 60, timezone.utc).isoformat()}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=('prepare', 'run'))
    parser.add_argument('--receipt-sha256')
    args = parser.parse_args()
    try:
        verified = evidence()
        if args.action == 'prepare':
            pilot.once(RECEIPT, verified)
            print(json.dumps({'receipt': str(RECEIPT), 'sha256': pilot.digest(RECEIPT), **verified}, indent=2))
            return 0
        if (not args.receipt_sha256 or pilot.digest(RECEIPT) != args.receipt_sha256
                or pilot.read(RECEIPT) != verified):
            raise ValueError('Continuation evidence differs from the recorded receipt')
        if time() < verified['earliest_start_epoch']:
            raise ValueError('The provider reset and grace period are still ahead')
        if not shutil.which('rg'):
            raise ValueError('The worker requires ripgrep on PATH to classify image refusals')
        return pilot.run(verified['plan_sha256'])
    except (ValueError, OSError, KeyError) as error:
        parser.exit(65, f'{error}\n')


if __name__ == '__main__':
    raise SystemExit(main())
