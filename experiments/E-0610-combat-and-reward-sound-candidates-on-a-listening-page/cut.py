"""Cut the candidate sounds of the listening page: one clean take each, levelled alike. python3 cut.py -> raw/clips.json + a table.
SLOTS: slot -> [(letter, note, layers, cap seconds)]; a layer = (path pattern under the library, delay s, gain dB)."""
import base64, json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
LIB = '/home/irvan/airaider-assets/sound/'; HERE = os.path.dirname(os.path.abspath(__file__)); SR = 44100
FILES = [os.path.join(r, f)[len(LIB):] for d in ('sonniss-lib', 'sonniss-extra', 'sonniss-gdc2026', 'kenney-impact-sounds', 'kenney-interface-sounds', 'kenney-rpg-audio', 'kenney-ui-audio', 'picked')
         for r, ds, fs in os.walk(LIB + d) if '__MACOSX' not in r and '/amb' not in r for f in fs if f.lower().endswith(('.wav', '.ogg'))]
def find(p):
    m = [f for f in FILES if p.lower() in f.lower()]
    if not m: raise SystemExit(f'no file for {p!r}')
    return sorted(m, key=lambda f: ('picked' not in f, len(f)))[0]
one = lambda p: [(p, 0, 0)]
now = lambda n: ('Now', 'in v5 today', one(f'picked/{n}-1.ogg'), 6)
SLOTS = {
 # ---- combat: the swing (its loudest point leads the hit) and the bite
 'swing-blade': [now('swing-light'), ('A', 'thin steel swing', one('gore - metal knife swing - 4.wav'), .7), ('B', 'quick knife whoosh', one('whoosh_weapon_knife_swing_04'), .7), ('C', 'sword swish with a slide', one('Sword Slide Swish'), .8)],
 'hit-blade': [('A', 'sword slash landing', one('SWSH_Sword Slash Impact V2 Assorted 18'), .7), ('B', 'big blade into flesh', one('stab slash and remove from flesh - hard - 4'), .7), ('C', 'crisp slice', one('Slice_Crunchy_Fienup_002'), .7)],
 'swing-haft': [now('swing-heavy'), ('A', 'large slow swing', one('SWSH_Swing 3 Large 03'), .9), ('B', 'low swing', one('StereO_LowSwings31'), .9), ('C', 'wooden stick swish', one('SWSH_Woodstick Swish 03'), .8)],
 'hit-haft': [('A', 'two-handed axe into flesh', one('WEAPAxe_Long Two-Handed Axe Flesh Hit'), .8), ('B', 'heavy chop', one('DESIGNED_CINEMATIC_CHOPS_19'), .8), ('C', 'wood beating flesh', one('wood beating flesh wet blood splat - medium - 11'), .7)],
 'swing-point': [now('swing-light'), ('A', 'pole whoosh', one('Whoosh_Rod_Pole_022'), .7), ('B', 'high fast swing', one('Stereo_HighSwings15'), .7)],
 'hit-point': [('A', 'clean stab', one('PM_BB_CLEAN_STABS_20'), .6), ('B', 'stab with a punch', one('Just Gore _ Add On/Stab_Punch_Hit_136'), .6)],
 'swing-unarmed': [now('swing-light'), ('A', 'sleeve and leather', one('Just Whoosh 3 _ Whoosh Essentials/Whoosh_Cloth_Leather_Fight_174'), .6), ('B', 'kung fu whoosh', one('HKAP2 Seq1.2 Whoosh 5'), .6)],
 'hit-unarmed': [('A', 'clean deep punch', one('DESIGNED_PUNCH_SIMPLE_CLEAN_DEEP_48'), .6), ('B', 'body punch', one('punch_general_body_impact_03'), .6), ('C', 'kung fu hit', one('Seq1.15 Hit #2'), .6)],
 'swing-natural': [now('swing-light'), ('A', 'short growl', one('Monster Growls 4'), .7), ('B', 'fast swish', one('Fast Action Swish_HW 05'), .6)],
 'hit-natural': [('A', 'monster bite', one('Monster Bite 3'), .8), ('B', 'claws ripping', one('Attack_Gore_Flesh_Rip_01'), .8), ('C', 'wet bite', one('Zombie Bite 04'), .8)],
 'swing-flexible': [now('swing-light'), ('A', 'rope whoosh', one('ROPE WHOOSH Fast Light 01'), .6), ('B', 'whip through air', one('Just Whoosh 3 _ Whoosh Essentials/Swoosh_Rope_Whip_075'), .7)],
 'hit-flexible': [('A', 'whip crack', one('WEAPWhip_WHIP Snap Crack 05'), .6), ('B', 'leather smack', one('FLOG Leather Hit Smack 01'), .6)],
 'swing-bow': [now('shot-bow'), ('A', 'bow shot and flight', one("Hawk's Arrow Flies"), .9), ('B', 'crossbow snap', one('firing,loose,crossbow1'), .8), ('C', 'airy long bow', one('firing,loose,Vaeyanbow'), .9)],
 'hit-bow': [('A', 'arrow strikes', one('BOW Arrow Hit 05'), .7), ('B', 'arrow strikes and rattles', one('picked/shot-bow-1.ogg'), .7)],
 'swing-gun': [now('shot-bow'), ('A', 'old gun shot', one('steampunk_weapon_gun_shot_026_02'), 1.1), ('B', 'cracker bang (picked for v5, never wired)', one('picked/shot-gun-1.ogg'), .5), ('C', 'firecracker', one('Firecracker, Medium Distance 07'), .8)],
 'swing-shield': [now('swing-light'), ('A', 'armour rustle', one('LeatherArmor_Rustle_03'), .6), ('B', 'low swing', one('StereO_LowSwings31'), .8)],
 'hit-shield': [('A', 'metal shield hit', one('WEAPArmr_Metal Shield Block Hits'), .8), ('B', 'plate armour, hard', one('Plate_Impact_Hard_02'), .8), ('C', 'ringing shield', one("Captain's Shield Metal Hit 5"), .9)],
 # ---- spells: the cast stays, the landing is new
 'hit-fire': [('A', 'flames burst', one('Designed Fire - Impacts - Large, ignition 03'), 1.1), ('B', 'fire trap', one('Fire_Spell_Dragon_Trap_03'), 1.1)],
 'hit-frost': [('A', 'ice spell landing', one('Magic_Spells_Impact_Ice13'), 1), ('B', 'ice block cracks', one('ice_crack_break_078'), .9), ('C', 'ice shatters', one('thick ice hits impacts debris bright 03'), .9)],
 'hit-storm': [('A', 'electric blast', one('MagicPack2_ElectricitySpells_Spell2-002'), .9), ('B', 'close thunder crack', one('Thunder_Crack_Fienup_016'), 1), ('C', 'zap', one('ELECZap_Bug zapper'), .5)],
 'hit-dark': [('A', 'dark energy', one('MAGEvil_Dark Spell Dark Energy Attack'), 1.1), ('B', 'life drained', one('Dark_Spell_Life_Tap_03'), 1.1)],
 'hit-spirit': [('A', 'light bursting', one('Magic_Spells_Impact_Creation20'), 1.1), ('B', 'gust of spirits', one('Magic_Spells_Impact_Air24'), 1)],
 # ---- debuffs
 'stun': [now('debuff-stun'), ('A', 'dull bell in the head', one('impactBell_heavy_003'), .9), ('B', 'skull crack', one('HEADBUTT Crack'), .6)],
 'poison': [now('debuff-poison'), ('A', 'acid sizzle', one('CHEMICAL ACID Sizzle, Burn, Short 02'), .9), ('B', 'slime', one('Borax,Impact,Slime,Gore,Various16'), .7)],
 # ---- interface: short recorded sounds; the loot, prestige and week's end tunes are MUSIC below
 'back': [now('click'), ('A', 'short tick', one('back_001'), .3), ('B', 'softer, lower tick', one('back_002'), .3), ('C', 'two notes falling', one('minimize_009'), .4), ('D', 'low and falling', one('minimize_008'), .4), ('E', 'four notes falling', one('minimize_006'), .5)],
 'assign': [now('drop'), ('A', 'low and rising', one('maximize_008'), .4), ('B', 'two notes rising', one('maximize_009'), .4), ('C', 'a firm thud', one('bookPlace1'), .4), ('D', 'strap pulled tight, then a thud', [('beltHandle1', 0, -2), ('drop_004', .13, 0)], .5), ('E', 'a soft round note', one('select_006'), .3)],
 'unassign': [now('drop'), ('A', 'low and falling', one('minimize_008'), .4), ('B', 'two notes falling', one('minimize_009'), .4), ('C', 'leather let go', one('handleSmallLeather2'), .4), ('D', 'cloth', one('cloth4'), .5)],
 'squad': [now('drop'), ('A', 'a blade drawn', one('drawKnife1'), .5), ('B', 'gear strapped on', one('beltHandle2'), .5), ('C', 'metal clasp', one('metalClick'), .5), ('D', 'strap, then clasp', [('beltHandle1', 0, -2), ('metalLatch', .16, 0)], .5)],
 'relic': [now('drop'), ('A', 'a small latch', one('metalLatch'), .4), ('B', 'glass chime', one('glass_001'), .5), ('C', 'clasp, then a chime', [('metalLatch', 0, 0), ('glass_006', .12, -4)], .6), ('D', 'kalimba, two notes up', one('Kalimba 3 Up'), .6)],
 'hire': [now('confirm'), ('A', 'page turned, then a stamp', [('bookFlip2', 0, -2), ('impactWood_heavy_000', .36, -3)], .8), ('B', 'door opens', one('doorOpen_1'), .9), ('C', 'happy two notes', one('Game Entry Happy Short'), .5), ('D', 'notes rising', one('maximize_006'), .5)],
 'build': [now('confirm'), ('A', 'two hammer blows on wood', [('impactPlank_medium_000', 0, 0), ('impactPlank_medium_001', .2, 0)], .7), ('B', 'three quick wood knocks', [('impactWood_medium_000', 0, -2), ('impactWood_medium_001', .12, -2), ('impactWood_medium_002', .26, 0)], .7), ('C', 'an axe chop', one('kenney-rpg-audio/Audio/chop'), .4), ('D', 'pick on rock', [('impactMining_000', 0, 0), ('impactMining_001', .24, -1)], .7)],
 'decline': [now('click'), ('A', 'four notes falling', one('minimize_006'), .5), ('B', 'a book shut', one('bookClose'), .4), ('C', 'a door shut', one('doorClose_2'), .6), ('D', 'a dull knock', one('Deny Muted'), .5)],
}
# the layers a blow already has, for the page's mixer
V5 = json.load(open(HERE + '/../../v5/src/web/audio/sounds.json'))
KEEP = ['hit-flesh', 'hit-bone', 'hit-stone', 'hit-jelly', 'hit-wood', 'hit-metal', 'hit-small', 'hit-medium', 'hit-big', 'cast-fire', 'cast-frost', 'cast-storm', 'cast-dark', 'cast-spirit', 'cast-physical', 'miss', 'kill', 'level-up']
db = lambda a: 20 * np.log10(max(float(a), 1e-9))
def load(f):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-t', '25', '-i', LIB + f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True)
    return np.frombuffer(r.stdout, np.float32).astype(float)
