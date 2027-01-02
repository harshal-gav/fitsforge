import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import type { PublishResult } from '../types';

const execFileAsync = promisify(execFile);

export interface InstagramPublishOptions {
  videoPath: string;
  caption: string;
  shareToFeed?: boolean;
  thumbOffsetMs?: number;
  dryRun?: boolean;
  pollIntervalMs?: number;
  maxPollAttempts?: number;
  retryDelayMs?: number;
}

export interface InstagramCredentials {
  igUserId: string;
  accessToken: string;
  graphApiVersion: string;
}

export function readInstagramCredentialsFromEnv(
  env: Record<string, string | undefined> = process.env,
): InstagramCredentials | null {
  const igUserId = env.IG_USER_ID?.trim();
  const accessToken = env.IG_ACCESS_TOKEN?.trim();
  if (!igUserId || !accessToken) {
    return null;
  }
  const graphApiVersion = env.IG_GRAPH_API_VERSION?.trim() || 'v22.0';
  return { igUserId, accessToken, graphApiVersion };
}

async function pollContainerUntilReady(
  creds: InstagramCredentials,
  containerId: string,
  pollIntervalMs: number,
  maxAttempts: number,
): Promise<void> {
  const baseUrl = `https://graph.facebook.com/${creds.graphApiVersion}/${containerId}`;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const url = new URL(baseUrl);
    url.searchParams.set('fields', 'status_code,status');
    url.searchParams.set('access_token', creds.accessToken);

    const res = await fetch(url);
    const text = await res.text();
    if (!res.ok) {
      throw new Error(`Instagram container status check failed (${res.status}): ${text}`);
    }

    const data = JSON.parse(text) as { status_code?: string; status?: string };
    const code = data.status_code ?? '';
    if (code === 'FINISHED') {
      return;
    }
    if (code === 'ERROR' || code === 'EXPIRED') {
      throw new Error(`Instagram Reel processing failed (${code}): ${data.status ?? text}`);
    }

    await new Promise((r) => setTimeout(r, pollIntervalMs));
  }

  throw new Error(
    `Timed out waiting for Instagram media container "${containerId}" after ${maxAttempts} checks.`,
  );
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

async function transcodeForInstagram(
  sourcePath: string,
  outPath: string,
  mode: '720p30' | '720p24_baseline',
): Promise<boolean> {
  const isBaseline = mode === '720p24_baseline';
  const fps = isBaseline ? '24' : '30';
  const gop = isBaseline ? '48' : '60';
  const args = [
    '-y',
    '-i',
    sourcePath,
    '-vf',
    'scale=720:-2:flags=lanczos',
    '-r',
    fps,
    '-fps_mode',
    'cfr',
    '-c:v',
    'libx264',
    '-preset',
    'fast',
    '-crf',
    isBaseline ? '22' : '19',
    '-profile:v',
    isBaseline ? 'baseline' : 'main',
    '-level:v',
    isBaseline ? '3.1' : '4.0',
    '-pix_fmt',
    'yuv420p',
    '-g',
    gop,
    '-keyint_min',
    gop,
    '-sc_threshold',
    '0',
    '-c:a',
    'aac',
    '-b:a',
    isBaseline ? '96k' : '128k',
    '-ar',
    '48000',
    '-ac',
    '2',
    '-movflags',
    '+faststart',
    outPath,
  ];
  try {
    await execFileAsync('ffmpeg', args, { maxBuffer: 10 * 1024 * 1024 });
    return fs.existsSync(outPath) && fs.statSync(outPath).size > 0;
  } catch {
    return false;
  }
}

/**
 * Publishes an Instagram Reel via Meta's official Resumable Upload API (`upload_type=resumable` -> `rupload.facebook.com`),
 * eliminating any need to host the MP4 on an external public server.
 *
 * Meta's synchronous `ig-api-upload` proxy times out around ~33s on 1080p videos >30s, so 1080p sources are
 * pre-scaled to 720p30 (and fall back to 720p24 baseline on ProcessingFailedError) to stay fast and reliable.
 */
