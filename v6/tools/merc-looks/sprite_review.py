"""Calibrate and review one exact offline sprite delivery with one subscription read."""
import argparse
import importlib.util
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

from alpha_export import bound_alpha, validate_with_alpha
from cut import VISUAL_IMAGE, VISUAL_LAYOUT, VISUAL_VIEW, cut, game_visual
from height import SPRITE_REVIEW_POLICY as POLICY, SPRITE_REVIEW_SOURCES as SOURCES, completed_height_read
from install import CutoutAlphaError, FX_ROLES, SPRITES, digest, load, replace_json, validate_images
from motion import duplicates, sample
from review import REVIEW_FIELDS
from scale_review import LANDMARK_REQUEST, decision, eligible, ruler_board

FIELDS = tuple(field for field in REVIEW_FIELDS if field != 'faces')
VISUAL_CRITERIA = """identity (consistent face, hair and skin/fur); silhouette (readable build and role); ink (dark traced outline);
clean (whole sprites with clean edges and backgrounds); idle, walk, work, rest (each labelled A/B pair
shows distinct motion); attack (windup and attack read as distinct stages);
kit (the expected weapon, tool or natural strike reads in its active poses. Empty hands fit
unarmed fighters);
outfit (coherent opaque clothing. Small trim may be indistinct at game size.
Authored open tops and fabric-covered bulges are acceptable.
Hurt can have torn clothing. Women's busts and everyone's hips and groin stay covered);
body_scale (consistent head, torso and limb proportions across poses, allowing posture and perspective);
grounded (each pose has believable support at the ground line, including seated poses and strides)."""
PHYSICAL_CRITERIA = VISUAL_CRITERIA.replace(
    'idle, walk, work, rest (each labelled A/B pair\nshows distinct motion); attack (windup and attack read as distinct stages);\n'
    'kit (the expected weapon, tool or natural strike reads in its active poses. Empty hands fit\nunarmed fighters);',
    'idle, work, rest (distinct A/B motion); walk (distinct right-facing A/B strides);\n'
    'attack (distinct windup and strike); kit (authored physical weapon, tool or body strike in action. '
    'The game adds luminous effects.);',
)
SPRITE_POLICY = ('Review the clean sprite strip. Return these booleans at the top level:\n' + VISUAL_CRITERIA
                 + '\nGive every boolean. Use false when a visible defect prevents a pass. Add a short notes string naming visible defects.')
SYSTEM = 'Inspect the attached game sprites. Return only one JSON object.'
ATTACK_VIEW = 'cropped-attack-v1'
KEYED_FINDINGS = 'keyed-findings-v1'
AUTHORED_THRALL = 'thrall-authored-v1'
PHYSICAL_MERC = 'merc-physical-v1'
OBVIOUS_DEFECTS = 'obvious-defects-v1'
OBVIOUS_FINDINGS = 'obvious-findings-v1'
OBVIOUS_CATEGORIES = {
    'body': 'extra or missing limbs, severely malformed anatomy or a clearly impossible pose',
    'clipping': 'an obvious crop cuts through the figure, its clothing or held gear',
    'broken_sprite': 'a missing or badly corrupted sprite, such as a background hiding the figure',
    'identity': 'unmistakably the wrong character in a frame or across the sheet',
    'sfw': 'uncovered female breasts, exposed genitals or buttocks, or explicit sexual imagery. Adult men may be shirtless',
}
REQUIRED_ACTIONS = ('idle', 'walk', 'rest', 'work', 'hurt', 'windup', 'attack')

TOOLS = Path(__file__).resolve().parents[3] / 'tools'
sys.path.insert(0, str(TOOLS))
from art_vision import read_luna


class ReviewHold(ValueError):
    """One art set or its saved evidence needs operator review."""


def hashes(directory, names):
    return {name: digest(directory / name) for name in names}


def fx_module():
    spec = importlib.util.spec_from_file_location('fx_read', TOOLS / 'fx-read.py')
    fx = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(fx)
    return fx


ITEM_POINTS = ('grip', 'base', 'tip', 'head', 'emit', 'face', 'rim', 'strike', 'swing')


def grid_fraction(value):
    if type(value) not in (int, float) or not 0 <= value <= 10:
        raise ValueError('Expected a grid measurement from 0 to 10')
    return value / 10


