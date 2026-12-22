#!/usr/bin/env python3
"""Voice every line of script.json and write the timeline. Run: uv run --no-project --with edge-tts scripts/voice.py"""

import asyncio
import hashlib
import json
import math
import pathlib
import subprocess

import edge_tts

ROOT = pathlib.Path(__file__).resolve().parent.parent
AUDIO = ROOT / "public/audio"
VOICES = {"fr": "fr-FR-RemyMultilingualNeural", "en": "en-US-AndrewMultilingualNeural"}
FPS, LEAD, GAP, TAIL = 30, 14, 9, 22
TRIM = "silenceremove=start_periods=1:start_threshold=-50dB,areverse"


async def voice(lang: str, name: str, text: str, gate: asyncio.Semaphore) -> tuple[str, int]:
    """Write the trimmed, loudness-normalised mp3; return its name and its length in frames."""
    name += "_" + hashlib.sha256(f"{VOICES[lang]}{text}".encode()).hexdigest()[:8]  # unchanged lines are kept
    raw, out = AUDIO / f"{name}.raw", AUDIO / f"{name}.mp3"
    if not out.exists():
        async with gate:
            for attempt in range(10):
                try:
                    await edge_tts.Communicate(text, VOICES[lang], rate="+4%").save(str(raw))
                    break
                except edge_tts.exceptions.EdgeTTSException:  # the service drops connections now and then
                    if attempt == 9:
                        raise
                    await asyncio.sleep(attempt + 1)
        tmp = out.with_suffix(".part.mp3")
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", f"{TRIM},{TRIM},loudnorm=I=-16:TP=-1.5", "-ar", "48000", tmp],
            check=True,
        )
        tmp.rename(out)
        raw.unlink()
    probe = ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out]
    return name, math.ceil(float(subprocess.check_output(probe)) * FPS)


async def main() -> None:
    AUDIO.mkdir(parents=True, exist_ok=True)
    script = json.loads((ROOT / "src/data/script.json").read_text())
    gate = asyncio.Semaphore(3)
    timeline = {}
    for lang in VOICES:
        scenes = []
        for scene in script:
            names = [f"{lang}_{scene['id']}_{i}" for i in range(len(scene["lines"]))]
            voiced = await asyncio.gather(
                *(voice(lang, n, l.get(lang + "Say", l[lang]), gate) for n, l in zip(names, scene["lines"]))
            )
            at, lines = LEAD, []
            for (name, frames), line in zip(voiced, scene["lines"]):
                lines.append({"text": line[lang], "audio": f"audio/{name}.mp3", "from": at, "frames": frames})
                at += frames + GAP
            scenes.append({"id": scene["id"], "frames": at - GAP + TAIL + scene.get("hold", 0) * FPS, "lines": lines})
        timeline[lang] = {"frames": sum(s["frames"] for s in scenes), "scenes": scenes}
        print(lang, round(timeline[lang]["frames"] / FPS, 1), "s")
    (ROOT / "src/data/timeline.json").write_text(json.dumps(timeline, ensure_ascii=False, indent=1) + "\n")


asyncio.run(main())
