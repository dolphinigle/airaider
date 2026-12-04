"""Prepare full offline masters and check the packaged v6 music catalog."""
import argparse
import hashlib
import json
import math
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
import urllib.request
import zipfile

ROOT = Path(__file__).resolve().parents[3]
MUSIC = ROOT / "v6/apps/game/music"
AUDIO = MUSIC / "audio"
CATALOG = MUSIC / "library.json"
CACHE = Path.home() / "airaider-assets/v6/music-sources"
SEASONS = ("spring", "summer", "autumn", "winter")
STEMS = ("Acoustic_Guitar_Left", "Acoustic_Guitar_Right", "Lead_Guitar_A", "Lead_Guitar_B")
# Original performances in the same order as STEMS. See E-0444 for the approved excerpt.
QUARTET_SPRING = (1, .52, .46, 0)


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def all_tracks(catalog):
    yield from catalog["hold"]
    for pair in catalog["quest"]:
        yield pair["exploration"]
        yield pair["battle"]


def validate_catalog(catalog):
    tracks = list(all_tracks(catalog))
    for key in ("id", "download", "source_sha256"):
        if len({t[key] for t in tracks}) != len(tracks):
            raise ValueError(f"Duplicate recording {key}")
    for artist in {track["artist"] for track in tracks}:
        credit = catalog["credits"][artist]
        if not credit["label"] or not credit["url"].startswith("https://"):
            raise ValueError(f"Missing publisher attribution for {artist}")
    works = {(t["artist"].casefold(), t["title"].casefold()) for t in tracks}
    if len(works) != len(tracks):
        raise ValueError("A composition appears more than once")
    for t in tracks:
        if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", t["id"]):
            raise ValueError(f"Invalid track ID {t['id']}")
        if not all(t.get(k) for k in ("artist", "title")) or not all(
            t[k].startswith("https://") for k in ("source", "download")
        ) or not re.fullmatch(r"[a-f0-9]{64}", t["source_sha256"]):
            raise ValueError(f"Missing provenance for {t['id']}")
        if t["license"] not in ("CC BY 3.0", "CC BY 4.0", "CC0 1.0"):
            raise ValueError(f"Add terms and credit handling for {t['license']}")
        if "stem_mix" in t and (t["id"], t["stem_mix"]) != ("guitar-quartet", "spring"):
            raise ValueError("A new stem mix needs its own recipe")
    counts = {s: 0 for s in SEASONS}
    for t in catalog["hold"]:
        season, = t["seasons"]
        counts[season] += 1
    if min(counts.values()) < 50:
        raise ValueError(f"Seasonal coverage: {counts}")
    roster = json.loads((ROOT / "docs/design/location-coverage.json").read_text())
    terrains = {t["slug"] for t in roster["locationTypes"]}
    sites = {t["id"] for t in roster["locations"]}
    game = json.loads((ROOT / "v5/src/engine/data/locations.json").read_text())
    sites.update(t["dir"] for t in game["locations"])
    routes = catalog["routes"]
    if set(routes) != sites | terrains:
        raise ValueError(f"Unmatched location keys: {set(routes) ^ (sites | terrains)}")
    pairs = {p["id"]: p["terrain"] for p in catalog["quest"]}
    if len(pairs) != len(catalog["quest"]) or len(pairs) < 50:
        raise ValueError("Expected 50 or more uniquely identified pairs")
    if {routes[s] for s in sites} != set(pairs):
        raise ValueError("Every quest pair must be assigned to a named site")
    for site, pair_id in routes.items():
        if site.split("/")[0] != pairs[pair_id]:
            raise ValueError(f"Wrong terrain: {site} -> {pair_id}")
    return catalog


def load_catalog():
    return validate_catalog(json.loads(CATALOG.read_text()))


def get_source(track, cache):
    cache.mkdir(parents=True, exist_ok=True)
    ext = ".zip" if track.get("stem_mix") else ".mp3"
    path = cache / (track["id"] + ext)
    if not path.is_file():
        request = urllib.request.Request(track["download"], headers={
            "User-Agent": "Mozilla/5.0", "Referer": track["source"]})
        with tempfile.NamedTemporaryFile(dir=cache, delete=False) as tmp:
            pending = Path(tmp.name)
        try:
            with urllib.request.urlopen(request, timeout=120) as response, pending.open("wb") as output:
                shutil.copyfileobj(response, output)
            if digest(pending) != track["source_sha256"]:
                raise ValueError(f"Downloaded source differs for {track['id']}")
            pending.replace(path)
        finally:
            pending.unlink(missing_ok=True)
    if digest(path) != track["source_sha256"]:
        raise ValueError(f"Cached source differs for {track['id']}")
    return path


def ffmpeg(args):
    return subprocess.run(["ffmpeg", "-nostdin", "-hide_banner", "-nostats", "-xerror", "-y", *args],
                          check=True, capture_output=True, text=True).stderr


def levels(path, verify_format=False):
    log = ffmpeg(["-i", str(path), "-af", "ebur128=peak=true:framelog=verbose", "-f", "null", "-"])
    if verify_format and "Audio: vorbis, 48000 Hz, stereo" not in log.split("Stream mapping:", 1)[0]:
        raise ValueError(f"Expected 48 kHz stereo Vorbis: {path}")
    summary = log.rsplit("Summary:", 1)[-1]
    loudness = float(re.search(r"I:\s+(\S+) LUFS", summary)[1])
    peak = float(re.search(r"Peak:\s+(\S+) dBFS", summary)[1])
    h, m, s = re.search(r"Duration: (\d+):(\d+):([\d.]+)", log).groups()
    return loudness, peak, int(h) * 3600 + int(m) * 60 + float(s)


