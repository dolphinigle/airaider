#!/usr/bin/env python3
"""Prepare a separate four-look trial of captive gear and keyed visual findings."""

import argparse
import json
import shutil
from pathlib import Path
import sys

import pilot

SCRIPT = Path(__file__).resolve()
CASES = SCRIPT.with_name('pilot-followup-looks.json')
FIRST = pilot.RUN
RUN = FIRST.with_name('first-attempt-pilot-v2-r3')
PLAN = RUN / 'plan.json'
GEAR_RENDER = pilot.HERE / 'raw/thrall-gear-v4/index.json'
GEAR_SHA = '9513cb9058ee65352ef8cdc912ad529c98acf9ae20ab39141c6b909affd80a80'
PROFILE = 'thrall-gear-v1'
FORMAT = 'keyed-findings-v1'
FIRST_END = 'bd5e46a6088ed792019f800531d592966bc4212e977cb2ce4a0a5d713352f79c'
FIRST_ADJUDICATION = '9fe68fe6f27680d57ad1a8bbf555960eead13d6bfa3feb55231eef9991c0946e'
read, hashes, digest, once = pilot.read, pilot.hashes, pilot.digest, pilot.once
original_roster = pilot.roster
original_prepare = pilot.prepare_look
original_untouched = pilot.check_untouched
original_dependencies = pilot.dependency_roots
original_preflight = pilot.preflight
original_phase = pilot.producer.run_phase


def evidence():
    terminal = FIRST / 'finished.json'
    adjudication = pilot.HERE / 'raw/pilot-adjudication.json'
    if digest(terminal) != FIRST_END or digest(adjudication) != FIRST_ADJUDICATION or digest(GEAR_RENDER) != GEAR_SHA:
        raise ValueError('The prior pilot, its adjudication or final gear render changed')
    return {'prior_terminal': FIRST_END, 'prior_adjudication': FIRST_ADJUDICATION,
            'reviewed_merc_sha256': digest(pilot.RENDER), 'reviewed_thrall_sha256': digest(GEAR_RENDER)}


def roster():
    old = {item['id'] for rows in original_roster().values() for item in rows}
    inventory = read(pilot.DRAIN)
    cases = read(CASES)
    if set(cases) != {'merc', 'thrall'} or len(cases['merc']) != 1 or len(cases['thrall']) != 3:
        raise ValueError('The follow-up needs one merc and three thralls')
    for kind, rows in cases.items():
        ids = {row['id'] for row in rows}
        if len(ids) != len(rows) or ids & old or not ids <= set(inventory[kind]['untouched_ids']):
            raise ValueError(f'{kind}: all follow-up IDs must be distinct, untouched and outside the first pilot')
    catalog = read(pilot.REPO / pilot.tool_path('thrall') / 'looks.json')
    if {row['weight'] for row in cases['thrall']} != {'none', 'light', 'middle'}:
        raise ValueError('Expected unbound, light-cuff and collar-with-manacle cases')
    for row in cases['thrall']:
        restraint = catalog[row['id']]['restraint']
        if any(restraint[name] != row[name] for name in ('weight', 'signature')):
            raise ValueError(f"{row['id']}: authoritative worn gear changed")
    return cases


def untouched(cases):
    original_untouched(cases)
    for kind, rows in cases.items():
        if any((FIRST / kind / row['id']).exists() for row in rows):
            raise ValueError(f'{kind}: an earlier pilot preparation or source exists')
    evidence()


def dependencies():
    return (*original_dependencies(), SCRIPT.relative_to(pilot.REPO), CASES.relative_to(pilot.REPO))


def prepare(kind, key, rendered):
    if kind == 'merc':
        return original_prepare(kind, key, rendered)
    work = RUN / kind / key
    tools = pilot.RUNTIME / pilot.tool_path(kind)
    pilot.command(pilot.RUNTIME / 'v5/node_modules/.bin/tsx', tools / 'prepare.ts',
                  key, work, '--inset-thrall-gear', capture_output=True)
    inputs = hashes(work, (*pilot.trial.PREPARED, 'prepared.json'))
    spec = read(work / 'spec.json')
    concept = read(work / 'concept.json')
    prepared = read(work / 'prepared.json')
    if (spec['_offlineArtLayout'] != pilot.LAYOUT or spec['_offlineThrallPrompt'] != PROFILE
            or prepared['renderer'] != PROFILE or prepared['id'] != key or concept['id'] != key
            or concept['restraint']['weight'] != rendered['weight']
            or spec['vignette'] != concept['vignette'].strip() or spec['vignette'] in spec['poses']['splash']
            or inputs['spec.json'] != rendered['specSha256']
            or digest(work / 'template.png') != digest(pilot.RUNTIME / pilot.TEMPLATE)
            or any(inputs[f'{role}-prompt.txt'] != rendered[role]['sha256'] for role in pilot.ROLES)):
        raise ValueError(f'{key}: exact thrall gear profile, source or prompt mismatch')
    return {'inputs': inputs, 'words': {role: rendered[role]['gearWords'] for role in pilot.ROLES}}


