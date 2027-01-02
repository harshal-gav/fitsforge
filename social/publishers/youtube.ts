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

export class YouTubeApiError extends Error {
  readonly status: number;
  readonly reason?: string;
  readonly apiMessage: string;

  constructor(phase: string, status: number, apiMessage: string, reason?: string) {
    const tag = reason ? `${status} ${reason}` : String(status);
    super(`YouTube ${phase} failed (${tag}): ${apiMessage}`);
    this.name = 'YouTubeApiError';
    this.status = status;
    this.reason = reason;
    this.apiMessage = apiMessage;
  }
}

export function parseYouTubeApiError(
  phase: string,
  status: number,
  rawBody: string,
): YouTubeApiError {
  const singleLineFallback = rawBody.replace(/\s+/g, ' ').trim();
  try {
    const parsed = JSON.parse(rawBody) as {
      error?:
        | string
        | {
            message?: string;
            errors?: Array<{ reason?: string; message?: string }>;
          };
      error_description?: string;
    };
    if (typeof parsed.error === 'string') {
      const msg = (parsed.error_description || parsed.error).replace(/\s+/g, ' ').trim();
      return new YouTubeApiError(phase, status, msg, parsed.error);
    }
    const reason = parsed.error?.errors?.[0]?.reason;
    const msg = (parsed.error?.message || parsed.error?.errors?.[0]?.message || singleLineFallback)
      .replace(/\s+/g, ' ')
      .trim();
    return new YouTubeApiError(phase, status, msg, reason);
  } catch {
    return new YouTubeApiError(phase, status, singleLineFallback);
  }
}

export function classifyYouTubeLimitReason(err: unknown): {
  kind: 'channel_limit' | 'api_quota';
  message: string;
} | null {
  const reason = err instanceof YouTubeApiError ? err.reason : undefined;
  const raw = err instanceof Error ? err.message : String(err);

  if (
    reason === 'uploadLimitExceeded' ||
    /uploadLimitExceeded|exceeded the number of videos they may upload/i.test(raw)
  ) {
    return {
      kind: 'channel_limit',
      message:
        'YouTube channel rolling 24h upload limit reached (uploadLimitExceeded); wait for older uploads to clear the 24h window and enable Advanced Features in YouTube Studio -> Settings -> Channel -> Feature eligibility.',
    };
  }

  if (
    reason === 'quotaExceeded' ||
    reason === 'dailyLimitExceeded' ||
    /quotaExceeded|dailyLimitExceeded/i.test(raw)
  ) {
    return {
      kind: 'api_quota',
      message:
        'YouTube Data API v3 daily project quota reached (resets midnight PT); request a quota extension in Google Cloud Console if needed.',
    };
  }

  return null;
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
    throw parseYouTubeApiError('OAuth token refresh', res.status, text);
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

  // Enforce YouTube's 500-character combined tags limit safely
  const safeTags: string[] = [];
  let tagChars = 0;
  for (const rawTag of options.tags) {
    const clean = sanitizeYouTubeMetadataText(rawTag).replace(/^#+/, '').trim();
    if (!clean) {
      continue;
    }
    const nextChars = tagChars + clean.length + (safeTags.length > 0 ? 2 : 0);
    if (nextChars > 480) {
      break;
    }
    safeTags.push(clean);
    tagChars = nextChars;
  }

  if (options.dryRun) {
    return {
      platform: 'youtube',
      status: 'skipped',
      reason: `[dry-run] Would upload "${safeTitle}" (${privacyStatus}, ${safeTags.length} tags) from ${options.videoPath}`,
    };
  }

  const videoBytes = fs.readFileSync(options.videoPath);
  const accessToken = await refreshYouTubeAccessToken(creds);

  let initRes: Response | null = null;
  let initErrText = '';
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    initRes = await fetch(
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
            tags: safeTags,
            categoryId,
            defaultLanguage: 'en',
            defaultAudioLanguage: 'en-US',
          },
          status: {
            privacyStatus,
            selfDeclaredMadeForKids: false,
          },
        }),
      },
    );

    if (initRes.ok) {
      break;
    }

    initErrText = await initRes.text();
    if (initRes.status < 500 || attempt === 3) {
      throw parseYouTubeApiError('upload session init', initRes.status, initErrText);
    }
    await new Promise((r) => setTimeout(r, attempt * 2000));
  }

  if (!initRes || !initRes.ok) {
    throw parseYouTubeApiError('upload session init', initRes?.status ?? 500, initErrText);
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

    lastError = parseYouTubeApiError('upload', putRes.status, putText);
    if (putRes.status < 500) {
      throw lastError;
    }
    await new Promise((r) => setTimeout(r, attempt * 2000));
  }

  throw lastError ?? new Error('YouTube upload failed after retries.');
}
