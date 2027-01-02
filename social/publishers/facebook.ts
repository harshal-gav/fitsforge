import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import type { PublishResult } from '../types';

const execFileAsync = promisify(execFile);

export interface FacebookReelPublishOptions {
  videoPath: string;
  title?: string;
  description: string;
  shareToFeed?: boolean;
  dryRun?: boolean;
}

export interface FacebookCredentials {
  pageId: string;
  pageAccessToken?: string;
  userAccessToken?: string;
  graphApiVersion: string;
}

export function readFacebookCredentialsFromEnv(
  env: Record<string, string | undefined> = process.env,
): FacebookCredentials | null {
  const pageId = env.FB_PAGE_ID?.trim();
  const pageAccessToken = env.FB_PAGE_ACCESS_TOKEN?.trim();
  const userAccessToken = env.IG_ACCESS_TOKEN?.trim() || env.FB_USER_ACCESS_TOKEN?.trim();

  if (!pageId || (!pageAccessToken && !userAccessToken)) {
    return null;
  }

  const graphApiVersion =
    env.FB_GRAPH_API_VERSION?.trim() || env.IG_GRAPH_API_VERSION?.trim() || 'v22.0';

  return { pageId, pageAccessToken, userAccessToken, graphApiVersion };
}

async function resolvePageAccessToken(creds: FacebookCredentials): Promise<string> {
  if (creds.pageAccessToken) {
    return creds.pageAccessToken;
  }
  if (!creds.userAccessToken) {
    throw new Error('Missing FB_PAGE_ACCESS_TOKEN or System User IG_ACCESS_TOKEN.');
  }

  const url = new URL(`https://graph.facebook.com/${creds.graphApiVersion}/${creds.pageId}`);
  url.searchParams.set('fields', 'access_token');
  url.searchParams.set('access_token', creds.userAccessToken);

  const res = await fetch(url);
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`Facebook Page token lookup failed (${res.status}): ${text}`);
  }

  const parsed = JSON.parse(text) as { access_token?: string };
  if (!parsed.access_token) {
    throw new Error(
      `Facebook Page "${creds.pageId}" response missing access_token. Ensure System User has Full Control on the Page.`,
    );
  }
  return parsed.access_token;
}

async function probeVideoWidth(videoPath: string): Promise<number | null> {
  try {
    const { stdout } = await execFileAsync('ffprobe', [
      '-v',
      'error',
      '-select_streams',
      'v:0',
      '-show_entries',
      'stream=width',
      '-of',
      'csv=p=0',
      videoPath,
    ]);
    const width = Number(stdout.trim());
    return Number.isFinite(width) && width > 0 ? width : null;
  } catch {
    return null;
  }
}

async function transcodeForFacebook1080p(sourcePath: string, outPath: string): Promise<boolean> {
  try {
    await execFileAsync(
      'ffmpeg',
      [
        '-y',
        '-i',
        sourcePath,
        '-vf',
        'scale=1080:-2:flags=lanczos',
        '-r',
        '30',
        '-fps_mode',
        'cfr',
        '-c:v',
        'libx264',
        '-preset',
        'fast',
        '-crf',
        '18',
        '-profile:v',
        'high',
        '-level:v',
        '4.1',
        '-pix_fmt',
        'yuv420p',
        '-g',
        '60',
        '-keyint_min',
        '60',
        '-sc_threshold',
        '0',
        '-c:a',
        'aac',
        '-b:a',
        '128k',
        '-ar',
        '48000',
        '-ac',
        '2',
        '-movflags',
        '+faststart',
        outPath,
      ],
      { maxBuffer: 10 * 1024 * 1024 },
    );
    return fs.existsSync(outPath) && fs.statSync(outPath).size > 0;
  } catch {
    return false;
  }
}

/**
 * Publishes a vertical 9:16 Reel directly to a Facebook Page using Meta's official
 * 3-phase `/{page-id}/video_reels` Resumable Upload API (`start` -> `rupload` -> `finish`).
 * Downscales 4K sources cleanly to 1080x1920 Lanczos H.264 to comply with Meta's video_reels limit.
 */
