import { spawn, execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';
import { pickCompatibleAlbumTrack } from '../audio/album';
import { writeSynthesizedWavFile } from '../audio/synth';
import { inferPresenterFromVoiceId, synthesizeVoiceoverTrack } from '../audio/voice';
import { findCustomMusicFiles } from '../content/catalog';
import type { RenderOutput, VideoScript } from '../types';
import {
  createVideoCanvas,
  renderFrameToCanvas,
  VIDEO_FPS,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
} from './canvasRenderer';
import { preloadPresenters } from './presenter';

const execFileAsync = promisify(execFile);

export interface ProbeResult {
  durationSec: number;
  width: number;
  height: number;
  videoCodec: string;
  audioCodec: string;
}

export async function probeVideoFile(videoPath: string): Promise<ProbeResult> {
  const { stdout } = await execFileAsync('ffprobe', [
    '-v',
    'error',
    '-show_entries',
    'format=duration:stream=codec_type,codec_name,width,height',
    '-of',
    'json',
    videoPath,
  ]);

  const parsed = JSON.parse(stdout) as {
    format?: { duration?: string };
    streams?: Array<{
      codec_type?: string;
      codec_name?: string;
      width?: number;
      height?: number;
    }>;
  };

  const videoStream = parsed.streams?.find((s) => s.codec_type === 'video');
  const audioStream = parsed.streams?.find((s) => s.codec_type === 'audio');
  if (!videoStream || !audioStream) {
    throw new Error(
      `Expected both video and audio streams in "${videoPath}", found: ${JSON.stringify(parsed.streams)}`,
    );
  }

  return {
    durationSec: Number(parsed.format?.duration ?? 0),
    width: videoStream.width ?? 0,
    height: videoStream.height ?? 0,
    videoCodec: videoStream.codec_name ?? '',
    audioCodec: audioStream.codec_name ?? '',
  };
}

export async function renderVideoPackage(
  script: VideoScript,
  outDir: string,
  dayIndex = 0,
  options: { preferredVoice?: string; disableVoice?: boolean } = {},
): Promise<RenderOutput> {
  fs.mkdirSync(outDir, { recursive: true });

  const baseName = script.id;
  const videoPath = path.join(outDir, `${baseName}.mp4`);
  const coverPath = path.join(outDir, `${baseName}.cover.jpg`);
  const audioPath = path.join(outDir, `${baseName}.wav`);
  const metadataPath = path.join(outDir, `${baseName}.meta.json`);

  await preloadPresenters();

  // 1. Synthesize human voiceover reading each scene's text (Kokoro-ONNX -> Piper fallback)
  const voiceOut = options.disableVoice
    ? null
    : await synthesizeVoiceoverTrack({
        scenes: script.scenes,
        workDir: outDir,
        baseName,
        seed: dayIndex,
        preferredVoice: options.preferredVoice,
      });

  const workingScenes = script.scenes.map((scene, idx) =>
    voiceOut
      ? {
          ...scene,
          durationSec: voiceOut.adjustedDurationsSec[idx] ?? scene.durationSec,
          captionWords: voiceOut.sceneCaptionWords[idx],
          mouthTimeline: voiceOut.sceneMouthTimelines[idx],
          presenterTimeline: voiceOut.scenePresenterTimelines[idx],
        }
      : scene,
  );
  const workingDurationSec = Number(
    workingScenes.reduce((sum, s) => sum + s.durationSec, 0).toFixed(2),
  );

  const albumTrack = pickCompatibleAlbumTrack(script.audioMood, script.audioVariant);
  const presenterId =
    voiceOut?.presenterId ??
    script.presenterId ??
    inferPresenterFromVoiceId(options.preferredVoice, dayIndex);
  const workingScript: VideoScript = {
    ...script,
    scenes: workingScenes,
    totalDurationSec: workingDurationSec,
    albumTrackId: albumTrack.id,
    albumTrackTitle: `${albumTrack.title} (${albumTrack.keyLabel}, ${albumTrack.bpm} BPM)`,
    voiceId: voiceOut?.voiceId,
    presenterId,
  };

  // Compute scene start timestamps for transition chimes & viral SFX
  const sceneStartTimesSec: number[] = [];
  let accum = 0;
  for (const scene of workingScript.scenes) {
    sceneStartTimesSec.push(accum);
    accum += scene.durationSec;
  }

  // 2. Prepare compatible music track from custom folder OR 120-song procedural album (ducked under voice)
  const customTracks = findCustomMusicFiles();
  const customTrack =
    customTracks.length > 0 ? customTracks[dayIndex % customTracks.length] : undefined;

  if (!customTrack) {
    writeSynthesizedWavFile(audioPath, {
      durationSec: workingScript.totalDurationSec,
      mood: workingScript.audioMood,
      sceneStartTimesSec,
      sceneKinds: workingScript.scenes.map((s) => s.kind),
      variant: workingScript.audioVariant,
      track: albumTrack,
      duckingRangesSec: voiceOut?.duckingRangesSec,
    });
  }

  const totalFrames = Math.round(workingScript.totalDurationSec * VIDEO_FPS);
  const canvas = createVideoCanvas();

  // 3. Render crisp 4K hero cover image (frame at t=0.45s so animations are settled)
  renderFrameToCanvas(canvas, workingScript, 0.45);
  const coverBuffer = canvas.toBuffer('image/jpeg', 95);
  fs.writeFileSync(coverPath, coverBuffer);

  // 4. Stream raw RGBA frames + mix voiceover & compatible album music in FFmpeg
  const ffmpegArgs: string[] = [
    '-y',
    '-f',
    'rawvideo',
    '-pixel_format',
    'rgba',
    '-video_size',
    `${VIDEO_WIDTH}x${VIDEO_HEIGHT}`,
    '-framerate',
    String(VIDEO_FPS),
    '-i',
    'pipe:0',
  ];

  const fadeOutStart = Math.max(0.5, workingScript.totalDurationSec - 1.2).toFixed(2);
  if (customTrack && voiceOut) {
    ffmpegArgs.push(
      '-stream_loop',
      '-1',
      '-i',
      customTrack,
      '-i',
      voiceOut.voiceWavPath,
      '-filter_complex',
      `[1:a]atrim=0:${workingScript.totalDurationSec.toFixed(2)},asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.4,afade=t=out:st=${fadeOutStart}:d=1.2,volume=0.18[mus];[2:a]volume=1.0[voc];[mus][voc]amix=inputs=2:duration=first:normalize=0[aout]`,
      '-map',
      '0:v',
      '-map',
      '[aout]',
    );
  } else if (customTrack) {
    ffmpegArgs.push(
      '-stream_loop',
      '-1',
      '-i',
      customTrack,
      '-filter_complex',
      `[1:a]atrim=0:${workingScript.totalDurationSec.toFixed(2)},asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.4,afade=t=out:st=${fadeOutStart}:d=1.2,volume=0.72[aout]`,
      '-map',
      '0:v',
      '-map',
      '[aout]',
    );
  } else if (voiceOut) {
    ffmpegArgs.push(
      '-i',
      audioPath,
      '-i',
      voiceOut.voiceWavPath,
      '-filter_complex',
      `[1:a][2:a]amix=inputs=2:duration=first:normalize=0[aout]`,
      '-map',
      '0:v',
      '-map',
      '[aout]',
    );
  } else {
    ffmpegArgs.push('-i', audioPath, '-map', '0:v', '-map', '1:a');
  }

  ffmpegArgs.push(
    '-r',
    String(VIDEO_FPS),
    '-fps_mode',
    'cfr',
    '-c:v',
    'libx264',
    '-preset',
    'veryfast',
    '-crf',
    '18',
    '-profile:v',
    'high',
    '-level:v',
    '5.1',
    '-pix_fmt',
    'yuv420p',
    '-g',
    String(VIDEO_FPS * 2),
    '-keyint_min',
    String(VIDEO_FPS * 2),
    '-bf',
    '2',
    '-flags',
    '+cgop',
    '-sc_threshold',
    '0',
    '-c:a',
    'aac',
    '-b:a',
    '192k',
    '-ar',
    '48000',
    '-ac',
    '2',
    '-movflags',
    '+faststart',
    '-shortest',
    videoPath,
  );

  try {
    await new Promise<void>((resolve, reject) => {
      const proc = spawn('ffmpeg', ffmpegArgs, { stdio: ['pipe', 'ignore', 'pipe'] });
      let stderrLogs = '';

      proc.stderr.on('data', (chunk: Buffer) => {
        stderrLogs += chunk.toString();
      });

      proc.on('error', (err) => {
        reject(new Error(`Failed to spawn ffmpeg: ${err.message}`));
      });

      proc.on('close', (code) => {
        if (code === 0) {
          resolve();
        } else {
          reject(new Error(`ffmpeg exited with code ${code}:\n${stderrLogs.slice(-1500)}`));
        }
      });

      (async () => {
        try {
          for (let frame = 0; frame < totalFrames; frame += 1) {
            const timeSec = frame / VIDEO_FPS;
            renderFrameToCanvas(canvas, workingScript, timeSec);
            const rawRgba = canvas.data();
            const ok = proc.stdin.write(rawRgba);
            if (!ok) {
              await new Promise<void>((r) => proc.stdin.once('drain', r));
            }
          }
          proc.stdin.end();
        } catch (err) {
          proc.kill('SIGKILL');
          reject(err);
        }
      })().catch(reject);
    });
  } finally {
    if (voiceOut && fs.existsSync(voiceOut.voiceWavPath)) {
      fs.unlinkSync(voiceOut.voiceWavPath);
    }
  }

  // 5. Verify rendered MP4 stream compliance via ffprobe
  const probe = await probeVideoFile(videoPath);
  if (probe.width !== VIDEO_WIDTH || probe.height !== VIDEO_HEIGHT) {
    throw new Error(`Unexpected video dimensions: ${probe.width}x${probe.height}`);
  }
  if (probe.durationSec < 30 || probe.durationSec > 60) {
    throw new Error(
      `Rendered video duration ${probe.durationSec}s outside 30-60s Shorts/Reels window`,
    );
  }

  const stat = fs.statSync(videoPath);
  const compactScenes = workingScript.scenes.map(
    ({ mouthTimeline: _mt, presenterTimeline: _pt, ...rest }) => rest,
  );
  const metadataPayload = {
    script: { ...workingScript, scenes: compactScenes },
    render: {
      videoPath,
      coverPath,
      audioPath: customTrack ?? audioPath,
      durationSec: probe.durationSec,
      width: probe.width,
      height: probe.height,
      fps: VIDEO_FPS,
      videoCodec: probe.videoCodec,
      audioCodec: probe.audioCodec,
      sizeBytes: stat.size,
      customMusicUsed: Boolean(customTrack),
      voiceId: voiceOut?.voiceId ?? null,
      presenterId,
    },
  };
  fs.writeFileSync(metadataPath, JSON.stringify(metadataPayload, null, 2));

  return {
    videoPath,
    coverPath,
    audioPath: customTrack ?? audioPath,
    metadataPath,
    durationSec: probe.durationSec,
    width: probe.width,
    height: probe.height,
    fps: VIDEO_FPS,
    sizeBytes: stat.size,
  };
}
