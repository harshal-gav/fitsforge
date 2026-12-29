import fs from 'node:fs';
import type { PublishResult } from '../types';

export type YouTubePrivacyStatus = 'public' | 'unlisted' | 'private';

export interface YouTubeUploadOptions {
  videoPath: string;
  title: string;
  description: string;
  tags: string[];
  privacyStatus?: YouTubePrivacyStatus;
  categoryId?: string;
  dryRun?: boolean;
}

export interface YouTubeCredentials {
  clientId: string;
  clientSecret: string;
  refreshToken: string;
}

export function sanitizeYouTubeMetadataText(input: string): string {
  return input
    .replace(/->/g, ':')
    .replace(/<=/g, 'max ')
    .replace(/>=/g, 'min ')
    .replace(/[<>]/g, '');
}

export function readYouTubeCredentialsFromEnv(
  env: Record<string, string | undefined> = process.env,
): YouTubeCredentials | null {
  const clientId = env.YOUTUBE_CLIENT_ID?.trim();
  const clientSecret = env.YOUTUBE_CLIENT_SECRET?.trim();
  const refreshToken = env.YOUTUBE_REFRESH_TOKEN?.trim();
  if (!clientId || !clientSecret || !refreshToken) {
    return null;
  }
  return { clientId, clientSecret, refreshToken };
}

export async function refreshYouTubeAccessToken(creds: YouTubeCredentials): Promise<string> {
  const body = new URLSearchParams({
    client_id: creds.clientId,
    client_secret: creds.clientSecret,
    refresh_token: creds.refreshToken,
    grant_type: 'refresh_token',
  });

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });

  const text = await res.text();
  if (!res.ok) {
    throw new Error(`YouTube OAuth token refresh failed (${res.status}): ${text}`);
  }

  const parsed = JSON.parse(text) as { access_token?: string };
  if (!parsed.access_token) {
    throw new Error('YouTube OAuth response missing access_token.');
  }
  return parsed.access_token;
}

export async function publishYouTubeShort(
  options: YouTubeUploadOptions,
  env: Record<string, string | undefined> = process.env,
): Promise<PublishResult> {
  const creds = readYouTubeCredentialsFromEnv(env);
  if (!creds) {
    return {
      platform: 'youtube',
      status: 'skipped',
      reason:
        'Missing YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET, or YOUTUBE_REFRESH_TOKEN environment variables.',
    };
  }

  const privacyStatus: YouTubePrivacyStatus = options.privacyStatus ?? 'public';
  const categoryId = options.categoryId ?? '17'; // 17 = Sports (ideal for fitness/workouts)

  const safeTitle = sanitizeYouTubeMetadataText(options.title).slice(0, 100);
  const safeDescription = sanitizeYouTubeMetadataText(options.description).slice(0, 5000);

  if (options.dryRun) {
    return {
      platform: 'youtube',
      status: 'skipped',
      reason: `[dry-run] Would upload "${safeTitle}" (${privacyStatus}) from ${options.videoPath}`,
    };
  }

  const videoBytes = fs.readFileSync(options.videoPath);
  const accessToken = await refreshYouTubeAccessToken(creds);

  const initRes = await fetch(
    'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json; charset=UTF-8',
        'X-Upload-Content-Length': String(videoBytes.byteLength),
        'X-Upload-Content-Type': 'video/mp4',
      },
      body: JSON.stringify({
        snippet: {
          title: safeTitle,
          description: safeDescription,
          tags: options.tags.slice(0, 15),
          categoryId,
        },
        status: {
          privacyStatus,
          selfDeclaredMadeForKids: false,
        },
      }),
    },
  );

  if (!initRes.ok) {
    const errText = await initRes.text();
    throw new Error(`YouTube upload session init failed (${initRes.status}): ${errText}`);
  }

  const uploadUrl = initRes.headers.get('location');
  if (!uploadUrl) {
    throw new Error('YouTube upload init response missing resumable Location header.');
  }

  let lastError: Error | null = null;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    const putRes = await fetch(uploadUrl, {
      method: 'PUT',
      headers: {
        'Content-Length': String(videoBytes.byteLength),
        'Content-Type': 'video/mp4',
      },
      body: new Uint8Array(videoBytes),
    });

    const putText = await putRes.text();
    if (putRes.ok) {
      const payload = JSON.parse(putText) as { id?: string };
      if (!payload.id) {
        throw new Error(`YouTube upload succeeded without video ID: ${putText}`);
      }
      return {
        platform: 'youtube',
        status: 'published',
        postId: payload.id,
        postUrl: `https://youtube.com/shorts/${payload.id}`,
      };
    }

    lastError = new Error(`YouTube upload failed (${putRes.status}): ${putText}`);
    if (putRes.status < 500) {
      throw lastError;
    }
    await new Promise((r) => setTimeout(r, attempt * 2000));
  }

  throw lastError ?? new Error('YouTube upload failed after retries.');
}
