# E-0405 round 5 (D-1103 points 301-302): one steady background bed per LOCATION, one weather loop per kind.
# A bed passes when it is an even background (measured by amb_measure.py on the encoded loop):
#   short-term loudness range <= 6 dB, crest factor <= 24 dB, onsets <= 6 a minute, foreground prominence <= 7 dB,
#   and no voices, crowds or hammering by name. The stronghold/vampires wood creek (range 8.3, crest 21.2, 43.8 onsets/min,
#   foreground 9.3 dB) is the counterexample: it fails three of the four.
# Per LOCATION: the steadier of its two round-3 beds when one passes (score below), else a hand-picked passing replacement
# that fits the place (FALLBACK). Place beds are re-leveled to -30 LUFS, 6 dB under the weather layer (-24 LUFS).
# Rewrites picked/amb (one file per LOCATION and per weather kind, hard links into beds/), deletes the unused files, and
# rewrites ambience.json. Run: nice -n 10 python3 amb_r5.py
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import amb_picks as P  # noqa: E402
from build import decode, loudness, encode, SR  # noqa: E402

OUT = '/home/irvan/airaider-assets/sound/picked/amb/'
PLACE_LUFS = -30.0
CDTSV = '/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/sonniss-cd.tsv'
RULE = {'st_range_db': 6, 'crest_db': 24, 'onsets_min': 6, 'fg_db': 7}
BANNED = {'i_pub_walla', 'i_walla_nigeria', 'i_walla_sa', 'x_mongolia_camp', 'm_phil_village2', 'k_tannery_hammer'}  # voices, crowds, hammering
WEATHER_PICK = {'rain': 2, 'storm': 2, 'fog': 2, 'gloom': 1, 'snowfall': 2, 'cold': 2, 'sandstorm': 2, 'ashfall': 1, 'dusty': 1, 'smoky': 2}

