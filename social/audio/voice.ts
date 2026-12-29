import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';
import type { VideoScene } from '../types';
import { SAMPLE_RATE } from './synth';

const execFileAsync = promisify(execFile);

export interface VoiceSynthesisResult {
  voiceWavPath: string;
  voiceId: string;
  adjustedDurationsSec: number[];
  duckingRangesSec: Array<{ startSec: number; endSec: number }>;
}

// Expressive, natural human-sounding Kokoro-82M v1.0 voices
export const KOKORO_VOICES = [
  'am_michael',
  'af_heart',
  'am_fenrir',
  'af_bella',
  'bm_george',
  'bf_emma',
] as const;

const PIPER_FALLBACK_VOICES = ['en_US-ryan-medium', 'en_US-lessac-medium'] as const;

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
    .replace(/(\d+(?:\.\d+)?)\s*g\b/gi, '$1 grams')
    .replace(/(\d+(?:\.\d+)?)\s*kg\b/gi, '$1 kilograms')
    .replace(/(\d+(?:\.\d+)?)\s*sec\b/gi, '$1 seconds')
    .replace(/(\d+(?:\.\d+)?)\s*L\b/gi, '$1 liters')
    .replace(/\bvs\b/gi, 'versus')
    .replace(/\s*[·|]\s*/g, ', ')
    .replace(/->/g, ', ')
    .replace(/[()]/g, ', ')
    .replace(/\s+/g, ' ')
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

async function tryKokoroClips(options: {
  pythonBin: string;
  scenes: VideoScene[];
  workDir: string;
  baseName: string;
  seed: number;
  preferredVoice?: string;
}): Promise<{ voiceId: string; clipPaths: string[]; clipDurationsSec: number[] } | null> {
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
    await execFileAsync(pythonBinSafe(options.pythonBin), ['-c', 'import kokoro_onnx, soundfile'], {
      timeout: 5000,
    });
  } catch {
    return null;
  }

  const pickedVoice =
    options.preferredVoice && (KOKORO_VOICES as readonly string[]).includes(options.preferredVoice)
      ? options.preferredVoice
      : KOKORO_VOICES[Math.abs(options.seed) % KOKORO_VOICES.length]!;

  const runKokoroPass = async (speed: number) => {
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
        items,
      }),
      'utf8',
    );
    try {
      const { stdout } = await execFileAsync(options.pythonBin, [scriptPath, payloadPath], {
        maxBuffer: 10 * 1024 * 1024,
      });
      const parsed = JSON.parse(stdout) as {
        clips: Array<{ outPath: string; durationSec: number }>;
      };
      return {
        voiceId: `kokoro:${pickedVoice}`,
        clipPaths: parsed.clips.map((c) => c.outPath),
        clipDurationsSec: parsed.clips.map((c) => c.durationSec),
      };
    } finally {
      if (fs.existsSync(payloadPath)) {
        fs.unlinkSync(payloadPath);
      }
    }
  };

  let pass = await runKokoroPass(1.1);
  const rawTotal = pass.clipDurationsSec.reduce(
    (a, d, i) => a + Math.max(options.scenes[i]!.durationSec, d + 0.55),
    0,
  );
  if (rawTotal > 58) {
    pass = await runKokoroPass(1.2);
  }
  return pass;
}

function pythonBinSafe(bin: string): string {
  return bin;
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
        '0.2',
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
}): Promise<{ voiceId: string; clipPaths: string[]; clipDurationsSec: number[] } | null> {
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
  for (let i = 0; i < options.scenes.length; i += 1) {
    const spoken = buildSceneSpokenText(options.scenes[i]!);
    const clipPath = path.join(options.workDir, `${options.baseName}.voice-${i}.wav`);
    await runPiperWithInputFile(options.pythonBin, selectedModel.modelPath, spoken, clipPath, 0.96);
    clipPaths.push(clipPath);
    clipDurationsSec.push(getWavDurationSec(clipPath));
  }

  const rawTotal = clipDurationsSec.reduce(
    (a, d, i) => a + Math.max(options.scenes[i]!.durationSec, d + 0.55),
    0,
  );
  if (rawTotal > 58) {
    for (let i = 0; i < options.scenes.length; i += 1) {
      const spoken = buildSceneSpokenText(options.scenes[i]!);
      await runPiperWithInputFile(
        options.pythonBin,
        selectedModel.modelPath,
        spoken,
        clipPaths[i]!,
        0.84,
      );
      clipDurationsSec[i] = getWavDurationSec(clipPaths[i]!);
    }
  }

  return {
    voiceId: `piper:${selectedModel.id}`,
    clipPaths,
    clipDurationsSec,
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

  // Prefer natural Kokoro-82M v1.0 first; fall back to Piper only if Kokoro isn't installed
  const synth =
    (await tryKokoroClips({ ...options, pythonBin })) ??
    (await tryPiperClips({ ...options, pythonBin }));

  if (!synth) {
    return null;
  }

  const { voiceId, clipPaths, clipDurationsSec } = synth;

  const adjustedDurationsSec = options.scenes.map((scene, idx) =>
    Number(Math.max(scene.durationSec, (clipDurationsSec[idx] ?? 0) + 0.55).toFixed(2)),
  );

  // Safety clamp so combined duration stays strictly <= 59.0s (Shorts/Reels compliance)
  const postSum = adjustedDurationsSec.reduce((a, b) => a + b, 0);
  if (postSum > 59) {
    const scale = 58.5 / postSum;
    for (let i = 0; i < adjustedDurationsSec.length; i += 1) {
      adjustedDurationsSec[i] = Number(
        Math.max((clipDurationsSec[i] ?? 1) + 0.25, adjustedDurationsSec[i]! * scale).toFixed(2),
      );
    }
  }

  const totalDurSec = adjustedDurationsSec.reduce((a, b) => a + b, 0);
  const voiceWavPath = path.join(options.workDir, `${options.baseName}.voice.wav`);

  const sceneStartOffsetsSec: number[] = [];
  const duckingRangesSec: Array<{ startSec: number; endSec: number }> = [];
  let cursor = 0;
  for (let i = 0; i < adjustedDurationsSec.length; i += 1) {
    const speechDelaySec = i === 0 ? 0.08 : 0.18;
    const startSec = cursor + speechDelaySec;
    sceneStartOffsetsSec.push(startSec);
    duckingRangesSec.push({
      startSec: Math.max(0, startSec - 0.15),
      endSec: startSec + (clipDurationsSec[i] ?? 0) + 0.2,
    });
    cursor += adjustedDurationsSec[i]!;
  }

  // Merge + apply warm broadcast voice EQ/compression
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
    `${mixInputs.join('')}amix=inputs=${clipPaths.length}:duration=longest:normalize=0,highpass=f=85,lowpass=f=11500,acompressor=threshold=-18dB:ratio=2.8:attack=5:release=60,volume=1.35,apad=whole_dur=${totalDurSec.toFixed(3)}[vout]`,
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
    adjustedDurationsSec,
    duckingRangesSec,
  };
}

export const SUPPORTED_VOICES = [...KOKORO_VOICES, ...PIPER_FALLBACK_VOICES];
