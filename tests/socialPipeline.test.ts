import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ALBUM_TRACKS, pickCompatibleAlbumTrack } from '@/social/audio/album';
import { synthesizeTrackWavBuffer, SAMPLE_RATE } from '@/social/audio/synth';
import {
  buildCaptionWordsFromSegments,
  buildSceneSpokenText,
  inferPresenterFromVoiceId,
  KOKORO_VOICES,
  normalizeTextForSpeech,
} from '@/social/audio/voice';
import { VIDEO_FPS, VIDEO_HEIGHT, VIDEO_WIDTH } from '@/social/render/canvasRenderer';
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
import {
  classifyYouTubeLimitReason,
  parseYouTubeApiError,
  publishYouTubeShort,
} from '@/social/publishers/youtube';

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

  it('produces unique posts across consecutive CI run numbers even on the same date and hour', () => {
    const seenIds = new Set<string>();
    const seenTopics = new Set<string>();
    const seenSongs = new Set<string>();

    for (let runNumber = 1; runNumber <= 24; runNumber += 1) {
      const selection = selectDailyTopic({ date: '2026-12-29', hour: 11, runNumber });
      const script = buildVideoScript(selection);

      expect(seenIds.has(script.id)).toBe(false);
      seenIds.add(script.id);
      expect(seenTopics.has(`${script.format}:${script.slug}`)).toBe(false);
      seenTopics.add(`${script.format}:${script.slug}`);
      expect(script.albumTrackId).toBeTruthy();
      seenSongs.add(script.albumTrackId!);
    }

    expect(seenSongs.size).toBe(24);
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

  it('provides 120 mood-compatible album tracks and clean speech normalization', () => {
    expect(ALBUM_TRACKS.length).toBe(120);
    expect(ALBUM_TRACKS.filter((t) => t.mood === 'energetic').length).toBe(40);
    expect(ALBUM_TRACKS.filter((t) => t.mood === 'versus').length).toBe(40);
    expect(ALBUM_TRACKS.filter((t) => t.mood === 'clean').length).toBe(40);

    const pickedIds = new Set<string>();
    for (let i = 0; i < 40; i += 1) {
      const track = pickCompatibleAlbumTrack('energetic', i);
      expect(track.mood).toBe('energetic');
      pickedIds.add(track.id);
    }
    expect(pickedIds.size).toBe(40);

    const spoken = normalizeTextForSpeech(
      '4x8 reps · 248 kcal · 46g protein · $9.99/mo at fitsforge.com',
    );
    expect(spoken).toContain('4 sets of 8 reps');
    expect(spoken).toContain('248 calories');
    expect(spoken).toContain('46 grams protein');
    expect(spoken).toContain('nine ninety-nine a month');
    expect(spoken).toContain('fitsforge dot com');

    const script = buildDailyVideoScript({ runNumber: 1 });
    for (const scene of script.scenes) {
      expect(buildSceneSpokenText(scene).length).toBeGreaterThan(10);
    }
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

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('parses and distinguishes YouTube channel uploadLimitExceeded from API quotaExceeded', () => {
    const channelErr = parseYouTubeApiError(
      'upload session init',
      400,
      JSON.stringify({
        error: {
          code: 400,
          message: 'The user has exceeded the number of videos they may upload.',
          errors: [
            {
              message: 'The user has exceeded the number of videos they may upload.',
              domain: 'youtube.video',
              reason: 'uploadLimitExceeded',
            },
          ],
        },
      }),
    );
    expect(channelErr.reason).toBe('uploadLimitExceeded');
    expect(channelErr.message).not.toContain('\n');
    const channelClass = classifyYouTubeLimitReason(channelErr);
    expect(channelClass?.kind).toBe('channel_limit');
    expect(channelClass?.message).toContain('rolling 24h');
    expect(channelClass?.message).toContain('Advanced Features');

    const quotaErr = parseYouTubeApiError(
      'upload session init',
      403,
      JSON.stringify({
        error: {
          code: 403,
          message: 'The request cannot be completed because you have exceeded your quota.',
          errors: [{ domain: 'youtube.quota', reason: 'quotaExceeded' }],
        },
      }),
    );
    expect(quotaErr.reason).toBe('quotaExceeded');
    const quotaClass = classifyYouTubeLimitReason(quotaErr);
    expect(quotaClass?.kind).toBe('api_quota');
    expect(quotaClass?.message).toContain('midnight PT');

    const authErr = parseYouTubeApiError(
      'OAuth token refresh',
      400,
      JSON.stringify({
        error: 'invalid_grant',
        error_description: 'Token has been expired or revoked.',
      }),
    );
    expect(authErr.reason).toBe('invalid_grant');
    expect(classifyYouTubeLimitReason(authErr)).toBeNull();
  });

  it('retries Instagram rupload on ProcessingFailedError with a fresh container and publishes', async () => {
    const dummyPath = path.join(os.tmpdir(), `fitsforge-ig-unit-${Date.now()}.mp4`);
    fs.writeFileSync(dummyPath, Buffer.from('not-a-real-mp4'));

    const calls: string[] = [];
    let ruploadAttempts = 0;

    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string | URL, init?: RequestInit) => {
        const url = String(input);
        calls.push(`${init?.method ?? 'GET'} ${url}`);

        if (url.endsWith('/178414/media')) {
          const n = ruploadAttempts + 1;
          return new Response(
            JSON.stringify({
              id: `container_${n}`,
              uri: `https://rupload.facebook.com/ig-api-upload/v27.0/container_${n}`,
            }),
            { status: 200 },
          );
        }

        if (url.includes('rupload.facebook.com/ig-api-upload')) {
          ruploadAttempts += 1;
          expect(init?.headers).not.toHaveProperty('Content-Length');
          if (ruploadAttempts === 1) {
            return new Response(
              JSON.stringify({
                debug_info: {
                  retriable: false,
                  type: 'ProcessingFailedError',
                  message: 'Request processing failed',
                },
              }),
              { status: 400 },
            );
          }
          return new Response(JSON.stringify({ success: true }), { status: 200 });
        }

        if (url.includes('/container_2?')) {
          return new Response(JSON.stringify({ status_code: 'FINISHED' }), { status: 200 });
        }

        if (url.endsWith('/178414/media_publish')) {
          return new Response(JSON.stringify({ id: 'ig_media_999' }), { status: 200 });
        }

        if (url.includes('/ig_media_999?')) {
          return new Response(
            JSON.stringify({ permalink: 'https://www.instagram.com/reel/XYZ/' }),
            {
              status: 200,
            },
          );
        }

        throw new Error(`Unexpected fetch URL: ${url}`);
      }),
    );

    try {
      const result = await publishInstagramReel(
        {
          videoPath: dummyPath,
          caption: 'Test Reel',
          pollIntervalMs: 1,
          retryDelayMs: 1,
        },
        {
          IG_USER_ID: '178414',
          IG_ACCESS_TOKEN: 'tok',
        },
      );
      expect(result).toEqual({
        platform: 'instagram',
        status: 'published',
        postId: 'ig_media_999',
        postUrl: 'https://www.instagram.com/reel/XYZ/',
      });
      expect(ruploadAttempts).toBe(2);
      expect(calls.some((c) => c.includes('container_2'))).toBe(true);
    } finally {
      if (fs.existsSync(dummyPath)) {
        fs.unlinkSync(dummyPath);
      }
    }
  });

  it('generates platform-specific SEO metadata, multi-word YouTube tags, presenter gender pairing, and word captions', () => {
    for (const format of FORMAT_ROTATION) {
      const topic = getTopicsForFormat(format)[0]!;
      const script = buildVideoScript({ date: '2027-01-02', dayIndex: 0, topic });

      expect(script.youtubeTags.length).toBeGreaterThanOrEqual(8);
      expect(script.youtubeTags.some((t) => t.includes(' '))).toBe(true);
      expect(script.youtubeTags.join(', ').length).toBeLessThanOrEqual(500);
      expect(script.youtubeTags).not.toContain('reels');
      expect(script.youtubeDescription.toLowerCase()).not.toContain('#reels');

      expect(script.instagramHashtags.length).toBeGreaterThanOrEqual(3);
      expect(script.instagramHashtags.length).toBeLessThanOrEqual(5);
      expect(script.instagramCaption.toLowerCase()).not.toContain('#shorts');

      expect(script.facebookTitle.length).toBeGreaterThan(15);
      expect(script.facebookTitle.length).toBeLessThanOrEqual(100);
      expect(script.facebookDescription.toLowerCase()).not.toContain('#shorts');
      expect(script.facebookHashtags.length).toBeGreaterThanOrEqual(3);
      expect(script.facebookHashtags.length).toBeLessThanOrEqual(5);
    }

    expect(inferPresenterFromVoiceId('kokoro:af_heart', 0)).toBe('maya');
    expect(inferPresenterFromVoiceId('piper:en_US-lessac-medium', 0)).toBe('maya');
    expect(KOKORO_VOICES.every((v) => v.startsWith('af_') || v.startsWith('bf_'))).toBe(true);
    expect(VIDEO_WIDTH).toBe(2160);
    expect(VIDEO_HEIGHT).toBe(3840);
    expect(VIDEO_FPS).toBe(30);

    const words = buildCaptionWordsFromSegments(
      [
        {
          text: 'Stop doing bench press wrong!',
          startSec: 0,
          endSec: 1.8,
          voicedStartSec: 0.05,
          voicedEndSec: 1.75,
        },
      ],
      0.04,
    );
    expect(words.length).toBe(5);
    expect(words[0]!.startSec).toBeGreaterThanOrEqual(0.08);
    expect(words[words.length - 1]!.endSec).toBeLessThanOrEqual(1.85);
    expect(words[0]!.emphasize).toBe(true);
  });

  it('sends sanitized YouTube long-tail tags and language fields when publishing', async () => {
    const dummyPath = path.join(os.tmpdir(), `fitsforge-yt-unit-${Date.now()}.mp4`);
    fs.writeFileSync(dummyPath, Buffer.from('fake-mp4'));

    let capturedInitBody: Record<string, unknown> | null = null;
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.includes('oauth2.googleapis.com/token')) {
          return new Response(JSON.stringify({ access_token: 'yt_access_tok' }), { status: 200 });
        }
        if (url.includes('upload/youtube/v3/videos')) {
          capturedInitBody = JSON.parse(String(init?.body)) as Record<string, unknown>;
          return new Response('', {
            status: 200,
            headers: { location: 'https://upload.example.com/resumable/1' },
          });
        }
        if (url === 'https://upload.example.com/resumable/1') {
          return new Response(JSON.stringify({ id: 'yt_short_123' }), { status: 200 });
        }
        throw new Error(`Unexpected fetch URL: ${url}`);
      }),
    );

    try {
      const longTags = Array.from({ length: 30 }, (_, i) => `#fitness keyword phrase ${i}`);
      const res = await publishYouTubeShort(
        {
          videoPath: dummyPath,
          title: 'STOP Doing Bench Press Wrong #Shorts',
          description: 'Clean description',
          tags: longTags,
          privacyStatus: 'public',
        },
        {
          YOUTUBE_CLIENT_ID: 'cid',
          YOUTUBE_CLIENT_SECRET: 'csec',
          YOUTUBE_REFRESH_TOKEN: 'rtok',
        },
      );
      expect(res.status).toBe('published');
      expect(res.postUrl).toBe('https://youtube.com/shorts/yt_short_123');
      const snippet = (capturedInitBody as { snippet?: Record<string, unknown> } | null)?.snippet;
      expect(snippet?.defaultLanguage).toBe('en');
      expect(snippet?.defaultAudioLanguage).toBe('en-US');
      const sentTags = snippet?.tags as string[];
      expect(sentTags.every((t) => !t.startsWith('#'))).toBe(true);
      expect(sentTags.join(', ').length).toBeLessThanOrEqual(500);
    } finally {
      if (fs.existsSync(dummyPath)) {
        fs.unlinkSync(dummyPath);
      }
    }
  });
});
