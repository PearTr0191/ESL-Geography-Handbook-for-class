"""Match handbook headwords to Wikimedia Commons audio via Wiktionary.

Reads atlas/src/data/generated/lessons.json, fetches wikitext for every unique
headword from the English Wiktionary, and writes .scratch/audio/candidates.json
with the audio candidates found per term. Read-only against the network; no
files are downloaded at this stage.

English Wiktionary keeps common nouns at lowercase titles, so each term is
looked up both as written and with a lowercased first letter. Only the
`== English ==` section of a page is scanned for audio.
"""
import json
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
LESSONS = ROOT / "atlas" / "src" / "data" / "generated" / "lessons.json"
OUT = ROOT / "atlas" / ".scratch" / "audio" / "candidates.json"
CACHE = Path(__file__).resolve().parent.parent / ".scratch" / "audio" / "pages.json"
API = "https://en.wiktionary.org/w/api.php"
UA = "AtlasHandbookAudio/1.0 (school project; Wikimedia policy-compliant crawler)"

CACHE.parent.mkdir(parents=True, exist_ok=True)

def api_get(params, retries=5):
    params = dict(params)
    params["format"] = "json"
    params["formatversion"] = "2"
    url = API + "?" + urllib.parse.urlencode(params)
    for attempt in range(retries):
        req = urllib.request.Request(url, headers={"User-Agent": UA})
        try:
            with urllib.request.urlopen(req, timeout=60) as res:
                return json.loads(res.read().decode("utf-8"))
        except urllib.error.HTTPError as exc:
            if exc.code == 429 and attempt < retries - 1:
                wait = 15 * (attempt + 1)
                print(f"429 rate-limited; sleeping {wait}s", flush=True)
                time.sleep(wait)
                continue
            raise


def fetch_titles(titles):
    """Fetch pages for titles; returns {requested_title_lower: page dict}."""
    data = api_get({
        "action": "query",
        "prop": "revisions",
        "rvprop": "content",
        "rvslots": "main",
        "redirects": "1",
        "titles": "|".join(titles),
    })
    title_map = {}
    for key in ("normalized", "redirects"):
        for item in data.get("query", {}).get(key, []):
            title_map[item["from"]] = item["to"]
    pages = {}
    for page in data.get("query", {}).get("pages", []):
        title = page.get("title")
        missing = page.get("missing", False)
        wikitext = ""
        revs = page.get("revisions") or []
        if revs:
            wikitext = revs[0].get("slots", {}).get("main", {}).get("content", "")
        pages[title if title else ""] = {
            "title": title,
            "missing": missing,
            "wikitext": wikitext,
        }
    resolved = {}
    for title in titles:
        key = title
        seen = set()
        while key in title_map and key not in seen:
            seen.add(key)
            key = title_map[key]
        resolved[title] = pages.get(key, {"title": None, "missing": True, "wikitext": ""})
    return resolved


def english_section(wikitext):
    match = re.search(r"^==\s*English\s*==\s*$", wikitext, re.MULTILINE)
    if not match:
        return ""
    rest = wikitext[match.end():]
    end = re.search(r"^==[^=]", rest, re.MULTILINE)
    return rest[: end.start()] if end else rest


def main():
    lessons = json.loads(LESSONS.read_text(encoding="utf-8"))
    terms = []
    seen = set()
    for lesson in lessons:
        for entry in lesson["entries"]:
            t = entry["term"].strip()
            key = t.lower()
            if key not in seen:
                seen.add(key)
                terms.append(t)
    print(f"unique headwords: {len(terms)}")

    cache = {}
    if CACHE.exists():
        cache = json.loads(CACHE.read_text(encoding="utf-8"))
        print(f"resumed with {len(cache)} cached titles")

    wanted = []
    seen_wanted = set()
    for t in terms:
        for cand in (t, t[0].lower() + t[1:]):
            if cand not in seen_wanted:
                seen_wanted.add(cand)
                wanted.append(cand)
    missing = [t for t in wanted if t not in cache]
    for i in range(0, len(missing), 50):
        batch = missing[i:i + 50]
        got = fetch_titles(batch)
        cache.update(got)
        CACHE.write_text(json.dumps(cache, ensure_ascii=False), encoding="utf-8")
        print(f"fetched {len(cache)}/{len(wanted)} titles", flush=True)
        time.sleep(1.0)

    audio_re = re.compile(r"\{\{\s*(?:audio|audio2|listen)\s*\|([^{}]*)\}\}", re.IGNORECASE)
    file_re = re.compile(r"([^|]+?\.(?:ogg|oga|mp3|wav|flac|opus))", re.IGNORECASE)

    report = {}
    for term in terms:
        lower_first = term[0].lower() + term[1:]
        candidates = []
        page_used = None
        for key in (lower_first, term):
            rec = cache.get(key)
            if not rec or rec.get("missing"):
                continue
            section = english_section(rec["wikitext"])
            if not section:
                continue
            for m in audio_re.finditer(section):
                parts = [p.strip() for p in m.group(1).split("|")]
                filename = None
                accent = ""
                for p in parts:
                    fm = file_re.match(p)
                    if fm:
                        filename = fm.group(1).strip()
                    if p.lower().startswith(("a=", "acc=")):
                        accent = p.split("=", 1)[1].strip()
                if filename:
                    candidates.append({"file": filename, "accent": accent})
            if candidates:
                page_used = rec["title"]
                break
        # de-duplicate while preserving order
        seen_files = set()
        unique = []
        for c in candidates:
            if c["file"] not in seen_files:
                seen_files.add(c["file"])
                unique.append(c)
        report[term] = {"status": "ok" if unique else "no-audio", "candidates": unique, "page": page_used}

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(report, ensure_ascii=False, indent=1), encoding="utf-8")
    ok = sum(1 for v in report.values() if v["status"] == "ok")
    no = sum(1 for v in report.values() if v["status"] == "no-audio")
    print(f"terms with audio: {ok}/{len(terms)}")
    print(f"no audio: {no}")

if __name__ == "__main__":
    main()
