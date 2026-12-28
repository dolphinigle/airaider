"""Prepare full offline masters and check the packaged v6 music catalog."""
import argparse
import hashlib
import json
import math
from pathlib import Path
import re
import shutil
import statistics
import subprocess
import tempfile
import urllib.request
from urllib.parse import urlsplit
import zipfile

ROOT = Path(__file__).resolve().parents[3]
MUSIC = ROOT / "v6/apps/game/music"
AUDIO = MUSIC / "audio"
CATALOG = MUSIC / "library.json"
CACHE = Path.home() / "airaider-assets/v6/music-sources"
BATTLE_LUFS = -14
BACKGROUND_LUFS = -19
SEASONS = ("spring", "summer", "autumn", "winter")
STEMS = ("Acoustic_Guitar_Left", "Acoustic_Guitar_Right", "Lead_Guitar_A", "Lead_Guitar_B")
# Original performances in the same order as STEMS. See E-0444 for the approved excerpt.
QUARTET_SPRING = (1, .52, .46, 0)
CC_LICENSES = {
    "CC BY 3.0": "https://creativecommons.org/licenses/by/3.0/",
    "CC BY 4.0": "https://creativecommons.org/licenses/by/4.0/",
    "CC0 1.0": "https://creativecommons.org/publicdomain/zero/1.0/",
}
CUSTOM_LICENSES = {
    "MusMus free BGM terms": {
        "artist": "MusMus", "url": "https://musmus.main.jp/info.html",
        "hosts": {"musmus.main.jp"}, "download_hosts": {"musmus.main.jp"},
        "credit_names": ("musmus",),
    },
    "YouFulca free game-music terms": {
        "artist": "YouFulca", "url": "https://youfulca.com/kiyaku_jp/",
        "hosts": {"youfulca.com", "www.youfulca.com"},
        "download_hosts": {"youfulca.com", "www.youfulca.com", "wingless-seraph.net", "www.wingless-seraph.net"},
        "credit_names": ("youfulca", "ユーフルカ"),
    },
    # Works from March 2026 on. A paid game must keep the files from being taken out: ship them only in an encrypted package (FT-155).
    "PeriTune terms of use": {
        "artist": "PeriTune", "url": "https://peritune.com/about/",
        "hosts": {"peritune.com"}, "download_hosts": {"peritune.com"},
        "credit_names": ("peritune",), "since": (2026, 3), "distribution": "encrypted-game-only",
    },
}


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def all_tracks(catalog):
    # Several named-site scores can share one recording (D-1252).
    # Keep one master and credit, and reject inconsistent copies of its metadata.
    tracks = list(catalog["hold"]) + list(catalog["victory"])
    for pair in catalog["quest"]:
        tracks.extend((pair["exploration"], pair["battle"]))
    tracks.extend(catalog.get("raid", {}).values())
    seen = {}
    for track in tracks:
        if track["id"] in seen:
            if seen[track["id"]] != track:
                raise ValueError(f"Conflicting recording metadata: {track['id']}")
            continue
        seen[track["id"]] = track
        yield track


def applies(terms, source):
    """PeriTune's older works stay CC BY; its own terms cover the works dated from "since" on."""
    if "since" not in terms:
        return True
    dated = re.search(r"/(\d{4})/(\d{2})/", source)
    return bool(dated) and (int(dated[1]), int(dated[2])) >= terms["since"]


