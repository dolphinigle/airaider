"""Where a finished picture is: PIC('raw/pics/x.png') is the PNG while there is one (a new drawing), else its WebP (the finished set, 29 December 2026; originals in Drive, set rooms-curios-png-2026-12)."""
import os
def PIC(p): w = p[:-4] + '.webp'; return w if p.endswith('.png') and not os.path.exists(p) and os.path.exists(w) else p