def take(x):
    """The fullest take within 6 dB of the loudest: from 40 dB under its peak to a 0.15 s gap."""
    n = 441; e = np.sqrt(np.add.reduceat(x**2, np.arange(0, len(x), n)) / n) + 1e-9; pk = e.max(); on = e > pk / 60
    runs, s, gap = [], None, 0
    for i, v in enumerate(on):
        if v: s = i if s is None else s; gap = 0
        elif s is not None:
            gap += 1
            if gap > 15: runs.append((s, i - gap + 1)); s, gap = None, 0
    if s is not None: runs.append((s, len(on)))
    a, b = max((r for r in runs if e[r[0]:r[1]].max() > pk / 2), key=lambda r: (e[r[0]:r[1]]**2).sum())  # the fullest take, never a fragment
    return x[max(0, a * n - 60):(b + 1) * n], len(runs)
def lowcut(x, hz):
    F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(F * f**4 / (f**4 + hz**4), len(x))
def at_peak(x, lead=.05):
    """An impact starts just before its loudest moment, so it lands when the blow does."""
    i = int(np.sqrt(np.convolve(x**2, np.ones(441) / 441, 'same')).argmax()) - int(lead * SR)
    if i <= 0: return x
    x = x[i:].copy(); k = int(.012 * SR); x[:k] *= np.linspace(0, 1, k); return x
