"""Verify a complete look before advertising it to the offline catalog."""
import argparse
import errno
import fcntl
import hashlib
import importlib.util
import math
import os
import json
from pathlib import Path
import re
import shutil
import tempfile

from height import SPRITE_REVIEW_POLICY, SPRITE_REVIEW_SOURCES, completed_height_read
from PIL import Image

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[2]
PUBLIC = REPO / 'v5/public'
REGISTRY = HERE / 'installed.json'
CANONICAL = Path.home() / 'airaider/assets/v6/merc-looks'
KEY = re.compile(r'[a-z]+-(?:man|woman)/[a-z0-9-]+')
SPRITES = ('idle', 'idle-b', 'walk', 'walk-b', 'rest', 'rest-b', 'work', 'work-b',
           'leisure', 'serious', 'celebrate', 'hurt', 'windup', 'attack')
PORTRAITS = ('splash', 'face', 'face-happy', 'face-serious', 'face-shocked')
FX_ROLES = {'idle', 'idle-b', 'walk', 'walk-b', 'work', 'work-b', 'windup', 'attack', 'hurt', 'celebrate'}


def load(path):
    return json.loads(path.read_text())


class CutoutAlphaError(ValueError):
    """A delivered cutout fails the required transparent/opaque alpha range."""


panel_path = REPO / 'v5/server/unitart/splash_panel.py'
panel_module = importlib.util.spec_from_file_location('unitart_splash_panel', panel_path)
splash_panel = importlib.util.module_from_spec(panel_module)
panel_module.loader.exec_module(splash_panel)


def splash_delivery(prefix):
    spec = prefix.parent / 'spec.json' if prefix.name == 'u' else prefix.with_suffix('.spec.json')
    return splash_panel.delivery_mode(load(spec)) if spec.is_file() else None


def verify_painted_splash(prefix):
    directory = prefix.parent
    try:
        report = load(directory / 'report.json')
        proof = splash_panel.proof(directory / 'splash.png', Path(f'{prefix}-splash.webp'))
    except (OSError, ValueError) as error:
        raise CutoutAlphaError(str(error)) from error
    if report.get('splash_delivery') != proof:
        raise CutoutAlphaError('The exact native painted splash proof changed after cutting')


def validate_images(prefix, *, pixels=True):
    files = []
    dimensions = {}
    mode = splash_delivery(prefix)
    for role in (*SPRITES, *PORTRAITS):
        image = Path(f'{prefix}-{role}.webp')
        with Image.open(image) as decoded:
            expected = (1280 if role == 'attack' else 640, 512)
            if role in SPRITES and decoded.size != expected:
                raise ValueError(f'{image}: expected {expected}, found {decoded.size}')
            painted = role == 'splash' and mode == splash_panel.OPAQUE_PANEL
            if decoded.format != 'WEBP' or not painted and 'A' not in decoded.getbands():
                raise ValueError(f'{image}: expected a WebP' if painted else f'{image}: expected an alpha WebP')
            if pixels and painted and decoded.convert('RGBA').getchannel('A').getextrema() != (255, 255):
                raise CutoutAlphaError(f'{image}: painted splash must be fully opaque')
            if pixels and not painted and decoded.getchannel('A').getextrema() != (0, 255):
                raise CutoutAlphaError(f'{image}: missing transparent or opaque pixels')
            dimensions[role] = list(decoded.size)
        files.append(image)
    if pixels and mode == splash_panel.OPAQUE_PANEL:
        verify_painted_splash(prefix)
    return files, dimensions


def validate(prefix, *, pixels=True):
    files, dimensions = validate_images(prefix, pixels=pixels)
    file = Path(f'{prefix}.fx.json')
    frames = load(file)['frames']
    if not FX_ROLES <= frames.keys() or any(f.get('size') != dimensions.get(role) for role, f in frames.items()):
        raise ValueError(f'{file}: incomplete or mismatched effects read')
    return [*files, file]


def replace_json(path, content):
    with tempfile.NamedTemporaryFile(dir=path.parent, mode='w', delete=False) as out:
        json.dump(content, out, indent=2, sort_keys=True)
        out.write('\n')
        temp = Path(out.name)
    temp.chmod(0o664)
    temp.replace(path)


def stock(looks, public):
    heights = load(REPO / 'v5/src/web/unit-art.json')['v3']
    entries, skipped = {}, {}
    for look_id, look in looks.items():
        key = look.get('legacyKey')
        if not key:
            continue
        assert KEY.fullmatch(key)
        base = f'img/units/{key}'
        try:
            validate(public / base, pixels=False)
            cm = heights[key]['cm']
        except (OSError, ValueError, KeyError) as error:
            skipped[look_id] = str(error)
            continue
        entries[look_id] = {'base': base, 'cm': cm, 'canvas': 'stock', 'source': f'E-0354:{key}'}
    return entries, skipped


def digest(path):
    sha = hashlib.sha256()
    with path.open('rb') as artifact:
        for block in iter(lambda: artifact.read(1024 * 1024), b''):
            sha.update(block)
    return sha.hexdigest()


def canonical_link(public):
    link = public / 'img/units/shared'
    CANONICAL.mkdir(parents=True, exist_ok=True)
    if not link.exists() and not link.is_symlink():
        link.parent.mkdir(parents=True, exist_ok=True)
        link.symlink_to(CANONICAL, target_is_directory=True)
    if link.resolve() != CANONICAL.resolve():
        raise ValueError(f'{link} must point to {CANONICAL}')


