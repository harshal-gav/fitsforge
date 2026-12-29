import { describe, expect, it } from 'vitest';
import { synthesizeTrackWavBuffer, SAMPLE_RATE } from '@/social/audio/synth';
import { buildDailyVideoScript, buildVideoScript } from '@/social/content/builders';
import {
  FOOD_BATTLE_PAIRS,
  FORMAT_ROTATION,
  GOAL_BLUEPRINT_PRESETS,
  getPromoPresets,
  getTopicsForFormat,
  parseUtcDateDays,
  selectDailyTopic,
} from '@/social/content/catalog';
import { publishFacebookPageReel } from '@/social/publishers/facebook';
import { publishInstagramReel } from '@/social/publishers/instagram';
import { publishYouTubeShort } from '@/social/publishers/youtube';

describe('social video content pipeline', () => {
  it('rotates evenly across all 5 formats with unique topics over 35 consecutive days', () => {
    const startDays = parseUtcDateDays('2026-12-29');
    const seenIds = new Set<string>();
    const seenFormats = new Set<string>();

    for (let offset = 0; offset < 35; offset += 1) {
      const dateStr = new Date((startDays + offset) * 86_400_000).toISOString().slice(0, 10);
      const selection = selectDailyTopic({ date: dateStr });
      const script = buildVideoScript(selection);

      expect(script.totalDurationSec).toBeGreaterThanOrEqual(30);
      expect(script.totalDurationSec).toBeLessThanOrEqual(60);
      expect(script.youtubeTitle.length).toBeLessThanOrEqual(100);
      expect(script.youtubeTitle).toContain('#Shorts');
      expect(script.youtubeDescription).toContain('$9.99');
      expect(script.youtubeDescription).toContain('fitsforge.com');
      expect(script.instagramCaption.length).toBeLessThanOrEqual(2200);
      expect(script.instagramCaption).toContain('$9.99');
      expect(script.instagramCaption).toContain('fitsforge.com');
      expect(script.ctaUrl).toContain('fitsforge.com');

      seenFormats.add(script.format);
      expect(seenIds.has(`${script.format}:${script.slug}`)).toBe(false);
      seenIds.add(`${script.format}:${script.slug}`);
    }

    expect(seenFormats.size).toBe(FORMAT_ROTATION.length);
  });

  it('produces 24 distinct hourly scripts per day rotating themes, audio, and $9.99 Pro CTA', () => {
    const seenHourIds = new Set<string>();
    const seenTopics = new Set<string>();
    const seenThemes = new Set<string>();
    const seenAudioVariants = new Set<number>();

    for (let hour = 0; hour < 24; hour += 1) {
      const selection = selectDailyTopic({ date: '2026-12-29', hour });
      const script = buildVideoScript(selection);

      expect(seenHourIds.has(script.id)).toBe(false);
      seenHourIds.add(script.id);
      expect(seenTopics.has(`${script.format}:${script.slug}`)).toBe(false);
      seenTopics.add(`${script.format}:${script.slug}`);
      seenThemes.add(script.themeId);
      seenAudioVariants.add(script.audioVariant);

      const cta = script.scenes[script.scenes.length - 1];
      expect(cta?.kind).toBe('cta_card');
      if (cta?.kind === 'cta_card') {
        expect(cta.priceTag).toContain('$9.99');
        expect(cta.ctaUrlLabel).toContain('fitsforge.com');
      }
    }

    expect(seenThemes.size).toBe(8);
    expect(seenAudioVariants.size).toBe(24);
  });

  it('generates valid 30-60s scripts for every exercise, spotlight food, battle, blueprint, and promo', () => {
    for (const format of FORMAT_ROTATION) {
      const topics = getTopicsForFormat(format);
      expect(topics.length).toBeGreaterThan(0);

      for (const topic of topics) {
        const script = buildVideoScript({
          date: '2026-12-29',
          dayIndex: 0,
          topic,
        });
        expect(script.totalDurationSec).toBeGreaterThanOrEqual(30);
        expect(script.totalDurationSec).toBeLessThanOrEqual(60);
        expect(script.youtubeTitle).not.toMatch(/[<>]/);
        expect(script.youtubeDescription).not.toMatch(/[<>]/);
        expect(script.scenes.length).toBeGreaterThanOrEqual(4);
        expect(script.scenes[0]?.kind).toBe('hook');
        expect(script.scenes[script.scenes.length - 1]?.kind).toBe('cta_card');
      }
    }

    expect(FOOD_BATTLE_PAIRS.length).toBeGreaterThanOrEqual(10);
    expect(GOAL_BLUEPRINT_PRESETS.length).toBeGreaterThanOrEqual(6);
    expect(getPromoPresets().length).toBeGreaterThanOrEqual(5);
  });

  it('deterministically builds the same script for the same date and hour', () => {
    const a = buildDailyVideoScript({ date: '2027-01-15', hour: 14 });
    const b = buildDailyVideoScript({ date: '2027-01-15', hour: 14 });
    expect(a).toEqual(b);
  });
});

