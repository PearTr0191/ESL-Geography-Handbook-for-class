"""Download Commons audio for handbook headwords.

Selection:
- Multiword entries are skipped entirely (TTS is used for those, by project decision).
- Remaining entries try candidate files in accent-preference order
  (British, then US/General American, then Australian/other, then unknown).
  Each file gets one attempt; on 429 the next candidate is tried instead of
  retrying the same hot-linked file.
- Files are fetched via the Commons API (url + extmetadata for attribution),
  converted to mp3 with ffmpeg, stored under public/assets/audio/<slug>.mp3.
- Writes .scratch/audio/selection.json with per-term source metadata for credits.
- Writes .scratch/audio/failed.json with terms whose candidates all failed;
  those are picked up by tts-audio.py --include-gaps afterwards.
"""
import json
import re
import subprocess
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SCRATCH = ROOT / "atlas" / ".scratch" / "audio"
LESSONS = ROOT / "atlas" / "src" / "data" / "generated" / "lessons.json"
CANDIDATES = SCRATCH / "candidates.json"
SELECTION = SCRATCH / "selection.json"
FAILED = SCRATCH / "failed.json"
META_CACHE = SCRATCH / "meta.json"
AUDIO_DIR = ROOT / "atlas" / "public" / "assets" / "audio"
COMMONS_API = "https://commons.wikimedia.org/w/api.php"
UA = "AtlasHandbookAudio/1.0 (school project; Wikimedia policy-compliant crawler)"


def api_get(params, retries=4):
    params = dict(params)
    params["format"] = "json"
    params["formatversion"] = "2"
    url = COMMONS_API + "?" + urllib.parse.urlencode(params)
    for attempt in range(retries):
        req = urllib.request.Request(url, headers={"User-Agent": UA})
        try:
            with urllib.request.urlopen(req, timeout=60) as res:
                return json.loads(res.read().decode("utf-8"))
        except urllib.error.HTTPError as exc:
            if exc.code == 429 and attempt < retries - 1:
                time.sleep(10 * (attempt + 1))
                continue
            raise


def slugify(term):
    t = term.lower()
    t = t.replace("đ", "d").replace("Đ", "d")
    t = re.sub(r"[^a-z0-9]+", "-", t).strip("-")
    return t


UK_TOKENS = ["uk", "england", "rp", "ssb", "english", "london", "berkshire", "gloucestershire", "oxford", "cambridge"]
US_TOKENS = ["us", "ga", "general american", "california", "texas", "new jersey", "colorado", "carolin", "midwestern", "cot-caught", "american"]

def accent_tier(accent):
    a = (accent or "").lower()
    if a == "":
        return 4
    if any(tok in a for tok in UK_TOKENS):
        return 0
    if any(tok in a for tok in US_TOKENS):
        return 1
    if any(tok in a for tok in ("au", "queensland", "nz", "australian")):
        return 2
    return 3


def ordered_candidates(cands):
    return sorted(enumerate(cands), key=lambda ic: (accent_tier(ic[1]["accent"]), ic[0]))


def fetch_metadata(files):
    meta = json.loads(META_CACHE.read_text(encoding="utf-8")) if META_CACHE.exists() else {}
    missing = [f for f in files if f not in meta]
    for j in range(0, len(missing), 50):
        batch = missing[j:j + 50]
        data = api_get({
            "action": "query",
            "titles": "|".join("File:" + f for f in batch),
            "prop": "imageinfo",
            "iiprop": "url|extmetadata|size|mime",
        })
        norm = {n["from"].split(":", 1)[-1]: n["to"].split(":", 1)[-1] for n in data.get("query", {}).get("normalized", [])}
        requested_for_returned = {v: k for k, v in norm.items()}
        for page in data.get("query", {}).get("pages", []):
            title = page.get("title", "")
            if title.startswith("File:"):
                title = title[5:]
            key = requested_for_returned.get(title, title)
            ii = (page.get("imageinfo") or [{}])[0]
            ext = ii.get("extmetadata", {})
            meta[key] = {
                "url": ii.get("url"),
                "descriptionurl": ii.get("descriptionurl"),
                "mime": ii.get("mime"),
                "size": ii.get("size"),
                "license": (ext.get("LicenseShortName") or {}).get("value", ""),
                "license_url": (ext.get("LicenseUrl") or {}).get("value", ""),
                "artist": re.sub(r"<[^>]+>", "", (ext.get("Artist") or {}).get("value", "")).strip(),
            }
        print(f"metadata {min(j + 50, len(missing))}/{len(missing)}", flush=True)
        time.sleep(1.0)
    META_CACHE.write_text(json.dumps(meta, ensure_ascii=False), encoding="utf-8")
    return meta


