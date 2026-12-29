import fs from 'node:fs';
import path from 'node:path';
import { loadSocialEnv } from './env';
import { buildVideoScript } from './content/builders';
import {
  FORMAT_ROTATION,
  formatUtcDate,
  parseUtcDateDays,
  selectDailyTopic,
} from './content/catalog';
import { publishInstagramReel } from './publishers/instagram';
import { publishYouTubeShort, type YouTubePrivacyStatus } from './publishers/youtube';
import { renderVideoPackage } from './render/videoEncoder';
import type { PublishResult, VideoFormat } from './types';

interface CliArgs {
  date: string;
  format?: VideoFormat;
  slug?: string;
  index?: number;
  outDir: string;
  platforms: 'none' | 'youtube' | 'instagram' | 'both';
  youtubePrivacy: YouTubePrivacyStatus;
  dryRun: boolean;
  skipRender: boolean;
  strict: boolean;
  previewScheduleDays?: number;
}

function addUtcDays(dateStr: string, deltaDays: number): string {
  const daysSinceEpoch = parseUtcDateDays(dateStr) + deltaDays;
  return new Date(daysSinceEpoch * 86_400_000).toISOString().slice(0, 10);
}

function parseArgs(argv: string[]): CliArgs {
  const rawPrivacy = process.env.YOUTUBE_PRIVACY_STATUS?.trim();
  const defaultPrivacy: YouTubePrivacyStatus =
    rawPrivacy === 'unlisted' || rawPrivacy === 'private' ? rawPrivacy : 'public';

  const parsed: CliArgs = {
    date: formatUtcDate(),
    outDir: path.resolve(process.cwd(), 'out/social'),
    platforms: 'none',
    youtubePrivacy: defaultPrivacy,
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
          if (!['none', 'youtube', 'instagram', 'both'].includes(next)) {
            throw new Error(`Invalid --platforms "${next}". Use: none, youtube, instagram, both.`);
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
      case '--preview-schedule':
        if (next) {
          parsed.previewScheduleDays = Math.max(1, Math.min(90, Number(next) || 14));
          i += 1;
        } else {
          parsed.previewScheduleDays = 14;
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
FitsForge Zero-AI Social Video Generator & Publisher

Usage:
  npm run social:generate -- [options]
  npm run social:daily -- [options]

Options:
  --date YYYY-MM-DD          Target calendar date (default: today UTC)
  --format <format>          exercise_form | food_spotlight | food_battle | goal_blueprint | fitsforge_promo
  --slug <slug>              Specific item slug/id inside the selected format
  --index <n>                Override deterministic day index
  --out-dir <dir>            Output folder (default: out/social)
  --platforms <mode>         none | youtube | instagram | both (default: none)
  --youtube-privacy <mode>   public | unlisted | private (default: public)
  --preview-schedule <days>  Print upcoming N days of scheduled topics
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
  const args = parseArgs(process.argv.slice(2));

  if (args.previewScheduleDays) {
    console.log(
      `Upcoming ${args.previewScheduleDays}-day FitsForge Social Schedule from ${args.date}:\n`,
    );
    for (let offset = 0; offset < args.previewScheduleDays; offset += 1) {
      const dateStr = addUtcDays(args.date, offset);
      const sel = selectDailyTopic({ date: dateStr });
      const script = buildVideoScript(sel);
      console.log(
        `${dateStr} | ${sel.topic.format.padEnd(15)} | ${String(script.totalDurationSec).padStart(2)}s | ${sel.topic.title} (${script.ctaUrl})`,
      );
    }
    return;
  }

  const selection = selectDailyTopic({
    date: args.date,
    format: args.format,
    slug: args.slug,
    index: args.index,
  });
  const script = buildVideoScript(selection);

  console.log(
    `[FitsForge Social] Selected topic for ${selection.date} (dayIndex=${selection.dayIndex}):`,
  );
  console.log(`  Format:   ${script.format}`);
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
  console.log(`[FitsForge Social] Rendering 1080x1920 MP4 + procedural audio -> ${args.outDir}`);
  const renderOut = await renderVideoPackage(script, args.outDir, selection.dayIndex);
  const elapsedSec = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(
    `[FitsForge Social] Rendered ${renderOut.videoPath} (${(renderOut.sizeBytes / (1024 * 1024)).toFixed(2)} MB, ${renderOut.durationSec.toFixed(1)}s) in ${elapsedSec}s`,
  );

  const results: PublishResult[] = [];
  const shouldYouTube = args.platforms === 'youtube' || args.platforms === 'both';
  const shouldInstagram = args.platforms === 'instagram' || args.platforms === 'both';

  if (shouldYouTube) {
    try {
      const yt = await publishYouTubeShort({
        videoPath: renderOut.videoPath,
        title: script.youtubeTitle,
        description: script.youtubeDescription,
        tags: script.hashtags,
        privacyStatus: args.youtubePrivacy,
        dryRun: args.dryRun,
      });
      results.push(yt);
    } catch (err) {
      results.push({
        platform: 'youtube',
        status: 'failed',
        reason: err instanceof Error ? err.message : String(err),
      });
    }
  }

  if (shouldInstagram) {
    try {
      const ig = await publishInstagramReel({
        videoPath: renderOut.videoPath,
        caption: script.instagramCaption,
        shareToFeed: true,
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

  for (const res of results) {
    console.log(
      `[Publish:${res.platform}] status=${res.status}${res.postUrl ? ` url=${res.postUrl}` : ''}${res.reason ? ` (${res.reason})` : ''}`,
    );
  }

  writeGitHubStepSummary([
    `## FitsForge Daily Social Video (${script.date})`,
    `- **Format:** \`${script.format}\``,
    `- **Topic:** ${script.topicLabel}`,
    `- **Duration:** ${renderOut.durationSec.toFixed(1)}s (${renderOut.width}x${renderOut.height} @ ${renderOut.fps}fps)`,
    `- **CTA:** ${script.ctaUrl}`,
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
