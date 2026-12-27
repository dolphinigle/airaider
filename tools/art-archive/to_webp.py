#!/usr/bin/env python3
"""Finished PNGs to WebP: quality 95, the same pixel size, the transparency exact (E-0450). The skill: .claude/skills/to-webp.

  to_webp.py plan <folder> [--under dirs.txt]      what would be converted, and what not and why; writes nothing
  to_webp.py convert <folder> [--under dirs.txt]   writes NAME.webp beside each NAME.png and checks it; the PNG stays

Afterwards `cold.py free <set> --if-webp` removes the PNGs that are in Google Drive. The WebP gets its PNG's file time: an equal time
means "made from this very PNG", which is how a second run knows what is done and `free` knows what is safe. A PNG redrawn later is
newer than its WebP: the run says so, and --again makes that WebP anew.
Left as they are: sprite sheets on magenta (WebP smears the key colour; cut them first), 16-bit pictures, sides over 16,383 px,
a NAME.webp that something else made, and a picture whose WebP would not be smaller.
"""
import argparse, os, sys
from collections import Counter
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from PIL import Image
sys.path.insert(0, str(Path(__file__).resolve().parent))
from cold import has_webp, media  # noqa: E402

QUALITY = 95


def magenta(im):
    """A sheet still on its key colour: at least three of the four corners are magenta."""
    w, h = im.size; c = [im.convert('RGBA').getpixel(q) for q in ((2, 2), (w - 3, 2), (2, h - 3), (w - 3, h - 3))] if min(w, h) > 5 else []
    return sum(r > 180 and g < 110 and b > 180 and a > 200 for r, g, b, a in c) >= 3


def one(job):
    p, write, again = job; w = p.with_suffix('.webp'); z = p.stat().st_size
    if has_webp(p): return 'done before', z, w.stat().st_size, str(p)
    if w.exists() and not (again and w.stat().st_mtime_ns < p.stat().st_mtime_ns):
        return ('OLD WebP: the PNG is newer, run again with --again' if w.stat().st_mtime_ns < p.stat().st_mtime_ns else 'kept: another NAME.webp is there'), z, 0, str(p)
    tmp = p.with_name(f'.{p.stem}.{os.getpid()}.tmp')
    try:
        with Image.open(p) as im:
            if max(im.size) > 16383: return 'kept: too large for WebP', z, 0, str(p)
            if im.mode.startswith(('I', 'F')): return 'kept: 16-bit', z, 0, str(p)
            clear = 'A' in im.mode or 'transparency' in im.info; im = im.convert('RGBA' if clear else 'RGB')
        if magenta(im): return 'kept: sheet on magenta', z, 0, str(p)
        if not write: return 'would convert', z, 0, str(p)
        t = p.stat(); im.save(tmp, 'WEBP', quality=QUALITY, method=4, alpha_quality=100, icc_profile=im.info.get('icc_profile') or b'')
        with Image.open(tmp) as back:
            back.load()
            if back.size != im.size: return 'FAILED: size differs', z, 0, str(p)
            if clear and back.convert('RGBA').getchannel('A').tobytes() != im.getchannel('A').tobytes(): return 'FAILED: transparency differs', z, 0, str(p)
        n = tmp.stat().st_size
        if n >= z: return 'kept: WebP not smaller', z, 0, str(p)
        os.utime(tmp, ns=(t.st_atime_ns, t.st_mtime_ns)); os.replace(tmp, w); return 'converted', z, n, str(p)
    except Exception as e: return f'FAILED: {type(e).__name__}', z, 0, str(p)
    finally: tmp.unlink(missing_ok=True)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('cmd', choices=['plan', 'convert']); ap.add_argument('folder'); ap.add_argument('--under'); ap.add_argument('--jobs', type=int, default=2); ap.add_argument('--again', action='store_true', help='make a WebP that is older than its PNG again (the picture was redrawn)')
    a = ap.parse_args(); os.nice(10); n, before, after, first = Counter(), Counter(), Counter(), {}
    jobs = [(p, a.cmd == 'convert', a.again) for p in media(Path(a.folder).resolve(), a.under, 'png')]
    with ProcessPoolExecutor(a.jobs) as pool:
        for i, (what, z, w, p) in enumerate(pool.map(one, jobs, chunksize=4), 1):
            n[what] += 1; before[what] += z; after[what] += w; first.setdefault(what, p)
            if i % 500 == 0: print(f'  {i} of {len(jobs)}', flush=True)
    for what in sorted(n): print(f'{what}: {n[what]}, {before[what] / 1e9:.2f} GB' + (f' to {after[what] / 1e9:.2f} GB' if after[what] else '') + ('' if what in ('converted', 'would convert', 'done before') else f', e.g. {first[what]}'))
    if any(k.startswith('FAILED') for k in n): sys.exit(1)


if __name__ == '__main__': main()