def delivery_drawn_cm(report, spec):
    """Read the fitted height, including unchanged reports from the old float formula."""
    fit = report.get('canvas_fit', {})
    drawn_cm = fit.get('drawn_cm')
    cm = spec['height_cm']
    if not isinstance(drawn_cm, (int, float)) or not math.isfinite(drawn_cm) or drawn_cm <= 0:
        raise ValueError('Missing or invalid fitted canvas height')
    if drawn_cm <= cm:
        return drawn_cm
    scale = fit.get('scale')
    # The old multiplication order could round cm*s/s one ULP upward when
    # fitting left the scale unchanged. Keep the original checked receipt.
    if (fit.get('fitted') is False and isinstance(scale, (int, float)) and math.isfinite(scale)
        and scale > 0 and scale == fit.get('requested_scale') and drawn_cm - cm <= math.ulp(cm)):
        return cm
    raise ValueError('Missing or invalid fitted canvas height')


def verified_delivery(look_id, directory):
    if not KEY.fullmatch(look_id):
        raise ValueError(f'Invalid look ID: {look_id}')
    report = load(directory / 'report.json')
    review = load(directory / 'review.json')
    combined = report.get('sprite_policy') == SPRITE_REVIEW_POLICY
    scale = report.get('standing_scale_resolution', {})
    checks_ok = report['checks']['ok'] or (combined and scale.get('accepted') is True)
    if not checks_ok or not completed_height_read(report['read']):
        raise ValueError('Native canvas checks or Luna height check failed')
    if (review.get('ok') is not True or review.get('model') not in ('gpt-6-luna', 'haiku')
        or review.get('body_scale') is not True or review.get('grounded') is not True):
        raise ValueError('Game-size Luna review did not pass')
    if combined:
        if (review.get('policy') != SPRITE_REVIEW_POLICY or review.get('portraits') != 'pending'
                or review.get('model') != 'gpt-6-luna'):
            raise ValueError('Combined sprite review policy or scope changed')
        reviewed_files = {'report.json': review.get('report_sha256'), 'u.fx.json': review.get('fx_sha256'),
                          'sprite-read.json': review.get('read_sha256'),
                          'sprite-cut-report.json': review.get('cut_sha256')}
        reviewed_files.update({name: review.get('sources', {}).get(name) for name in SPRITE_REVIEW_SOURCES})
        if any(digest(directory / name) != expected for name, expected in reviewed_files.items()):
            raise ValueError('Combined sprite review evidence changed')
    elif report.get('sprite_policy') or review.get('policy'):
        raise ValueError('Unsupported combined sprite review policy')
    spec = load(directory / 'spec.json')
    if spec.get('_offlinePoseDelivery') != report.get('pose_delivery'):
        raise ValueError('Pose delivery version changed since cutting')
    drawn_cm = delivery_drawn_cm(report, spec)
    if report['height_cm'] != spec['height_cm']:
        raise ValueError('Spec height changed since cutting')
    if load(directory / 'concept.json')['id'] != look_id:
        raise ValueError('Work directory was prepared for a different look')
    parts = validate(directory / 'u')
    reviewed = review.get('sha256', {})
    if any(digest(source) != reviewed.get(source.name) for source in parts if source.suffix == '.webp'):
        raise ValueError('The reviewed sprite or portrait bytes changed')
    base = f'img/units/shared/{look_id}'
    entry = {'base': base, 'cm': spec['height_cm'], 'drawnCm': drawn_cm, 'canvas': 'v3', 'source': f'E-0450:{look_id}'}
    if combined:
        entry['portraitReview'] = 'pending'
    return entry, [*parts, directory / 'spec.json']


def generated(look_id, directory, public):
    entry, parts = verified_delivery(look_id, directory)
    if public == PUBLIC:
        canonical_link(public)
    target = public / entry['base']
    target.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=target.parent, prefix='.install-') as staging:
        for source in parts:
            suffix = '.spec.json' if source.name == 'spec.json' else source.name[1:]
            name = target.name + suffix
            staged = Path(staging) / name
            installed = target.parent / name
            if installed.exists():
                if digest(installed) != digest(source):
                    raise FileExistsError(f'{installed} has different bytes')
                continue
            if source.suffix == '.json':
                shutil.copyfile(source, staged)
                continue
            try:
                os.link(source, staged)
            except OSError as error:
                if error.errno != errno.EXDEV:
                    raise
                shutil.copyfile(source, staged)
        for staged in Path(staging).iterdir():
            staged.replace(target.parent / staged.name)
    return entry


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--public', type=Path, default=PUBLIC)
    parser.add_argument('--registry', type=Path, default=REGISTRY)
    action = parser.add_mutually_exclusive_group(required=True)
    action.add_argument('--check-stock', action='store_true')
    action.add_argument('--install-stock', action='store_true')
    action.add_argument('--install-look', nargs=2, metavar=('LOOK_ID', 'WORK_DIR'))
    args = parser.parse_args()
    looks = load(HERE / 'looks.json')
    if not args.install_look:
        entries, skipped = stock(looks, args.public)
        print(json.dumps({'verified': len(entries), 'skipped': skipped}, indent=2))
        if args.check_stock:
            return
    # Production assigns a different TMPDIR to every worker phase.
    with Path('/tmp/airaider-merc-looks.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        installed = load(args.registry) if args.registry.exists() else {}
        if args.install_look:
            look_id, directory = args.install_look
            if look_id not in looks or look_id in installed:
                raise ValueError(f'Unknown or occupied look ID: {look_id}')
            try:
                entries = {look_id: generated(look_id, Path(directory), args.public)}
            except CutoutAlphaError as error:
                parser.exit(os.EX_DATAERR, f'{error}\n')
        for look_id, entry in entries.items():
            installed.setdefault(look_id, entry)
        replace_json(args.registry, installed)


if __name__ == '__main__':
    main()