def recording_license(track, publisher):
    """Keep exact publisher grants separate from the reusable CC recordings."""
    name = track["license"]
    source_host = urlsplit(track["source"]).hostname
    download_host = urlsplit(track["download"]).hostname
    if name in CC_LICENSES:
        if "license_url" in track and track["license_url"] != CC_LICENSES[name]:
            raise ValueError(f"CC license_url mismatch for {track['id']}")
        if any((source_host in terms["hosts"] or download_host in terms["download_hosts"])
               and applies(terms, track["source"]) for terms in CUSTOM_LICENSES.values()):
            raise ValueError(f"Use the publisher's game-only terms for {track['id']}")
        return CC_LICENSES[name]
    terms = CUSTOM_LICENSES.get(name)
    if terms is None:
        raise ValueError(f"Add terms and credit handling for {name}")
    distribution = terms.get("distribution", "game-only")
    if track.get("license_url") != terms["url"] or track.get("distribution") != distribution:
        raise ValueError(f"Exact license_url and {distribution} distribution required for {track['id']}")
    if (track["artist"] != terms["artist"] or source_host not in terms["hosts"]
            or download_host not in terms["download_hosts"] or not applies(terms, track["source"])
            or urlsplit(publisher["url"]).hostname not in terms["hosts"]
            or not any(label in publisher["label"].casefold() for label in terms["credit_names"])):
        raise ValueError(f"Custom license publisher/source mismatch for {track['id']}")
    return terms["url"]


def master_directory(track, output=None):
    """A game-only master needs a deliberate destination outside the code checkout."""
    if track["license"] in CUSTOM_LICENSES or track.get("distribution") == "game-only":
        if output is None:
            raise ValueError(f"Game-only music requires an explicit private --output: {track['id']}")
        resolved = Path(output).resolve()
        if resolved == ROOT.resolve() or ROOT.resolve() in resolved.parents:
            raise ValueError(f"Game-only output must be outside the code checkout: {resolved}")
    return AUDIO if output is None else Path(output)


def validate_catalog(catalog):
    for pool in (catalog["hold"], catalog["victory"]):
        if len({t["id"] for t in pool}) != len(pool):
            raise ValueError("Duplicate recording within playlist")
    tracks = list(all_tracks(catalog))
    if len({t["id"] for t in tracks}) != len(tracks):
        raise ValueError("Duplicate recording id")
    for key in ("download", "source_sha256"):
        if len({(t[key], t.get("archive_member")) for t in tracks}) != len(tracks):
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
        recording_license(t, catalog["credits"][t["artist"]])
        if "stem_mix" in t and (t["id"], t["stem_mix"]) != ("guitar-quartet", "spring"):
            raise ValueError("A new stem mix needs its own recipe")
        if "source_start_seconds" in t and not (math.isfinite(t["source_start_seconds"]) and t["source_start_seconds"] >= 0):
            raise ValueError(f"Invalid source trim for {t['id']}")
        if "fade_out_seconds" in t and not ("clip_seconds" in t and 0 < t["fade_out_seconds"] < t["clip_seconds"]):
            raise ValueError(f"A fade-out needs a longer clip_seconds: {t['id']}")
    if not catalog["victory"]:
        raise ValueError("Missing victory music")
    for cue in catalog["victory"]:
        if not 0 < cue["loop_start_seconds"] < cue["clip_seconds"]:
            raise ValueError(f"Invalid victory refrain for {cue['id']}")
    counts = {s: 0 for s in SEASONS}
    for t in catalog["hold"]:
        season, = t["seasons"]
        counts[season] += 1
    if not all(counts.values()):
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
    if len(pairs) != len(catalog["quest"]):
        raise ValueError("Duplicate quest pair ID")
    for terrain in terrains:
        if sum(t == terrain for t in pairs.values()) < 10:
            raise ValueError(f"Expected at least ten quest pairs for {terrain}")
    for pair in catalog["quest"]:
        if pair["exploration"]["id"] == pair["battle"]["id"]:
            raise ValueError(f"Exploration and battle must differ: {pair['id']}")
    if {routes[s] for s in sites} != set(pairs):
        raise ValueError("Every quest pair must be assigned to a named site")
    for site, pair_id in routes.items():
        if site.split("/")[0] != pairs[pair_id]:
            raise ValueError(f"Wrong terrain: {site} -> {pair_id}")
    raiders = {re.sub(r"[^a-z0-9]+", "-", f["name"].lower()) for f in json.loads(
        (ROOT / "v5/src/engine/data/foes.json").read_text())["types"]}
    raids = catalog.get("raid", {})
    if not set(raids) <= raiders:
        raise ValueError(f"Unknown raiders: {set(raids) - raiders}")
    return catalog


