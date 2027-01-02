import fs from 'node:fs';
import path from 'node:path';
import { loadSocialEnv } from './env';
import { buildVideoScript } from './content/builders';
import {
  FORMAT_ROTATION,
  formatUtcDate,
  formatUtcHour,
  parseUtcDateDays,
  selectDailyTopic,
} from './content/catalog';
import { publishFacebookPageReel } from './publishers/facebook';
import { publishInstagramReel } from './publishers/instagram';
import {
  classifyYouTubeLimitReason,
  publishYouTubeShort,
  type YouTubePrivacyStatus,
} from './publishers/youtube';
import { renderVideoPackage } from './render/videoEncoder';
import type { PublishResult, VideoFormat } from './types';

interface CliArgs {
  date: string;
  hour?: number;
  hourly: boolean;
  runNumber?: number;
  uniqueLocal: boolean;
  format?: VideoFormat;
  slug?: string;
  index?: number;
  outDir: string;
  platforms: 'none' | 'youtube' | 'instagram' | 'facebook' | 'both' | 'all';
  youtubePrivacy: YouTubePrivacyStatus;
  preferredVoice?: string;
  disableVoice: boolean;
  dryRun: boolean;
  skipRender: boolean;
  strict: boolean;
  previewScheduleSlots?: number;
}

function addUtcDays(dateStr: string, deltaDays: number): string {
  const daysSinceEpoch = parseUtcDateDays(dateStr) + deltaDays;
  return new Date(daysSinceEpoch * 86_400_000).toISOString().slice(0, 10);
}

function nextLocalRunCounter(outDir: string): number {
  fs.mkdirSync(outDir, { recursive: true });
  const counterFile = path.join(outDir, '.local-run-seq');
  let nextVal = 100;
  if (fs.existsSync(counterFile)) {
    const raw = Number(fs.readFileSync(counterFile, 'utf8').trim());
    if (Number.isInteger(raw) && raw >= 0) {
      nextVal = raw + 1;
    }
  }
  fs.writeFileSync(counterFile, `${nextVal}\n`, 'utf8');
  return nextVal;
}

function parseArgs(argv: string[]): CliArgs {
  const rawPrivacy = process.env.YOUTUBE_PRIVACY_STATUS?.trim();
  const defaultPrivacy: YouTubePrivacyStatus =
    rawPrivacy === 'unlisted' || rawPrivacy === 'private' ? rawPrivacy : 'public';

  const parsed: CliArgs = {
    date: formatUtcDate(),
    hourly: false,
    uniqueLocal: false,
    outDir: path.resolve(process.cwd(), 'out/social'),
    platforms: 'none',
    youtubePrivacy: defaultPrivacy,
    disableVoice: false,
    dryRun: false,
    skipRender: false,
    strict: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]!;
    const next = argv[i + 1];

    switch (arg) {
      case '--date':
        if (next) {
          parsed.date = next;
          i += 1;
        }
        break;
      case '--hour':
        if (next !== undefined) {
          const h = Number(next);
          if (!Number.isInteger(h) || h < 0 || h > 23) {
            throw new Error(`Invalid --hour "${next}". Expected integer 0-23.`);
          }
          parsed.hour = h;
          parsed.hourly = true;
          i += 1;
        }
        break;
      case '--hourly':
        parsed.hourly = true;
        break;
      case '--run-number':
        if (next !== undefined) {
          const n = Number(next);
          if (!Number.isInteger(n) || n < 0) {
            throw new Error(`Invalid --run-number "${next}". Expected non-negative integer.`);
          }
          parsed.runNumber = n;
          i += 1;
        }
        break;
      case '--unique':
        parsed.uniqueLocal = true;
        break;
      case '--format':
        if (next) {
          if (!FORMAT_ROTATION.includes(next as VideoFormat)) {
            throw new Error(
              `Unknown format "${next}". Valid values: ${FORMAT_ROTATION.join(', ')}`,
            );
          }
          parsed.format = next as VideoFormat;
          i += 1;
        }
        break;
      case '--slug':
        if (next) {
          parsed.slug = next;
          i += 1;
        }
        break;
      case '--index':
        if (next !== undefined) {
          const val = Number(next);
          if (!Number.isInteger(val) || val < 0) {
            throw new Error(`Invalid --index "${next}". Expected non-negative integer.`);
          }
          parsed.index = val;
          i += 1;
        }
        break;
      case '--out-dir':
        if (next) {
          parsed.outDir = path.resolve(process.cwd(), next);
          i += 1;
        }
        break;
      case '--platforms':
        if (next) {
          if (!['none', 'youtube', 'instagram', 'facebook', 'both', 'all'].includes(next)) {
            throw new Error(
              `Invalid --platforms "${next}". Use: none, youtube, instagram, facebook, both, all.`,
            );
          }
          parsed.platforms = next as CliArgs['platforms'];
          i += 1;
        }
        break;
      case '--youtube-privacy':
        if (next) {
          if (!['public', 'unlisted', 'private'].includes(next)) {
            throw new Error(`Invalid --youtube-privacy "${next}". Use: public, unlisted, private.`);
          }
          parsed.youtubePrivacy = next as YouTubePrivacyStatus;
          i += 1;
        }
        break;
      case '--voice':
        if (next) {
          parsed.preferredVoice = next;
          i += 1;
        }
        break;
      case '--no-voice':
        parsed.disableVoice = true;
        break;
      case '--preview-schedule':
        if (next) {
          parsed.previewScheduleSlots = Math.max(1, Math.min(96, Number(next) || 24));
          i += 1;
        } else {
          parsed.previewScheduleSlots = 24;
        }
        break;
      case '--dry-run':
        parsed.dryRun = true;
        break;
      case '--skip-render':
        parsed.skipRender = true;
        break;
      case '--strict':
        parsed.strict = true;
        break;
      case '--help':
      case '-h':
        printHelp();
        process.exit(0);
    }
  }

  return parsed;
}

