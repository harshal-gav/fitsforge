import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';
import type { CaptionWord, PresenterFrameTelemetry, PresenterId, VideoScene } from '../types';
import { SAMPLE_RATE } from './synth';

const execFileAsync = promisify(execFile);

export interface SpeechSegmentMeta {
  text: string;
  startSec: number;
  endSec: number;
  voicedStartSec: number;
  voicedEndSec: number;
}

export interface VoiceSynthesisResult {
  voiceWavPath: string;
  voiceId: string;
  presenterId: PresenterId;
  adjustedDurationsSec: number[];
  duckingRangesSec: Array<{ startSec: number; endSec: number }>;
  sceneCaptionWords: CaptionWord[][];
  sceneMouthTimelines: number[][];
  scenePresenterTimelines: PresenterFrameTelemetry[][];
}

// Expressive, natural human-sounding female Kokoro-82M v1.0 voices
export const KOKORO_FEMALE_VOICES = [
  'af_heart',
  'af_bella',
  'af_aoede',
  'af_nova',
  'af_sky',
  'bf_emma',
] as const;

export const KOKORO_VOICES = [
  'af_heart',
  'af_bella',
  'af_aoede',
  'af_nova',
  'af_sky',
  'bf_emma',
] as const;

const PIPER_FALLBACK_VOICES = ['en_US-lessac-medium'] as const;

export function inferPresenterFromVoiceId(_voiceId?: string, _seed = 0): PresenterId {
  return 'maya';
}

/**
 * Converts short visual copy into natural, conversational spoken English.
 */
export function normalizeTextForSpeech(raw: string): string {
  return raw
    .replace(/https?:\/\/(www\.)?/gi, '')
    .replace(/fitsforge\.com\/pricing/gi, 'fitsforge dot com slash pricing')
    .replace(/fitsforge\.com/gi, 'fitsforge dot com')
    .replace(/\$9\.99\/mo(?:nth)?/gi, 'nine ninety-nine a month')
    .replace(/~\$0\.33\/day/gi, 'just thirty-three cents a day')
    .replace(/\$0/g, 'zero dollars')
    .replace(/(\d+)\s*x\s*(\d+(?:-\d+)?)/gi, '$1 sets of $2')
    .replace(/(\d+(?:\.\d+)?)\s*kcal\b/gi, '$1 calories')
    .replace(/\/\s*day\b/gi, ' per day')
    .replace(/(\d+(?:\.\d+)?)\s*g\b/gi, '$1 grams')
    .replace(/(\d+(?:\.\d+)?)\s*kg\b/gi, '$1 kilograms')
    .replace(/(\d+(?:\.\d+)?)\s*sec\b/gi, '$1 seconds')
    .replace(/(\d+(?:\.\d+)?)\s*L\b/gi, '$1 liters')
    .replace(/\bvs\.?\b/gi, 'versus')
    .replace(/\s*[·|]\s*/g, ', ')
    .replace(/->/g, ', ')
    .replace(/[()]/g, ', ')
    .replace(/\s+/g, ' ')
    .replace(/,\s*,/g, ',')
    .replace(/\.\s*\./g, '.')
    .trim();
}

