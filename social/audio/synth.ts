import fs from 'node:fs';
import type { AudioMood } from '../types';

export const SAMPLE_RATE = 48000;
export const NUM_CHANNELS = 2;
export const BITS_PER_SAMPLE = 16;

interface SynthOptions {
  durationSec: number;
  mood: AudioMood;
  sceneStartTimesSec: number[];
  variant?: number;
}

interface GrooveProfile {
  name: string;
  bpm: number;
  chords: number[][];
  kickSteps: number[];
  snareSteps: number[];
  hatDensity: 1 | 2 | 4;
  arpSteps: number[];
  bassOctaveJump: boolean;
  timbre: 'marimba' | 'bell' | 'synth' | 'electric' | 'pluck' | 'pulse';
}

const GROOVE_LIBRARY: GrooveProfile[] = [
  {
    name: 'Emerald Drive (Em)',
    bpm: 122,
    chords: [
      [40, 52, 55, 59], // Em
      [36, 48, 52, 55], // C
      [43, 55, 59, 62], // G
      [38, 50, 54, 57], // D
    ],
    kickSteps: [0, 4, 8, 12],
    snareSteps: [4, 12],
    hatDensity: 2,
    arpSteps: [1, 2, 3, 2, 1, 3, 2, 3],
    bassOctaveJump: true,
    timbre: 'pluck',
  },
  {
    name: 'Ocean Bounce (Am)',
    bpm: 112,
    chords: [
      [45, 57, 60, 64], // Am
      [41, 53, 57, 60], // F
      [36, 48, 52, 55], // C
      [43, 55, 59, 62], // G
    ],
    kickSteps: [0, 3, 6, 10, 12],
    snareSteps: [4, 12],
    hatDensity: 1,
    arpSteps: [2, 3, 1, 2, 3, 1, 3, 2],
    bassOctaveJump: false,
    timbre: 'marimba',
  },
  {
    name: 'Amber Pulse (Dm)',
    bpm: 126,
    chords: [
      [38, 50, 53, 57], // Dm
      [46, 58, 62, 65], // Bb
      [41, 53, 57, 60], // F
      [45, 57, 60, 64], // Am
    ],
    kickSteps: [0, 4, 8, 12],
    snareSteps: [4, 12],
    hatDensity: 4,
    arpSteps: [1, 3, 2, 3, 1, 2, 3, 1],
    bassOctaveJump: true,
    timbre: 'synth',
  },
  {
    name: 'Crimson Half-Time (Cm)',
    bpm: 108,
    chords: [
      [36, 48, 51, 55], // Cm
      [44, 56, 60, 63], // Ab
      [39, 51, 55, 58], // Eb
      [43, 55, 58, 62], // Gm
    ],
    kickSteps: [0, 6, 10],
    snareSteps: [8],
    hatDensity: 2,
    arpSteps: [1, 2, 3, 1, 2, 3, 2, 1],
    bassOctaveJump: false,
    timbre: 'bell',
  },
  {
    name: 'Violet Uplift (F#m)',
    bpm: 118,
    chords: [
      [42, 54, 57, 61], // F#m
      [38, 50, 54, 57], // D
      [45, 57, 61, 64], // A
      [40, 52, 56, 59], // E
    ],
    kickSteps: [0, 4, 8, 12],
    snareSteps: [4, 12],
    hatDensity: 2,
    arpSteps: [3, 2, 1, 2, 3, 1, 2, 3],
    bassOctaveJump: false,
    timbre: 'electric',
  },
  {
    name: 'Mint Chill (Cmaj7)',
    bpm: 104,
    chords: [
      [36, 48, 52, 55, 59], // Cmaj7
      [43, 55, 59, 62], // G
      [45, 57, 60, 64], // Am
      [41, 53, 57, 60], // F
    ],
    kickSteps: [0, 6, 10, 14],
    snareSteps: [4, 12],
    hatDensity: 1,
    arpSteps: [1, 2, 3, 4, 3, 2, 1, 2],
    bassOctaveJump: false,
    timbre: 'marimba',
  },
  {
    name: 'Cobalt Tempo (Gm)',
    bpm: 128,
    chords: [
      [43, 55, 58, 62], // Gm
      [39, 51, 55, 58], // Eb
      [46, 58, 62, 65], // Bb
      [41, 53, 57, 60], // F
    ],
    kickSteps: [0, 4, 8, 12],
    snareSteps: [4, 12],
    hatDensity: 4,
    arpSteps: [2, 1, 3, 2, 1, 3, 2, 1],
    bassOctaveJump: true,
    timbre: 'pulse',
  },
  {
    name: 'Volt Groove (Bm)',
    bpm: 120,
    chords: [
      [47, 59, 62, 66], // Bm
      [43, 55, 59, 62], // G
      [38, 50, 54, 57], // D
      [42, 54, 57, 61], // F#m
    ],
    kickSteps: [0, 3, 8, 11],
    snareSteps: [4, 12],
    hatDensity: 2,
    arpSteps: [1, 3, 2, 1, 3, 2, 3, 2],
    bassOctaveJump: true,
    timbre: 'synth',
  },
];

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Deterministic 32-bit LCG noise generator seeded per track variant.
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