def level(x, target=-15):
    w = 4410; p = np.pad(x, (0, max(0, w - len(x)))); c = np.cumsum(np.r_[0, p**2]); r = np.sqrt(((c[w:] - c[:-w]) / w).max())
    x = x * 10**((target - db(r)) / 20); lim = .89; over = np.abs(x) > lim * .7
    return np.where(over, np.sign(x) * (lim * .7 + lim * .3 * np.tanh((np.abs(x) - lim * .7) / (lim * .3))), x)
def make(slot, letter, note, layers, cap):
    parts, runs = [], 0
    for p, d, g in layers:
        f = find(p); x, k = take(load(f)); runs = max(runs, k)
        if slot.startswith('swing-'): x = lowcut(x, 90)
        if letter != 'Now' and (slot.startswith('hit-') or slot in ('swing-gun', 'bone-fixed') or 'MILL_BELL' in f): x = at_peak(x)
        if 'Hawk' in f: x = at_peak(x, .12)
        if slot in ('hit-flexible', 'hit-shield'): x = lowcut(x, 60)
        parts.append((level(x) * 10**(g / 20), int(d * SR), f))
    y = np.zeros(max(len(x) + d for x, d, _ in parts))
    for x, d, _ in parts: y[d:d + len(x)] += x
    full = len(y) / SR; y = y[:int(cap * SR)].copy(); k = min(len(y) // 3, int(.12 * SR)); y[-k:] *= np.linspace(1, 0, k)**2; y = level(y)
    vol = 1
    if letter == 'Now' and 'fixed' not in note: ev = os.path.basename(parts[0][2])[:-6]; y = load(parts[0][2])[:int(cap * SR)]; vol = sum(V5[ev]['volume']) / 2
    r = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '80k', '-f', 'mp3', '-'], input=y.astype(np.float32).tobytes(), capture_output=True)
    S = np.abs(np.fft.rfft(y))**2; cen = (S * np.fft.rfftfreq(len(y), 1 / SR)).sum() / S.sum()
    e = np.sqrt(np.convolve(y**2, np.ones(441) / 441, 'same'))
    env = [round(float(v), 3) for v in np.sqrt(np.add.reduceat(y**2, np.arange(0, len(y), 882)) / 882)]
    return dict(env=env, slot=slot, letter=letter, note=note, src=[f for *_, f in parts], sec=round(len(y) / SR, 2), full=round(full, 2), runs=runs, vol=round(vol, 3), peak=round(int(e.argmax()) / SR, 3), hz=int(cen), b64=base64.b64encode(r.stdout).decode())