export function buildSceneSpokenText(scene: VideoScene): string {
  if (scene.voiceText) {
    return normalizeTextForSpeech(scene.voiceText);
  }

  switch (scene.kind) {
    case 'hook':
      return normalizeTextForSpeech(
        `${scene.title}! ${scene.subtitle ?? ''}. ${scene.heroUnit ?? ''}`,
      );
    case 'stats_grid':
      return normalizeTextForSpeech(
        `${scene.title}. ${scene.stats.map((s) => `${s.label} is ${s.value}`).join(', ')}.`,
      );
    case 'step_list':
      return normalizeTextForSpeech(
        `${scene.title}. ${scene.steps.map((s) => `${s.heading}: ${s.detail}`).join('. ')}.`,
      );
    case 'tip_spotlight':
      return normalizeTextForSpeech(`${scene.headline}. ${scene.detail}`);
    case 'mistake_cards':
      return normalizeTextForSpeech(
        `${scene.title}. ${scene.mistakes.map((m, i) => `Mistake ${i + 1}: ${m.mistake}. ${m.fixHint}`).join('. ')}.`,
      );
    case 'macro_rings':
      return normalizeTextForSpeech(
        `${scene.servingLabel} gives you ${scene.calories} calories, ${scene.proteinG} grams of protein, ${scene.carbsG} grams of carbs, and ${scene.fatG} grams of fat.`,
      );
    case 'duel_bars':
      return normalizeTextForSpeech(
        `${scene.leftName} versus ${scene.rightName}. ${scene.rounds.map((r) => `${r.metric}: ${r.leftValue} versus ${r.rightValue}`).join('. ')}. ${scene.verdict}`,
      );
    case 'comparison_table':
      return normalizeTextForSpeech(
        `${scene.title}. ${scene.rows.map((r) => `${r.feature}: ${scene.leftColumn} gives you ${r.leftText}, compared to ${r.rightText}`).join('. ')}. ${scene.callout}`,
      );
    case 'cta_card':
      return normalizeTextForSpeech(
        `For just nine ninety-nine a month on fitsforge dot com, you get ${scene.valueBullets.join(', ')}. Start today at fitsforge dot com.`,
      );
  }
}

const EMPHASIS_PATTERN =
  /\b(stop|never|don't|dont|mistake|fix|winner|protein|calories|grams|free|save|best|exact|secret|truth|fat|muscle|pro|zero|only)\b|\d+/i;

function estimateWordWeight(word: string): number {
  const cleaned = word.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!cleaned) {
    return 1;
  }
  const vowelGroups = cleaned.match(/[aeiouy]+/g)?.length ?? 0;
  const syllables = Math.max(1, vowelGroups || Math.ceil(cleaned.length / 3));
  const punctBoost = /[,;:!?]$/.test(word) ? 0.55 : /\.$/.test(word) ? 0.45 : 0;
  return syllables + Math.min(1.5, cleaned.length * 0.14) + punctBoost;
}

/**
 * Maps spoken speech segments onto word-by-word caption timings relative to scene start (t=0).
 */
export function buildCaptionWordsFromSegments(
  segments: SpeechSegmentMeta[],
  speechDelaySec: number,
  displayTextFallback?: string,
): CaptionWord[] {
  const result: CaptionWord[] = [];

  for (const seg of segments) {
    const rawWords = seg.text
      .replace(/fitsforge dot com/gi, 'fitsforge.com')
      .replace(/nine ninety-nine/gi, '$9.99')
      .replace(/\s+/g, ' ')
      .trim()
      .split(' ')
      .filter(Boolean);

    if (rawWords.length === 0) {
      continue;
    }

    const start = speechDelaySec + seg.voicedStartSec;
    const end = Math.max(start + 0.25, speechDelaySec + seg.voicedEndSec);
    const span = end - start;

    const weights = rawWords.map(estimateWordWeight);
    const totalWeight = weights.reduce((a, b) => a + b, 0) || rawWords.length;

    let cursor = start;
    for (let i = 0; i < rawWords.length; i += 1) {
      const w = rawWords[i]!;
      const dur = (weights[i]! / totalWeight) * span;
      const wordStart = Number(cursor.toFixed(3));
      const wordEnd = Number((cursor + dur).toFixed(3));
      result.push({
        word: w,
        startSec: wordStart,
        endSec: wordEnd,
        emphasize: EMPHASIS_PATTERN.test(w),
      });
      cursor += dur;
    }
  }

  if (result.length === 0 && displayTextFallback) {
    const words = displayTextFallback.trim().split(/\s+/).filter(Boolean);
    const step = 2.0 / Math.max(1, words.length);
    for (let i = 0; i < words.length; i += 1) {
      result.push({
        word: words[i]!,
        startSec: Number((speechDelaySec + i * step).toFixed(3)),
        endSec: Number((speechDelaySec + (i + 1) * step).toFixed(3)),
        emphasize: EMPHASIS_PATTERN.test(words[i]!),
      });
    }
  }

  return result;
}

