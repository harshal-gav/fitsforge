import fs from 'node:fs';
import type { AudioMood } from '../types';
import { pickCompatibleAlbumTrack, type AlbumTrack, type LeadTimbre } from './album';

export const SAMPLE_RATE = 48000;
export const NUM_CHANNELS = 2;
export const BITS_PER_SAMPLE = 16;

interface SynthOptions {
  durationSec: number;
  mood: AudioMood;
  sceneStartTimesSec: number[];
  sceneKinds?: string[];
  variant?: number;
  track?: AlbumTrack;
  duckingRangesSec?: Array<{ startSec: number; endSec: number }>;
}

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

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

function synthesizeLeadSample(timbre: LeadTimbre, hz: number, t: number): number {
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
    case 'harp': {
      const f = Math.sin(2 * Math.PI * hz * t);
      const h2 = Math.sin(2 * Math.PI * hz * 2 * t) * 0.42 * Math.exp(-t * 9);
      const h3 = Math.sin(2 * Math.PI * hz * 3 * t) * 0.2 * Math.exp(-t * 15);
      return (f + h2 + h3) * 0.08;
    }
    case 'organ': {
      const f = Math.sin(2 * Math.PI * hz * t);
      const h2 = Math.sin(2 * Math.PI * hz * 2 * t) * 0.5;
      const h3 = Math.sin(2 * Math.PI * hz * 3 * t) * 0.25;
      return (f + h2 + h3) * 0.055;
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
 * Renders a stereo 16-bit 48kHz PCM WAV track for a compatible song from the 120-track album.
 * Zero AI models required. Supports optional voice-ducking attenuation envelope.
 */
export function synthesizeTrackWavBuffer(options: SynthOptions): Buffer {
  const { durationSec, mood, sceneStartTimesSec, variant = 0, duckingRangesSec } = options;
  const track = options.track ?? pickCompatibleAlbumTrack(mood, variant);
  const totalSamples = Math.max(1, Math.round(durationSec * SAMPLE_RATE));
  const left = new Float32Array(totalSamples);
  const right = new Float32Array(totalSamples);

  const beatSec = 60 / track.bpm;
  const sixteenthSec = beatSec / 4;
  const totalSixteenths = Math.ceil(durationSec / sixteenthSec);
  const randNoise = createDeterministicNoise(track.noiseSeed);

  for (let step = 0; step < totalSixteenths; step += 1) {
    const startSec = step * sixteenthSec;
    const startSample = Math.floor(startSec * SAMPLE_RATE);
    const stepInBar = step % 16;
    const barIndex = Math.floor(step / 16);
    const chord = track.chords[barIndex % track.chords.length]!;
    const bassMidi = chord[0]!;

    // Kick
    if (track.kickSteps.includes(stepInBar)) {
      const kickLen = Math.min(Math.floor(0.22 * SAMPLE_RATE), totalSamples - startSample);
      let phase = 0;
      for (let i = 0; i < kickLen; i += 1) {
        const t = i / SAMPLE_RATE;
        const freq = 44 + 88 * Math.exp(-t * 28);
        phase += (2 * Math.PI * freq) / SAMPLE_RATE;
        const env = Math.exp(-t * 14) * (1 - Math.exp(-t * 450));
        const s = Math.sin(phase) * env * 0.36;
        left[startSample + i]! += s;
        right[startSample + i]! += s;
      }
    }

    // Snare / Clap
    if (track.snareSteps.includes(stepInBar)) {
      const snareLen = Math.min(Math.floor(0.14 * SAMPLE_RATE), totalSamples - startSample);
      let lp = 0;
      for (let i = 0; i < snareLen; i += 1) {
        const t = i / SAMPLE_RATE;
        const raw = randNoise();
        lp = lp * 0.65 + raw * 0.35;
        const tone = Math.sin(2 * Math.PI * 195 * t) * Math.exp(-t * 32);
        const env = Math.exp(-t * 24);
        const s = (lp * 0.18 + tone * 0.12) * env;
        left[startSample + i]! += s * 0.96;
        right[startSample + i]! += s * 1.04;
      }
    }

    // Hats
    const isHat =
      track.hatMode === 'sixteenth'
        ? true
        : track.hatMode === 'eighth'
          ? stepInBar % 2 === 0
          : track.hatMode === 'swing'
            ? stepInBar % 4 === 3 || stepInBar % 4 === 1
            : stepInBar % 2 === 1;
    if (isHat) {
      const hatLen = Math.min(Math.floor(0.04 * SAMPLE_RATE), totalSamples - startSample);
      let prev = 0;
      const level = stepInBar % 4 === 2 ? 0.07 : 0.04;
      for (let i = 0; i < hatLen; i += 1) {
        const t = i / SAMPLE_RATE;
        const n = randNoise();
        const hp = n - prev * 0.88;
        prev = n;
        const env = Math.exp(-t * 88);
        const pan = stepInBar % 4 === 1 ? 0.88 : 1.12;
        left[startSample + i]! += hp * env * level * (2 - pan);
        right[startSample + i]! += hp * env * level * pan;
      }
    }

    // Bassline
    const isBassHit =
      track.bassStyle === 'sub'
        ? stepInBar === 0 || stepInBar === 8
        : track.bassStyle === 'syncopated'
          ? stepInBar === 0 || stepInBar === 3 || stepInBar === 8 || stepInBar === 11
          : stepInBar % 2 === 0;
    if (isBassHit) {
      const octaveBoost = track.bassStyle === 'octave' && stepInBar % 4 === 2 ? 12 : 0;
      const noteFreq = midiToHz(bassMidi + octaveBoost);
      const durMult = track.bassStyle === 'sub' ? 6.5 : 1.85;
      const noteLen = Math.min(
        Math.floor(sixteenthSec * durMult * SAMPLE_RATE),
        totalSamples - startSample,
      );
      let lp = 0;
      for (let i = 0; i < noteLen; i += 1) {
        const t = i / SAMPLE_RATE;
        const saw = ((t * noteFreq) % 1) * 2 - 1;
        const sub = Math.sin(2 * Math.PI * noteFreq * t);
        lp = lp * 0.88 + saw * 0.12;
        const env =
          (1 - Math.exp(-t * 160)) * Math.exp(-t * (track.bassStyle === 'sub' ? 3.5 : 7.5));
        const s = (lp * 0.18 + sub * 0.2) * env;
        left[startSample + i]! += s;
        right[startSample + i]! += s;
      }
    }

    // Lead Arpeggio
    if (stepInBar % 2 === 0) {
      const chordNoteIdx = track.arpSteps[Math.floor(stepInBar / 2) % track.arpSteps.length] ?? 1;
      const leadMidi = (chord[chordNoteIdx % chord.length] ?? 60) + 12;
      const leadHz = midiToHz(leadMidi);
      const leadLen = Math.min(Math.floor(0.28 * SAMPLE_RATE), totalSamples - startSample);
      const stereoTilt = stepInBar % 4 === 0 ? 0.84 : 1.16;
      for (let i = 0; i < leadLen; i += 1) {
        const t = i / SAMPLE_RATE;
        const env = (1 - Math.exp(-t * 220)) * Math.exp(-t * 10);
        const s = synthesizeLeadSample(track.timbre, leadHz, t) * env;
        left[startSample + i]! += s * (2 - stereoTilt);
        right[startSample + i]! += s * stereoTilt;
      }
    }
  }

  // Chord pad
  const barDurationSec = sixteenthSec * 16;
  for (let i = 0; i < totalSamples; i += 1) {
    const t = i / SAMPLE_RATE;
    const barIndex = Math.floor(t / barDurationSec);
    const localBarT = t % barDurationSec;
    const chord = track.chords[barIndex % track.chords.length]!;
    const barEnv =
      Math.min(1, localBarT / 0.12) * Math.min(1, (barDurationSec - localBarT) / 0.12 + 0.15);

    let padL = 0;
    let padR = 0;
    for (let v = 1; v < Math.min(4, chord.length); v += 1) {
      const hz = midiToHz(chord[v]!);
      padL += Math.sin(2 * Math.PI * (hz * 0.9985) * t);
      padR += Math.sin(2 * Math.PI * (hz * 1.0015) * t);
    }
    left[i]! += padL * barEnv * track.padLevel;
    right[i]! += padR * barEnv * track.padLevel;
  }

  // Dynamic viral SFX transitions: crisp filtered whoosh + pop/alert/ding at scene cuts
  const sfxNoise = createDeterministicNoise(track.noiseSeed ^ 0x9e3779b9);
  for (let idx = 0; idx < sceneStartTimesSec.length; idx += 1) {
    const triggerSec = sceneStartTimesSec[idx]!;
    if (triggerSec < 0 || triggerSec >= durationSec - 0.2) {
      continue;
    }
    const kind = options.sceneKinds?.[idx] ?? '';
    const isHook = idx === 0;
    const isAlert = kind === 'mistake_cards';
    const isCta = kind === 'cta_card';

    // Short whoosh leading into non-hook scene cuts
    if (!isHook && triggerSec > 0.14) {
      const whooshStart = Math.max(0, Math.floor((triggerSec - 0.13) * SAMPLE_RATE));
      const whooshLen = Math.min(Math.floor(0.2 * SAMPLE_RATE), totalSamples - whooshStart);
      let bp = 0;
      for (let i = 0; i < whooshLen; i += 1) {
        const t = i / SAMPLE_RATE;
        const p = i / Math.max(1, whooshLen - 1);
        const env = Math.sin(Math.PI * p);
        const raw = sfxNoise();
        bp = bp * (0.72 - p * 0.25) + raw * (0.28 + p * 0.25);
        const s = bp * env * 0.14;
        left[whooshStart + i]! += s * 0.92;
        right[whooshStart + i]! += s * 1.08;
      }
    }

    // Crisp tonal pop / alert thud / chime right on the beat
    const startSample = Math.floor(triggerSec * SAMPLE_RATE);
    const chimeLen = Math.min(Math.floor(0.28 * SAMPLE_RATE), totalSamples - startSample);
    const baseHz = isAlert
      ? 148
      : isHook
        ? midiToHz(track.rootMidi + 24)
        : midiToHz(track.rootMidi + (isCta ? 36 : 31));

    for (let i = 0; i < chimeLen; i += 1) {
      const t = i / SAMPLE_RATE;
      const env = (1 - Math.exp(-t * 340)) * Math.exp(-t * (isAlert ? 16 : 13));
      const pitchSweep = isAlert ? baseHz * (1 + 0.45 * Math.exp(-t * 28)) : baseHz;
      const tone =
        Math.sin(2 * Math.PI * pitchSweep * t) * 0.65 +
        Math.sin(2 * Math.PI * (pitchSweep * (isAlert ? 1.414 : 1.5)) * t) * 0.35;
      const s = tone * env * (isAlert ? 0.16 : 0.11);
      left[startSample + i]! += s * 0.94;
      right[startSample + i]! += s * 1.06;
    }
  }

  // Master fade-in/out + optional voice ducking -> 16-bit 48kHz stereo PCM WAV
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

  const hasVoiceDuck = Boolean(duckingRangesSec && duckingRangesSec.length > 0);
  let duckIdx = 0;

  let offset = 44;
  for (let i = 0; i < totalSamples; i += 1) {
    let gain = hasVoiceDuck ? 0.44 : 0.85;
    if (hasVoiceDuck && duckingRangesSec) {
      const t = i / SAMPLE_RATE;
      while (duckIdx < duckingRangesSec.length && t > duckingRangesSec[duckIdx]!.endSec) {
        duckIdx += 1;
      }
      const range = duckingRangesSec[duckIdx];
      if (range && t >= range.startSec && t <= range.endSec) {
        gain = 0.20; // Duck music cleanly so presenter voice cuts through clearly
      }
    }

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
