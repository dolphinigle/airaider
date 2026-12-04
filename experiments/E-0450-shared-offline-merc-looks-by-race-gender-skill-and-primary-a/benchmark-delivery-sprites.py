"""Measure and blind-compare full-resolution delivery encoding on the four pilot looks."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import importlib.util
import io
import json
from pathlib import Path
import random

import numpy as np
from PIL import Image, ImageDraw, ImageFont, features
from scipy.ndimage import minimum_filter

HERE = Path(__file__).resolve().parent
PACK_SPEC = importlib.util.spec_from_file_location('pack', HERE / 'pack-delivery-sprites.py')
PACK = importlib.util.module_from_spec(PACK_SPEC)
PACK_SPEC.loader.exec_module(PACK)

PILOTS = {
    'wolfkin-man/ranged-6': 'operator-final',
    'easterner-woman/tailoring-2': 'native-review',
    'dragonkin-man/leadership-3': 'operator-final',
    'orc-woman/mining-3': 'operator-final',
}
QUALITIES = (88, 90, 95)
LUMA = np.array([.2126, .7152, .0722], dtype=np.float32)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'


def image(payload):
    with Image.open(io.BytesIO(payload)) as result:
        return result.convert('RGBA')


def summarize(array):
    return {'mean': float(array.mean()), 'p95': float(np.percentile(array, 95)), 'max': float(array.max())}


def metrics(stock, packed):
    reference = np.asarray(stock)
    result = np.asarray(packed)
    mask = reference[:, :, 3] > 0
    weighted = np.abs(result[:, :, :3].astype(np.float32) - reference[:, :, :3])
    weighted *= reference[:, :, 3:4] / 255
    rgb = result[:, :, :3].astype(np.float32)
    old = reference[:, :, :3].astype(np.float32)
    new_y = rgb @ LUMA
    old_y = old @ LUMA
    chroma = ((rgb - old) - (new_y - old_y)[:, :, None])
    chroma *= reference[:, :, 3:4] / 255
    ink = (old_y <= 70) & (reference[:, :, 3] >= 200) & ~minimum_filter(mask, size=5)
    ink_delta = new_y[ink] - old_y[ink]
    return {
        'alpha_equal': bool(np.array_equal(reference[:, :, 3], result[:, :, 3])),
        'premultiplied_rgb_abs': summarize(weighted[mask]),
        'premultiplied_chroma_abs': summarize(np.abs(chroma[mask])),
        'outline_count': int(ink.sum()),
        'outline_luma_abs': summarize(np.abs(ink_delta)) if ink_delta.size else None,
        'outline_mean_signed_luma': float(ink_delta.mean()) if ink_delta.size else None,
    }


def codec_job(path):
    source = PACK.decode(path)
    versions = {}
    for quality in QUALITIES:
        payload = PACK.encode(source, quality)
        decoded = image(payload)
        versions[quality] = (len(payload), metrics(source, decoded))
    return path.name, path.stat().st_size, versions


def allocation(paths):
    inodes = {}
    for path in paths:
        info = path.stat()
        inodes[(info.st_dev, info.st_ino)] = info.st_blocks * 512
    return sum(inodes.values())


def board(output, pairs, scale, seed):
    rng = random.Random(seed)
    # 1280x720 stage fit projects the canonical 512px sprite canvas at about 359px for a
    # native 180cm cut, before individual height/stance adjustments.
    panel_w, panel_h = (430, 355) if scale == 'game' else (430, 540)
    header = 34
    board = Image.new('RGB', (panel_w * 4, (panel_h + header) * 2), '#252426')
    draw = ImageDraw.Draw(board)
    font = ImageFont.truetype(FONT, 17)
    pair_key = []
    for row, (key, pose, quality, source) in enumerate(pairs):
        stock = PACK.decode(source)
        packed = image(PACK.encode(stock, quality))
        bounds = stock.getchannel('A').getbbox()
        order = [('stock', stock), (str(quality), packed)]
        rng.shuffle(order)
        pair_key.append({'pair': row + 1, 'pilot': key, 'pose': pose, 'A': order[0][0], 'B': order[1][0]})
        y = (row // 2) * (panel_h + header)
        for column, (label, (_, frame)) in enumerate(zip(('A', 'B'), order)):
            frame = frame.crop(bounds)
            if scale == 'game':
                frame = frame.resize(tuple(max(1, round(n * 359 / 512)) for n in frame.size), getattr(Image, "Resampling", Image).LANCZOS)
            elif frame.width > panel_w - 20:
                left = (frame.width - (panel_w - 20)) // 2
                frame = frame.crop((left, 0, left + panel_w - 20, frame.height))
            x = ((row % 2) * 2 + column) * panel_w
            draw.text((x + 10, y + 7), f'{row + 1}  {label}', '#ffffff', font=font)
            background = Image.new('RGBA', (panel_w, panel_h), '#77706a')
            background.alpha_composite(frame, ((panel_w - frame.width) // 2, (panel_h - frame.height) // 2))
            board.paste(background.convert('RGB'), (x, y + header))
    board.save(output, format='PNG')
    return pair_key


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    out = args.output
    out.mkdir(parents=True, exist_ok=True)
    root = HERE / 'raw/draws'
    rows = {}
    pairs = []
    for key, leaf in PILOTS.items():
        native = root / key
        delivery = native / leaf
        paths = [delivery / f'u-{role}.webp' for role in PACK.POSES]
        with ThreadPoolExecutor(max_workers=2) as workers:
            measurements = dict((name, {'stock_bytes': size, 'versions': versions})
                                for name, size, versions in workers.map(codec_job, paths))
        master_paths = [native / name for name in ('splash.png', 'sheet.png')]
        portraits = [delivery / f'u-{role}.webp' for role in ('splash', 'face', 'face-happy', 'face-serious', 'face-shocked')]
        qa = [delivery / name for name in ('game-strip.jpg', 'idle-ruler.jpg', 'portraits.jpg', 'review.json', 'report.json', 'u.fx.json')]
        prepared = [native / name for name in ('template.png', 'spec.json', 'concept.json', 'splash-prompt.txt', 'sheet-prompt.txt')]
        qa = [path for path in qa + prepared if path.is_file()]
        rows[key] = {
            'stock_directory': leaf,
            'masters_bytes': sum(path.stat().st_size for path in master_paths),
            'masters_allocated': allocation(master_paths),
            'master_link_counts': [path.stat().st_nlink for path in master_paths],
            'portraits_bytes': sum(path.stat().st_size for path in portraits),
            'qa_preparation_bytes': sum(path.stat().st_size for path in qa),
            'qa_preparation_allocated': allocation(qa),
            'stock_poses_bytes': sum(path.stat().st_size for path in paths),
            'stock_working_allocated': allocation(master_paths + portraits + qa + paths),
            'packed_poses_bytes': {quality: sum(row['versions'][quality][0] for row in measurements.values()) for quality in QUALITIES},
            'images': measurements,
        }
        pose = {'ranged-6': 'attack', 'tailoring-2': 'work', 'leadership-3': 'walk', 'mining-3': 'attack'}[Path(key).name]
        for quality in (88, 95):
            pairs.append((key, pose, quality, delivery / f'u-{pose}.webp'))
    random.Random(45088).shuffle(pairs)
    board_keys = {}
    for scale, sample_poses in (
        ('game', pairs),
        ('detail', [(key, pose, quality, source) for key, pose, quality, source in pairs]),
    ):
        for index in range(2):
            name = f'{scale}-{index+1}'
            board_keys[name] = board(out / f'{name}.png', sample_poses[index*4:index*4+4], scale, 450 + index + (99 if scale == 'detail' else 0))
    (out / 'measurements.json').write_text(json.dumps({'libwebp': features.version('webp'), 'pilots': rows}, indent=2) + '\n')
    (out / 'blind-key.json').write_text(json.dumps(board_keys, indent=2) + '\n')


if __name__ == '__main__':
    main()