# music: played whole, in stereo. The A-D ladders and most tunes are ours (tunes.py, run first); the rest are CC0 recordings
T = HERE + '/raw/tunes/'
RUNG = ['loot-common', 'loot-common', 'loot-rare', 'loot-epic', 'loot-legendary', 'loot-legendary']
MUSIC = [(f'loot-{i + 1}', 'Now', '', f'{LIB}picked/{e}-1.ogg', 6) for i, e in enumerate(RUNG)] + [(f'loot-{i}', k, '', f'{T}loot-{k}-{i}.wav', 9) for k in 'ABCD' for i in range(1, 7)] + [
 ('prestige', 'Now', '', LIB + 'picked/pass-1.ogg', 6), ('prestige', 'A', 'brass march, 5 s', T + 'prestige-A.wav', 9), ('prestige', 'B', 'village dance, 6 s', T + 'prestige-B.wav', 9), ('prestige', 'C', 'warm strings and harp, 5 s', T + 'prestige-C.wav', 9),
 ('prestige', 'D', 'found: a short victory tune, 4 s', LIB + 'oga-victory-celestialghost8/Victory.wav', 9), ('prestige', 'E', 'found: horn fanfare, 9 s', LIB + 'oga-fanfares/just-a-random-fanfare.ogg', 9.4),
 ('week-end', 'Now', '', LIB + 'picked/week-end-1.ogg', 6), ('week-end', 'A', 'harp settling down', T + 'week-end-A.wav', 6), ('week-end', 'B', 'flute, an evening phrase', T + 'week-end-B.wav', 6), ('week-end', 'C', 'three soft wooden notes', T + 'week-end-C.wav', 6)]
