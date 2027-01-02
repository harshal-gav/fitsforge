import fs from 'node:fs';
import path from 'node:path';
import { createCanvas, loadImage, type Canvas, type Image, type SKRSContext2D } from '@napi-rs/canvas';
import type { PresenterId, PresenterPose } from '../types';

interface PatchRegion {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface PresenterSpec {
  id: PresenterId;
  displayName: string;
  shortName: string;
  roleLabel: string;
  mouthBox: PatchRegion;
  eyesBox: PatchRegion;
}

const PRESENTER_SPECS: Record<PresenterId, PresenterSpec> = {
  alex: {
    id: 'alex',
    displayName: 'Coach Alex',
    shortName: 'ALEX',
    roleLabel: 'STRENGTH & FORM',
    mouthBox: { x: 375, y: 375, w: 280, h: 270 },
    eyesBox: { x: 385, y: 275, w: 255, h: 95 },
  },
  maya: {
    id: 'maya',
    displayName: 'Coach Maya',
    shortName: 'MAYA',
    roleLabel: 'NUTRITION & MACROS',
    mouthBox: { x: 375, y: 385, w: 270, h: 230 },
    eyesBox: { x: 385, y: 280, w: 255, h: 95 },
  },
};

const RIG_SIZE = 768;
const RIG_SCALE = RIG_SIZE / 1024;

interface LoadedPresenter {
  spec: PresenterSpec;
  neutralCanvas: Canvas;
  gestureCanvas: Canvas;
  mouthMidPatch: Canvas;
  mouthWidePatch: Canvas;
  eyesBlinkPatch: Canvas;
  mouthBoxScaled: PatchRegion;
  eyesBoxScaled: PatchRegion;
  workCanvas: Canvas;
  workCtx: SKRSContext2D;
}

const loadedCache = new Map<PresenterId, LoadedPresenter>();

function scaleRegion(box: PatchRegion, scale: number): PatchRegion {
  return {
    x: Math.round(box.x * scale),
    y: Math.round(box.y * scale),
    w: Math.round(box.w * scale),
    h: Math.round(box.h * scale),
  };
}

function toScaledCanvas(img: Image, size: number): Canvas {
  const c = createCanvas(size, size);
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0, size, size);
  return c;
}

function buildFeatheredPatch(source: Image, boxOrig: PatchRegion, boxScaled: PatchRegion): Canvas {
  const c = createCanvas(boxScaled.w, boxScaled.h);
  const ctx = c.getContext('2d');
  ctx.drawImage(
    source,
    boxOrig.x,
    boxOrig.y,
    boxOrig.w,
    boxOrig.h,
    0,
    0,
    boxScaled.w,
    boxScaled.h,
  );

  // Soft elliptical radial alpha mask so patch blends invisibly onto the base portrait
  ctx.globalCompositeOperation = 'destination-in';
  ctx.save();
  ctx.translate(boxScaled.w / 2, boxScaled.h / 2);
  ctx.scale(1, boxScaled.h / boxScaled.w);
  const r = boxScaled.w * 0.5;
  const grad = ctx.createRadialGradient(0, 0, r * 0.42, 0, 0, r * 0.96);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.68, 'rgba(255,255,255,0.92)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.globalCompositeOperation = 'source-over';
  return c;
}

export function getPresenterSpec(id: PresenterId): PresenterSpec {
  return PRESENTER_SPECS[id] ?? PRESENTER_SPECS.alex;
}

export async function preloadPresenters(): Promise<void> {
  const dir = path.resolve(process.cwd(), 'social/assets/presenters');
  const ids: PresenterId[] = ['alex', 'maya'];

  for (const id of ids) {
    if (loadedCache.has(id)) {
      continue;
    }
    const neutralPath = path.join(dir, `${id}-neutral.jpg`);
    if (!fs.existsSync(neutralPath)) {
      continue;
    }
    const midPath = path.join(dir, `${id}-mid.jpg`);
    const widePath = path.join(dir, `${id}-wide.jpg`);
    const blinkPath = path.join(dir, `${id}-blink.jpg`);
    const gesturePath = path.join(dir, `${id}-gesture.jpg`);

    const [neutralImg, midImg, wideImg, blinkImg, gestureImg] = await Promise.all([
      loadImage(neutralPath),
      loadImage(fs.existsSync(midPath) ? midPath : neutralPath),
      loadImage(fs.existsSync(widePath) ? widePath : neutralPath),
      loadImage(fs.existsSync(blinkPath) ? blinkPath : neutralPath),
      loadImage(fs.existsSync(gesturePath) ? gesturePath : neutralPath),
    ]);

    const spec = getPresenterSpec(id);
    const mouthBoxScaled = scaleRegion(spec.mouthBox, RIG_SCALE);
    const eyesBoxScaled = scaleRegion(spec.eyesBox, RIG_SCALE);
    const workCanvas = createCanvas(RIG_SIZE, RIG_SIZE);
    const workCtx = workCanvas.getContext('2d');

    loadedCache.set(id, {
      spec,
      neutralCanvas: toScaledCanvas(neutralImg, RIG_SIZE),
      gestureCanvas: toScaledCanvas(gestureImg, RIG_SIZE),
      mouthMidPatch: buildFeatheredPatch(midImg, spec.mouthBox, mouthBoxScaled),
      mouthWidePatch: buildFeatheredPatch(wideImg, spec.mouthBox, mouthBoxScaled),
      eyesBlinkPatch: buildFeatheredPatch(blinkImg, spec.eyesBox, eyesBoxScaled),
      mouthBoxScaled,
      eyesBoxScaled,
      workCanvas,
      workCtx,
    });
  }
}

