import type { AudioMood } from '../types';

export type LeadTimbre =
  'marimba' | 'bell' | 'synth' | 'electric' | 'pluck' | 'pulse' | 'harp' | 'organ';

export interface AlbumTrack {
  id: string;
  trackNumber: number;
  title: string;
  mood: AudioMood;
  bpm: number;
  rootMidi: number;
  keyLabel: string;
  chords: number[][];
  kickSteps: number[];
  snareSteps: number[];
  hatMode: 'offbeat' | 'eighth' | 'sixteenth' | 'swing';
  bassStyle: 'octave' | 'driving' | 'syncopated' | 'sub';
  arpSteps: number[];
  timbre: LeadTimbre;
  padLevel: number;
  noiseSeed: number;
}

const KEYS: Array<{ name: string; rootMidi: number; minor: boolean }> = [
  { name: 'Am', rootMidi: 45, minor: true },
  { name: 'Em', rootMidi: 40, minor: true },
  { name: 'Dm', rootMidi: 38, minor: true },
  { name: 'Cm', rootMidi: 36, minor: true },
  { name: 'Gm', rootMidi: 43, minor: true },
  { name: 'F#m', rootMidi: 42, minor: true },
  { name: 'Bm', rootMidi: 47, minor: true },
  { name: 'Fm', rootMidi: 41, minor: true },
  { name: 'C', rootMidi: 36, minor: false },
  { name: 'G', rootMidi: 43, minor: false },
  { name: 'F', rootMidi: 41, minor: false },
  { name: 'D', rootMidi: 38, minor: false },
];

// Scale semitone degrees relative to root: natural minor vs major
const MINOR_SCALE = [0, 2, 3, 5, 7, 8, 10];
const MAJOR_SCALE = [0, 2, 4, 5, 7, 9, 11];

function buildTriad(rootMidi: number, minor: boolean, scaleDegree: number): number[] {
  const scale = minor ? MINOR_SCALE : MAJOR_SCALE;
  const noteAt = (deg: number): number => {
    const oct = Math.floor(deg / 7);
    const idx = ((deg % 7) + 7) % 7;
    return rootMidi + oct * 12 + scale[idx]!;
  };
  const bass = noteAt(scaleDegree);
  return [
    bass,
    noteAt(scaleDegree) + 12,
    noteAt(scaleDegree + 2) + 12,
    noteAt(scaleDegree + 4) + 12,
  ];
}

const MINOR_PROGRESSIONS: number[][] = [
  [0, 5, 2, 6], // i - VI - III - VII
  [0, 3, 6, 2], // i - iv - VII - III
  [0, 6, 5, 4], // i - VII - VI - v
  [0, 2, 5, 6], // i - III - VI - VII
  [0, 4, 5, 3], // i - v - VI - iv
];

const MAJOR_PROGRESSIONS: number[][] = [
  [0, 4, 5, 3], // I - V - vi - IV
  [1, 4, 0, 5], // ii - V - I - vi
  [0, 3, 5, 4], // I - IV - vi - V
  [3, 4, 2, 5], // IV - V - iii - vi
  [0, 2, 3, 4], // I - iii - IV - V
];

interface DrumPattern {
  kickSteps: number[];
  snareSteps: number[];
  hatMode: AlbumTrack['hatMode'];
}

const DRUM_PATTERNS_BY_MOOD: Record<AudioMood, DrumPattern[]> = {
  energetic: [
    { kickSteps: [0, 4, 8, 12], snareSteps: [4, 12], hatMode: 'offbeat' },
    { kickSteps: [0, 4, 8, 12], snareSteps: [4, 12], hatMode: 'sixteenth' },
    { kickSteps: [0, 3, 8, 11], snareSteps: [4, 12], hatMode: 'eighth' },
    { kickSteps: [0, 4, 6, 8, 12], snareSteps: [4, 12], hatMode: 'offbeat' },
    { kickSteps: [0, 4, 8, 12, 14], snareSteps: [4, 12], hatMode: 'sixteenth' },
  ],
  versus: [
    { kickSteps: [0, 6, 10], snareSteps: [8], hatMode: 'sixteenth' },
    { kickSteps: [0, 3, 6, 10, 12], snareSteps: [4, 12], hatMode: 'eighth' },
    { kickSteps: [0, 4, 8, 12], snareSteps: [4, 12], hatMode: 'swing' },
    { kickSteps: [0, 6, 8, 14], snareSteps: [4, 12], hatMode: 'sixteenth' },
    { kickSteps: [0, 3, 8, 12], snareSteps: [8], hatMode: 'eighth' },
  ],
  clean: [
    { kickSteps: [0, 6, 10], snareSteps: [4, 12], hatMode: 'offbeat' },
    { kickSteps: [0, 10], snareSteps: [4, 12], hatMode: 'swing' },
    { kickSteps: [0, 6, 10, 14], snareSteps: [4, 12], hatMode: 'eighth' },
    { kickSteps: [0, 4, 10], snareSteps: [4, 12], hatMode: 'offbeat' },
    { kickSteps: [0, 7, 10], snareSteps: [4, 12], hatMode: 'swing' },
  ],
};