def grid_point(values, length):
    if not isinstance(values, list) or len(values) != length:
        raise ValueError(f'Expected {length} grid measurements')
    return [grid_fraction(value) for value in values]


def fractions(cell):
    """Translate the numbered board coordinates to the legacy FX checker's units."""
    points = {key: grid_point(value, 2) for key, value in cell['points'].items()}
    items = [
        {**item, **{key: grid_point(item[key], 2) for key in ITEM_POINTS if key in item},
         'glow': [grid_point(circle, 3) for circle in item.get('glow', [])]}
        for item in cell['items']
    ]
    sources = [{**source, **{key: grid_fraction(source[key]) for key in ('x', 'y', 'w', 'h')}}
               for source in cell['sources']]
    return {'points': points, 'items': items, 'sources': sources}


def attack_coordinates(cell, view):
    """Map the numbered crop's first and last pixel back to the full attack canvas."""
    (left, top, right, bottom), (width, height) = view
    x_scale = (right - left - 1) / width
    y_scale = (bottom - top - 1) / height

    def point(x, y):
        return [left / width + x * x_scale, top / height + y * y_scale]

    for name, coords in cell['points'].items():
        cell['points'][name] = point(*coords)
    for item in cell['items']:
        for name in ITEM_POINTS:
            if name in item:
                item[name] = point(*item[name])
        item['glow'] = [[*point(x, y), radius * y_scale] for x, y, radius in item['glow']]
    for source in cell['sources']:
        source['x'], source['y'] = point(source['x'], source['y'])
        source['w'] *= x_scale
        source['h'] *= y_scale
    return cell


def unique_members(pairs):
    result = dict(pairs)
    if len(result) != len(pairs):
        raise ValueError('Duplicate JSON member')
    return result


def read_answer(text, *, unique=False):
    """Recover one valid object with a harmless extra terminal brace; leave data validation to the gates."""
    bare = re.fullmatch(r'\s*```(?:json)?\s*(.*?)\s*```\s*', text, flags=re.S | re.I)
    text = (bare.group(1) if bare else text).strip()
    try:
        decoder = json.JSONDecoder(object_pairs_hook=unique_members if unique else None)
        answer, end = decoder.raw_decode(text)
    except ValueError as error:
        raise ReviewHold('Sprite read returned invalid JSON') from error
    if not isinstance(answer, dict) or text[end:].strip() not in ('', '}'):
        raise ReviewHold('Sprite read returned invalid JSON')
    if isinstance(answer.get('error'), str):
        raise ReviewHold('Sprite read returned an error: ' + answer['error'][:400])
    return answer


def visual_fields(answer, scale_cases, response_format):
    if response_format is None:
        return {field: answer.get(field) for field in (*FIELDS, 'notes')}
    expected = {'visual', 'skull_top', 'feet_bottom', 'cells'}
    if scale_cases:
        expected.add('anatomy')
    if set(answer) != expected:
        raise ReviewHold('Combined review returned missing or unexpected top-level fields')
    findings = answer['visual']
    if response_format == OBVIOUS_FINDINGS:
        return obvious_visual_fields(findings)
    if not isinstance(findings, dict) or set(findings) != set(FIELDS):
        raise ReviewHold('Visual findings need exactly the requested category keys')
    reasons = {}
    for field in FIELDS:
        value = findings[field]
        if value is not None:
            if not isinstance(value, str) or not value.strip():
                raise ReviewHold(f'Visual finding for {field} needs a reason or null')
            reasons[field] = value.strip()
    return {**{field: field not in reasons for field in FIELDS}, 'visual_findings': reasons,
            'notes': '; '.join(f'{field}: {reason}' for field, reason in reasons.items())}