# where neither round-3 bed passes: a passing bed that fits the place (reuse allowed, D-1103: "you can use the same sound for multiple locations if needed")
FALLBACK = {
    'wilderness/greenskins': 'f_hz_treeline', 'wilderness/gargoyles': 'f_jse_decid', 'wilderness/soldiers': 'f_hz_treeline',
    'wilderness/beasts': 'f_nz_forest', 'wilderness/bandits': 'f_pnw_stream',
    'mountains-frozen-north/greenskins': 'w_blizzard', 'mountains-frozen-north/skeletons': 'w_blizzard',
    'mountains-frozen-north/ghosts': 'w_blizzard', 'mountains-frozen-north/gargoyles': 'w_hurricane_wires',
    'mountains-frozen-north/slimes': 'c_airy_cavern', 'mountains-frozen-north/cultists': 'w_hurricane_wires',
    'mountains-frozen-north/soldiers': 'w_hurricane_wires', 'mountains-frozen-north/insects': 'w_summer_mtn',
    'mountains-frozen-north/plants': 'w_highlands', 'mountains-frozen-north/mermen': 's_shoreline_wide',
    'mountains-frozen-north/beasts': 'w_blizzard', 'mountains-frozen-north/bandits': 'w_blizzard',
    'caves-undercity/ghosts': 'c_cave_river', 'caves-undercity/constructs': 'k_factory', 'caves-undercity/gargoyles': 'c_airy_cavern',
    'caves-undercity/slimes': 'c_waterworks_tunnel', 'caves-undercity/eldritch': 'd_deep_waves_dark',
    'caves-undercity/ensorcelled-thralls': 'c_eerie_cave', 'caves-undercity/insects': 'c_bunker_drip', 'caves-undercity/beasts': 'c_cavern_og',
    'waterside/greenskins': 's_surf_close', 'waterside/skeletons': 's_shoreline_wide', 'waterside/spirits': 'r_huron_evening',
    'waterside/slimes': 's_surf_rocks', 'waterside/cultists': 's_ocean_cave', 'waterside/bandits': 's_distant_ocean',
    'waterside/slavers': 's_port_surf',
    'wastes/greenskins': 'w_desert_sa', 'wastes/skeletons': 'w_desert_sa', 'wastes/gargoyles': 'w_morocco_desert_camp',
    'wastes/cultists': 'w_morocco_desert_camp', 'wastes/inquisitors': 'w_eye_storm', 'wastes/insects': 'w_desert_sa',
    'wastes/beasts': 'w_morocco_desert_camp',
    'ruins/vampires': 'i_quiet_living', 'ruins/skeletons': 'w_wire_fence19', 'ruins/constructs': 'k_machine_hall',
    'ruins/gargoyles': 'w_highlands', 'ruins/slimes': 'r_calm_river', 'ruins/ensorcelled-thralls': 'w_desert_sa',
    'ruins/soldiers': 'w_hurricane_wires', 'ruins/tribesmen': 'c_cavern_og', 'ruins/plants': 'f_nz_forest', 'ruins/beasts': 'f_night_woods',
    'ruins/bandits': 'i_entrance_hall', 'ruins/unknown': 'd_parallax_low',
    'settlement/greenskins': 'x_fire_loop', 'settlement/vampires': 'f_country_night', 'settlement/ghosts': 'f_country_night',
    'settlement/gargoyles': 'w_hurricane_wires', 'settlement/slimes': 'r_drybubble', 'settlement/eldritch': 's_port_surf',
    'settlement/ensorcelled-thralls': 'm_rural_bg', 'settlement/soldiers': 'm_rural_bg', 'settlement/insects': 'm_cicadas_loud',
    'settlement/mermen': 's_port_surf', 'settlement/beasts': 'm_meadow_goats', 'settlement/dragons': 'x_fire_loop',
    'settlement/bandits': 'i_quiet_living', 'settlement/slavers': 'm_rural_bg',
    'stronghold/greenskins': 'x_fire_loop', 'stronghold/vampires': 'w_howl_int', 'stronghold/ghosts': 'w_howl_int',
    'stronghold/gargoyles': 'w_hurricane_wires', 'stronghold/spirits': 'w_highlands', 'stronghold/slimes': 'c_waterworks_tunnel',
    'stronghold/cultists': 'i_quiet_living', 'stronghold/beasts': 'f_night_woods', 'stronghold/bandits': 'i_entrance_hall',
    'stronghold/slavers': 'c_torture_chamber',
    'sanctum/vampires': 'd_resonant_solemn', 'sanctum/ghosts': 'i_entrance_hall', 'sanctum/gargoyles': 'w_hurricane_wires',
    'sanctum/cultists': 'd_resonant_solemn', 'sanctum/soldiers': 'i_church_far', 'sanctum/beasts': 'j_rainforest_night',
    'otherworld/skeletons': 's_shoreline_wide', 'otherworld/constructs': 'k_factory', 'otherworld/slimes': 'u_watery_dreams',
    'otherworld/soldiers': 'w_jupiter', 'otherworld/tribesmen': 'w_highlands', 'otherworld/plants': 'd_heaven_atmo',
    'otherworld/beasts': 'j_tamcoc', 'otherworld/bandits': 'd_astral',
    # their only passing round-3 bed was the tannery hammer (banned: hammering in front)
    'mountains-frozen-north/slavers': 'w_blizzard', 'caves-undercity/slavers': 'c_airy_cavern',
    'wastes/ensorcelled-thralls': 'w_desert_sa', 'ruins/slavers': 'w_highlands',
}

def passes(m, b):
    x = m[b]
    return b not in BANNED and all(x[k] <= v for k, v in RULE.items())

def score(m, b):  # lower is steadier
    x = m[b]
    return x['st_range_db'] / 6 + x['onsets_min'] / 6 + x['fg_db'] / 7 + max(0, x['crest_db'] - 18) / 6

def relevel(src, dst):
    x = decode(src, 2)
    li = loudness(x)
    g = PLACE_LUFS - li
    tmp = dst + '.tmp.ogg'
    encode(x * (10 ** (g / 20)), tmp)
    os.replace(tmp, dst)
    return round(float(li), 1), round(float(g), 1)

def source_of(bed):
    import amb_build as A
    if not getattr(A, 'CD', None):
        A.CD = [r for r in (l.rstrip('\n').split('\t', 6) for l in open(CDTSV)) if len(r) == 7 and '__MACOSX' not in r[6] and int(r[4]) > 0]
    i = A.src_info(P.BEDS[bed])
    return {k: i[k] for k in ('year', 'pack', 'file')}

def link(src, dst):
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    if os.path.lexists(dst): os.remove(dst)
    os.link(src, dst)