def music(slot, letter, note, f, cap):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True); y = np.frombuffer(r.stdout, np.float32).reshape(-1, 2).astype(float)
    if letter != 'Now':
        on = np.abs(y).max(1) > np.abs(y).max() * .01; y = y[int(on.argmax()):len(y) - int(on[::-1].argmax())]; w = 4410; c = np.cumsum(np.r_[0, (y**2).mean(1)]); y = y * 10**(-15 / 20) / np.sqrt(((c[w:] - c[:-w]) / w).max())
        o = np.abs(y) > .62; y = np.where(o, np.sign(y) * (.62 + .27 * np.tanh((np.abs(y) - .62) / .27)), y)
    y = y[:int(cap * SR)].copy(); k = min(len(y) // 3, int(.12 * SR)); y[-k:] *= (np.linspace(1, 0, k)**2)[:, None]
    r = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '112k', '-f', 'mp3', '-'], input=y.astype(np.float32).tobytes(), capture_output=True)
    vol = sum(V5[os.path.basename(f)[:-6]]['volume']) / 2 if letter == 'Now' else 1; m = y.mean(1)
    return dict(env=[], slot=slot, letter=letter, note=note, src=[f], sec=round(len(y) / SR, 2), full=round(len(y) / SR, 2), runs=1, vol=round(vol, 3), peak=round(int(np.abs(m).argmax()) / SR, 3), hz=0, b64=base64.b64encode(r.stdout).decode())
jobs = [(s, *c) for s, cs in SLOTS.items() for c in cs] + [(k, 'Now', '', one(f'picked/{k}-1.ogg'), 3) for k in KEEP] + [('bone-fixed', 'A', '', one('picked/hit-bone-1.ogg'), .5)]
if __name__ == '__main__':
    with ThreadPoolExecutor(3) as ex: out = list(ex.map(lambda j: make(*j), jobs)) + list(ex.map(lambda j: music(*j), MUSIC))
    os.makedirs(HERE + '/raw', exist_ok=True); json.dump(out, open(HERE + '/raw/clips.json', 'w'))
    for o in out: print(f"{o['slot']:15}{o['letter']:4}{o['sec']:5}s of {o['full']:6}  takes {o['runs']:2}  peak {o['peak']*1000:5.0f}ms {o['hz']:6}Hz  {len(o['b64'])//1024:4}K  {o['src'][0].split('/')[-1][:60]}")
    print(len(out), 'clips', sum(len(o['b64']) for o in out) // 1024, 'KB')
    page = open(HERE + '/page.html').read().replace('/*CLIPS*/[]', json.dumps([{k: o[k] for k in ('slot', 'letter', 'note', 'vol', 'peak', 'sec', 'env', 'b64')} for o in out], separators=(',', ':')))
    os.makedirs(HERE + '/raw/page', exist_ok=True); open(HERE + '/raw/page/index.html', 'w').write(page)