function computeBlinkAlpha(globalTimeSec: number): number {
  const period = 3.1;
  const phase = (globalTimeSec + 0.8) % period;
  if (phase > 0.16) {
    return 0;
  }
  return Math.sin((phase / 0.16) * Math.PI);
}

/**
 * Composites the talking presenter with audio-driven mouth shape, blinking, and pose selection
 * into a cropped target rectangle with clean headroom, breathing, and subtle camera motion.
 */
export function drawAnimatedPresenter(
  ctx: SKRSContext2D,
  options: {
    presenterId: PresenterId;
    pose: PresenterPose;
    mouthLevel: number;
    globalTimeSec: number;
    sceneLocalSec: number;
    sceneDurationSec: number;
    x: number;
    y: number;
    w: number;
    h: number;
    radius: number;
    cropFocus?: 'tight' | 'medium' | 'bust';
    borderColor: string;
    glowColor: string;
  },
): boolean {
  const rig = loadedCache.get(options.presenterId) ?? loadedCache.get('alex');
  if (!rig) {
    return false;
  }

  const { workCanvas, workCtx, mouthBoxScaled, eyesBoxScaled } = rig;
  const imgW = workCanvas.width;
  const imgH = workCanvas.height;

  const useGesturePose = options.pose === 'gesture' && options.sceneLocalSec < 1.45;

  workCtx.clearRect(0, 0, imgW, imgH);

  if (useGesturePose) {
    workCtx.drawImage(rig.gestureCanvas, 0, 0);
  } else {
    workCtx.drawImage(rig.neutralCanvas, 0, 0);

    const level = Math.max(0, Math.min(1, options.mouthLevel));
    if (level > 0.09) {
      const midAlpha = Math.min(1, (level - 0.09) / 0.36);
      if (midAlpha > 0.02) {
        workCtx.save();
        workCtx.globalAlpha = midAlpha;
        workCtx.drawImage(rig.mouthMidPatch, mouthBoxScaled.x, mouthBoxScaled.y);
        workCtx.restore();
      }
      if (level > 0.48) {
        const wideAlpha = Math.min(1, (level - 0.48) / 0.44);
        if (wideAlpha > 0.02) {
          workCtx.save();
          workCtx.globalAlpha = wideAlpha;
          workCtx.drawImage(rig.mouthWidePatch, mouthBoxScaled.x, mouthBoxScaled.y);
          workCtx.restore();
        }
      }
    }

    const blinkAlpha = computeBlinkAlpha(options.globalTimeSec);
    if (blinkAlpha > 0.03) {
      workCtx.save();
      workCtx.globalAlpha = blinkAlpha;
      workCtx.drawImage(rig.eyesBlinkPatch, eyesBoxScaled.x, eyesBoxScaled.y);
      workCtx.restore();
    }
  }

  // Smooth camera Ken Burns push + subtle natural breathing & speaking head bob
  const sceneRatio = Math.max(
    0,
    Math.min(1, options.sceneLocalSec / Math.max(0.5, options.sceneDurationSec)),
  );
  const bobY = Math.sin(options.globalTimeSec * 2.4) * 2.5 + options.mouthLevel * 2.5;
  const swayX = Math.sin(options.globalTimeSec * 1.35) * 2.5;

  // Framing math: guarantee full hair headroom & clean chin margin in every aspect ratio.
  // Source head spans roughly y = 0.09..0.55 of the square photo.
  let drawW: number;
  let drawH: number;
  let dy: number;

  if (options.cropFocus === 'tight') {
    const zoom = 1.24 + sceneRatio * 0.05 + options.mouthLevel * 0.012;
    drawH = options.h * zoom;
    drawW = drawH;
    dy = options.y - drawH * 0.05 + bobY;
  } else if (options.cropFocus === 'medium') {
    // Wide split window: fit head-to-upper-chest cleanly inside camH with ~42px top headroom
    const zoom = 1.0 + sceneRatio * 0.04 + options.mouthLevel * 0.01;
    drawW = options.w * zoom;
    drawH = drawW;
    dy = options.y - drawH * 0.055 + bobY;
  } else {
    // 'bust' hero frame: generous headroom + pointing gesture fully visible
    const zoom = 1.0 + sceneRatio * 0.05 + options.mouthLevel * 0.012;
    drawW = options.w * zoom;
    drawH = drawW;
    dy = options.y - drawH * 0.03 + bobY;
  }

  const dx = options.x + (options.w - drawW) / 2 + swayX;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(options.x, options.y, options.w, options.h, options.radius);
  ctx.clip();

  ctx.fillStyle = '#0c1522';
  ctx.fillRect(options.x, options.y, options.w, options.h);

  ctx.drawImage(workCanvas, dx, dy, drawW, drawH);

  // Soft studio bottom gradient so overlapping hook/caption text pops cleanly
  const bottomGrad = ctx.createLinearGradient(
    0,
    options.y + options.h * 0.58,
    0,
    options.y + options.h,
  );
  bottomGrad.addColorStop(0, 'rgba(6, 10, 16, 0)');
  bottomGrad.addColorStop(1, 'rgba(6, 10, 16, 0.85)');
  ctx.fillStyle = bottomGrad;
  ctx.fillRect(options.x, options.y, options.w, options.h);

  // Subtle rim highlight driven by voice energy
  const glowAlpha = 0.25 + options.mouthLevel * 0.55;
  ctx.strokeStyle = options.glowColor;
  ctx.globalAlpha = glowAlpha;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(options.x + 2, options.y + 2, options.w - 4, options.h - 4, options.radius);
  ctx.stroke();

  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(options.x, options.y, options.w, options.h, options.radius);
  ctx.strokeStyle = options.borderColor;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  return true;
}
