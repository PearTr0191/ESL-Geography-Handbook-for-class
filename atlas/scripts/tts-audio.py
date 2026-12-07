"""Generate missing handbook pronunciations as TTS (Microsoft neural voices
via edge-tts), one short clip per phrase.

Selection:
- All unique multiword headwords (by project decision).
- Plus, with --include-gaps, any single-word headword that has no Commons
  download on disk yet (run this after fetch-commons-audio.py).
- With --all, every unique headword is synthesized, overwriting whatever is
  on disk; used to unify all pronunciations on one voice.

Output: public/assets/audio/<slug>.mp3 plus .scratch/audio/tts-selection.json
"""
import asyncio
import json
import re
import subprocess
import sys
import time
import unicodedata
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parents[2]
SCRATCH = ROOT / "atlas" / ".scratch" / "audio"
LESSONS = ROOT / "atlas" / "src" / "data" / "generated" / "lessons.json"
AUDIO_DIR = ROOT / "atlas" / "public" / "assets" / "audio"
SELECTION = SCRATCH / "tts-selection.json"
COMMONS_SELECTION = SCRATCH / "selection.json"
TTS_VOICE = "en-GB-SoniaNeural"
TTS_RATE = "-10%"


def slugify(term):
    t = term.lower()
    t = t.replace("đ", "d").replace("Đ", "d")
    t = re.sub(r"[^a-z0-9]+", "-", t).strip("-")
    return t


def pick_targets(include_gaps=False, include_all=False):
    lessons = json.loads(LESSONS.read_text(encoding="utf-8"))
    terms = []
    seen = set()
    for lesson in lessons:
        for entry in lesson["entries"]:
            key = entry["term"].strip().lower()
            if key not in seen:
                seen.add(key)
                terms.append(entry["term"].strip())
    if include_all:
        return terms
    commons = {}
    if COMMONS_SELECTION.exists():
        commons = json.loads(COMMONS_SELECTION.read_text(encoding="utf-8"))
    targets = []
    for term in terms:
        if " " in term:
            targets.append(term)
        elif include_gaps:
            out = AUDIO_DIR / f"{slugify(term)}.mp3"
            if term not in commons or not out.exists():
                targets.append(term)
    return targets


async def synth_one(term):
    comm = edge_tts.Communicate(term, TTS_VOICE, rate=TTS_RATE)
    audio = bytearray()
    async for chunk in comm.stream():
        if chunk["type"] == "audio":
            audio.extend(chunk["data"])
    return bytes(audio)


async def main():
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    include_gaps = "--include-gaps" in sys.argv
    include_all = "--all" in sys.argv
    targets = pick_targets(include_gaps, include_all)
    label = "including commons gaps" if include_gaps else ("all terms" if include_all else "multiword")
    print(f"TTS targets: {len(targets)} ({label})", flush=True)

    manifest = {}
    if SELECTION.exists():
        manifest = json.loads(SELECTION.read_text(encoding="utf-8"))

    for i, term in enumerate(targets, 1):
        out = AUDIO_DIR / f"{slugify(term)}.mp3"
        if term in manifest and out.exists():
            continue  # resume: already done
        t0 = time.time()
        for attempt in range(4):
            try:
                audio = await synth_one(term)
                if len(audio) < 500:
                    raise ValueError(f"suspiciously short audio ({len(audio)} bytes)")
                tmp = SCRATCH / f"_tts_{slugify(term)}.mp3"
                tmp.write_bytes(audio)
                subprocess.run(
                    ["ffmpeg", "-y", "-loglevel", "error", "-i", str(tmp), "-ac", "1",
                     "-c:a", "libmp3lame", "-q:a", "4", str(out)],
                    check=True,
                )
                tmp.unlink(missing_ok=True)
                break
            except Exception as exc:
                wait = 5 * (attempt + 1)
                print(f"  attempt {attempt + 1} failed for {term!r}: {exc}; retrying in {wait}s", flush=True)
                await asyncio.sleep(wait)
        else:
            print(f"FAIL {term}: all attempts failed", flush=True)
            continue
        manifest[term] = {
            "file": f"assets/audio/{slugify(term)}.mp3",
            "source": "tts",
            "tts": {"engine": "Microsoft Azure Speech via edge-tts", "voice": TTS_VOICE, "rate": TTS_RATE},
        }
        SELECTION.write_text(json.dumps(manifest, ensure_ascii=False, indent=1), encoding="utf-8")
        print(f"[{i}/{len(targets)}] {term} ({time.time()-t0:.1f}s)", flush=True)

    print(f"wrote {len(manifest)} TTS clips total")


if __name__ == "__main__":
    asyncio.run(main())