function shiftPresenterTimeline(
  telemetry: PresenterFrameTelemetry[],
  delaySec: number,
  sceneDurSec: number,
): PresenterFrameTelemetry[] {
  const fps = 30;
  const totalFrames = Math.max(1, Math.round(sceneDurSec * fps));
  const delayFrames = Math.max(0, Math.round(delaySec * fps));
  const out: PresenterFrameTelemetry[] = Array.from({ length: totalFrames }, () => ({
    open: 0,
    width: 0.35,
    emphasis: 0,
  }));
  for (let i = 0; i < telemetry.length; i += 1) {
    const targetIdx = i + delayFrames;
    if (targetIdx < totalFrames) {
      out[targetIdx] = telemetry[i]!;
    }
  }
  return out;
}

function findPythonBin(): string | null {
  const candidates = [
    process.env.KOKORO_PYTHON?.trim(),
    process.env.PIPER_PYTHON?.trim(),
    path.resolve(process.cwd(), '.venv-social/bin/python'),
    'python3',
    'python',
  ].filter((p): p is string => Boolean(p));

  for (const bin of candidates) {
    if (bin.includes('/') && !fs.existsSync(bin)) {
      continue;
    }
    return bin;
  }
  return null;
}

function getWavDurationSec(wavPath: string): number {
  const buf = fs.readFileSync(wavPath);
  if (buf.byteLength < 44) {
    return 0;
  }
  const byteRate = buf.readUInt32LE(28);
  if (byteRate <= 0) {
    return 0;
  }
  let offset = 12;
  while (offset + 8 <= buf.byteLength) {
    const chunkId = buf.toString('ascii', offset, offset + 4);
    const chunkSize = buf.readUInt32LE(offset + 4);
    if (chunkId === 'data') {
      return chunkSize / byteRate;
    }
    offset += 8 + chunkSize;
  }
  return (buf.byteLength - 44) / byteRate;
}

interface SynthClipsOutput {
  voiceId: string;
  clipPaths: string[];
  clipDurationsSec: number[];
  clipMouthLevels: number[][];
  clipTelemetry: PresenterFrameTelemetry[][];
  clipSegments: SpeechSegmentMeta[][];
}

