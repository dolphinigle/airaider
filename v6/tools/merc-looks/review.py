"""Read the exact cut merc assets at game size using Luna medium."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import sys

from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / 'tools'))
from art_vision import MODEL, read_luna


def portraits(directory):
    roles = ['splash', 'face', 'face-happy', 'face-serious', 'face-shocked']
    board = Image.new('RGB', (4 * 160, 4 * 150), '#666666')
    label = ImageDraw.Draw(board)
    for i, role in enumerate(roles):
        with Image.open(directory / f'u-{role}.webp') as image:
            image = image.convert('RGBA')
            image.thumbnail((450, 585) if i == 0 else (140, 127), Image.LANCZOS)
            x, y = (0, 0) if i == 0 else (480, 150 * (i - 1))
            label.text((x, y), role, fill='white')
            board.paste(image, (x, y + 15), image)
    path = directory / 'portraits.jpg'
    board.save(path, quality=95)
    return path


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('directory', type=Path)
    parser.add_argument('--diagnostic', action='store_true', help='Review flagged exports without approving installation')
    args = parser.parse_args()
    d = args.directory
    cuts_ok = json.loads((d / 'report.json').read_text())['checks']['ok']
    if not cuts_ok and not args.diagnostic:
        parser.error('Run the native cutter and fix any issues before visual review.')
    spec = json.loads((d / 'spec.json').read_text())
    fields = ('identity', 'silhouette', 'ink', 'clean', 'idle', 'walk', 'work', 'rest', 'attack', 'faces', 'kit', 'outfit')
    main_kit = re.split(r' (?:and|with) ', spec['gear'].split('. Finish the carried tools', 1)[0], maxsplit=1)[0]
    prompt = f"""Review {spec['name']}, an adult {spec['race']} {spec['gender']}.
Expected body: {spec['body']}. Outfit: {spec['clothes']}. Main kit: {main_kit}.
Image 1 is the exact game-size sprite strip, in order idle A/B, walk A/B, work A/B,
rest A/B, wind-up/attack, hurt, victory, serious, leisure. Image 2 has the splash and four faces.
Return JSON only, each field true or false, plus one short notes string naming any visible defect:
identity (same face, hair and skin/fur), silhouette (build and role read), ink (dark traced outline),
clean (no visible guide residue, second figure or clipped art), idle (clearly different grounded
arm and torso silhouettes), walk, work, rest and attack (each pair shows distinct readable motion),
faces (four distinct full heads matching the splash), kit (main tool reads in the active frames;
small attachments, finish and secondary supplies may be indistinct at game size),
outfit (coherent opaque outfit, intact outside hurt; tears may expose midriff, but bust on women and
hips/groin stay safely covered in every frame)."""
    meta = {}
    out = d / 'review.json'
    out.unlink(missing_ok=True)
    result = read_luna([d / 'game-strip.jpg', portraits(d)], prompt,
                       'Inspect actual game art. Return only the requested JSON.', meta=meta)
    (d / 'review-answer.txt').write_text(result + '\n')
    review = json.loads(result.strip().removeprefix('```json').removesuffix('```').strip())
    visual_ok = all(review.get(field) is True for field in fields)
    ok = visual_ok and cuts_ok and not args.diagnostic
    hashes = {image.name: hashlib.sha256(image.read_bytes()).hexdigest() for image in sorted(d.glob('u-*.webp'))}
    out.write_text(json.dumps({**review, 'ok': ok, 'visual_ok': visual_ok, 'model': MODEL, 'sha256': hashes, 'call': meta}, indent=2) + '\n')
    return 0 if ok else 1


if __name__ == '__main__':
    raise SystemExit(main())
