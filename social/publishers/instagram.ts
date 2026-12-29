import fs from 'node:fs';
import type { PublishResult } from '../types';

export interface InstagramPublishOptions {
  videoPath: string;
  caption: string;
  shareToFeed?: boolean;
  dryRun?: boolean;
  pollIntervalMs?: number;
  maxPollAttempts?: number;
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

/**
 * Publishes an Instagram Reel via Meta's official Resumable Upload API (`upload_type=resumable` -> `rupload.facebook.com`),
 * eliminating any need to host the MP4 on an external public server.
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

  const videoBytes = fs.readFileSync(options.videoPath);
  const shareToFeed = options.shareToFeed ?? true;

  let containerId = '';
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    // Step 1: Initialize resumable REELS media container
    const createUrl = `https://graph.facebook.com/${creds.graphApiVersion}/${creds.igUserId}/media`;
    const initBody = new URLSearchParams({
      access_token: creds.accessToken,
      upload_type: 'resumable',
      media_type: 'REELS',
      caption: options.caption.slice(0, 2200),
      share_to_feed: shareToFeed ? 'true' : 'false',
    });

    const initRes = await fetch(createUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: initBody.toString(),
    });
    const initText = await initRes.text();
    if (!initRes.ok) {
      throw new Error(`Instagram container creation failed (${initRes.status}): ${initText}`);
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
        'Content-Length': String(videoBytes.byteLength),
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
    if (attempt < 3 && (uploadRes.status >= 500 || uploadText.includes('ProcessingFailedError'))) {
      await new Promise((r) => setTimeout(r, attempt * 3000));
      continue;
    }
    throw lastError;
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