async function tryKokoroClips(options: {
  pythonBin: string;
  scenes: VideoScene[];
  workDir: string;
  baseName: string;
  seed: number;
  preferredVoice?: string;
}): Promise<SynthClipsOutput | null> {
  const kokoroDir = path.resolve(
    process.cwd(),
    process.env.KOKORO_MODELS_DIR?.trim() || 'social/assets/kokoro',
  );
  const modelPath = path.join(kokoroDir, 'kokoro-v1.0.onnx');
  const voicesPath = path.join(kokoroDir, 'voices-v1.0.bin');
  const scriptPath = path.resolve(process.cwd(), 'social/audio/kokoro_tts.py');

  if (!fs.existsSync(modelPath) || !fs.existsSync(voicesPath) || !fs.existsSync(scriptPath)) {
    return null;
  }

  try {
    await execFileAsync(options.pythonBin, ['-c', 'import kokoro_onnx, soundfile'], {
      timeout: 5000,
    });
  } catch {
    return null;
  }

  const pickedVoice =
    options.preferredVoice && (KOKORO_VOICES as readonly string[]).includes(options.preferredVoice)
      ? options.preferredVoice
      : KOKORO_VOICES[Math.abs(options.seed) % KOKORO_VOICES.length]!;

  const runKokoroPass = async (speed: number): Promise<SynthClipsOutput> => {
    const items = options.scenes.map((scene, i) => ({
      text: buildSceneSpokenText(scene),
      outPath: path.join(options.workDir, `${options.baseName}.voice-${i}.wav`),
    }));
    const payloadPath = path.join(options.workDir, `${options.baseName}.kokoro.json`);
    fs.writeFileSync(
      payloadPath,
      JSON.stringify({
        modelPath,
        voicesPath,
        voice: pickedVoice,
        speed,
        sentencePause: 0.07,
        clausePause: 0.03,
        items,
      }),
      'utf8',
    );
    try {
      const { stdout } = await execFileAsync(options.pythonBin, [scriptPath, payloadPath], {
        maxBuffer: 10 * 1024 * 1024,
      });
      const parsed = JSON.parse(stdout) as {
        clips: Array<{
          outPath: string;
          durationSec: number;
          mouthLevels?: number[];
          telemetry?: PresenterFrameTelemetry[];
          segments?: SpeechSegmentMeta[];
        }>;
      };
      return {
        voiceId: `kokoro:${pickedVoice}`,
        clipPaths: parsed.clips.map((c) => c.outPath),
        clipDurationsSec: parsed.clips.map((c) => c.durationSec),
        clipMouthLevels: parsed.clips.map((c) => c.mouthLevels ?? []),
        clipTelemetry: parsed.clips.map((c, idx) =>
          c.telemetry && c.telemetry.length > 0
            ? c.telemetry
            : (c.mouthLevels ?? []).map((open) => ({ open, width: 0.45, emphasis: open * 0.6 })),
        ),
        clipSegments: parsed.clips.map((c, idx) =>
          c.segments && c.segments.length > 0
            ? c.segments
            : [
                {
                  text: items[idx]!.text,
                  startSec: 0,
                  endSec: c.durationSec,
                  voicedStartSec: 0,
                  voicedEndSec: c.durationSec,
                },
              ],
        ),
      };
    } finally {
      if (fs.existsSync(payloadPath)) {
        fs.unlinkSync(payloadPath);
      }
    }
  };

  let pass = await runKokoroPass(1.16);
  const rawTotal = pass.clipDurationsSec.reduce(
    (a, d, i) => a + Math.max(options.scenes[i]!.durationSec, d + 0.18),
    0,
  );
  if (rawTotal > 56) {
    pass = await runKokoroPass(1.25);
  }
  return pass;
}

async function runPiperWithInputFile(
  pythonBin: string,
  modelPath: string,
  text: string,
  outWavPath: string,
  lengthScale: number,
): Promise<void> {
  const txtPath = `${outWavPath}.txt`;
  fs.writeFileSync(txtPath, text, 'utf8');
  try {
    await execFileAsync(
      pythonBin,
      [
        '-m',
        'piper',
        '--model',
        modelPath,
        '--input_file',
        txtPath,
        '--output_file',
        outWavPath,
        '--length-scale',
        String(lengthScale),
        '--sentence-silence',
        '0.1',
      ],
      { maxBuffer: 10 * 1024 * 1024 },
    );
  } finally {
    if (fs.existsSync(txtPath)) {
      fs.unlinkSync(txtPath);
    }
  }
}

