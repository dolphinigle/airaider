"""Where a finished event picture is: airaider-events/pics/ID.webp or ID.png, whichever is newer (WebP since 2026-12-26, D-1103 point 2644).
A new drawing arrives as ID.png and wins over an older ID.webp; to_webp.py then makes the WebP from it, with the PNG's own file time."""
import os
PICS = '/mnt/work/airaider/airaider-events/pics/'
def found(i, folder=PICS): return [p for p in (f'{folder}{i}.png', f'{folder}{i}.webp') if os.path.exists(p)]
def final(i, folder=PICS):
    f = found(i, folder)
    if not f: raise FileNotFoundError(f'{folder}{i}: neither .png nor .webp')
    return max(f, key=lambda p: os.stat(p).st_mtime_ns)  # the same time: the PNG, listed first
def drawn(folder=PICS): return {n.rsplit('.', 1)[0] for n in os.listdir(folder) if n.endswith(('.png', '.webp')) and n[0] != '.'}