function printHelp(): void {
  console.log(`
FitsForge Social Video Generator & Publisher (120-Track Album + Piper Voice)

Usage:
  npm run social:generate -- [options]
  npm run social:daily -- [options]

Options:
  --date YYYY-MM-DD          Target calendar date (default: today UTC)
  --hourly                   Use hourly UTC slot rotation
  --hour <0-23>              Explicit UTC hour slot (implies --hourly)
  --run-number <n>           Monotonic CI run number (guarantees unique post per run)
  --unique                   Auto-increment local run sequence so every run is unique
  --format <format>          exercise_form | food_spotlight | food_battle | goal_blueprint | fitsforge_promo
  --slug <slug>              Specific item slug/id inside the selected format
  --index <n>                Override deterministic rotation index
  --out-dir <dir>            Output folder (default: out/social)
  --platforms <mode>         none | youtube | instagram | facebook | both | all (default: none)
  --youtube-privacy <mode>   public | unlisted | private (default: public)
  --voice <modelId>          Piper voice model (e.g. en_US-ryan-medium, en_US-lessac-medium)
  --no-voice                 Skip Piper voiceover and render music only
  --preview-schedule <n>     Print upcoming N scheduled slots
  --skip-render              Build & save metadata JSON without rendering MP4
  --dry-run                  Render MP4 & log platform actions without calling APIs
  --strict                   Exit non-zero if any enabled platform fails or lacks secrets
`);
}

function writeGitHubStepSummary(lines: string[]): void {
  const summaryPath = process.env.GITHUB_STEP_SUMMARY;
  if (!summaryPath) {
    return;
  }
  fs.appendFileSync(summaryPath, `${lines.join('\n')}\n`);
}