def freeze_receipt_fixtures():
    raw = pilot.HERE / 'raw'
    cropped = raw / 'combined-review-v5'
    names = [cropped / variant / 'sprite-review-prompt.txt' for variant in (
             'merc-normal', 'merc-standing', 'thrall-normal', 'thrall-standing')]
    lightning = FIRST / 'merc/catkin-man/lightning-magic-4'
    receipt = read(lightning / 'sprite-read.json')
    names.extend(lightning / name for name in (*receipt['sources'], *receipt['sha256'], *receipt['images'],
                 'sprite-read.json', 'sprite-cut-report.json', 'sprite-review-prompt.txt'))
    names.append(FIRST / 'merc/orc-man/weapon-and-shield-4/sprite-read.json')
    westerner = FIRST / 'thrall/westerner-man/thrall-melee-2'
    names.extend(westerner / name for name in (*pilot.trial.PREPARED, 'prepared.json',
                 'sprite-read.json', 'sprite-cut-report.json'))
    record = {}
    for source in names:
        name = str(raw.relative_to(pilot.REPO) / source.resolve().relative_to(raw.resolve()))
        sha = digest(source)
        target = pilot.RUNTIME / name
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source, target)
        if digest(target) != sha:
            raise ValueError(f'Archived fixture changed during copy: {name}')
        record[name] = sha
    return record


def capture():
    candidates = roster()
    pilot.stopped_units()
    untouched(candidates)
    rendered = {
        'merc': {row['id']: row for row in read(pilot.RENDER) if row['kind'] == 'merc'},
        'thrall': {row['id']: row for row in read(GEAR_RENDER)},
    }
    files = pilot.freeze()
    fixtures = freeze_receipt_fixtures()
    looks = {kind: {row['id']: prepare(kind, row['id'], rendered[kind][row['id']]) for row in rows}
             for kind, rows in candidates.items()}
    plan = {'at': pilot.trial.timestamp(), 'source_sha256': files, 'looks': looks,
            'publication_sha256': {str(path): files[str(path)] for path in pilot.publication_code()},
            'initial_evidence': evidence(), 'review_format': FORMAT, 'thrall_profile': PROFILE,
            'receipt_fixtures_sha256': fixtures,
            'maximum_image_calls': 8, 'maximum_luna_reads': 4}
    once(PLAN, plan)
    print(digest(PLAN), flush=True)


def check_plan(expected):
    plan = read(PLAN)
    if (digest(PLAN) != expected or plan['initial_evidence'] != evidence()
            or hashes(pilot.RUNTIME, plan['source_sha256']) != plan['source_sha256']
            or hashes(pilot.RUNTIME, plan['receipt_fixtures_sha256']) != plan['receipt_fixtures_sha256']
            or hashes(pilot.REPO, plan['publication_sha256']) != plan['publication_sha256']
            or plan['review_format'] != FORMAT or plan['thrall_profile'] != PROFILE
            or (plan['maximum_image_calls'], plan['maximum_luna_reads']) != (8, 4)):
        raise ValueError('The follow-up capture or reviewed procedure changed')
    for kind, rows in roster().items():
        if list(plan['looks'][kind]) != [row['id'] for row in rows]:
            raise ValueError(f'{kind}: follow-up order differs from the allowlist')
        for key, row in plan['looks'][kind].items():
            if hashes(RUN / kind / key, row['inputs']) != row['inputs']:
                raise ValueError(f'{kind}/{key}: prepared inputs changed')
    return plan


def check_response(work):
    staged = read(work / 'sprite-prepared.json')
    if staged['response_format'] != FORMAT or staged['view_format'] != 'cropped-attack-v1':
        raise ValueError('A fresh combined read must use the reviewed keyed findings and attack crop')


def preflight(plan_sha):
    original_preflight(plan_sha)
    work = RUN / 'offline-preflight/thrall-normal'
    check_response(work)
    receipt = read(work / 'sprite-read.json')
    if receipt['response_format'] != FORMAT:
        raise ValueError('The frozen saved-answer replay did not exercise keyed findings')


def phase(work, name, command):
    if name == 'sprite-review':
        check_response(work)
    return original_phase(work, name, command)


def configure():
    pilot.RUN, pilot.RUNTIME, pilot.PLAN = RUN, RUN / 'runtime', PLAN
    pilot.roster, pilot.check_untouched, pilot.dependency_roots = roster, untouched, dependencies
    pilot.check_plan = check_plan
    pilot.producer.run_phase = phase


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=('roster', 'capture', 'preflight', 'run', 'status'))
    parser.add_argument('plan_sha', nargs='?')
    parser.add_argument('preflight_sha', nargs='?')
    args = parser.parse_args()
    configure()
    if args.action == 'roster':
        print(json.dumps(roster(), indent=2))
    elif args.action == 'capture':
        capture()
    elif args.action == 'preflight':
        preflight(args.plan_sha)
    elif args.action == 'run':
        check_response(RUN / 'offline-preflight/thrall-normal')
        return pilot.run(args.plan_sha, args.preflight_sha)
    else:
        print(json.dumps(read(RUN / 'finished.json', {'prepared': PLAN.exists(),
                         'started': (RUN / 'started.json').exists()}), indent=2))
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
