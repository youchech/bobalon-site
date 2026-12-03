"""Refresh videos.json from the public YouTube feed of @BobalonKids (no API key needed)."""
import json, re, sys, urllib.request, xml.etree.ElementTree as ET
from pathlib import Path

HANDLE = "BobalonKids"
OUT = Path(__file__).resolve().parent.parent / "videos.json"
UA = {"User-Agent": "Mozilla/5.0 (bobalon-site updater)", "Accept-Language": "en"}
NS = {"a": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015", "media": "http://search.yahoo.com/mrss/"}


def get(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read()


def channel_id():
    html = get(f"https://www.youtube.com/@{HANDLE}").decode("utf-8", "replace")
    m = re.search(r'"(?:externalId|channelId)":"(UC[\w-]{22})"', html) or re.search(r"channel/(UC[\w-]{22})", html)
    if not m:
        sys.exit("channel id not found")
    return m.group(1)


def feed(url):
    try:
        root = ET.fromstring(get(url))
    except Exception as e:  # a playlist feed can 404 while empty
        print("feed failed", url, e)
        return []
    out = []
    for e in root.findall("a:entry", NS):
        vid = e.findtext("yt:videoId", namespaces=NS)
        link = (e.find("a:link", NS).get("href") if e.find("a:link", NS) is not None else "") or ""
        out.append({"id": vid, "title": e.findtext("a:title", namespaces=NS) or "",
                    "published": e.findtext("a:published", namespaces=NS) or "", "short": "/shorts/" in link})
    return out


def main():
    cid = channel_id()
    rest = cid[2:]
    allv = feed(f"https://www.youtube.com/feeds/videos.xml?channel_id={cid}")
    shorts = {v["id"] for v in feed(f"https://www.youtube.com/feeds/videos.xml?playlist_id=UUSH{rest}")}
    for v in allv:
        v["short"] = v["short"] or v["id"] in shorts
    allv.sort(key=lambda v: v["published"], reverse=True)
    if not allv:
        print("feed empty; keeping existing videos.json")
        return
    old = json.loads(OUT.read_text()) if OUT.exists() else {}
    if old.get("videos") == allv:
        print("no change")
        return
    OUT.write_text(json.dumps({"channel_id": cid, "updated": allv[0]["published"], "videos": allv}, ensure_ascii=False, indent=2) + "\n")
    print("wrote", len(allv), "videos")


if __name__ == "__main__":
    main()