def obvious_visual_fields(findings):
    if not isinstance(findings, dict) or findings.keys() != OBVIOUS_CATEGORIES.keys():
        raise ReviewHold('Visual findings need exactly the requested category keys')
    defects = {}
    for category in OBVIOUS_CATEGORIES:
        finding = findings[category]
        if finding is None:
            continue
        if (not isinstance(finding, dict) or finding.keys() != {'frame', 'reason'}
                or finding['frame'] not in SPRITES or not isinstance(finding['reason'], str)
                or not finding['reason'].strip()):
            raise ReviewHold(f'Visual finding for {category} needs a sprite frame and visible reason, or null')
        defects[category] = {'frame': finding['frame'], 'reason': finding['reason'].strip()}
    body_clear = 'body' not in defects
    return {'body_scale': body_clear, 'grounded': body_clear, 'visual_findings': defects,
            'notes': '; '.join(f'{category} ({finding["frame"]}): {finding["reason"]}'
                               for category, finding in defects.items())}


def write_effects(directory, fx, name, layout, groups, answer, attack_view=None):
    cells = answer.get('cells')
    roles = {role for group in groups for role, _ in group}
    if not isinstance(cells, dict) or cells.keys() != roles or not FX_ROLES <= roles:
        raise ReviewHold('Missing or unknown sprite effects roles')
    frames, flags = {}, []
    for group in groups:
        for role, path in group:
            try:
                cell = fractions(cells[role])
                if attack_view is not None and role == 'attack':
                    cell = attack_coordinates(cell, attack_view)
                frame, warnings = fx.check(role, path, cell)
            except (TypeError, ValueError, KeyError, IndexError, AttributeError) as error:
                raise ReviewHold(f'Malformed effects data for {role}: {error}') from error
            if role == 'attack':
                if {'head', 'chest', 'ground'}.intersection(frame['points'].get('_fallback', [])):
                    raise ReviewHold('Wide attack head, chest or ground point missed the sprite')
                if not any(item['slot'] == 'main' and item['ok'] for item in frame['items']):
                    raise ReviewHold('Wide attack primary strike anchor missed the sprite')
            frame['_path'] = path
            frames[role] = frame
            flags.extend(warnings)
    fx.write_read(name, layout, directory, frames, flags, cost=0)
    return {'ok': not flags, 'flags': flags, 'model': 'gpt-6-luna'}


def calibrate(report, answer, call):
    """Keep the exact reviewed raster. Its physical height is its baked pixels / canvas px per cm."""
    read = cut.evaluate_height_read(dict(report['read'], call=call),
                                    json.dumps({key: answer.get(key) for key in ('skull_top', 'feet_bottom')}),
                                    source='luna')
    if not completed_height_read(read):
        raise ReviewHold('Native idle height read is missing or invalid')
    top, bottom = read['alpha_top_px'], read['alpha_bottom_px']
    # An accepted ruler mark may round just outside the real silhouette.
    # Constrain it to the source pixels already used to fit the exact raster.
    skull, feet = max(top, read['skull_top_px']), min(bottom, read['feet_bottom_px'])
    if feet <= skull:
        raise ReviewHold('Idle landmarks do not span the silhouette')
    read['skull_top_px'], read['feet_bottom_px'] = skull, feet
    ppc = (feet - skull) / report['height_cm']
    read['px_per_cm'] = round(ppc, 4)
    fit = report['canvas_fit']
    uncapped_cm = fit['scale'] * (feet - skull) / cut.PPC_CANVAS
    # The provisional cut rounded its pixels-per-cm to four decimals.
    fit['drawn_cm'] = min(report['height_cm'], uncapped_cm)
    fit['provisional_requested_scale'] = fit.get('provisional_requested_scale', fit['requested_scale'])
    fit['requested_scale'] = cut.PPC_CANVAS / ppc
    fit['fitted'] = fit['scale'] < fit['requested_scale']
    fit['calibrated_without_resize'] = True
    report['read'] = read


