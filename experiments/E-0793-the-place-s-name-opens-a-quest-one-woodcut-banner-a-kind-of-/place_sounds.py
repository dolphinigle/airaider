"""E-0793: cuts the place banners' sounds out of assets/v6/sound/ambience -> airaider-data/place-banners/p-*.ogg. name: recording, from, so long, its loudest tenth of a second in dB."""
import subprocess, numpy as np
A, O = '/mnt/work/airaider/assets/v6/sound/ambience/', '/mnt/work/airaider/airaider-data/place-banners/'
CUT = {'p-wind': ('strong-wind-1', 0, 3.4, -26), 'p-snow': ('snow-sliding-2', 0, .6, -17), 'p-parrot': ('parrot-3', 0, 1.2, -18), 'p-frogs': ('frogs-and-toads-1', 2, 3.4, -20), 'p-plop': ('fish-splashing-3', 0, .5, -20), 'p-corn': ('reeds-and-grass-1', 3.6, 3.4, -19),
  'p-eagle': ('bird-of-prey-1', 0, .6, -18), 'p-rumble': ('deep-rumble-1', 0, 3.4, -16), 'p-sand': ('sand-blowing-1', .5, 3.4, -19), 'p-gaps': ('wind-moaning-through-gaps-1', 0, 3.4, -19), 'p-stream': ('stream-or-river-1', 14, 3.4, -22), 'p-fish': ('fish-splashing-1', 0, .9, -16),
  'p-waves': ('waves-on-a-shore-1', 3.4, 3.4, -19), 'p-gulls': ('gulls-2', 0, 1.5, -20), 'p-ice': ('ice-cracking-1', .4, 1.2, -16), 'p-bats': ('bats-1', 1.2, 2.8, -18), 'p-pebbles': ('pebbles-or-dust-trickling-1', 4, 1.5, -17), 'p-torch': ('torch-1', .5, 3.4, -21), 'p-bell': ('small-bell-2', 0, 1.7, -19),
  'p-church': ('church-bell-1', 0, 3.1, -18), 'p-flags': ('cloth-or-banners-flapping-1', 0, 3.2, -18), 'p-shimmer': ('bright-shimmer-1', 4.4, 3.4, -18)}
if __name__ == '__main__':
    for n, (f, a, d, db) in CUT.items():
        x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', A + f + '.ogg', '-ss', str(a), '-t', str(d), '-f', 'f32le', '-ac', '2', '-ar', '48000', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()
        e = max(np.sqrt((x[i:i + 4800] ** 2).mean()) for i in range(0, max(1, len(x) - 4799), 1200)); x *= min(10 ** (db / 20) / e, .89 / np.abs(x).max()); k = min(len(x), int(48000 * min(.8, d * .35))); x[-k:] *= np.linspace(1, 0, k)[:, None] ** 1.5
        if a: x[:2400] *= np.linspace(0, 1, 2400)[:, None]
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', '48000', '-i', '-', '-c:a', 'libvorbis', '-q:a', '4', O + n + '.ogg'], input=x.tobytes(), check=True); print(n, round(len(x) / 48000, 2), f'peak {np.abs(x).max():.2f}', end=' | ')