export async function publishInstagramReel(
  options: InstagramPublishOptions,
  env: Record<string, string | undefined> = process.env,
): Promise<PublishResult> {
  const creds = readInstagramCredentialsFromEnv(env);
  if (!creds) {
    return {
      platform: 'instagram',
      status: 'skipped',
      reason: 'Missing IG_USER_ID or IG_ACCESS_TOKEN environment variables.',
    };
  }

  if (options.dryRun) {
    return {
      platform: 'instagram',
      status: 'skipped',
      reason: `[dry-run] Would upload Reel (${options.videoPath}) to IG user ${creds.igUserId}`,
    };
  }

  const shareToFeed = options.shareToFeed ?? true;
  const retryDelayMs = options.retryDelayMs ?? 3000;
  const tempFiles: string[] = [];
  const makeTempMp4 = (tag: string): string => {
    const tmp = path.join(os.tmpdir(), `fitsforge-ig-${process.pid}-${Date.now()}-${tag}.mp4`);
    tempFiles.push(tmp);
    return tmp;
  };

  let containerId = '';
  let lastError: Error | null = null;

  try {
    let activeVideoPath = options.videoPath;
    const sourceWidth = await probeVideoWidth(options.videoPath);
    if (sourceWidth !== null && sourceWidth > 720) {
      const scaledPath = makeTempMp4('720p30');
      if (await transcodeForInstagram(options.videoPath, scaledPath, '720p30')) {
        activeVideoPath = scaledPath;
      }
    }

    let videoBytes = fs.readFileSync(activeVideoPath);
    let usedBaselineFallback = false;

    for (let attempt = 1; attempt <= 3; attempt += 1) {
      // Step 1: Initialize resumable REELS media container
      const createUrl = `https://graph.facebook.com/${creds.graphApiVersion}/${creds.igUserId}/media`;
      const initBody = new URLSearchParams({
        access_token: creds.accessToken,
        upload_type: 'resumable',
        media_type: 'REELS',
        caption: options.caption.slice(0, 2200),
        share_to_feed: shareToFeed ? 'true' : 'false',
        thumb_offset: String(Math.max(0, Math.round(options.thumbOffsetMs ?? 450))),
      });

      const initRes = await fetch(createUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: initBody.toString(),
      });
      const initText = await initRes.text();
      if (!initRes.ok) {
        const initErr = new Error(
          `Instagram container creation failed (${initRes.status}): ${initText}`,
        );
        if (attempt < 3 && initRes.status >= 500) {
          lastError = initErr;
          await new Promise((r) => setTimeout(r, attempt * retryDelayMs));
          continue;
        }
        throw initErr;
      }

      const initJson = JSON.parse(initText) as { id?: string; uri?: string };
      if (!initJson.id || !initJson.uri) {
        throw new Error(`Instagram container response missing id/uri: ${initText}`);
      }

      // Step 2: Upload MP4 bytes directly to rupload.facebook.com URI
      const uploadRes = await fetch(initJson.uri, {
        method: 'POST',
        headers: {
          Authorization: `OAuth ${creds.accessToken}`,
          offset: '0',
          file_size: String(videoBytes.byteLength),
          'Content-Type': 'application/octet-stream',
        },
        body: new Uint8Array(videoBytes),
      });
      const uploadText = await uploadRes.text();
      if (uploadRes.ok) {
        containerId = initJson.id;
        break;
      }

      lastError = new Error(`Instagram rupload failed (${uploadRes.status}): ${uploadText}`);
      const isRetryableFailure =
        uploadRes.status >= 500 || uploadText.includes('ProcessingFailedError');
      if (attempt < 3 && isRetryableFailure) {
        if (uploadText.includes('ProcessingFailedError') && !usedBaselineFallback) {
          usedBaselineFallback = true;
          const baselinePath = makeTempMp4('720p24-base');
          if (await transcodeForInstagram(options.videoPath, baselinePath, '720p24_baseline')) {
            videoBytes = fs.readFileSync(baselinePath);
          }
        }
        await new Promise((r) => setTimeout(r, attempt * retryDelayMs));
        continue;
      }
      throw lastError;
    }
  } finally {
    for (const tmp of tempFiles) {
      if (fs.existsSync(tmp)) {
        fs.unlinkSync(tmp);
      }
    }
  }

  if (!containerId) {
    throw lastError ?? new Error('Instagram rupload failed after retries.');
  }

  // Step 3: Poll until Meta finishes transcoding & verifying the MP4
  await pollContainerUntilReady(
    creds,
    containerId,
    options.pollIntervalMs ?? 5000,
    options.maxPollAttempts ?? 48,
  );

  // Step 4: Publish the container
  const publishUrl = `https://graph.facebook.com/${creds.graphApiVersion}/${creds.igUserId}/media_publish`;
  const pubBody = new URLSearchParams({
    access_token: creds.accessToken,
    creation_id: containerId,
  });
  const pubRes = await fetch(publishUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: pubBody.toString(),
  });
  const pubText = await pubRes.text();
  if (!pubRes.ok) {
    throw new Error(`Instagram media_publish failed (${pubRes.status}): ${pubText}`);
  }

  const pubJson = JSON.parse(pubText) as { id?: string };
  if (!pubJson.id) {
    throw new Error(`Instagram publish response missing media id: ${pubText}`);
  }

  let permalink: string | undefined;
  try {
    const metaUrl = new URL(`https://graph.facebook.com/${creds.graphApiVersion}/${pubJson.id}`);
    metaUrl.searchParams.set('fields', 'permalink');
    metaUrl.searchParams.set('access_token', creds.accessToken);
    const metaRes = await fetch(metaUrl);
    if (metaRes.ok) {
      const metaJson = (await metaRes.json()) as { permalink?: string };
      permalink = metaJson.permalink;
    }
  } catch {
    // Non-fatal: media is already published even if permalink lookup fails.
  }

  return {
    platform: 'instagram',
    status: 'published',
    postId: pubJson.id,
    postUrl: permalink,
  };
}