def prompt_for(spec, roles, types, scale_cases, image_count, *, view_format=ATTACK_VIEW,
               response_format=None, work_kit=False, visual_view=None, visual_criteria=None,
               review_profile=None):
    gear = spec['gear'].split('. Finish the carried tools', 1)[0]
    kit = gear if work_kit else re.split(r' (?:and|with) ', gear, maxsplit=1)[0]
    height = cut.ASK.split('Answer with only JSON:', 1)[0].replace('The image shows', 'Image 2 is only for height. It shows')
    height += 'Put these two numbers at the top level, rounded to the nearest 5 px tick.\n\n'
    definitions = types.PROMPT.split('For every cell give:', 1)[1].split('{hint}Answer', 1)[0]
    definitions = definitions.format(types=', '.join(f'{k} ({v})' for k, v in types.TYPES.items()))
    if view_format == ATTACK_VIEW:
        start = definitions.index('- Every item also gets')
        end = definitions.index('- "sources"', start)
        definitions = definitions[:start] + definitions[end:]
    definitions = definitions.replace("as a fraction of the frame's HEIGHT", 'in vertical grid steps')
    definitions = definitions.replace('as fractions of the frame', 'in grid steps')
    definitions = definitions.replace('attack, cast and work-b', 'attack and work-b')
    definitions = definitions.replace('windup, cast-windup or work cell', 'windup or work cell')
    fx = f"""Images 3 through {image_count-1} show the other effects cells. Image {image_count} shows attack alone.
Read each labelled frame on its own grid, 0 at the left/top and 10 at the right/bottom.
For attack, the grid is cropped around the figure. Use this attack grid for its head, chest,
ground and primary weapon, focus or natural strike. Mark that item as main. Put each point on
the visible figure or held gear, with ground at the feet. Use decimals and write points [x, y]."""
    if view_format is None:
        fx = f"""Images 3 through {image_count} are the only views for effects coordinates.
Use the numbered grid in the cell bearing the role's label, from 0 at the left/top to 10 at
the right/bottom. Read coordinates directly as 0–10 grid numbers with decimals.
The attack cell spans the full wide rectangle from its left 0 to its right 10. Read the
figure and its weapon against that full grid. Give its head, chest and ground points and label
its primary weapon, focus or natural strike as the main item.
Write points as [x, y]. Use horizontal grid steps for widths and vertical grid steps for heights and radii."""
    fx += f"""
Return a top-level "cells" object with one key for every role: {', '.join(roles)}.
Each role has "points", "items" and "sources". Use empty arrays when there are no items or sources.
{definitions.strip()}"""
    policy = SPRITE_POLICY
    if response_format == KEYED_FINDINGS:
        criteria = PHYSICAL_CRITERIA if review_profile == PHYSICAL_MERC else VISUAL_CRITERIA
        policy = ('Use every category below in the top-level "visual" object. For each, use null for a clear pass, a short '
                  'reason for a visible defect, or "Uncertain: …" when you cannot tell.\n'
                  + (visual_criteria or criteria))
    clean_view = 'Image 1 is the clean strip for visual review only.'
    if visual_view == VISUAL_VIEW:
        clean_view = 'Image 1 shows the clean exported sprites at a shared display scale. Use it for visual findings.'
    subject = f"Review {spec['name']}, an adult {spec['race']} {spec['gender']}."
    if response_format == OBVIOUS_FINDINGS:
        subject += f' Main kit for effects: {kit}.'
        policy = ('Flag only obvious major defects. Accept ordinary differences in pose, stride, build, '
                  'clothes, gear and drawing, including foreshortening and occlusion. Use null for passes and uncertainty.\n'
                  'Return a top-level "visual" object with the keys below. For a clear defect, give an object '
                  'with "frame" (the exact sprite label) and "reason" (what is visibly wrong).\n'
                  + '\n'.join(f'{key}: {scope}.' for key, scope in OBVIOUS_CATEGORIES.items()))
    else:
        outfit = re.split(r'[.;] ', spec['clothes'], maxsplit=1)[0]
        subject += f" Expected body: {spec['body']}. Outfit: {outfit.rstrip('.')}. Main kit: {kit}."
    prompt = f'{subject}\n{clean_view}\n{policy}\n\n{height}\n{fx}'
    if scale_cases:
        if view_format == ATTACK_VIEW:
            anatomy_roles = ', '.join(('idle', *scale_cases))
            measurements = LANDMARK_REQUEST.split('For every role report ', 1)[1]
            prompt += (f'\nImage {image_count + 1} is only for anatomy. It shows {anatomy_roles}. '
                       'Use each listed frame’s own 0–512 px ruler, with 0 at its top. '
                       'Return an "anatomy" object keyed by just those labels. For each listed role report '
                       + measurements)
        else:
            prompt += '\n' + LANDMARK_REQUEST.replace('Image 3 shows', f'Image {image_count + 1} is only for anatomy. It shows', 1)
    return prompt