function synthesizeLeadSample(timbre: GrooveProfile['timbre'], hz: number, t: number): number {
  switch (timbre) {
    case 'marimba': {
      const f = Math.sin(2 * Math.PI * hz * t);
      const h4 = Math.sin(2 * Math.PI * hz * 4 * t) * 0.22 * Math.exp(-t * 32);
      return (f + h4) * 0.1;
    }
    case 'bell': {
      const f = Math.sin(2 * Math.PI * hz * t);
      const mod = Math.sin(2 * Math.PI * (hz * 2.0) * t) * 0.35 * Math.exp(-t * 14);
      const shimmer = Math.sin(2 * Math.PI * (hz * 3.0) * t) * 0.12 * Math.exp(-t * 22);
      return (f + mod + shimmer) * 0.085;
    }
    case 'electric': {
      const f = Math.sin(2 * Math.PI * hz * t);
      const h2 = Math.sin(2 * Math.PI * hz * 2 * t) * 0.35;
      const h3 = Math.sin(2 * Math.PI * hz * 3 * t) * 0.15 * Math.exp(-t * 18);
      return (f + h2 + h3) * 0.075;
    }
    case 'synth': {
      const p1 = ((t * hz) % 1) * 2 - 1;
      const p2 = ((t * hz * 1.004) % 1) * 2 - 1;
      return (p1 + p2) * 0.032;
    }
    case 'pulse': {
      const sq = Math.sin(2 * Math.PI * hz * t) >= 0 ? 1 : -1;
      const sub = Math.sin(2 * Math.PI * hz * t);
      return (sq * 0.35 + sub * 0.65) * 0.075;
    }
    case 'pluck':
    default: {
      const f = Math.sin(2 * Math.PI * hz * t);
      const h2 = Math.sin(2 * Math.PI * hz * 2 * t) * 0.28 * Math.exp(-t * 16);
      return (f + h2) * 0.09;
    }
  }
}

/**
 * Renders a distinct stereo 16-bit 48kHz PCM WAV track deterministically per `variant`.
 * Zero AI models or external audio samples required.
 */
