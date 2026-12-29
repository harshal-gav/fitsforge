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

const DEFAULT_VOICES = ['en_US-ryan-medium', 'en_US-lessac-medium'];

/**
 * Converts short visual copy into natural spoken English for Piper TTS.
 */
export function normalizeTextForSpeech(raw: string): string {
  return raw
    .replace(/https?:\/\/(www\.)?/gi, '')
    .replace(/fitsforge\.com\/pricing/gi, 'fitsforge dot com slash pricing')
    .replace(/fitsforge\.com/gi, 'fitsforge dot com')
    .replace(/\$9\.99\/mo(?:nth)?/gi, 'nine ninety-nine a month')
    .replace(/~\$0\.33\/day/gi, 'about thirty-three cents a day')
    .replace(/\$0/g, 'zero dollars')
    .replace(/(\d+)\s*x\s*(\d+(?:-\d+)?)/gi, '$1 sets of $2')
    .replace(/(\d+(?:\.\d+)?)\s*kcal\b/gi, '$1 calories')
    .replace(/(\d+(?:\.\d+)?)\s*g\b/gi, '$1 grams')
    .replace(/(\d+(?:\.\d+)?)\s*kg\b/gi, '$1 kilograms')
    .replace(/(\d+(?:\.\d+)?)\s*sec\b/gi, '$1 seconds')
    .replace(/(\d+(?:\.\d+)?)\s*L\b/g, '$1 liters')
    .replace(/\bvs\b/gi, 'versus')
    .replace(/\s*[·|]\s*/g, '. ')
    .replace(/->/g, ', ')
    .replace(/[()]/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildSceneSpokenText(scene: VideoScene): string {
  if (scene.voiceText) {
    return normalizeTextForSpeech(scene.voiceText);
  }

  switch (scene.kind) {
    case 'hook':
      return normalizeTextForSpeech(
        `${scene.title}. ${scene.subtitle ?? ''}. ${scene.heroUnit ?? ''}`,
      );
    case 'stats_grid':
      return normalizeTextForSpeech(
        `${scene.title}. ${scene.stats.map((s) => `${s.label}: ${s.value}`).join('. ')}.`,
      );
    case 'step_list':
      return normalizeTextForSpeech(
        `${scene.title}. ${scene.steps.map((s) => `${s.heading}. ${s.detail}`).join('. ')}.`,
      );
    case 'mistake_cards':
      return normalizeTextForSpeech(
        `${scene.title}. ${scene.mistakes.map((m, i) => `Mistake ${i + 1}: ${m.mistake}. ${m.fixHint}`).join('. ')}.`,
      );
    case 'macro_rings':
      return normalizeTextForSpeech(
        `${scene.servingLabel} has ${scene.calories} calories, ${scene.proteinG} grams protein, ${scene.carbsG} grams carbs, and ${scene.fatG} grams fat.`,
      );
    case 'duel_bars':
      return normalizeTextForSpeech(
        `${scene.leftName} versus ${scene.rightName}. ${scene.rounds.map((r) => `${r.metric}: ${r.leftValue} vs ${r.rightValue}`).join('. ')}. ${scene.verdict}`,
      );
    case 'comparison_table':
      return normalizeTextForSpeech(
        `${scene.title}. ${scene.rows.map((r) => `${r.feature}: ${scene.leftColumn} gives ${r.leftText}, while ${scene.rightColumn} has ${r.rightText}`).join('. ')}. ${scene.callout}`,
      );
    case 'cta_card':
      return normalizeTextForSpeech(
        `Here is what nine ninety-nine a month gets you on fitsforge dot com: ${scene.valueBullets.join(', ')}. Start today at fitsforge dot com.`,
      );
  }
}

function findPiperPython(): string | null {
  const candidates = [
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

function findVoiceModels(voicesDir: string): Array<{ id: string; modelPath: string }> {
  if (!fs.existsSync(voicesDir)) {
    return [];
  }
  const files = fs
    .readdirSync(voicesDir)
    .filter((f) => f.endsWith('.onnx'))
    .sort();
  return files.map((file) => ({
    id: file.replace(/\.onnx$/, ''),
    modelPath: path.join(voicesDir, file),
  }));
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
  // Find 'data' chunk robustly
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
        '0.18',
      ],
      { maxBuffer: 10 * 1024 * 1024 },
    );
  } finally {
    if (fs.existsSync(txtPath)) {
      fs.unlinkSync(txtPath);
    }
  }
}

export async function synthesizeVoiceoverTrack(options: {
  scenes: VideoScene[];
  workDir: string;
  baseName: string;
  seed: number;
  preferredVoice?: string;
}): Promise<VoiceSynthesisResult | null> {
  const pythonBin = findPiperPython();
  const voicesDir = path.resolve(
    process.cwd(),
    process.env.PIPER_VOICES_DIR?.trim() || 'social/assets/voices',
  );
  const models = findVoiceModels(voicesDir);

  if (!pythonBin || models.length === 0) {
    return null;
  }

  // Verify piper module is importable in pythonBin
  try {
    await execFileAsync(pythonBin, ['-c', 'import piper'], { timeout: 5000 });
  } catch {
    return null;
  }

  let selectedModel = models[Math.abs(options.seed) % models.length]!;
  if (options.preferredVoice) {
    const exact = models.find((m) => m.id === options.preferredVoice);
    if (exact) {
      selectedModel = exact;
    }
  }

  const clipPaths: string[] = [];
  const clipDurationsSec: number[] = [];

  // First pass at brisk natural speed (0.90)
  for (let i = 0; i < options.scenes.length; i += 1) {
    const scene = options.scenes[i]!;
    const spoken = buildSceneSpokenText(scene);
    const clipPath = path.join(options.workDir, `${options.baseName}.voice-${i}.wav`);
    await runPiperWithInputFile(pythonBin, selectedModel.modelPath, spoken, clipPath, 0.9);
    clipPaths.push(clipPath);
    clipDurationsSec.push(getWavDurationSec(clipPath));
  }

  // Adjust scene durations so each spoken line finishes cleanly inside its scene, keeping total <= 58s
  const adjustedDurationsSec = options.scenes.map((scene, idx) => {
    const spoken = clipDurationsSec[idx] ?? 0;
    return Number(Math.max(scene.durationSec, spoken + 0.65).toFixed(2));
  });

  const sumDur = adjustedDurationsSec.reduce((a, b) => a + b, 0);
  if (sumDur > 58) {
    // Re-synthesize at slightly tighter pace (0.78) so total strictly fits <= 58s Shorts/Reels window
    for (let i = 0; i < options.scenes.length; i += 1) {
      const scene = options.scenes[i]!;
      const spoken = buildSceneSpokenText(scene);
      const clipPath = clipPaths[i]!;
      await runPiperWithInputFile(pythonBin, selectedModel.modelPath, spoken, clipPath, 0.78);
      clipDurationsSec[i] = getWavDurationSec(clipPath);
      adjustedDurationsSec[i] = Number(
        Math.max(scene.durationSec, (clipDurationsSec[i] ?? 0) + 0.4).toFixed(2),
      );
    }
  }

  // Final safety clamp: never exceed 59.0s total duration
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

  // Compute exact scene start offsets and speech ducking intervals
  const sceneStartOffsetsSec: number[] = [];
  const duckingRangesSec: Array<{ startSec: number; endSec: number }> = [];
  let cursor = 0;
  for (let i = 0; i < adjustedDurationsSec.length; i += 1) {
    const speechDelaySec = i === 0 ? 0.08 : 0.2;
    const startSec = cursor + speechDelaySec;
    sceneStartOffsetsSec.push(startSec);
    duckingRangesSec.push({
      startSec: Math.max(0, startSec - 0.15),
      endSec: startSec + (clipDurationsSec[i] ?? 0) + 0.2,
    });
    cursor += adjustedDurationsSec[i]!;
  }

  // Mix all scene voice clips into one 48kHz stereo voice track aligned to exact scene timestamps
  const ffmpegArgs: string[] = ['-y'];
  const filterParts: string[] = [];
  const mixInputs: string[] = [];

  for (let i = 0; i < clipPaths.length; i += 1) {
    ffmpegArgs.push('-i', clipPaths[i]!);
    const delayMs = Math.round(sceneStartOffsetsSec[i]! * 1000);
    filterParts.push(
      `[${i}:a]aresample=${SAMPLE_RATE},aformat=channel_layouts=stereo,adelay=${delayMs}|${delayMs},volume=1.35[v${i}]`,
    );
    mixInputs.push(`[v${i}]`);
  }

  filterParts.push(
    `${mixInputs.join('')}amix=inputs=${clipPaths.length}:duration=longest:normalize=0,apad=whole_dur=${totalDurSec.toFixed(3)}[vout]`,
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

  // Clean up individual per-scene WAV files
  for (const clip of clipPaths) {
    if (fs.existsSync(clip)) {
      fs.unlinkSync(clip);
    }
  }

  return {
    voiceWavPath,
    voiceId: selectedModel.id,
    adjustedDurationsSec,
    duckingRangesSec,
  };
}

export const SUPPORTED_VOICES = DEFAULT_VOICES;