def quartet_source(archive, temp):
    args = []
    with zipfile.ZipFile(archive) as z:
        for name in STEMS:
            stem = temp / f"Guitar_Quartet_{name}.flac"
            if not stem.exists():
                stem.write_bytes(z.read(stem.name))
            args.extend(["-i", str(stem)])
    weights = " ".join(str(x) for x in QUARTET_SPRING)
    mix = f"amix=inputs=4:normalize=0:weights='{weights}'"
    master = temp / "quartet.wav"
    ffmpeg([*args, "-filter_complex", mix, "-c:a", "pcm_f32le", str(master)])
    return master


def master(track, cache):
    source = get_source(track, cache)
    AUDIO.mkdir(parents=True, exist_ok=True)
    output = AUDIO / (track["id"] + ".ogg")
    with tempfile.TemporaryDirectory(dir=AUDIO) as tmp:
        temp = Path(tmp)
        original = quartet_source(source, temp) if track.get("stem_mix") else source
        loudness, peak, _ = levels(original)
        # Preserve dynamics, limiting only when transient peaks prevent a level within tolerance.
        gain = min(-19 - loudness, -2 - peak)
        adjustment = f"volume={gain:.4f}dB"
        if loudness + gain < -21.7:
            adjustment = f"volume={-19 - loudness:.4f}dB,alimiter=limit=0.794328:level=0:latency=1"
        pending = temp / output.name
        for attempt in range(2):
            ffmpeg(["-i", str(original), "-map", "0:a:0", "-map_metadata", "-1",
                    "-af", adjustment, "-ar", "48000", "-ac", "2",
                    "-c:a", "libvorbis", "-q:a", "5.5", "-metadata", f"title={track['title']}",
                    "-metadata", f"artist={track['artist']}", "-metadata", f"license={track['license']}",
                    str(pending)])
            measured = levels(pending, verify_format=True)
            if attempt == 0 and measured[1] > -0.9:
                # Vorbis reconstruction can overshoot the source peak. Correct from the original.
                adjustment += f",volume={-1.6 - measured[1]:.4f}dB"
                continue
            validate_master(pending, measured)
            break
        pending.replace(output)
        print(output.name, flush=True)


def validate_master(path, measured):
    loudness, peak, duration = measured
    target = -19
    if not all(map(math.isfinite, (loudness, peak, duration))) or abs(loudness - target) > 3 or peak > -0.9 or duration < 30:
        raise ValueError(f"{path.name}: {duration:.2f}s, {loudness} LUFS, {peak} dBTP")
    return loudness, peak, duration


def check_master(path, _season=None):
    return validate_master(path, levels(path, verify_format=True))


def release_credits(catalog):
    lines = ["Airaider soundtrack", "",
             "Airaider adjusted the recording levels and encoded the music in Ogg Vorbis.",
             "The spring Guitar Quartet also rebalances the original guitar stems.", ""]
    for t in sorted(all_tracks(catalog), key=lambda t: (t["artist"], t["title"])):
        publisher = catalog["credits"][t["artist"]]
        license_url = ("https://creativecommons.org/publicdomain/zero/1.0/" if t["license"] == "CC0 1.0"
                       else "https://creativecommons.org/licenses/by/" + t["license"].split()[-1] + "/")
        lines.extend([f"Music: {t['title']} by {t['artist']}", f"{publisher['label']} — {publisher['url']}",
                      f"Licensed under {t['license']} — {license_url}", t["source"]])
        if t.get("credit_note"):
            lines.append(t["credit_note"])
        lines.append("")
    return "\n".join(lines)


def check(catalog):
    if (MUSIC / "CREDITS.txt").read_text() != release_credits(catalog):
        raise ValueError("Regenerate CREDITS.txt with the credits command")
    tracks = list(all_tracks(catalog))
    expected = {track["id"] + ".ogg" for track in tracks}
    actual = {p.name for p in AUDIO.glob("*.ogg")}
    if expected != actual:
        raise ValueError(f"Packaged files differ from catalog: {actual ^ expected}")
    for track in tracks:
        path = AUDIO / (track["id"] + ".ogg")
        loudness, peak, duration = check_master(path)
        if not 0 <= track.get("entry_seconds", 0) < duration - 1:
            raise ValueError(f"Entry point outside {path.name}")
        print(f"{path.name}: {duration:.2f}s, {loudness:.1f} LUFS, {peak:.1f} dBTP", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=("master", "check", "routes", "credits"))
    parser.add_argument("ids", nargs="*")
    parser.add_argument("--cache", type=Path, default=CACHE)
    args = parser.parse_args()
    library = load_catalog()
    if args.action == "check":
        check(library)
    elif args.action == "credits":
        print(release_credits(library), end="")
    elif args.action == "routes":
        pairs = {p["id"]: p for p in library["quest"]}
        for site in args.ids or sorted(library["routes"]):
            pair = pairs[library["routes"][site]]
            print(f"{site}\t{pair['exploration']['title']}\t{pair['battle']['title']}")
    else:
        tracks = {t["id"]: t for t in all_tracks(library)}
        for track_id in args.ids or tracks:
            master(tracks[track_id], args.cache)