def load_catalog():
    return validate_catalog(json.loads(CATALOG.read_text()))


def get_source(track, cache):
    cache.mkdir(parents=True, exist_ok=True)
    suffix = Path(urlsplit(track["download"]).path).suffix.lower()
    ext = ".zip" if track.get("stem_mix") or track.get("archive_member") else (
        suffix if suffix in {".wav", ".ogg", ".oga"} else ".mp3")
    path = cache / (track["id"] + ext)
    if not path.is_file():
        # Buckley's library serves downloads to identified clients.
        host = urlsplit(track["download"]).hostname
        agent = "Airaider-Music-Authoring/1.0" if host in {"scottbuckley.com.au", "www.scottbuckley.com.au"} else "Mozilla/5.0"
        request = urllib.request.Request(track["download"], headers={
            "User-Agent": agent, "Referer": track["source"]})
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


def master(track, cache, *, battle=False, output=None):
    audio = master_directory(track, output)
    source = get_source(track, cache)
    audio.mkdir(parents=True, exist_ok=True)
    output = audio / (track["id"] + ".ogg")
    with tempfile.TemporaryDirectory(dir=audio) as tmp:
        temp = Path(tmp)
        original = source
        if track.get("stem_mix"):
            original = quartet_source(source, temp)
        elif "archive_member" in track:
            with zipfile.ZipFile(source) as archive:
                original = temp / ("recording" + Path(track["archive_member"]).suffix)
                with archive.open(track["archive_member"]) as src, original.open("wb") as dst:
                    shutil.copyfileobj(src, dst)
        if "source_start_seconds" in track:
            trimmed = temp / "after-count-in.wav"
            ffmpeg(["-i", str(original), "-ss", str(track["source_start_seconds"]),
                    "-c:a", "pcm_f32le", str(trimmed)])
            original = trimmed
        if "loop_start_seconds" in track and "clip_seconds" in track:
            # A victory cue is levelled on the part that plays, not the whole source piece.
            cut = temp / "victory-cut.wav"
            ffmpeg(["-i", str(original), "-t", str(track["clip_seconds"]), "-c:a", "pcm_f32le", str(cut)])
            original = cut
        target = target_loudness(track, battle)
        if battle:
            # Two-pass R128 retains linear gain when the peaks and range permit it.
            # Wider battle recordings need a tighter range to carry under repeated hits.
            preset = f"loudnorm=I={target}:LRA=7:TP=-2"
            report = ffmpeg(["-i", str(original), "-af", preset + ":print_format=json", "-f", "null", "-"])
            stats = json.loads(report[report.rindex("{"):report.rindex("}") + 1])
            adjustment = (preset + f":measured_I={stats['input_i']}:measured_TP={stats['input_tp']}"
                          f":measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}"
                          f":offset={stats['target_offset']}")
        else:
            loudness, peak, _ = levels(original)
            # Preserve dynamics, limiting only when transient peaks prevent a level within tolerance.
            gain = min(target - loudness, -2 - peak)
            adjustment = f"volume={gain:.4f}dB"
            if loudness + gain < target - 2.7:
                adjustment = f"volume={target - loudness:.4f}dB,alimiter=limit=0.794328:level=0:latency=1"
        if "fade_out_seconds" in track:
            # A cue cut from a longer piece ends on a fade instead of a hard stop (D-1103 point 1840).
            fade = track["fade_out_seconds"]
            adjustment = f"afade=t=out:st={track['clip_seconds'] - fade:.4f}:d={fade}," + adjustment
        trim = ["-t", str(track["clip_seconds"])] if "clip_seconds" in track else []
        recording_name = track.get("archive_member", urlsplit(track["download"]).path)
        if trim or Path(recording_name).suffix.lower() in {".ogg", ".oga"}:
            # Some source Ogg pages have discontinuous timestamps. Count decoded samples.
            adjustment += ",asetpts=N/SR/TB"
        pending = temp / output.name
        for attempt in range(2):
            ffmpeg(["-i", str(original), *trim, "-map", "0:a:0", "-map_metadata", "-1",
                    "-af", adjustment, "-ar", "48000", "-ac", "2",
                    "-c:a", "libvorbis", "-q:a", "5.5", "-metadata", f"title={track['title']}",
                    "-metadata", f"artist={track['artist']}", "-metadata", f"license={track['license']}",
                    str(pending)])
            measured = levels(pending, verify_format=True)
            if attempt == 0 and measured[1] > -0.9:
                # Vorbis reconstruction can overshoot the source peak. Correct from the original.
                adjustment += f",volume={-1.6 - measured[1]:.4f}dB"
                continue
            validate_master(pending, measured, target, track.get("clip_seconds"))
            break
        pending.replace(output)
        print(output.name, flush=True)
        return measured


