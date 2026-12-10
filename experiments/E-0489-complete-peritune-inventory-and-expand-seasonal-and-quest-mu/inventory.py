"""Snapshot PeriTune's entire publisher catalog and cache remaining originals.

Network retrieval only; no paid services. The frozen publisher data lives in raw/.
Run from any directory: python3 inventory.py fetch|list
"""
import concurrent.futures
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys
import time
import urllib.request
from urllib.parse import urlsplit

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
RAW = HERE / "raw"
CACHE = Path.home() / "airaider-assets/v6/music-sources"
BASELINE = "8cc993173"


def slug(value):
    return re.sub(r"[^a-z0-9]+", "-", value.casefold()).strip("-")


def old_library():
    return json.loads(subprocess.check_output([
        "git", "show", BASELINE + ":v6/apps/game/music/library.json"], cwd=ROOT))


def tracks(library):
    return library["hold"] + library["victory"] + [
        p[k] for p in library["quest"] for k in ("exploration", "battle")]


def get(url, path):
    if path.is_file():
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(request, timeout=75) as response:
                data = response.read()
            pending = path.with_suffix(path.suffix + ".pending")
            pending.write_bytes(data)
            pending.replace(path)
            return
        except Exception:
            if attempt == 2:
                raise
            time.sleep(2 * (attempt + 1))


def available(version):
    files = version.get("files", {})
    for ext in ("mp3", "zip"):
        item = files.get(ext, {})
        if item.get("status") == "available" and item.get("url"):
            if item["url"].startswith("media/"):
                return item["sourceArchiveUrl"], "zip"
            return item["url"].replace("http://", "https://"), ext
    return None


def preferred(work):
    versions = work["versions"]
    instrumental = next((v for v in versions if re.search(
        r"(?:_inst(?:_|$)|offvocal)", v["fileName"], re.I)), None)
    # The publisher also uses _inst for melody-off versions of instrumental works.
    # Remove vocals only from a vocal work; keep the lead in an instrumental one.
    vocal = bool(set(work["tags"]) & {"vocals", "chorus"}) or bool(re.search(
        r"造語|ボーカル|歌もの|invented.language|vocal", json.dumps(work.get("description", {}), ensure_ascii=False), re.I))
    return (instrumental if vocal else None) or next((v for v in versions if v["id"] == "original"), versions[0])


def fetch(work):
    key = slug(work["title"]["en"])
    receipt_path = RAW / "fetch" / (key + ".json")
    if receipt_path.is_file():
        previous = json.loads(receipt_path.read_text())
        if not previous.get("error") and all(not v.get("error") for v in previous["versions"]):
            override = json.loads((HERE / "selection.json").read_text())["versions"].get(work["fileName"])
            if not override or any(v["fileName"] == next(
                    v["fileName"] for v in work["versions"] if v["id"] == override)
                    for v in previous["versions"]):
                return previous
    result = {"publisher_id": work["id"], "title": work["title"]["en"],
              "fileName": work["fileName"], "source": work["sourceUrl"],
              "published": work["publishedAt"], "versions": []}
    try:
        get(work["sourceUrl"], RAW / "pages" / (key + ".html"))
        original = next((v for v in work["versions"] if v["id"] == "original"), work["versions"][0])
        versions = {v["fileName"]: v for v in (original, preferred(work))}
        override = json.loads((HERE / "selection.json").read_text())["versions"].get(work["fileName"])
        if override:
            version = next(v for v in work["versions"] if v["id"] == override)
            versions[version["fileName"]] = version
        for version in versions.values():
            media = available(version)
            if not media:
                result["versions"].append({"fileName": version["fileName"], "error": "No available original"})
                continue
            url, ext = media
            track_id = "peritune-complete-" + slug(version["fileName"])
            path = CACHE / (track_id + "." + ext)
            get(url, path)
            data = path.read_bytes()
            if ext == "mp3" and not (data[:3] == b"ID3" or data[0] == 255):
                raise ValueError("Downloaded file is not MPEG audio: " + str(path))
            result["versions"].append({"fileName": version["fileName"], "id": track_id,
                                       "download": url, "ext": ext, "bytes": len(data),
                                       "source_sha256": hashlib.sha256(data).hexdigest()})
    except Exception as error:
        result["error"] = str(error)
    receipt_path.parent.mkdir(exist_ok=True)
    receipt_path.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")
    return result


def main():
    if sys.argv[1] == "snapshot":
        urls = {"index.html": "https://peritune.com/freematerial_list/",
                "catalog.json": "https://peritune.com/music-beta/catalog.json",
                "terms.html": "https://peritune.com/about/",
                "terms-update.html": "https://peritune.com/blog/2026/03/01/terms-update/"}
        for name, url in urls.items():
            get(url, RAW / name)
        (RAW / "snapshot.json").write_text(json.dumps({
            "recorded_utc": datetime.now(timezone.utc).isoformat(),
            "sources": [{"url": url, "sha256": hashlib.sha256((RAW / name).read_bytes()).hexdigest()}
                        for name, url in urls.items()]}, indent=2) + "\n")
        return
    catalog = json.loads((RAW / "catalog.json").read_text())
    used = {t["source"] for t in tracks(old_library()) if t["artist"] == "PeriTune"}
    remaining = [t for t in catalog["tracks"] if t["sourceUrl"] not in used]
    if sys.argv[1] == "list":
        for t in remaining:
            print(t["fileName"], t["publishedAt"], t["description"]["en"])
        return
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        results = []
        for result in pool.map(fetch, remaining):
            results.append(result)
            if len(results) % 10 == 0 or result.get("error"):
                print(len(results), "/", len(remaining), result["title"], result.get("error", "OK"), flush=True)
    (RAW / "downloads.json").write_text(json.dumps(results, ensure_ascii=False, indent=2) + "\n")
    print("COMPLETE", len(results), "works,", sum(bool(r.get("error")) for r in results), "errors", flush=True)


if __name__ == "__main__":
    main()