describe('procedural WAV synthesizer', () => {
  it('writes a valid 16-bit stereo 44.1kHz RIFF WAV buffer with non-silent bounded audio', () => {
    const durationSec = 4;
    const wav = synthesizeTrackWavBuffer({
      durationSec,
      mood: 'energetic',
      sceneStartTimesSec: [0, 1.5, 3],
    });

    const expectedSamples = Math.round(durationSec * SAMPLE_RATE);
    expect(wav.toString('ascii', 0, 4)).toBe('RIFF');
    expect(wav.toString('ascii', 8, 12)).toBe('WAVE');
    expect(wav.byteLength).toBe(44 + expectedSamples * 2 * 2);

    let peak = 0;
    let nonZeroCount = 0;
    for (let offset = 44; offset < wav.byteLength; offset += 2) {
      const sample = Math.abs(wav.readInt16LE(offset));
      if (sample > 0) {
        nonZeroCount += 1;
      }
      if (sample > peak) {
        peak = sample;
      }
    }

    expect(nonZeroCount).toBeGreaterThan(expectedSamples);
    expect(peak).toBeGreaterThan(1000);
    expect(peak).toBeLessThanOrEqual(32767);
  });

  it('generates distinct audio waveforms across different track variants', () => {
    const wav0 = synthesizeTrackWavBuffer({
      durationSec: 3,
      mood: 'energetic',
      sceneStartTimesSec: [0, 1.5],
      variant: 0,
    });
    const wav1 = synthesizeTrackWavBuffer({
      durationSec: 3,
      mood: 'energetic',
      sceneStartTimesSec: [0, 1.5],
      variant: 1,
    });
    const wav2 = synthesizeTrackWavBuffer({
      durationSec: 3,
      mood: 'energetic',
      sceneStartTimesSec: [0, 1.5],
      variant: 2,
    });

    expect(wav0.equals(wav1)).toBe(false);
    expect(wav1.equals(wav2)).toBe(false);
    expect(wav0.equals(wav2)).toBe(false);
  });
});

describe('social publishers safety guards', () => {
  it('skips cleanly when credentials are missing and honors dryRun', async () => {
    const ytSkipped = await publishYouTubeShort(
      {
        videoPath: '/tmp/nonexistent.mp4',
        title: 'Test #Shorts',
        description: 'Desc',
        tags: ['fitness'],
      },
      {},
    );
    expect(ytSkipped.status).toBe('skipped');

    const ytDry = await publishYouTubeShort(
      {
        videoPath: '/tmp/nonexistent.mp4',
        title: 'Test #Shorts',
        description: 'Desc',
        tags: ['fitness'],
        dryRun: true,
      },
      {
        YOUTUBE_CLIENT_ID: 'cid',
        YOUTUBE_CLIENT_SECRET: 'csec',
        YOUTUBE_REFRESH_TOKEN: 'rtok',
      },
    );
    expect(ytDry.status).toBe('skipped');
    expect(ytDry.reason).toContain('[dry-run]');

    const igSkipped = await publishInstagramReel(
      {
        videoPath: '/tmp/nonexistent.mp4',
        caption: 'Test',
      },
      {},
    );
    expect(igSkipped.status).toBe('skipped');

    const igDry = await publishInstagramReel(
      {
        videoPath: '/tmp/nonexistent.mp4',
        caption: 'Test',
        dryRun: true,
      },
      {
        IG_USER_ID: '12345',
        IG_ACCESS_TOKEN: 'tok',
      },
    );
    expect(igDry.status).toBe('skipped');
    expect(igDry.reason).toContain('[dry-run]');

    const fbSkipped = await publishFacebookPageReel(
      {
        videoPath: '/tmp/nonexistent.mp4',
        description: 'Test',
      },
      {},
    );
    expect(fbSkipped.status).toBe('skipped');

    const fbDry = await publishFacebookPageReel(
      {
        videoPath: '/tmp/nonexistent.mp4',
        description: 'Test',
        dryRun: true,
      },
      {
        FB_PAGE_ID: '99999',
        IG_ACCESS_TOKEN: 'tok',
      },
    );
    expect(fbDry.status).toBe('skipped');
    expect(fbDry.reason).toContain('[dry-run]');
  });
});