const ARP_MOTIFS: number[][] = [
  [1, 2, 3, 2, 1, 3, 2, 3],
  [3, 2, 1, 2, 3, 1, 2, 3],
  [1, 3, 2, 3, 1, 2, 3, 1],
  [2, 3, 1, 2, 3, 1, 3, 2],
  [1, 1, 2, 3, 2, 3, 1, 2],
  [3, 1, 2, 3, 2, 1, 3, 2],
  [1, 2, 1, 3, 2, 3, 1, 3],
  [2, 1, 3, 2, 1, 3, 2, 1],
];

const TIMBRES_BY_MOOD: Record<AudioMood, LeadTimbre[]> = {
  energetic: ['synth', 'pluck', 'pulse', 'bell'],
  versus: ['pulse', 'synth', 'bell', 'electric'],
  clean: ['marimba', 'electric', 'harp', 'organ'],
};

const ADJECTIVES: Record<AudioMood, string[]> = {
  energetic: ['Volt', 'Turbo', 'Neon', 'Apex', 'Sprint', 'Pulse', 'Kinetic', 'Ignite'],
  versus: ['Clash', 'Rival', 'Dual', 'Titan', 'Strike', 'Faceoff', 'Edge', 'Surge'],
  clean: ['Pure', 'Calm', 'Crisp', 'Solar', 'Breeze', 'Flow', 'Smooth', 'Focus'],
};

const NOUNS = [
  'Drive',
  'Groove',
  'Wave',
  'Motion',
  'Vibe',
  'Beat',
  'Horizon',
  'Loop',
  'Rhythm',
  'Signal',
];

const BPM_RANGES: Record<AudioMood, number[]> = {
  energetic: [120, 122, 124, 126, 128, 130, 132, 134],
  versus: [114, 116, 118, 120, 122, 124, 126, 128],
  clean: [98, 102, 105, 108, 110, 112, 114, 116],
};

const BASS_STYLES_BY_MOOD: Record<AudioMood, AlbumTrack['bassStyle'][]> = {
  energetic: ['octave', 'driving'],
  versus: ['syncopated', 'octave'],
  clean: ['sub', 'syncopated'],
};

function build120TrackAlbum(): AlbumTrack[] {
  const tracks: AlbumTrack[] = [];
  const moods: AudioMood[] = ['energetic', 'versus', 'clean'];
  let trackNumber = 1;

  for (const mood of moods) {
    // 40 distinct tracks per mood = 120 unique tracks total
    for (let i = 0; i < 40; i += 1) {
      const key = KEYS[(i * 5 + moods.indexOf(mood) * 3) % KEYS.length]!;
      const progressions = key.minor ? MINOR_PROGRESSIONS : MAJOR_PROGRESSIONS;
      const prog = progressions[(i + Math.floor(i / 5)) % progressions.length]!;
      const chords = prog.map((deg) => buildTriad(key.rootMidi, key.minor, deg));

      const drumPool = DRUM_PATTERNS_BY_MOOD[mood];
      const drum = drumPool[i % drumPool.length]!;

      const timbrePool = TIMBRES_BY_MOOD[mood];
      const timbre = timbrePool[Math.floor(i / 2) % timbrePool.length]!;

      const bpmPool = BPM_RANGES[mood];
      const bpm = bpmPool[(i * 3 + Math.floor(i / 8)) % bpmPool.length]!;

      const arpSteps = ARP_MOTIFS[i % ARP_MOTIFS.length]!;
      const bassPool = BASS_STYLES_BY_MOOD[mood];
      const bassStyle = bassPool[(i + Math.floor(i / 4)) % bassPool.length]!;

      const adjPool = ADJECTIVES[mood];
      const adj = adjPool[i % adjPool.length]!;
      const noun = NOUNS[Math.floor(i / 4) % NOUNS.length]!;
      const title = `${adj} ${noun} #${String(trackNumber).padStart(3, '0')}`;

      tracks.push({
        id: `album-${String(trackNumber).padStart(3, '0')}-${mood}`,
        trackNumber,
        title,
        mood,
        bpm,
        rootMidi: key.rootMidi,
        keyLabel: key.name,
        chords,
        kickSteps: drum.kickSteps,
        snareSteps: drum.snareSteps,
        hatMode: drum.hatMode,
        bassStyle,
        arpSteps,
        timbre,
        padLevel: mood === 'clean' ? 0.036 : 0.024,
        noiseSeed: 100003 + trackNumber * 7919,
      });
      trackNumber += 1;
    }
  }

  return tracks;
}

export const ALBUM_TRACKS: AlbumTrack[] = build120TrackAlbum();

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Deterministically shuffles the 40 compatible tracks for the given mood so consecutive videos
 * always pick a non-repeating compatible song from the 120-track album.
 */
export function pickCompatibleAlbumTrack(mood: AudioMood, seed: number): AlbumTrack {
  const compatible = ALBUM_TRACKS.filter((t) => t.mood === mood);
  const rand = mulberry32(202612 ^ (mood.length * 131));
  const shuffled = [...compatible];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = shuffled[i];
    const swap = shuffled[j];
    if (tmp && swap) {
      shuffled[i] = swap;
      shuffled[j] = tmp;
    }
  }
  const idx = Math.abs(seed) % shuffled.length;
  return shuffled[idx]!;
}
