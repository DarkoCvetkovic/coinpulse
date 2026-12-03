"""Refresh publisher metadata, retaining the last snapshot of an unavailable feed."""
import json
import sys
import re
from html import unescape
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
from xml.etree import ElementTree as ET

target = Path(__file__).resolve().parents[1] / "src/assets/news.json"
sources = {
    "Ethereum Foundation": ("blog.ethereum.org", "/feed.xml"),
    "Bitcoin Optech": ("bitcoinops.org", "/feed.xml"),
    "Bitcoin Core": ("bitcoincore.org", "/en/rss.xml"),
}
atom = "{http://www.w3.org/2005/Atom}"


def fetch(name, host, path):
    req = Request("https://" + host + path, headers={"User-Agent": "Crypto Price Trail news index/1.0"})
    with urlopen(req, timeout=20) as response:
        root = ET.fromstring(response.read(12_000_000))
    rows = {}
    for item in root.findall("channel/item") + root.findall(atom + "entry"):
        if item.tag.startswith(atom):
            link = item.find(atom + "link[@rel='alternate']")
            if link is None:
                continue
            url = link.get("href", "")
            if name == "Bitcoin Optech" and not urlsplit(url).path.startswith("/en/newsletters/"):
                continue
            date = datetime.fromisoformat(item.findtext(atom + "published"))
            title = item.findtext(atom + "title")
            description = item.findtext(atom + "summary") or item.findtext(atom + "content", "")
        else:
            url = item.findtext("link", "")
            date = parsedate_to_datetime(item.findtext("pubDate"))
            title = item.findtext("title")
            description = item.findtext("description", "")
        if title and urlsplit(url).scheme == "https" and urlsplit(url).netloc == host:
            rows[url] = dict(source=name, url=url, title=title.strip(),
                             date=date.astimezone(timezone.utc).date().isoformat())
            if name in ("Ethereum Foundation", "Bitcoin Optech"):
                plain = " ".join(unescape(re.sub(r"<[^>]+>", " ", description)).split())
                if plain:
                    rows[url]["excerpt"] = plain[:240].rsplit(" ", 1)[0] + "…"
    if not rows:
        raise ValueError("No eligible publications")
    return sorted(rows.values(), key=lambda row: row["date"], reverse=True)[:6]


def main():
    previous = json.loads(target.read_text(encoding="utf-8")) if target.exists() else []
    rows = []
    for name, (host, path) in sources.items():
        try:
            rows.extend(fetch(name, host, path))
        except (OSError, ValueError, TypeError, ET.ParseError) as error:
            print(f"{name}: {error}", file=sys.stderr)
            rows.extend(row for row in previous if row["source"] == name)
    if not rows:
        sys.exit("No news available")
    target.write_text(json.dumps(sorted(rows, key=lambda row: row["date"], reverse=True),
                                 ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