def numbered_views(directory, fx, groups, cached, view_format):
    images = []
    attack = None
    if view_format == ATTACK_VIEW:
        frames = dict(frame for group in groups for frame in group)
        attack = ('attack', frames['attack'])
        groups = [[frame for frame in group if frame != attack] for group in groups]
    for i, group in enumerate(groups, 1):
        image = directory / f'sprite-fx-{i}.jpg'
        if not cached or not image.exists():
            fx.montage(group, image, numbered=True)
        images.append(image)
    view = None
    if attack:
        view = fx.attack_view(attack[1])
        image = directory / 'sprite-fx-attack.jpg'
        if not cached or not image.exists():
            fx.montage([attack], image, numbered=True, attack_crop=view[0])
        images.append(image)
    return images, view


def visual_attachment(directory, cache, prepared_ok, visual_view, asset_hashes):
    if visual_view is None:
        return directory / 'game-strip.jpg', None
    image, layout = directory / VISUAL_IMAGE, directory / VISUAL_LAYOUT
    if not prepared_ok:
        try:
            rendered = game_visual(directory)
        except ValueError as error:
            raise ReviewHold(str(error)) from error
        if rendered != image:
            raise ReviewHold('Unexpected clean sprite image path')
    if not image.is_file() or not layout.is_file():
        raise ReviewHold('Missing or unsupported clean sprite view')
    proof = load(layout)
    image_sha256 = digest(image)
    sprites = {f'u-{role}.webp': asset_hashes[f'u-{role}.webp'] for role in SPRITES}
    frames = proof.get('frames', [])
    if (proof.get('version') != visual_view or proof.get('image_sha256') != image_sha256
            or len(frames) != len(sprites)
            or {f'u-{frame["role"]}.webp': frame['source_sha256'] for frame in frames} != sprites):
        raise ReviewHold('Clean sprite layout does not match the delivered sprite exports')
    layout_sha256 = digest(layout)
    if prepared_ok and (cache.get('visual_layout_sha256') != layout_sha256
                        or cache['images'].get(image.name) != image_sha256):
        raise ReviewHold('Prepared clean sprite image or layout bytes changed')
    return image, layout_sha256


def archive_legacy_delivery(directory):
    """Keep a legacy review, its inputs and the immutable WebPs it examined."""
    marker = next((directory / name for name in ('review.json', 'checkpoint.json')
                   if (directory / name).is_file()), None)
    if marker is None:
        return
    history = directory / 'review-history' / f'legacy-{digest(marker)[:16]}'
    history.mkdir(parents=True, exist_ok=True)
    for name in ('report.json', 'review.json', 'review-answer.txt', 'checkpoint.json', 'u.fx.json'):
        source, target = directory / name, history / name
        if source.is_file() and not target.exists():
            shutil.copy2(source, target)
    for source in directory.glob('u-*.webp'):
        target = history / source.name
        if not target.exists():
            os.link(source, target)


def selected_profile(cache, requested):
    if not cache:
        return requested or OBVIOUS_DEFECTS
    saved = cache.get('review_profile')
    if requested is not None and requested != saved:
        raise ReviewHold('Saved sprite review uses a different profile; preserve its original inputs')
    return saved


def check_distinct_actions(asset_hashes):
    seen = {}
    for role in REQUIRED_ACTIONS:
        value = asset_hashes[f'u-{role}.webp']
        if value in seen:
            raise ReviewHold(f'Identical sprite replaces distinct actions: {seen[value]}, {role}')
        seen[value] = role


