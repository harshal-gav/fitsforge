"""Offline natural human-like speech synthesis + 30fps lip-sync telemetry using Kokoro-ONNX."""

import json
import re
import sys
import numpy as np
from kokoro_onnx import Kokoro
import soundfile as sf

FPS = 30
SENTENCE_SPLIT_RE = re.compile(r'(?<=[.!?])\s+')


def compute_mouth_levels(samples: np.ndarray, sample_rate: int, fps: int = FPS) -> list[float]:
    """Compute smoothed 0..1 mouth-openness levels per video frame directly from audio RMS."""
    if len(samples) == 0 or sample_rate <= 0:
        return []
    hop = max(1, int(round(sample_rate / fps)))
    frame_count = max(1, int(np.ceil(len(samples) / hop)))
    raw_rms = np.zeros(frame_count, dtype=np.float32)

    for idx in range(frame_count):
        start = idx * hop
        end = min(len(samples), start + hop)
        chunk = samples[start:end]
        if len(chunk) > 0:
            raw_rms[idx] = float(np.sqrt(np.mean(np.square(chunk))))

    nonzero = raw_rms[raw_rms > 0.005]
    ref_peak = float(np.percentile(nonzero, 92)) if len(nonzero) > 0 else 0.05
    ref_peak = max(ref_peak, 0.03)

    levels: list[float] = []
    prev = 0.0
    for val in raw_rms:
        norm = min(1.0, max(0.0, (float(val) - 0.006) / ref_peak))
        # Fast attack, smooth natural release so mouth motion tracks syllables cleanly
        alpha = 0.72 if norm > prev else 0.45
        smoothed = prev + alpha * (norm - prev)
        prev = smoothed
        levels.append(round(smoothed, 3))
    return levels


def find_voiced_bounds(samples: np.ndarray, sample_rate: int) -> tuple[float, float]:
    """Return [voicedStartSec, voicedEndSec] excluding leading/trailing silence."""
    total_sec = float(len(samples)) / float(sample_rate) if sample_rate > 0 else 0.0
    if len(samples) == 0 or sample_rate <= 0:
        return 0.0, 0.0
    abs_s = np.abs(samples)
    peak = float(np.max(abs_s))
    if peak < 1e-4:
        return 0.0, total_sec
    thresh = max(0.008, peak * 0.05)
    active = np.where(abs_s >= thresh)[0]
    if len(active) == 0:
        return 0.0, total_sec
    start_sec = max(0.0, float(active[0]) / float(sample_rate) - 0.02)
    end_sec = min(total_sec, float(active[-1]) / float(sample_rate) + 0.03)
    if end_sec <= start_sec:
        return 0.0, total_sec
    return round(start_sec, 4), round(end_sec, 4)


def split_sentences(text: str) -> list[str]:
    cleaned = re.sub(r'\s+', ' ', text).strip()
    if not cleaned:
        return []
    parts = [p.strip() for p in SENTENCE_SPLIT_RE.split(cleaned) if p.strip()]
    return parts if parts else [cleaned]


def main() -> None:
    if len(sys.argv) < 2:
        raise SystemExit("Usage: kokoro_tts.py <payload.json>")

    with open(sys.argv[1], "r", encoding="utf-8") as fh:
        payload = json.load(fh)

    model_path = payload["modelPath"]
    voices_path = payload["voicesPath"]
    voice_name = payload["voice"]
    speed = float(payload.get("speed", 1.16))
    sentence_pause = float(payload.get("sentencePause", 0.07))
    clause_pause = float(payload.get("clausePause", 0.03))
    items = payload["items"]

    kokoro = Kokoro(model_path, voices_path)

    results = []
    for item in items:
        text = item["text"]
        out_path = item["outPath"]
        sentences = split_sentences(text)
        if not sentences:
            sentences = [text or ""]

        segment_audio_parts: list[np.ndarray] = []
        segments_meta = []
        sample_rate = 24000
        cursor_sec = 0.0

        for s_idx, sent in enumerate(sentences):
            samples, sr = kokoro.create(
                sent,
                voice=voice_name,
                speed=speed,
                lang="en-us",
                trim=True,
                sentence_pause=sentence_pause,
                clause_pause=clause_pause,
            )
            sample_rate = sr
            if s_idx > 0 and sentence_pause > 0:
                gap_samples = int(round(sentence_pause * sr))
                segment_audio_parts.append(np.zeros(gap_samples, dtype=np.float32))
                cursor_sec += float(gap_samples) / float(sr)

            dur_sec = float(len(samples)) / float(sr)
            v_start, v_end = find_voiced_bounds(samples, sr)
            segments_meta.append(
                {
                    "text": sent,
                    "startSec": round(cursor_sec, 4),
                    "endSec": round(cursor_sec + dur_sec, 4),
                    "voicedStartSec": round(cursor_sec + v_start, 4),
                    "voicedEndSec": round(cursor_sec + v_end, 4),
                }
            )
            segment_audio_parts.append(samples.astype(np.float32))
            cursor_sec += dur_sec

        combined = (
            np.concatenate(segment_audio_parts)
            if len(segment_audio_parts) > 1
            else segment_audio_parts[0]
        )
        sf.write(out_path, combined, sample_rate, subtype="PCM_16")
        duration_sec = float(len(combined)) / float(sample_rate)
        mouth_levels = compute_mouth_levels(combined, sample_rate, FPS)

        results.append(
            {
                "outPath": out_path,
                "durationSec": round(duration_sec, 4),
                "mouthLevels": mouth_levels,
                "segments": segments_meta,
            }
        )

    print(json.dumps({"voice": voice_name, "clips": results}))


if __name__ == "__main__":
    main()
