"""Compare representative room PNGs with lossless WebP encodes without replacing art."""
import argparse
import io
from pathlib import Path
from PIL import Image, ImageChops

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('inputs', nargs='+', type=Path)
args = parser.parse_args()
total_png = total_webp = 0
for path in args.inputs:
    with Image.open(path) as source:
        source.load()
        rgba = source.convert('RGBA')
        encoded = io.BytesIO()
        rgba.save(encoded, format='WEBP', lossless=True, method=4)
        encoded.seek(0)
        decoded = Image.open(encoded).convert('RGBA')
        alpha = rgba.getchannel('A')
        alpha_same = alpha.tobytes() == decoded.getchannel('A').tobytes()
        pixel_diff = ImageChops.difference(rgba.convert('RGB'), decoded.convert('RGB'))
        visible_diff = Image.composite(pixel_diff, Image.new('RGB', rgba.size), alpha.point(lambda a: 255 if a else 0))
        visible_same = visible_diff.getbbox() is None
        exact = rgba.tobytes() == decoded.tobytes()
        png_size = path.stat().st_size
        webp_size = encoded.getbuffer().nbytes
        total_png += png_size
        total_webp += webp_size
        print(f'{path}\t{rgba.width}x{rgba.height}\t{png_size}\t{webp_size}\talpha={alpha.getextrema()}\talpha_equal={alpha_same}\tvisible_rgb_equal={visible_same}\tall_rgba_equal={exact}')
        if not alpha_same or not visible_same:
            raise SystemExit('Lossless WebP changed visible pixels or alpha')
print(f'Total {total_png} PNG bytes, {total_webp} WebP bytes, {(1 - total_webp / total_png):.1%} smaller')