async function main(): Promise<void> {
  loadSocialEnv();
  const rawArgv = process.argv.slice(2);
  const args = parseArgs(rawArgv);
  const resolvedHour = args.hourly ? (args.hour ?? formatUtcHour()) : undefined;

  if (args.previewScheduleSlots) {
    const unitLabel = args.hourly ? 'hour' : 'day';
    console.log(
      `Upcoming ${args.previewScheduleSlots}-${unitLabel} FitsForge Social Schedule from ${args.date}${resolvedHour !== undefined ? `T${String(resolvedHour).padStart(2, '0')}:00Z` : ''}:\n`,
    );
    for (let offset = 0; offset < args.previewScheduleSlots; offset += 1) {
      let slotDate = args.date;
      let slotHour: number | undefined;
      if (resolvedHour !== undefined) {
        const totalHours = resolvedHour + offset;
        slotDate = addUtcDays(args.date, Math.floor(totalHours / 24));
        slotHour = totalHours % 24;
      } else {
        slotDate = addUtcDays(args.date, offset);
      }

      const sel = selectDailyTopic({ date: slotDate, hour: slotHour });
      const script = buildVideoScript(sel);
      const stamp =
        slotHour !== undefined ? `${slotDate}T${String(slotHour).padStart(2, '0')}:00Z` : slotDate;
      console.log(
        `${stamp} | ${sel.topic.format.padEnd(15)} | ${script.themeId.padEnd(7)} | ${script.albumTrackTitle ?? ''} | ${sel.topic.title}`,
      );
    }
    return;
  }

  // Guarantee unique post on every CI run (via GITHUB_RUN_NUMBER) or local --unique run
  const explicitTarget =
    rawArgv.includes('--date') ||
    rawArgv.includes('--hour') ||
    rawArgv.includes('--index') ||
    rawArgv.includes('--slug');
  let resolvedRunNumber = args.runNumber;
  if (resolvedRunNumber === undefined && !explicitTarget) {
    const envRun = Number(process.env.GITHUB_RUN_NUMBER);
    if (Number.isInteger(envRun) && envRun > 0) {
      resolvedRunNumber = envRun;
    } else if (args.uniqueLocal) {
      resolvedRunNumber = nextLocalRunCounter(args.outDir);
    }
  }

  const selection = selectDailyTopic({
    date: args.date,
    hour: resolvedHour,
    runNumber: resolvedRunNumber,
    format: args.format,
    slug: args.slug,
    index: args.index,
  });
  const script = buildVideoScript(selection);
  const slotStamp =
    selection.runNumber !== undefined
      ? `run#${selection.runNumber} (${selection.date})`
      : selection.hour !== undefined
        ? `${selection.date}T${String(selection.hour).padStart(2, '0')}:00Z`
        : selection.date;

  console.log(
    `[FitsForge Social] Selected topic for ${slotStamp} (slotIndex=${selection.dayIndex}):`,
  );
  console.log(`  Format:   ${script.format}`);
  console.log(`  Theme:    ${script.themeId}`);
  console.log(`  Album:    ${script.albumTrackTitle}`);
  console.log(`  Title:    ${script.youtubeTitle}`);
  console.log(`  Duration: ${script.totalDurationSec}s (${script.scenes.length} scenes)`);
  console.log(`  CTA URL:  ${script.ctaUrl}`);

  if (args.skipRender) {
    fs.mkdirSync(args.outDir, { recursive: true });
    const metaPath = path.join(args.outDir, `${script.id}.meta.json`);
    fs.writeFileSync(metaPath, JSON.stringify({ script }, null, 2));
    console.log(
      `[FitsForge Social] Skipped MP4 render (--skip-render). Saved metadata: ${metaPath}`,
    );
    return;
  }

  const t0 = Date.now();
  console.log(
    `[FitsForge Social] Rendering 2160x3840 4K MP4 + voiceover + album music -> ${args.outDir}`,
  );
  const renderOut = await renderVideoPackage(script, args.outDir, selection.dayIndex, {
    preferredVoice: args.preferredVoice,
    disableVoice: args.disableVoice,
  });
  const renderedMeta = JSON.parse(fs.readFileSync(renderOut.metadataPath, 'utf8')) as {
    render?: { voiceId?: string | null; presenterId?: string | null };
  };
  const elapsedSec = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(
    `[FitsForge Social] Rendered ${renderOut.videoPath} (${(renderOut.sizeBytes / (1024 * 1024)).toFixed(2)} MB, ${renderOut.durationSec.toFixed(1)}s, voice=${renderedMeta.render?.voiceId ?? 'none'}, presenter=${renderedMeta.render?.presenterId ?? script.presenterId ?? 'alex'}) in ${elapsedSec}s`,
  );

  const results: PublishResult[] = [];
  const shouldYouTube =
    args.platforms === 'youtube' || args.platforms === 'both' || args.platforms === 'all';
  const shouldInstagram =
    args.platforms === 'instagram' || args.platforms === 'both' || args.platforms === 'all';
  const shouldFacebook = args.platforms === 'facebook' || args.platforms === 'all';

  if (shouldYouTube) {
    try {
      const yt = await publishYouTubeShort({
        videoPath: renderOut.videoPath,
        title: script.youtubeTitle,
        description: script.youtubeDescription,
        tags: script.youtubeTags,
        privacyStatus: args.youtubePrivacy,
        dryRun: args.dryRun,
      });
      results.push(yt);
    } catch (err) {
      const limitInfo = classifyYouTubeLimitReason(err);
      if (limitInfo) {
        results.push({
          platform: 'youtube',
          status: args.strict ? 'failed' : 'skipped',
          reason: limitInfo.message,
        });
      } else {
        const msg = err instanceof Error ? err.message : String(err);
        results.push({ platform: 'youtube', status: 'failed', reason: msg });
      }
    }
  }

  if (shouldInstagram) {
    try {
      const ig = await publishInstagramReel({
        videoPath: renderOut.videoPath,
        caption: script.instagramCaption,
        shareToFeed: true,
        thumbOffsetMs: 450,
        dryRun: args.dryRun,
      });
      results.push(ig);
    } catch (err) {
      results.push({
        platform: 'instagram',
        status: 'failed',
        reason: err instanceof Error ? err.message : String(err),
      });
    }
  }

  if (shouldFacebook) {
    try {
      const fb = await publishFacebookPageReel({
        videoPath: renderOut.videoPath,
        title: script.facebookTitle,
        description: script.facebookDescription,
        shareToFeed: true,
        dryRun: args.dryRun,
      });
      results.push(fb);
    } catch (err) {
      results.push({
        platform: 'facebook',
        status: 'failed',
        reason: err instanceof Error ? err.message : String(err),
      });
    }
  }

  for (const res of results) {
    console.log(
      `[Publish:${res.platform}] status=${res.status}${res.postUrl ? ` url=${res.postUrl}` : ''}${res.reason ? ` (${res.reason})` : ''}`,
    );
  }

  writeGitHubStepSummary([
    `## FitsForge Social Reel / Short (${slotStamp})`,
    `- **Format:** \`${script.format}\` | **Theme:** \`${script.themeId}\``,
    `- **Topic:** ${script.topicLabel}`,
    `- **Presenter:** ${renderedMeta.render?.presenterId ?? script.presenterId ?? 'alex'} | **Voice:** ${renderedMeta.render?.voiceId ?? 'Music only'} | **Music:** ${script.albumTrackTitle ?? 'Custom'}`,
    `- **Duration:** ${renderOut.durationSec.toFixed(1)}s (${renderOut.width}x${renderOut.height} @ ${renderOut.fps}fps)`,
    `- **YouTube SEO:** \`${script.youtubeTitle}\` (${script.youtubeTags.length} tags)`,
    `- **Facebook SEO:** \`${script.facebookTitle}\``,
    `- **Pro Offer:** $9.99/mo · ${script.ctaUrl}`,
    '',
    '### Publishing Results',
    ...(results.length === 0
      ? ['- Render only (`--platforms none`)']
      : results.map(
          (r) =>
            `- **${r.platform}**: \`${r.status}\`${r.postUrl ? ` — ${r.postUrl}` : ''}${r.reason ? ` (${r.reason})` : ''}`,
        )),
  ]);

  const anyFailed = results.some((r) => r.status === 'failed');
  const anyMissingStrict = args.strict && results.some((r) => r.status !== 'published');
  if (anyFailed || anyMissingStrict) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('[FitsForge Social] Fatal error:', err);
  process.exit(1);
});