async function tryPiperClips(options: {
  pythonBin: string;
  scenes: VideoScene[];
  workDir: string;
  baseName: string;
  seed: number;
  preferredVoice?: string;
}): Promise<SynthClipsOutput | null> {
  const voicesDir = path.resolve(
    process.cwd(),
    process.env.PIPER_VOICES_DIR?.trim() || 'social/assets/voices',
  );
  if (!fs.existsSync(voicesDir)) {
    return null;
  }
  const files = fs
    .readdirSync(voicesDir)
    .filter((f) => f.endsWith('.onnx'))
    .sort();
  if (files.length === 0) {
    return null;
  }

  try {
    await execFileAsync(options.pythonBin, ['-c', 'import piper'], { timeout: 5000 });
  } catch {
    return null;
  }

  const models = files.map((file) => ({
    id: file.replace(/\.onnx$/, ''),
    modelPath: path.join(voicesDir, file),
  }));
  let selectedModel = models[Math.abs(options.seed) % models.length]!;
  if (options.preferredVoice) {
    const exact = models.find((m) => m.id === options.preferredVoice);
    if (exact) {
      selectedModel = exact;
    }
  }

  const clipPaths: string[] = [];
  const clipDurationsSec: number[] = [];
  const clipSegments: SpeechSegmentMeta[][] = [];
  const clipMouthLevels: number[][] = [];
  const clipTelemetry: PresenterFrameTelemetry[][] = [];
  for (let i = 0; i < options.scenes.length; i += 1) {
    const spoken = buildSceneSpokenText(options.scenes[i]!);
    const clipPath = path.join(options.workDir, `${options.baseName}.voice-${i}.wav`);
    await runPiperWithInputFile(options.pythonBin, selectedModel.modelPath, spoken, clipPath, 0.92);
    const dur = getWavDurationSec(clipPath);
    clipPaths.push(clipPath);
    clipDurationsSec.push(dur);
    clipSegments.push([
      {
        text: spoken,
        startSec: 0,
        endSec: dur,
        voicedStartSec: 0.04,
        voicedEndSec: Math.max(0.1, dur - 0.04),
      },
    ]);
    const frames = Math.max(1, Math.round(dur * 30));
    const levels = Array.from({ length: frames }, (_, f) =>
      Number((0.35 + 0.45 * Math.abs(Math.sin(f * 0.42))).toFixed(3)),
    );
    clipMouthLevels.push(levels);
    clipTelemetry.push(
      levels.map((open, f) => ({
        open,
        width: Number((0.45 + 0.3 * Math.sin(f * 0.25)).toFixed(3)),
        emphasis: Number((open * 0.6).toFixed(3)),
      })),
    );
  }

  return {
    voiceId: `piper:${selectedModel.id}`,
    clipPaths,
    clipDurationsSec,
    clipMouthLevels,
    clipTelemetry,
    clipSegments,
  };
}

