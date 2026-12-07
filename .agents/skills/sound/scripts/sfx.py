#!/usr/bin/env python3
"""Search Freesound and download HQ MP3 previews using the Python standard library.

Uses the shell's HTTP_PROXY / HTTPS_PROXY settings.

  sfx.py freesound "<query>" [--license cc0|by|any] [--sort relevance|downloads|rating|short] [-n N] [-p PAGE] [--pages K]
                                       relevance (default) is re-ranked by downloads across K pages
  sfx.py get <out_dir> <key>...        keys: fs:<id>
"""
import argparse
import html
import json
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) sfx-sources"}
CACHE = Path.home() / ".cache" / "sfx-sources"
INDEX = CACHE / "index.json"  # search results, so `get` knows title + download url
FS_LICENSE = {
    "cc0": '"Creative Commons 0"',
    "by": '("Attribution" OR "Creative Commons 0")',
    "any": None,
}
FS_LIC_SHORT = {
    "Creative Commons 0": "CC0",
    "Attribution": "BY",
    "Attribution NonCommercial": "BY-NC",
    "Sampling+": "Sampling+",
}
FS_SORT = {
    "downloads": "Downloads (most first)",
    "rating": "Rating (highest first)",
    "relevance": "Automatic by relevance",
    "short": "Duration (shortest first)",
}


def fetch(url, timeout=60, tries=3):
    for n in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=timeout) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code in (400, 401, 403, 404) or n == tries - 1:
                raise OSError(f"HTTP {e.code}: {e.reason}") from e
            time.sleep(1 + n)
        except Exception as e:
            if n == tries - 1:
                raise e if isinstance(e, OSError) else OSError(repr(e))
            time.sleep(1 + n)


def load_index():
    try:
        return json.loads(INDEX.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}


def save_index(rows):
    CACHE.mkdir(parents=True, exist_ok=True)
    idx = load_index()
    idx.update({r["key"]: r for r in rows})
    INDEX.write_text(json.dumps(idx, ensure_ascii=False, indent=2), encoding="utf-8")


def show(rows, a, lic=False, hint=""):
    save_index(rows)
    for r in rows:
        cols = (
            [r["key"], r["title"], r["dur"]]
            + ([r["stats"]] if "stats" in r else [])
            + ([r["license"]] if lic else [])
            + ([r["desc"]] if r.get("desc") else [])
            + [r["page_url"]]
            + ([r["preview"]] if a.urls else [])
        )
        print("\t".join(cols))
    if not rows:
        print("(none)" + hint)


def freesound(a):
    # Pull several relevance pages and rank them by downloads, since sorting by downloads
    # server-side lets globally popular but off-topic sounds (gunshots, ambiences) win on a loose tag match.
    q = {"q": a.query, "s": FS_SORT[a.sort]}
    if FS_LICENSE[a.license]:
        q["f"] = "license:" + FS_LICENSE[a.license]
    pages = range(a.page, a.page + a.pages)
    with ThreadPoolExecutor(len(pages)) as ex:
        htmls = list(
            ex.map(
                lambda n: fetch(
                    "https://freesound.org/search/?" + urllib.parse.urlencode({**q, "page": n})
                ).decode("utf-8", errors="replace"),
                pages,
            )
        )
    rows = []
    for blk in (b for h in htmls for b in h.split('class="bw-search__result"')[1:]):
        g = lambda k: (re.search(rf'data-{k}="([^"]*)"', blk) or [None, ""])[1]
        lic = re.search(r'title="License: ([^"]+)"', blk)
        rt = re.search(r'aria-label="Average rating of ([\d.]+)"', blk)
        rn = re.search(r'bw-rating__count[^>]*>\((\d+)\)', blk)
        desc = re.search(r'<div class="max-h-60px[^"]*"[^>]*>\s*(.*?)\s*</div>', blk, re.S)
        sid, user, dl = g("sound-id"), html.unescape(g("username")), int(g("num-downloads") or 0)
        mp3_url = g("mp3").replace("-lq.mp3", "-hq.mp3")
        rows.append(
            {
                "key": f"fs:{sid}",
                "title": html.unescape(g("title")),
                "dur": f"{float(g('duration') or 0):.1f}s",
                "author": user,
                "license": FS_LIC_SHORT.get(lic.group(1), lic.group(1)) if lic else "?",
                "page_url": f"https://freesound.org/people/{urllib.parse.quote(user, safe='')}/sounds/{sid}/",
                "preview": mp3_url,
                "url": mp3_url,
                "downloads": dl,
                "stats": f"↓{dl} ★{rt[1]}({rn[1]})" if rt and rn else f"↓{dl} ★-",
                # the uploader's own words (mic, source, processing) are the closest thing to hearing it
                "desc": html.unescape(re.sub(r"<[^>]+>|\s+", " ", desc[1])).strip()[:90] if desc else "",
            }
        )
    if a.sort == "relevance":
        rows.sort(key=lambda r: -r["downloads"])
    show(rows[: a.n], a, lic=a.license != "cc0")


def get(a):
    out = Path(a.out_dir)
    out.mkdir(parents=True, exist_ok=True)
    idx = load_index()

    def one(key):
        src, sep, ref = key.partition(":")
        if src != "fs" or not sep:
            return key, None, "unsupported key — only fs: keys are supported"
        r = idx.get(key)
        if not r:
            return key, None, "unknown key — search first"
        slug = re.sub(r"[^\w]+", "-", r["title"]).strip("-")[:40]
        ext = Path(urllib.parse.urlparse(r["url"]).path).suffix or ".mp3"
        dst = out / f"{src}_{ref}{'_' + slug if slug else ''}{ext}"
        if not dst.exists():
            tmp = dst.with_suffix(dst.suffix + ".part")
            tmp.write_bytes(fetch(r["url"], timeout=300))
            tmp.replace(dst)
        lic = r.get("license", "CC0")
        return key, dst, f"credit {r.get('author', '?')}" if lic != "CC0" else None

    def safe(key):
        try:
            return one(key)
        except Exception as e:  # one bad file shouldn't sink the batch
            return key, None, repr(e)

    # Freesound caps ~80 KB/s per connection, so parallelism is the only speed lever.
    failed = False
    with ThreadPoolExecutor(6) as ex:
        for key, dst, note in ex.map(safe, a.keys):
            failed = failed or dst is None
            print(f"FAIL {key}: {note}" if not dst else f"{dst.name}  [{note}]" if note else dst.name)
    return 1 if failed else 0


def main():
    # Ensure UTF-8 output on Windows consoles
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sp = ap.add_subparsers(dest="cmd", required=True)
    f = sp.add_parser("freesound")
    f.add_argument("query")
    f.add_argument("--license", choices=FS_LICENSE, default="any")
    f.add_argument("--sort", choices=FS_SORT, default="relevance")
    f.add_argument("-n", type=int, default=8)
    f.add_argument("--urls", action="store_true", help="also show MP3 preview links alongside sound page links")
    f.add_argument("-p", "--page", type=int, default=1)
    f.add_argument("--pages", type=int, default=3, help="relevance pages (15 each) to rank by downloads")
    f.set_defaults(fn=freesound)
    g = sp.add_parser("get")
    g.add_argument("out_dir")
    g.add_argument("keys", nargs="+")
    g.set_defaults(fn=get)
    a = ap.parse_args()
    try:
        return a.fn(a)
    except OSError as e:
        hint = " — check HTTP_PROXY / HTTPS_PROXY or network access to freesound.org" if a.cmd == "freesound" else ""
        sys.exit(f"network error: {getattr(e, 'reason', e)}{hint}")


if __name__ == "__main__":
    sys.exit(main())
