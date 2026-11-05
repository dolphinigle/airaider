"""Collect public reference headings/tables for the E-0082 coverage audit.

Run from the repo root: python3 experiments/E-0082-*/collect.py
Requires beautifulsoup4. Raw fetched text is ignored by git.
"""
from pathlib import Path
from urllib.request import Request, urlopen
from bs4 import BeautifulSoup
import json

ROOT = Path(__file__).parent
PAGES = {
    "quests": "https://rimworldwiki.com/wiki/Quests",
    "events": "https://rimworldwiki.com/wiki/Events",
    "incidental": "https://rimworldwiki.com/wiki/Events/Incidental",
    "anomaly": "https://rimworldwiki.com/wiki/Events/Anomaly",
    "odyssey": "https://rimworldwiki.com/wiki/Events/Odyssey",
    "relic": "https://rimworldwiki.com/wiki/Relic",
    "disease": "https://rimworldwiki.com/wiki/Disease",
    "conditions": "https://rimworldwiki.com/wiki/Condition_causer",
    "endings": "https://rimworldwiki.com/wiki/Endings",
    "storytellers": "https://rimworldwiki.com/wiki/AI_Storytellers",
}

if __name__ == "__main__":
    out = ROOT / "raw"
    out.mkdir(exist_ok=True)
    for key, url in PAGES.items():
        request = Request(url, headers={"User-Agent": "airaider-design-research/1.0"})
        with urlopen(request, timeout=30) as response:
            soup = BeautifulSoup(response.read(), "html.parser")
        body = soup.select_one(".mw-parser-output") or soup
        (out / f"{key}.txt").write_text(body.get_text("\n", strip=True))
        headings = [h.get_text(" ", strip=True).replace("[ edit ]", "").strip()
                    for h in body.select("h2, h3, h4")]
        tables = [[[c.get_text(" ", strip=True) for c in row.select("th, td")]
                   for row in table.select("tr")]
                  for table in body.select("table.wikitable")]
        (out / f"{key}.json").write_text(json.dumps({"url": url, "headings": headings,
                                                    "tables": tables}, indent=2))
        print(key, json.dumps(headings))