def run(directory, prepare_only=False, review_profile=None):
    directory = directory.resolve()
    report_path = directory / 'report.json'
    native_path = directory / 'sprite-cut-report.json'
    receipt_path = directory / 'sprite-read.json'
    review_path = directory / 'review.json'
    source_hashes = hashes(directory, SOURCES)
    old_receipt = load(receipt_path) if receipt_path.exists() else None
    prepared_path = directory / 'sprite-prepared.json'
    prepared = load(prepared_path) if prepared_path.exists() else {}
    cache = old_receipt or prepared
    review_profile = selected_profile(cache, review_profile)
    obvious = review_profile == OBVIOUS_DEFECTS
    view_format = cache.get('view_format') if cache else ATTACK_VIEW
    visual_view = cache.get('visual_view') if cache else VISUAL_VIEW
    response_format = cache.get('response_format') if cache else (OBVIOUS_FINDINGS if obvious else KEYED_FINDINGS)
    if view_format not in (None, ATTACK_VIEW):
        raise ReviewHold('Unknown sprite review coordinate view')
    if (response_format not in (None, KEYED_FINDINGS, OBVIOUS_FINDINGS)
            or (response_format and view_format != ATTACK_VIEW)
            or obvious != (response_format == OBVIOUS_FINDINGS)):
        raise ReviewHold('Unknown sprite review response format')
    if visual_view not in (None, VISUAL_VIEW) or (visual_view and not response_format):
        raise ReviewHold('Unknown clean sprite review format')
    if (review_profile not in (None, AUTHORED_THRALL, PHYSICAL_MERC, OBVIOUS_DEFECTS)
            or (review_profile and visual_view != VISUAL_VIEW)):
        raise ReviewHold('Unknown authored sprite review profile')
    cached_assets = cache.get('sha256', {})
    prepared_ok = (cache.get('policy') == POLICY and cache.get('sources') == source_hashes
                   and cached_assets and all((directory / name).is_file() for name in cached_assets)
                   and cached_assets == hashes(directory, cached_assets)
                   and native_path.is_file() and cache.get('cut_sha256') == digest(native_path))
    if old_receipt and not prepared_ok:
        raise ReviewHold('Saved sprite read differs from the source, assets or policy; preserve it before a fresh review')
    if not prepared_ok:
        archive_legacy_delivery(directory)
        result = subprocess.run([sys.executable, str(Path(__file__).with_name('cut.py')), str(directory),
                                 '--sprite-review'], check=False)
        if result.returncode in (os.EX_DATAERR, 4, 5):
            raise ReviewHold('Native art layout or alpha needs review')
        result.check_returncode()
        replace_json(native_path, load(report_path))
    native_hash = digest(native_path)
    report = load(native_path)
    scale_cases = eligible(report['checks'], cut.STAND_BAND)
    if not report['checks']['ok'] and not scale_cases:
        raise ReviewHold('Native art layout needs review')
    validator = validate_with_alpha if view_format == ATTACK_VIEW and not cache else validate_images
    files, _ = validator(directory / 'u')
    asset_hashes = hashes(directory, [file.name for file in files])
    motion = sample(directory.name, directory / 'u')['pairs']
    near_duplicates = duplicates(motion)
    if obvious:
        check_distinct_actions(asset_hashes)
    elif near_duplicates:
        raise ReviewHold('Nearly identical game-size poses: ' + ', '.join(near_duplicates))
    fx = fx_module()
    name, layout, groups, _ = fx.frame_paths(f'u={directory / "u"}:merc')
    boards, attack_view = numbered_views(directory, fx, groups, prepared_ok, view_format)
    clean_view, layout_sha256 = visual_attachment(directory, cache, prepared_ok, visual_view, asset_hashes)
    images = [clean_view, directory / 'idle-ruler.jpg', *boards]
    prompt = prompt_for(load(directory / 'spec.json'), [role for group in groups for role, _ in group],
                        fx, scale_cases, len(images), view_format=view_format, response_format=response_format,
                        visual_view=visual_view, review_profile=review_profile)
    if scale_cases:
        images.append(ruler_board(directory, scale_cases))
    (directory / 'sprite-review-prompt.txt').write_text(prompt + '\n')
    evidence = {'policy': POLICY, 'sources': source_hashes, 'sha256': asset_hashes, 'cut_sha256': native_hash,
                'images': hashes(directory, [image.name for image in images]),
                'prompt_sha256': digest(directory / 'sprite-review-prompt.txt'), 'system': SYSTEM,
                'word_count': len(prompt.split())}
    if attack_view is not None:
        evidence['view_format'] = view_format
        evidence['attack_view'] = [list(box) for box in attack_view]
        evidence['alpha_derivation'] = bound_alpha(directory)
    if response_format:
        evidence['response_format'] = response_format
    if visual_view:
        evidence['visual_view'] = visual_view
        evidence['visual_layout_sha256'] = layout_sha256
        evidence['image_order'] = [image.name for image in images]
    if review_profile:
        evidence['review_profile'] = review_profile
    replace_json(prepared_path, evidence)
    if prepare_only:
        print(f"Rendered {evidence['word_count']} words across {len(images)} images.")
        return 0
    if old_receipt:
        if any(old_receipt.get(key) != value for key, value in evidence.items()):
            raise ReviewHold('Saved sprite read differs from the source, assets or policy; preserve it before a fresh review')
        receipt = old_receipt
    else:
        os.environ['AIRAIDER_VISION'] = 'luna'
        pending_path = directory / 'sprite-read-inflight.json'
        try:
            with pending_path.open('x') as pending:
                json.dump(evidence, pending, indent=2)
        except FileExistsError as error:
            raise ReviewHold('Review attempt has no saved outcome; recover it before another call') from error
        meta = {}
        try:
            response = read_luna(images, prompt, SYSTEM, timeout=300, meta=meta)
        except RuntimeError as error:
            if re.search(r'usage limit|rate limit|usage_limit|rate_limit|quota exceeded|credits exhausted|too many requests',
                         str(error), re.IGNORECASE):
                pending_path.unlink()
            raise
        receipt = {**evidence, 'answer': response, 'call': meta}
        replace_json(receipt_path, receipt)
        pending_path.unlink()
    if (source_hashes != hashes(directory, SOURCES) or asset_hashes != hashes(directory, asset_hashes)
            or native_hash != digest(native_path)
            or evidence['images'] != hashes(directory, evidence['images'])
            or (view_format and evidence['alpha_derivation'] != bound_alpha(directory))
            or (visual_view and layout_sha256 != digest(directory / VISUAL_LAYOUT))
            or evidence['prompt_sha256'] != digest(directory / 'sprite-review-prompt.txt')):
        raise ReviewHold('Source, delivery or attached evidence bytes changed during review')
    answer = read_answer(receipt['answer'], unique=bool(response_format)) if view_format else cut.first_json(receipt['answer'])
    if not isinstance(answer, dict):
        raise ReviewHold('Sprite read returned invalid JSON')
    review = visual_fields(answer, scale_cases, response_format)
    calibrate(report, answer, receipt['call'])
    report['fx'] = write_effects(directory, fx, name, layout, groups, answer, attack_view)
    visual_ok = not review['visual_findings'] if obvious else all(review.get(field) is True for field in FIELDS)
    scale_result = decision(answer, scale_cases, cut.STAND_BAND) if scale_cases else None
    ok = visual_ok and (report['checks']['ok'] or bool(scale_result and scale_result['accepted']))
    if scale_result:
        scale_result.update(raw_standing_percent=scale_cases, raw_flags=report['checks']['flags'],
                            delivery_sha256=asset_hashes)
        report['standing_scale_resolution'] = scale_result
    report['sprite_policy'] = POLICY
    if response_format:
        review['response_format'] = response_format
    if visual_view:
        report['visual_view'] = visual_view
        review['visual_view'] = visual_view
    if review_profile:
        review['review_profile'] = review_profile
    if obvious:
        review['motion_advisories'] = near_duplicates
    review.update(policy=POLICY, ok=ok, visual_ok=visual_ok, portraits='pending',
                  model='gpt-6-luna', sha256=asset_hashes, sources=source_hashes, motion=motion,
                  read_sha256=digest(receipt_path), fx_sha256=digest(directory / 'u.fx.json'),
                  cut_sha256=native_hash,
                  call=receipt['call'])
    replace_json(report_path, report)
    review['report_sha256'] = digest(report_path)
    replace_json(review_path, review)
    print(f"Sprite review {'passed' if ok else 'held'}; portrait visual review pending.")
    return 0 if ok else os.EX_DATAERR


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('directory', type=Path)
    parser.add_argument('--prepare-only', action='store_true', help='Render the prompt and boards without a provider call')
    parser.add_argument('--review-profile', choices=(OBVIOUS_DEFECTS, PHYSICAL_MERC))
    args = parser.parse_args()
    try:
        raise SystemExit(run(args.directory, args.prepare_only, args.review_profile))
    except (ReviewHold, CutoutAlphaError) as error:
        parser.exit(os.EX_DATAERR, f'{error}\n')
