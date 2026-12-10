"""Cross-check the publisher's search catalog against all 24 legacy archive pages."""
from concurrent.futures import ThreadPoolExecutor
import json
import re

from bs4 import BeautifulSoup

from inventory import RAW, get


def page(number):
    path = RAW / f"category-{number}.html"
    url = "https://peritune.com/blog/category/music-material/"
    if number > 1:
        url += f"page/{number}/"
    get(url, path)
    soup = BeautifulSoup(path.read_text(), "html.parser")
    return [{"title": a.get_text(" ", strip=True), "source": a["href"]}
            for a in soup.select("h3 a[href]") if re.search(r"/blog/\d{4}/\d{2}/\d{2}/", a["href"])]


def main():
    with ThreadPoolExecutor(max_workers=4) as pool:
        pages = list(pool.map(page, range(1, 25)))
    posts = {p["source"]: p for rows in pages for p in rows}
    catalog = json.loads((RAW / "catalog.json").read_text())
    known = {t["sourceUrl"] for t in catalog["tracks"]}
    result = {"category_posts": len(posts), "search_catalog_works": len(known),
              "category_only": [p for k, p in posts.items() if k not in known],
              "search_only": sorted(known - set(posts))}
    (RAW / "archive-reconciliation.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
