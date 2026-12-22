# Presentation video

Remotion source of the French and English videos. Terminal lines come from a real run of `examples/demo` (wslc-compose 0.7.2, wslc 3.0.5, December 22nd, 2026); long container ids are cut.

```console
npm ci
uv run --no-project --with edge-tts scripts/voice.py          # needs ffmpeg; writes public/audio and src/data/timeline.json
npx remotion render src/index.ts Compose-en out/wslc-compose-en.mp4
npx remotion render src/index.ts Compose-fr out/wslc-compose-fr.mp4
```