export function synthesizeTrackWavBuffer(options: SynthOptions): Buffer {
  const { durationSec, mood, sceneStartTimesSec, variant = 0 } = options;
  const totalSamples = Math.max(1, Math.round(durationSec * SAMPLE_RATE));
  const left = new Float32Array(totalSamples);
  const right = new Float32Array(totalSamples);

  const moodOffset = mood === 'energetic' ? 0 : mood === 'versus' ? 2 : 1;
  const profileIndex = Math.abs(variant + moodOffset) % GROOVE_LIBRARY.length;
  const profile = GROOVE_LIBRARY[profileIndex]!;

  // Small deterministic tempo & transpose offset so even repeating cycles sound distinct
  const cycleRound = Math.floor(Math.abs(variant) / GROOVE_LIBRARY.length);
  const transposeSemitones = ((cycleRound * 2) % 5) - 2; // -2 to +2 semitones
  const bpm = profile.bpm + (cycleRound % 3) * 2;

  const beatSec = 60 / bpm;
  const sixteenthSec = beatSec / 4;
  const totalSixteenths = Math.ceil(durationSec / sixteenthSec);
  const randNoise = createDeterministicNoise(90210 + variant * 7919);

  // 1. Drums + Bass + Distinct Lead Pattern
  for (let step = 0; step < totalSixteenths; step += 1) {
    const startSec = step * sixteenthSec;
    const startSample = Math.floor(startSec * SAMPLE_RATE);
    const stepInBar = step % 16;
    const barIndex = Math.floor(step / 16);
    const chord = profile.chords[barIndex % profile.chords.length]!;
    const bassMidi = chord[0]! + transposeSemitones;

    // Kick drum
    if (profile.kickSteps.includes(stepInBar)) {
      const kickLen = Math.min(Math.floor(0.22 * SAMPLE_RATE), totalSamples - startSample);
      let phase = 0;
      for (let i = 0; i < kickLen; i += 1) {
        const t = i / SAMPLE_RATE;
        const freq = 44 + 88 * Math.exp(-t * 28);
        phase += (2 * Math.PI * freq) / SAMPLE_RATE;
        const env = Math.exp(-t * 14) * (1 - Math.exp(-t * 450));
        const s = Math.sin(phase) * env * 0.4;
        left[startSample + i]! += s;
        right[startSample + i]! += s;
      }
    }

    // Snare / Clap
    if (profile.snareSteps.includes(stepInBar)) {
      const snareLen = Math.min(Math.floor(0.14 * SAMPLE_RATE), totalSamples - startSample);
      let lp = 0;
      for (let i = 0; i < snareLen; i += 1) {
        const t = i / SAMPLE_RATE;
        const raw = randNoise();
        lp = lp * 0.65 + raw * 0.35;
        const tone = Math.sin(2 * Math.PI * 195 * t) * Math.exp(-t * 32);
        const env = Math.exp(-t * 24);
        const s = (lp * 0.2 + tone * 0.13) * env;
        left[startSample + i]! += s * 0.96;
        right[startSample + i]! += s * 1.04;
      }
    }

    // Hi-hat density per groove
    const isHat =
      profile.hatDensity === 4
        ? true
        : profile.hatDensity === 2
          ? stepInBar % 2 === 1
          : stepInBar % 4 === 2;
    if (isHat) {
      const hatLen = Math.min(Math.floor(0.042 * SAMPLE_RATE), totalSamples - startSample);
      let prev = 0;
      const level = stepInBar % 4 === 2 ? 0.08 : 0.045;
      for (let i = 0; i < hatLen; i += 1) {
        const t = i / SAMPLE_RATE;
        const n = randNoise();
        const hp = n - prev * 0.88;
        prev = n;
        const env = Math.exp(-t * 85);
        const pan = stepInBar % 4 === 1 ? 0.88 : 1.12;
        left[startSample + i]! += hp * env * level * (2 - pan);
        right[startSample + i]! += hp * env * level * pan;
      }
    }

    // Bassline (eighth-note bounce or sustained groove)
    if (stepInBar % 2 === 0) {
      const octaveBoost = profile.bassOctaveJump && stepInBar % 4 === 2 ? 12 : 0;
      const noteFreq = midiToHz(bassMidi + octaveBoost);
      const noteLen = Math.min(
        Math.floor(sixteenthSec * 1.85 * SAMPLE_RATE),
        totalSamples - startSample,
      );
      let lp = 0;
      for (let i = 0; i < noteLen; i += 1) {
        const t = i / SAMPLE_RATE;
        const saw = ((t * noteFreq) % 1) * 2 - 1;
        const sub = Math.sin(2 * Math.PI * noteFreq * t);
        lp = lp * 0.88 + saw * 0.12;
        const env = (1 - Math.exp(-t * 160)) * Math.exp(-t * 7.5);
        const s = (lp * 0.22 + sub * 0.22) * env;
        left[startSample + i]! += s;
        right[startSample + i]! += s;
      }
    }

    // Melodic Lead / Arpeggio
    if (stepInBar % 2 === 0) {
      const idxOffset = variant % profile.arpSteps.length;
      const chordNoteIdx =
        profile.arpSteps[(Math.floor(stepInBar / 2) + idxOffset) % profile.arpSteps.length] ?? 1;
      const leadMidi = (chord[chordNoteIdx % chord.length] ?? 60) + 12 + transposeSemitones;
      const leadHz = midiToHz(leadMidi);
      const leadLen = Math.min(Math.floor(0.28 * SAMPLE_RATE), totalSamples - startSample);
      const stereoTilt = stepInBar % 4 === 0 ? 0.84 : 1.16;
      for (let i = 0; i < leadLen; i += 1) {
        const t = i / SAMPLE_RATE;
        const env = (1 - Math.exp(-t * 220)) * Math.exp(-t * 10);
        const s = synthesizeLeadSample(profile.timbre, leadHz, t) * env;
        left[startSample + i]! += s * (2 - stereoTilt);
        right[startSample + i]! += s * stereoTilt;
      }
    }
  }

  // 2. Warm sustained chord pad across the track
  const barDurationSec = sixteenthSec * 16;
  for (let i = 0; i < totalSamples; i += 1) {
    const t = i / SAMPLE_RATE;
    const barIndex = Math.floor(t / barDurationSec);
    const localBarT = t % barDurationSec;
    const chord = profile.chords[barIndex % profile.chords.length]!;
    const barEnv =
      Math.min(1, localBarT / 0.12) * Math.min(1, (barDurationSec - localBarT) / 0.12 + 0.15);

    let padL = 0;
    let padR = 0;
    for (let v = 1; v < Math.min(4, chord.length); v += 1) {
      const hz = midiToHz(chord[v]! + transposeSemitones);
      padL += Math.sin(2 * Math.PI * (hz * 0.9985) * t);
      padR += Math.sin(2 * Math.PI * (hz * 1.0015) * t);
    }
    left[i]! += padL * barEnv * 0.032;
    right[i]! += padR * barEnv * 0.032;
  }

  // 3. Crisp transition chimes synced to scene boundaries
  for (let idx = 1; idx < sceneStartTimesSec.length; idx += 1) {
    const triggerSec = sceneStartTimesSec[idx]!;
    if (triggerSec <= 0 || triggerSec >= durationSec - 0.2) {
      continue;
    }
    const startSample = Math.floor(triggerSec * SAMPLE_RATE);
    const chimeLen = Math.min(Math.floor(0.32 * SAMPLE_RATE), totalSamples - startSample);
    const baseMidi = (idx === sceneStartTimesSec.length - 1 ? 81 : 76) + transposeSemitones;
    const baseHz = midiToHz(baseMidi);
    for (let i = 0; i < chimeLen; i += 1) {
      const t = i / SAMPLE_RATE;
      const env = (1 - Math.exp(-t * 300)) * Math.exp(-t * 11);
      const tone =
        Math.sin(2 * Math.PI * baseHz * t) * 0.65 +
        Math.sin(2 * Math.PI * (baseHz * 1.5) * t) * 0.35;
      const s = tone * env * 0.1;
      left[startSample + i]! += s * 0.94;
      right[startSample + i]! += s * 1.06;
    }
  }

  // 4. Master fade-in/out + soft limiter -> 16-bit 48kHz stereo PCM WAV
  const fadeInSamples = Math.floor(0.35 * SAMPLE_RATE);
  const fadeOutSamples = Math.floor(1.1 * SAMPLE_RATE);
  const dataSize = totalSamples * NUM_CHANNELS * (BITS_PER_SAMPLE / 8);
  const buffer = Buffer.allocUnsafe(44 + dataSize);

  buffer.write('RIFF', 0, 'ascii');
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8, 'ascii');
  buffer.write('fmt ', 12, 'ascii');
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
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
