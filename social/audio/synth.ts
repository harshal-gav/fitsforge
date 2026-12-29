import fs from 'node:fs';
import type { AudioMood } from '../types';

export const SAMPLE_RATE = 48000;
export const NUM_CHANNELS = 2;
export const BITS_PER_SAMPLE = 16;

interface SynthOptions {
  durationSec: number;
  mood: AudioMood;
  sceneStartTimesSec: number[];
}

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Deterministic 32-bit LCG noise generator for snares/hats without Math.random().
 */
function createDeterministicNoise(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return (state / 4294967296) * 2 - 1;
  };
}

function softClip(sample: number): number {
  return Math.tanh(sample);
}

/**
 * Renders a stereo 16-bit PCM WAV buffer purely via deterministic digital synthesis.
 * Zero AI models or external audio samples required.
 */
export function synthesizeTrackWavBuffer(options: SynthOptions): Buffer {
  const { durationSec, mood, sceneStartTimesSec } = options;
  const totalSamples = Math.max(1, Math.round(durationSec * SAMPLE_RATE));
  const left = new Float32Array(totalSamples);
  const right = new Float32Array(totalSamples);

  const bpm = mood === 'energetic' ? 122 : mood === 'versus' ? 126 : 114;
  const beatSec = 60 / bpm;
  const sixteenthSec = beatSec / 4;
  const totalSixteenths = Math.ceil(durationSec / sixteenthSec);

  // E minor / Dorian chord progression (MIDI root + triad)
  const progressions: Record<AudioMood, number[][]> = {
    energetic: [
      [40, 52, 55, 59], // Em
      [36, 48, 52, 55], // C
      [43, 55, 59, 62], // G
      [38, 50, 54, 57], // D
    ],
    versus: [
      [40, 52, 55, 59], // Em
      [43, 55, 59, 62], // G
      [45, 57, 60, 64], // Am
      [38, 50, 54, 57], // D
    ],
    clean: [
      [36, 48, 52, 55, 59], // Cmaj7
      [43, 55, 59, 62], // G
      [45, 57, 60, 64], // Am
      [41, 53, 57, 60], // F
    ],
  };

  const chords = progressions[mood];
  const arpPattern = [1, 2, 3, 2, 1, 3, 2, 3];
  const randNoise = createDeterministicNoise(90210);

  // 1. Drums + Bass + Pluck Arpeggio triggered on a 16th-note grid
  for (let step = 0; step < totalSixteenths; step += 1) {
    const startSec = step * sixteenthSec;
    const startSample = Math.floor(startSec * SAMPLE_RATE);
    const stepInBar = step % 16;
    const barIndex = Math.floor(step / 16);
    const chord = chords[barIndex % chords.length]!;
    const bassMidi = chord[0]!;

    // Kick on 4-on-the-floor (steps 0, 4, 8, 12) for energetic/versus, or syncopated for clean
    const isKick =
      mood === 'clean'
        ? stepInBar === 0 || stepInBar === 6 || stepInBar === 10
        : stepInBar % 4 === 0;
    if (isKick) {
      const kickLen = Math.min(Math.floor(0.22 * SAMPLE_RATE), totalSamples - startSample);
      let phase = 0;
      for (let i = 0; i < kickLen; i += 1) {
        const t = i / SAMPLE_RATE;
        const freq = 44 + 86 * Math.exp(-t * 28);
        phase += (2 * Math.PI * freq) / SAMPLE_RATE;
        const env = Math.exp(-t * 14) * (1 - Math.exp(-t * 450));
        const s = Math.sin(phase) * env * 0.42;
        left[startSample + i]! += s;
        right[startSample + i]! += s;
      }
    }

    // Soft clap/snare on beats 2 & 4 (steps 4, 12)
    if (stepInBar === 4 || stepInBar === 12) {
      const snareLen = Math.min(Math.floor(0.14 * SAMPLE_RATE), totalSamples - startSample);
      let lp = 0;
      for (let i = 0; i < snareLen; i += 1) {
        const t = i / SAMPLE_RATE;
        const raw = randNoise();
        lp = lp * 0.65 + raw * 0.35;
        const tone = Math.sin(2 * Math.PI * 195 * t) * Math.exp(-t * 32);
        const env = Math.exp(-t * 24);
        const s = (lp * 0.22 + tone * 0.14) * env;
        left[startSample + i]! += s * 0.96;
        right[startSample + i]! += s * 1.04;
      }
    }

    // Closed hi-hat pulse on off-beats / 16ths
    if (stepInBar % 2 === 1 || (mood !== 'clean' && stepInBar % 4 === 2)) {
      const hatLen = Math.min(Math.floor(0.045 * SAMPLE_RATE), totalSamples - startSample);
      let prev = 0;
      const level = stepInBar % 4 === 2 ? 0.095 : 0.05;
      for (let i = 0; i < hatLen; i += 1) {
        const t = i / SAMPLE_RATE;
        const n = randNoise();
        const hp = n - prev * 0.88;
        prev = n;
        const env = Math.exp(-t * 80);
        const pan = stepInBar % 4 === 1 ? 0.88 : 1.12;
        left[startSample + i]! += hp * env * level * (2 - pan);
        right[startSample + i]! += hp * env * level * pan;
      }
    }

    // Driving octave bass pulse on 8th notes (steps 0, 2, 4, 6, 8, 10, 12, 14)
    if (stepInBar % 2 === 0) {
      const noteFreq = midiToHz(stepInBar % 4 === 2 ? bassMidi + 12 : bassMidi);
      const noteLen = Math.min(
        Math.floor(sixteenthSec * 1.85 * SAMPLE_RATE),
        totalSamples - startSample,
      );
      let lp = 0;
      for (let i = 0; i < noteLen; i += 1) {
        const t = i / SAMPLE_RATE;
        const phase = (t * noteFreq) % 1;
        const saw = phase * 2 - 1;
        const sub = Math.sin(2 * Math.PI * noteFreq * t);
        lp = lp * 0.88 + saw * 0.12;
        const env = (1 - Math.exp(-t * 160)) * Math.exp(-t * 7.5);
        const s = (lp * 0.24 + sub * 0.22) * env;
        left[startSample + i]! += s;
        right[startSample + i]! += s;
      }
    }

    // Clean harmonic pluck on 8ths
    if (stepInBar % 2 === 0) {
      const chordNoteIdx = arpPattern[(stepInBar / 2) % arpPattern.length] ?? 1;
      const pluckMidi = (chord[chordNoteIdx % chord.length] ?? 64) + 12;
      const pluckHz = midiToHz(pluckMidi);
      const pluckLen = Math.min(Math.floor(0.28 * SAMPLE_RATE), totalSamples - startSample);
      const stereoTilt = stepInBar % 4 === 0 ? 0.85 : 1.15;
      for (let i = 0; i < pluckLen; i += 1) {
        const t = i / SAMPLE_RATE;
        const env = (1 - Math.exp(-t * 220)) * Math.exp(-t * 10);
        const fundamental = Math.sin(2 * Math.PI * pluckHz * t);
        const overtone = Math.sin(2 * Math.PI * pluckHz * 2 * t) * 0.28 * Math.exp(-t * 16);
        const s = (fundamental + overtone) * env * 0.085;
        left[startSample + i]! += s * (2 - stereoTilt);
        right[startSample + i]! += s * stereoTilt;
      }
    }
  }

  // 2. Warm sustained chord pad across the entire track for depth
  const barDurationSec = sixteenthSec * 16;
  for (let i = 0; i < totalSamples; i += 1) {
    const t = i / SAMPLE_RATE;
    const barIndex = Math.floor(t / barDurationSec);
    const localBarT = t % barDurationSec;
    const chord = chords[barIndex % chords.length]!;
    const barEnv =
      Math.min(1, localBarT / 0.12) * Math.min(1, (barDurationSec - localBarT) / 0.12 + 0.15);

    let padL = 0;
    let padR = 0;
    for (let v = 1; v < Math.min(4, chord.length); v += 1) {
      const hz = midiToHz(chord[v]!);
      padL += Math.sin(2 * Math.PI * (hz * 0.9985) * t);
      padR += Math.sin(2 * Math.PI * (hz * 1.0015) * t);
    }
    left[i]! += padL * barEnv * 0.035;
    right[i]! += padR * barEnv * 0.035;
  }

  // 3. Crisp transition chimes synced to each scene transition
  for (let idx = 1; idx < sceneStartTimesSec.length; idx += 1) {
    const triggerSec = sceneStartTimesSec[idx]!;
    if (triggerSec <= 0 || triggerSec >= durationSec - 0.2) {
      continue;
    }
    const startSample = Math.floor(triggerSec * SAMPLE_RATE);
    const chimeLen = Math.min(Math.floor(0.32 * SAMPLE_RATE), totalSamples - startSample);
    const baseHz = idx === sceneStartTimesSec.length - 1 ? 880 : 659.25; // E5, or A5 on final CTA
    for (let i = 0; i < chimeLen; i += 1) {
      const t = i / SAMPLE_RATE;
      const env = (1 - Math.exp(-t * 300)) * Math.exp(-t * 11);
      const tone =
        Math.sin(2 * Math.PI * baseHz * t) * 0.65 +
        Math.sin(2 * Math.PI * (baseHz * 1.5) * t) * 0.35;
      const s = tone * env * 0.11;
      left[startSample + i]! += s * 0.94;
      right[startSample + i]! += s * 1.06;
    }
  }

  // 4. Master fade-in/out + soft limiter -> 16-bit PCM WAV
  const fadeInSamples = Math.floor(0.35 * SAMPLE_RATE);
  const fadeOutSamples = Math.floor(1.1 * SAMPLE_RATE);
  const dataSize = totalSamples * NUM_CHANNELS * (BITS_PER_SAMPLE / 8);
  const buffer = Buffer.allocUnsafe(44 + dataSize);

  buffer.write('RIFF', 0, 'ascii');
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8, 'ascii');
  buffer.write('fmt ', 12, 'ascii');
  buffer.writeUInt32LE(16, 16); // PCM header size
  buffer.writeUInt16LE(1, 20); // PCM linear format
  buffer.writeUInt16LE(NUM_CHANNELS, 22);
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * NUM_CHANNELS * (BITS_PER_SAMPLE / 8), 28);
  buffer.writeUInt16LE(NUM_CHANNELS * (BITS_PER_SAMPLE / 8), 32);
  buffer.writeUInt16LE(BITS_PER_SAMPLE, 34);
  buffer.write('data', 36, 'ascii');
  buffer.writeUInt32LE(dataSize, 40);

  let offset = 44;
  for (let i = 0; i < totalSamples; i += 1) {
    let gain = 0.85;
    if (i < fadeInSamples) {
      gain *= i / fadeInSamples;
    }
    const remaining = totalSamples - 1 - i;
    if (remaining < fadeOutSamples) {
      gain *= Math.max(0, remaining / fadeOutSamples);
    }

    const sampleL = softClip(left[i]! * gain);
    const sampleR = softClip(right[i]! * gain);

    buffer.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(sampleL * 32767))), offset);
    offset += 2;
    buffer.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(sampleR * 32767))), offset);
    offset += 2;
  }

  return buffer;
}

export function writeSynthesizedWavFile(outPath: string, options: SynthOptions): string {
  const wav = synthesizeTrackWavBuffer(options);
  fs.writeFileSync(outPath, wav);
  return outPath;
}