export async function publishFacebookPageReel(
  options: FacebookReelPublishOptions,
  env: Record<string, string | undefined> = process.env,
): Promise<PublishResult> {
  const creds = readFacebookCredentialsFromEnv(env);
  if (!creds) {
    return {
      platform: 'facebook',
      status: 'skipped',
      reason:
        'Missing FB_PAGE_ID or access token (FB_PAGE_ACCESS_TOKEN / IG_ACCESS_TOKEN) environment variables.',
    };
  }

  if (options.dryRun) {
    return {
      platform: 'facebook',
      status: 'skipped',
      reason: `[dry-run] Would upload Facebook Page Reel (${options.videoPath}) to page ${creds.pageId}`,
    };
  }

  const pageToken = await resolvePageAccessToken(creds);
  let activeVideoPath = options.videoPath;
  let tempPath: string | null = null;

  try {
    const sourceWidth = await probeVideoWidth(options.videoPath);
    if (sourceWidth !== null && sourceWidth > 1080) {
      tempPath = path.join(os.tmpdir(), `fitsforge-fb-${process.pid}-${Date.now()}-1080p.mp4`);
      if (await transcodeForFacebook1080p(options.videoPath, tempPath)) {
        activeVideoPath = tempPath;
      }
    }

    const videoBytes = fs.readFileSync(activeVideoPath);
    const reelsEndpoint = `https://graph.facebook.com/${creds.graphApiVersion}/${creds.pageId}/video_reels`;

    // Phase 1: Start resumable Reels session
    const startRes = await fetch(reelsEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        upload_phase: 'start',
        access_token: pageToken,
      }).toString(),
    });
    const startText = await startRes.text();
    if (!startRes.ok) {
      throw new Error(`Facebook Reels start failed (${startRes.status}): ${startText}`);
    }

    const startJson = JSON.parse(startText) as { video_id?: string; upload_url?: string };
    if (!startJson.video_id) {
      throw new Error(`Facebook Reels start response missing video_id: ${startText}`);
    }

    // Phase 2: Binary upload to rupload.facebook.com/video-upload
    const uploadTarget =
      startJson.upload_url ??
      `https://rupload.facebook.com/video-upload/${creds.graphApiVersion}/${startJson.video_id}`;

    const uploadRes = await fetch(uploadTarget, {
      method: 'POST',
      headers: {
        Authorization: `OAuth ${pageToken}`,
        offset: '0',
        file_size: String(videoBytes.byteLength),
        'Content-Type': 'application/octet-stream',
      },
      body: new Uint8Array(videoBytes),
    });
    const uploadText = await uploadRes.text();
    if (!uploadRes.ok) {
      throw new Error(`Facebook Reels rupload failed (${uploadRes.status}): ${uploadText}`);
    }

    // Phase 3: Finish & publish Reel to Facebook Page
    const finishParams = new URLSearchParams({
      access_token: pageToken,
      video_id: startJson.video_id,
      upload_phase: 'finish',
      video_state: 'PUBLISHED',
      description: options.description.slice(0, 2200),
      share_to_feed: (options.shareToFeed ?? true) ? 'true' : 'false',
    });
    if (options.title) {
      finishParams.set('title', options.title.slice(0, 255));
    }

    const finishRes = await fetch(reelsEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: finishParams.toString(),
    });
    const finishText = await finishRes.text();
    if (!finishRes.ok) {
      throw new Error(`Facebook Reels finish/publish failed (${finishRes.status}): ${finishText}`);
    }

    return {
      platform: 'facebook',
      status: 'published',
      postId: startJson.video_id,
      postUrl: `https://www.facebook.com/reel/${startJson.video_id}`,
    };
  } finally {
    if (tempPath && fs.existsSync(tempPath)) {
      fs.unlinkSync(tempPath);
    }
  }
}