def main():
    m = json.load(open(os.path.join(HERE, 'amb_steady.json')))
    old = json.load(open(os.path.join(HERE, 'ambience.json')))
    meta = {}
    for d, takes in old['locations'].items():
        for t in takes: meta[t['bed']] = t
    for b in P.BEDS:
        p = OUT + 'beds/' + b + '.ogg.json'
        if b not in meta and os.path.exists(p):
            meta[b] = json.load(open(p))
    srcinfo = {}
    choice = {}
    for d, (a, b) in P.LOC.items():
        ok = [x for x in (a, b) if passes(m, x)]
        if d in FALLBACK and not ok or (ok == [] and d in FALLBACK):
            ok = []
        if ok:
            pick = min(ok, key=lambda x: score(m, x)); how = 'kept' if pick == a else 'kept (take 2 of round 3)'
        else:
            pick = FALLBACK[d]; how = 'replaced'
            assert passes(m, pick), (d, pick, m[pick])
        choice[d] = (pick, how, [x for x in (a, b) if x != pick])
    used = sorted({c[0] for c in choice.values()})
    # re-level each used place bed once (from its round-3 -24 LUFS encode)
    level = {}
    for b in used:
        level[b] = relevel(OUT + 'beds/' + b + '.ogg', OUT + 'beds/' + b + '.place.ogg')
    # weather: one take per kind, linked as <kind>/1.ogg
    weather = {}
    for kind, n in WEATHER_PICK.items():
        t = [t for t in old['weather'][kind] if t['n'] == n][0]
        bed = f'wx_{kind}_{n}'
        link(OUT + f'beds/{bed}.ogg', OUT + f'{kind}/1.ogg.new')
        weather[kind] = {'file': f'amb/{kind}/1.ogg', 'bed': bed, 'source': t['source'], 'seconds': t['seconds'], 'level_lufs': -24.0,
                         'round3_take': n, 'steady': m.get(bed)}
    # locations: one file each
    locs = {}
    for d, (pick, how, others) in choice.items():
        link(OUT + f'beds/{pick}.place.ogg', OUT + f'{d}/1.ogg.new')
        src = meta[pick].get('source') or source_of(pick)
        locs[d] = {'file': f'amb/{d}/1.ogg', 'bed': pick, 'how': how, 'source': src, 'seconds': meta[pick].get('seconds'),
                   'level_lufs': PLACE_LUFS, 'steady': m[pick], 'passes': True,
                   'round3_beds_not_used': [{'bed': o, 'steady': m[o], 'passes': passes(m, o)} for o in others]}
    # swap the new files in, then delete everything else under amb/
    keep = set()
    for dp, dn, fn in os.walk(OUT):
        for f in fn:
            p = os.path.join(dp, f)
            if p.endswith('.ogg.new'):
                os.replace(p, p[:-4]); keep.add(p[:-4])
    for b in used:
        keep.add(OUT + f'beds/{b}.place.ogg')
    for kind, n in WEATHER_PICK.items():
        keep.add(OUT + f'beds/wx_{kind}_{n}.ogg')
    removed = 0
    for dp, dn, fn in os.walk(OUT):
        for f in fn:
            p = os.path.join(dp, f)
            if p not in keep:
                os.remove(p); removed += 1
    for dp, dn, fn in sorted(os.walk(OUT), reverse=True):
        if dp != OUT and not os.listdir(dp): os.rmdir(dp)
    shared = {}
    for d, v in locs.items(): shared.setdefault(v['bed'], []).append(d)
    out = {
        'about': 'E-0405 round 5 (D-1103 points 301-302): one steady background bed per LOCATION (keyed by dir, as in locations.json) '
                 'and one weather loop per kind (clear has none). Files under /home/irvan/airaider-assets/sound/picked/; each is a hard '
                 'link into amb/beds/. Place beds at -30 LUFS, 6 dB under the weather layer at -24 LUFS. Seamless loops, Vorbis q5 stereo.',
        'rule': {'pass_if_at_most': RULE, 'banned_by_name': sorted(BANNED),
                 'measures': 'st_range_db: 95th minus 10th percentile of 3 s RMS; crest_db: peak minus RMS; onsets_min: 50 ms frames '
                             '>= 10 dB over the median of the second before; fg_db: loudest 400 ms minus the median 400 ms',
                 'counterexample': {'bed': 'i_wood_creek', 'steady': m['i_wood_creek']}},
        'license': old['license'],
        'level': {'place_lufs': PLACE_LUFS, 'weather_lufs': -24.0},
        'locations': locs,
        'weather': weather,
        'shared': {b: ds for b, ds in sorted(shared.items()) if len(ds) > 1},
        'fetched_gb': old.get('fetched_gb'),
    }
    json.dump(out, open(os.path.join(HERE, 'ambience.json'), 'w'), indent=1)
    from collections import Counter
    print('locations', len(locs), Counter(v['how'] for v in locs.values()), 'beds used', len(used), 'files removed', removed)

if __name__ == '__main__':
    main()