export async function synthesizeVoiceoverTrack(options: {
  scenes: VideoScene[];
  workDir: string;
  baseName: string;
  seed: number;
  preferredVoice?: string;
}): Promise<VoiceSynthesisResult | null> {
  const pythonBin = findPythonBin();
  if (!pythonBin) {
    return null;
  }

  const synth =
    (await tryKokoroClips({ ...options, pythonBin })) ??
    (await tryPiperClips({ ...options, pythonBin }));

  if (!synth) {
    return null;
  }

  const { voiceId, clipPaths, clipDurationsSec, clipTelemetry, clipSegments } = synth;
  const presenterId = inferPresenterFromVoiceId(voiceId, options.seed);

  // Tight creator-style pacing: tiny 0.16s breathing pad instead of 0.55s dead air
  const adjustedDurationsSec = options.scenes.map((scene, idx) => {
    const speechPlusPad = (clipDurationsSec[idx] ?? 0) + (idx === 0 ? 0.14 : 0.22);
    return Number(Math.max(scene.durationSec, speechPlusPad).toFixed(2));
  });

  // Ensure total duration satisfies 30.2s - 58.5s window cleanly
  let postSum = adjustedDurationsSec.reduce((a, b) => a + b, 0);
  if (postSum < 30.4 && adjustedDurationsSec.length > 0) {
    const deficitPerScene = (30.6 - postSum) / adjustedDurationsSec.length;
    for (let i = 0; i < adjustedDurationsSec.length; i += 1) {
      adjustedDurationsSec[i] = Number((adjustedDurationsSec[i]! + deficitPerScene).toFixed(2));
    }
    postSum = adjustedDurationsSec.reduce((a, b) => a + b, 0);
  }

  if (postSum > 58.5) {
    const scale = 58.0 / postSum;
    for (let i = 0; i < adjustedDurationsSec.length; i += 1) {
      adjustedDurationsSec[i] = Number(
        Math.max((clipDurationsSec[i] ?? 1) + 0.12, adjustedDurationsSec[i]! * scale).toFixed(2),
      );
    }
  }

  const totalDurSec = adjustedDurationsSec.reduce((a, b) => a + b, 0);
  const voiceWavPath = path.join(options.workDir, `${options.baseName}.voice.wav`);

  const sceneStartOffsetsSec: number[] = [];
  const duckingRangesSec: Array<{ startSec: number; endSec: number }> = [];
  const sceneCaptionWords: CaptionWord[][] = [];
  const sceneMouthTimelines: number[][] = [];
  const scenePresenterTimelines: PresenterFrameTelemetry[][] = [];

  let cursor = 0;
  for (let i = 0; i < adjustedDurationsSec.length; i += 1) {
    const speechDelaySec = i === 0 ? 0.04 : 0.09;
    const startSec = cursor + speechDelaySec;
    sceneStartOffsetsSec.push(startSec);
    duckingRangesSec.push({
      startSec: Math.max(0, startSec - 0.1),
      endSec: startSec + (clipDurationsSec[i] ?? 0) + 0.12,
    });

    const words = buildCaptionWordsFromSegments(
      clipSegments[i] ?? [],
      speechDelaySec,
      buildSceneSpokenText(options.scenes[i]!),
    );
    sceneCaptionWords.push(words);
    const shifted = shiftPresenterTimeline(
      clipTelemetry[i] ?? [],
      speechDelaySec,
      adjustedDurationsSec[i]!,
    );
    scenePresenterTimelines.push(shifted);
    sceneMouthTimelines.push(shifted.map((t) => t.open));

    cursor += adjustedDurationsSec[i]!;
  }

  const ffmpegArgs: string[] = ['-y'];
  const filterParts: string[] = [];
  const mixInputs: string[] = [];

  for (let i = 0; i < clipPaths.length; i += 1) {
    ffmpegArgs.push('-i', clipPaths[i]!);
    const delayMs = Math.round(sceneStartOffsetsSec[i]! * 1000);
    filterParts.push(
      `[${i}:a]aresample=${SAMPLE_RATE},aformat=channel_layouts=stereo,adelay=${delayMs}|${delayMs}[v${i}]`,
    );
    mixInputs.push(`[v${i}]`);
  }

  filterParts.push(
    `${mixInputs.join('')}amix=inputs=${clipPaths.length}:duration=longest:normalize=0,highpass=f=85,lowpass=f=12000,acompressor=threshold=-16dB:ratio=3.2:attack=4:release=55,volume=1.45,apad=whole_dur=${totalDurSec.toFixed(3)}[vout]`,
  );

  ffmpegArgs.push(
    '-filter_complex',
    filterParts.join(';'),
    '-map',
    '[vout]',
    '-ar',
    String(SAMPLE_RATE),
    '-ac',
    '2',
    '-c:a',
    'pcm_s16le',
    voiceWavPath,
  );

  await execFileAsync('ffmpeg', ffmpegArgs, { maxBuffer: 10 * 1024 * 1024 });

  for (const clip of clipPaths) {
    if (fs.existsSync(clip)) {
      fs.unlinkSync(clip);
    }
  }

  return {
    voiceWavPath,
    voiceId,
    presenterId,
    adjustedDurationsSec,
    duckingRangesSec,
    sceneCaptionWords,
    sceneMouthTimelines,
    scenePresenterTimelines,
  };
}

export const SUPPORTED_VOICES = [...KOKORO_VOICES, ...PIPER_FALLBACK_VOICES];