def target_loudness(track, battle):
    if "loop_start_seconds" in track:
        return -16
    return BATTLE_LUFS if battle else BACKGROUND_LUFS


def validate_master(path, measured, target, clip_seconds=None):
    loudness, peak, duration = measured
    duration_ok = duration >= 30 if clip_seconds is None else abs(duration - clip_seconds) <= 0.03
    if not all(map(math.isfinite, (loudness, peak, duration))) or abs(loudness - target) > 3 or peak > -0.9 or not duration_ok:
        raise ValueError(f"{path.name}: {duration:.2f}s, {loudness} LUFS, {peak} dBTP")
    return loudness, peak, duration


def check_master(path, target=BACKGROUND_LUFS, clip_seconds=None):
    return validate_master(path, levels(path, verify_format=True), target, clip_seconds)


def check_battle_entry(path, entry):
    # A fight often ends before the quiet introduction of an otherwise loud track.
    log = ffmpeg(["-ss", str(entry), "-i", str(path), "-t", "15", "-af", "ebur128", "-f", "null", "-"])
    windows = [float(s) for s in re.findall(r"\bt:\s*[\d.]+\s+TARGET:.*?\bS:\s*(\S+)", log)]
    full = windows[29:]  # first complete three-second short-term loudness window
    if len(full) < 120:
        raise ValueError(f"{path.name}: entry at {entry}s needs 15 seconds of music")
    sustained = statistics.median(full)
    if full[0] < -19 or sustained < -18:
        raise ValueError(f"{path.name}: quiet battle entry at {entry}s "
                         f"(first 3s {full[0]:.1f}, median {sustained:.1f} LUFS)")


def release_credits(catalog):
    lines = ["Airaider soundtrack", "",
             "Airaider adjusted the recording levels and encoded the music in Ogg Vorbis.",
             "The spring Guitar Quartet also rebalances the original guitar stems.", ""]
    for t in sorted(all_tracks(catalog), key=lambda t: (t["artist"], t["title"])):
        publisher = catalog["credits"][t["artist"]]
        license_url = recording_license(t, publisher)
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
    battles = {pair["battle"]["id"] for pair in catalog["quest"]} | {t["id"] for t in catalog.get("raid", {}).values()}
    for track in tracks:
        path = AUDIO / (track["id"] + ".ogg")
        loudness, peak, duration = check_master(path, target_loudness(track, track["id"] in battles), track.get("clip_seconds"))
        if not 0 <= track.get("entry_seconds", 0) < duration - 1:
            raise ValueError(f"Entry point outside {path.name}")
        if track["id"] in battles:
            check_battle_entry(path, track.get("entry_seconds", 0))
        print(f"{path.name}: {duration:.2f}s, {loudness:.1f} LUFS, {peak:.1f} dBTP", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=("master", "check", "routes", "credits"))
    parser.add_argument("ids", nargs="*")
    parser.add_argument("--cache", type=Path, default=CACHE)
    parser.add_argument("--output", type=Path, help="Audio directory; game-only licenses require explicit private output outside the code checkout")
    args = parser.parse_intermixed_args()
    if args.output is not None:
        AUDIO = args.output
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
        battles = {pair["battle"]["id"] for pair in library["quest"]} | {t["id"] for t in library.get("raid", {}).values()}
        for track_id in args.ids or tracks:
            master(tracks[track_id], args.cache, battle=track_id in battles, output=args.output)
