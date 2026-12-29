"""Offline natural human-like speech synthesis using Kokoro-ONNX (100% local CPU)."""

import json
import sys
from kokoro_onnx import Kokoro
import soundfile as sf


def main() -> None:
    if len(sys.argv) < 2:
        raise SystemExit("Usage: kokoro_tts.py <payload.json>")

    with open(sys.argv[1], "r", encoding="utf-8") as fh:
        payload = json.load(fh)

    model_path = payload["modelPath"]
    voices_path = payload["voicesPath"]
    voice_name = payload["voice"]
    speed = float(payload.get("speed", 1.04))
    items = payload["items"]

    kokoro = Kokoro(model_path, voices_path)

    results = []
    for item in items:
        text = item["text"]
        out_path = item["outPath"]
        samples, sample_rate = kokoro.create(
            text,
            voice=voice_name,
            speed=speed,
            lang="en-us",
        )
        sf.write(out_path, samples, sample_rate, subtype="PCM_16")
        duration_sec = float(len(samples)) / float(sample_rate)
        results.append({"outPath": out_path, "durationSec": duration_sec})

    print(json.dumps({"voice": voice_name, "clips": results}))


if __name__ == "__main__":
    main()