def try_download(term, cand, meta, out_path):
    info = meta.get(cand["file"], {})
    src = info.get("url")
    if not src:
        print(f"  {term}: no metadata url for {cand['file']}")
        return False
    ext = Path(cand["file"]).suffix.lower() or ".ogg"
    tmp = AUDIO_DIR / f"_tmp_{slugify(term)}{ext}"
    for attempt in range(2):
        try:
            req = urllib.request.Request(src, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as res, open(tmp, "wb") as fh:
                fh.write(res.read())
            subprocess.run(
                ["ffmpeg", "-y", "-loglevel", "error", "-i", str(tmp), "-ac", "1",
                 "-c:a", "libmp3lame", "-q:a", "4", str(out_path)],
                check=True,
            )
            tmp.unlink(missing_ok=True)
            return {
                "file": f"assets/audio/{out_path.name}",
                "source": "commons",
                "accent": cand["accent"],
                "commonsFile": cand["file"],
                "descriptionurl": info.get("descriptionurl"),
                "license": info.get("license"),
                "licenseUrl": info.get("license_url"),
                "artist": info.get("artist"),
            }
        except urllib.error.HTTPError as exc:
            if exc.code == 429:
                wait = 15 * (attempt + 1)
                print(f"  429 {cand['file']}; sleeping {wait}s", flush=True)
                time.sleep(wait)
                continue
            print(f"  FAIL {term}: {exc}")
            return False
        except Exception as exc:
            print(f"  FAIL {term}: {exc}")
            return False
    return False


def main():
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    lessons = json.loads(LESSONS.read_text(encoding="utf-8"))
    terms = []
    seen = set()
    for lesson in lessons:
        for entry in lesson["entries"]:
            key = entry["term"].strip().lower()
            if key not in seen:
                seen.add(key)
                terms.append(entry["term"].strip())

    candidates = json.loads(CANDIDATES.read_text(encoding="utf-8"))
    single_words = [t for t in terms if " " not in t]
    with_candidates = [t for t in single_words if candidates.get(t, {}).get("candidates")]
    print(f"single-word terms with candidates: {len(with_candidates)}")

    all_files = sorted({c["file"] for t in with_candidates for c in candidates[t]["candidates"]})
    meta = fetch_metadata(all_files)

    selection = json.loads(SELECTION.read_text(encoding="utf-8")) if SELECTION.exists() else {}
    failed = []

    for term in single_words:
        slug = slugify(term)
        out = AUDIO_DIR / f"{slug}.mp3"
        if term in selection and out.exists():
            continue  # already fetched in a previous run
        cands = candidates.get(term, {}).get("candidates", [])
        if not cands:
            failed.append(term)
            continue
        done = False
        for _, cand in ordered_candidates(cands):
            time.sleep(1.0)
            result = try_download(term, cand, meta, out)
            if result:
                selection[term] = result
                SELECTION.write_text(json.dumps(selection, ensure_ascii=False, indent=1), encoding="utf-8")
                print(f"OK {term} -> {out.name} ({result['accent'] or 'unknown accent'})", flush=True)
                done = True
                break
        if not done:
            failed.append(term)

    FAILED.write_text(json.dumps(sorted(set(failed)), ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"commons-selected: {len(selection)}; failed: {len(failed)}")


if __name__ == "__main__":
    main()
