import fs from 'node:fs';
import path from 'node:path';
import { createCanvas, loadImage, type Canvas, type Image, type SKRSContext2D } from '@napi-rs/canvas';
import type { PresenterFrameTelemetry, PresenterId } from '../types';

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface PresenterGeometry {
  id: PresenterId;
  displayName: string;
  shortName: string;
  roi: Rect; // in 1024x1024 ROI space
  leftBrow: { x: number; y: number };
  rightBrow: { x: number; y: number };
  eyesCenter: { x: number; y: number };
  mouthCenter: { x: number; y: number };
  upperLipY: number;
  jawDropMaxPx: number;
}

const ROI_BASE_SIZE = 1024;
const OUT_SIZE = 2048;
const OUT_SCALE = OUT_SIZE / ROI_BASE_SIZE;

// Tight head+neck crop in 2048x2048 space so tilting/nodding only composites 1.1M pixels instead of 4.2M
const HEAD_BOX: Rect = { x: 484, y: 80, w: 1080, h: 1120 };

const PRESENTER_GEOMETRY: Record<PresenterId, PresenterGeometry> = {
  maya: {
    id: 'maya',
    displayName: 'Coach Maya',
    shortName: 'MAYA',
    roi: { x: 325, y: 216, w: 374, h: 426 },
    leftBrow: { x: 456, y: 285 },
    rightBrow: { x: 568, y: 285 },
    eyesCenter: { x: 512, y: 329 },
    mouthCenter: { x: 512, y: 472 },
    upperLipY: 448,
    jawDropMaxPx: 12.5,
  },
  alex: {
    id: 'maya',
    displayName: 'Coach Maya',
    shortName: 'MAYA',
    roi: { x: 325, y: 216, w: 374, h: 426 },
    leftBrow: { x: 456, y: 285 },
    rightBrow: { x: 568, y: 285 },
    eyesCenter: { x: 512, y: 329 },
    mouthCenter: { x: 512, y: 472 },
    upperLipY: 448,
    jawDropMaxPx: 12.5,
  },
};

interface PrecomputedRoiWeights {
  browWeight: Float32Array;
  jawWeight: Float32Array;
  cornerSpreadWeight: Float32Array;
  eyeBlinkWeight: Float32Array;
  mouthMask: Float32Array;
  lowerBias: Float32Array;
  edgeAlpha: Uint8ClampedArray;
  activeMask: Uint8Array;
}

interface LoadedPresenter {
  geom: PresenterGeometry;
  baseCanvas: Canvas;
  bufNeutral: Uint8ClampedArray;
  bufMid: Uint8ClampedArray;
  bufWide: Uint8ClampedArray;
  bufBlink: Uint8ClampedArray;
  weights: PrecomputedRoiWeights;
  roiCanvas: Canvas;
  roiCtx: SKRSContext2D;
  roiImageData: ReturnType<SKRSContext2D['createImageData']>;
  headCanvas: Canvas;
  headCtx: SKRSContext2D;
  headMaskCanvas: Canvas;
  outCanvas: Canvas;
  outCtx: SKRSContext2D;
}

const loadedCache = new Map<PresenterId, LoadedPresenter>();

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(t: number): number {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}

function extractRoiBuffer(img: Image, roi: Rect): Uint8ClampedArray {
  const c = createCanvas(ROI_BASE_SIZE, ROI_BASE_SIZE);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'medium';
  ctx.drawImage(img, 0, 0, ROI_BASE_SIZE, ROI_BASE_SIZE);
  return ctx.getImageData(roi.x, roi.y, roi.w, roi.h).data;
}

function buildHeadMaskCanvas(): Canvas {
  const c = createCanvas(HEAD_BOX.w, HEAD_BOX.h);
  const ctx = c.getContext('2d');
  ctx.save();
  ctx.translate(HEAD_BOX.w / 2, HEAD_BOX.h * 0.56);
  ctx.scale(1.0, 1.15);
  const grad = ctx.createRadialGradient(0, 0, 390, 0, 0, 560);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.66, 'rgba(255,255,255,0.95)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(-HEAD_BOX.w / 2, -HEAD_BOX.h, HEAD_BOX.w, HEAD_BOX.h * 2);
  ctx.restore();
  return c;
}

function buildRoiWeights(geom: PresenterGeometry): PrecomputedRoiWeights {
  const { roi, leftBrow, rightBrow, eyesCenter, mouthCenter, upperLipY } = geom;
  const rw = roi.w;
  const rh = roi.h;
  const total = rw * rh;

  const browWeight = new Float32Array(total);
  const jawWeight = new Float32Array(total);
  const cornerSpreadWeight = new Float32Array(total);
  const eyeBlinkWeight = new Float32Array(total);
  const mouthMask = new Float32Array(total);
  const lowerBias = new Float32Array(total);
  const edgeAlpha = new Uint8ClampedArray(total);
  const activeMask = new Uint8Array(total);

  const lbX = leftBrow.x - roi.x;
  const lbY = leftBrow.y - roi.y;
  const rbX = rightBrow.x - roi.x;
  const rbY = rightBrow.y - roi.y;
  const eyeX = eyesCenter.x - roi.x;
  const eyeY = eyesCenter.y - roi.y;
  const mX = mouthCenter.x - roi.x;
  const mY = mouthCenter.y - roi.y;
  const lipLineY = upperLipY - roi.y;

  const invBrowRx2 = 1 / (58 * 58);
  const invBrowRy2 = 1 / (32 * 32);
  const invEyeRx2 = 1 / (100 * 100);
  const invEyeRy2 = 1 / (29 * 29);
  const invJawRx2 = 1 / (90 * 90);
  const invJawRy2 = 1 / (76 * 76);
  const invMouthBlendRx2 = 1 / (74 * 74);
  const invMouthBlendRy2 = 1 / (56 * 56);

  for (let ly = 0; ly < rh; ly += 1) {
    const edgeY = Math.min(ly, rh - 1 - ly);
    const alphaY = edgeY < 18 ? edgeY / 18 : 1;

    for (let lx = 0; lx < rw; lx += 1) {
      const idx = ly * rw + lx;
      const edgeX = Math.min(lx, rw - 1 - lx);
      const alphaX = edgeX < 18 ? edgeX / 18 : 1;
      edgeAlpha[idx] = Math.round(255 * Math.min(alphaX, alphaY));

      let bw = 0;
      if (ly < eyeY + 16) {
        const dLb = (lx - lbX) * (lx - lbX) * invBrowRx2 + (ly - lbY) * (ly - lbY) * invBrowRy2;
        if (dLb < 2.6) bw += Math.exp(-dLb);
        const dRb = (lx - rbX) * (lx - rbX) * invBrowRx2 + (ly - rbY) * (ly - rbY) * invBrowRy2;
        if (dRb < 2.6) bw += Math.exp(-dRb);
      }
      browWeight[idx] = bw;

      if (ly > eyeY - 44 && ly < eyeY + 44) {
        const dEye = (lx - eyeX) * (lx - eyeX) * invEyeRx2 + (ly - eyeY) * (ly - eyeY) * invEyeRy2;
        if (dEye < 2.0) {
          eyeBlinkWeight[idx] = Math.exp(-dEye * 1.15);
        }
      }

      const dMx = lx - mX;
      const dMy = ly - mY;
      const jw =
        ly > lipLineY - 12 ? Math.exp(-(dMx * dMx * invJawRx2 + dMy * dMy * invJawRy2)) : 0;
      jawWeight[idx] = jw;

      if (jw > 0.01) {
        const cornerFactor = Math.exp(
          -((ly - (lipLineY + 14)) * (ly - (lipLineY + 14))) / (34 * 34),
        );
        cornerSpreadWeight[idx] = (dMx / 45) * Math.exp(-(dMx * dMx) / (76 * 76)) * cornerFactor;
      }

      const mm =
        ly > lipLineY - 28
          ? Math.exp(-(dMx * dMx * invMouthBlendRx2 + dMy * dMy * invMouthBlendRy2))
          : 0;
      mouthMask[idx] = mm;
      lowerBias[idx] = ly > lipLineY ? clamp01((ly - lipLineY) / 38) * jw : 0;

      if (bw > 0.01 || eyeBlinkWeight[idx]! > 0.01 || jw > 0.01 || mm > 0.015) {
        activeMask[idx] = 1;
      }
    }
  }

  return {
    browWeight,
    jawWeight,
    cornerSpreadWeight,
    eyeBlinkWeight,
    mouthMask,
    lowerBias,
    edgeAlpha,
    activeMask,
  };
}

let sR = 0;
let sG = 0;
let sB = 0;
function sampleBilinearIntoVars(
  buf: Uint8ClampedArray,
  w: number,
  h: number,
  fx: number,
  fy: number,
): void {
  const x = clamp(fx, 0, w - 1.001);
  const y = clamp(fy, 0, h - 1.001);
  const x0 = x | 0;
  const y0 = y | 0;
  const x1 = x0 + 1;
  const y1 = y0 + 1;
  const dx = x - x0;
  const dy = y - y0;
  const w00 = (1 - dx) * (1 - dy);
  const w10 = dx * (1 - dy);
  const w01 = (1 - dx) * dy;
  const w11 = dx * dy;

  const i00 = (y0 * w + x0) * 4;
  const i10 = (y0 * w + x1) * 4;
  const i01 = (y1 * w + x0) * 4;
  const i11 = (y1 * w + x1) * 4;

  sR = buf[i00]! * w00 + buf[i10]! * w10 + buf[i01]! * w01 + buf[i11]! * w11;
  sG = buf[i00 + 1]! * w00 + buf[i10 + 1]! * w10 + buf[i01 + 1]! * w01 + buf[i11 + 1]! * w11;
  sB = buf[i00 + 2]! * w00 + buf[i10 + 2]! * w10 + buf[i01 + 2]! * w01 + buf[i11 + 2]! * w11;
}

export function getPresenterSpec(id: PresenterId): {
  id: PresenterId;
  displayName: string;
  shortName: string;
} {
  const g = PRESENTER_GEOMETRY[id] ?? PRESENTER_GEOMETRY.maya;
  return { id: g.id, displayName: g.displayName, shortName: g.shortName };
}

export async function preloadPresenters(): Promise<void> {
  if (loadedCache.has('maya')) {
    return;
  }
  const dir = path.resolve(process.cwd(), 'social/assets/presenters');
  const neutralPath = path.join(dir, 'maya-neutral.jpg');
  if (!fs.existsSync(neutralPath)) {
    return;
  }
  const midPath = path.join(dir, 'maya-mid.jpg');
  const widePath = path.join(dir, 'maya-wide.jpg');
  const blinkPath = path.join(dir, 'maya-blink.jpg');

  const [neutralImg, midImg, wideImg, blinkImg] = await Promise.all([
    loadImage(neutralPath),
    loadImage(fs.existsSync(midPath) ? midPath : neutralPath),
    loadImage(fs.existsSync(widePath) ? widePath : neutralPath),
    loadImage(fs.existsSync(blinkPath) ? blinkPath : neutralPath),
  ]);

  const geom = PRESENTER_GEOMETRY.maya;
  const baseCanvas = createCanvas(OUT_SIZE, OUT_SIZE);
  const bctx = baseCanvas.getContext('2d');
  bctx.imageSmoothingEnabled = true;
  bctx.imageSmoothingQuality = 'high';
  bctx.drawImage(neutralImg, 0, 0, OUT_SIZE, OUT_SIZE);

  const roiCanvas = createCanvas(geom.roi.w, geom.roi.h);
  const roiCtx = roiCanvas.getContext('2d');
  const roiImageData = roiCtx.createImageData(geom.roi.w, geom.roi.h);

  const headCanvas = createCanvas(HEAD_BOX.w, HEAD_BOX.h);
  const headCtx = headCanvas.getContext('2d');
  headCtx.imageSmoothingEnabled = true;
  headCtx.imageSmoothingQuality = 'medium';

  const outCanvas = createCanvas(OUT_SIZE, OUT_SIZE);
  const outCtx = outCanvas.getContext('2d');
  outCtx.imageSmoothingEnabled = true;
  outCtx.imageSmoothingQuality = 'medium';

  const rig: LoadedPresenter = {
    geom,
    baseCanvas,
    bufNeutral: extractRoiBuffer(neutralImg, geom.roi),
    bufMid: extractRoiBuffer(midImg, geom.roi),
    bufWide: extractRoiBuffer(wideImg, geom.roi),
    bufBlink: extractRoiBuffer(blinkImg, geom.roi),
    weights: buildRoiWeights(geom),
    roiCanvas,
    roiCtx,
    roiImageData,
    headCanvas,
    headCtx,
    headMaskCanvas: buildHeadMaskCanvas(),
    outCanvas,
    outCtx,
  };
  loadedCache.set('maya', rig);
  loadedCache.set('alex', rig);
}

function computeBlinkAlpha(globalTimeSec: number): number {
  const period = 3.35;
  const phase = (globalTimeSec + 0.9) % period;
  if (phase > 0.18) {
    return 0;
  }
  return Math.sin((phase / 0.18) * Math.PI);
}

function renderDeformedFaceRoi(
  rig: LoadedPresenter,
  telemetry: PresenterFrameTelemetry,
  blinkAlpha: number,
): void {
  const { geom, bufNeutral, bufMid, bufWide, bufBlink, weights, roiCtx, roiImageData } = rig;
  const rw = geom.roi.w;
  const rh = geom.roi.h;
  const out = roiImageData.data;

  const open = clamp01(telemetry.open);
  const spread = (clamp01(telemetry.width) - 0.42) * 6.0;
  const browLift = clamp01(telemetry.emphasis) * 5.5;

  const tMid = smoothstep((open - 0.05) / 0.43);
  const tWide = smoothstep((open - 0.46) / 0.48);
  const overOpen = smoothstep((open - 0.84) / 0.16) * 4.0;

  const neutralJawOffset = tMid * (geom.jawDropMaxPx * 0.55);
  const midJawOffset =
    -(1 - tMid) * (geom.jawDropMaxPx * 0.35) + tWide * (geom.jawDropMaxPx * 0.68);
  const wideJawOffset = -(1 - tWide) * (geom.jawDropMaxPx * 0.55) + overOpen;

  const {
    browWeight,
    jawWeight,
    cornerSpreadWeight,
    eyeBlinkWeight,
    mouthMask,
    lowerBias,
    edgeAlpha,
    activeMask,
  } = weights;

  for (let ly = 0; ly < rh; ly += 1) {
    const rowOff = ly * rw;
    for (let lx = 0; lx < rw; lx += 1) {
      const idx = rowOff + lx;
      const outIdx = idx * 4;

      if (activeMask[idx] === 0) {
        out[outIdx + 3] = 0;
        continue;
      }

      const jw = jawWeight[idx]!;
      const dyWarp =
        browWeight[idx]! * browLift + (spread > 0 ? spread * 0.175 * jw : 0);
      const dxWarp = -spread * cornerSpreadWeight[idx]!;

      const baseX = lx + dxWarp;
      const baseY = ly + dyWarp;

      const ebw = eyeBlinkWeight[idx]!;
      if (blinkAlpha > 0.02 && ebw > 0.01) {
        const bW = blinkAlpha * ebw;
        sampleBilinearIntoVars(bufNeutral, rw, rh, baseX, baseY);
        const rn = sR;
        const gn = sG;
        const bn = sB;
        sampleBilinearIntoVars(bufBlink, rw, rh, baseX, baseY);
        out[outIdx] = rn + (sR - rn) * bW;
        out[outIdx + 1] = gn + (sG - gn) * bW;
        out[outIdx + 2] = bn + (sB - bn) * bW;
        out[outIdx + 3] = edgeAlpha[idx]!;
        continue;
      }

      const mm = mouthMask[idx]!;
      if (mm < 0.02 || open <= 0.05) {
        sampleBilinearIntoVars(bufNeutral, rw, rh, baseX, baseY - jw * (tMid * 2.8));
        out[outIdx] = sR;
        out[outIdx + 1] = sG;
        out[outIdx + 2] = sB;
      } else if (tWide <= 0.01) {
        const lb = lowerBias[idx]!;
        sampleBilinearIntoVars(bufNeutral, rw, rh, baseX, baseY - lb * neutralJawOffset);
        const rn = sR;
        const gn = sG;
        const bn = sB;
        sampleBilinearIntoVars(bufMid, rw, rh, baseX, baseY - lb * midJawOffset);
        const mix = tMid * mm;
        out[outIdx] = rn + (sR - rn) * mix;
        out[outIdx + 1] = gn + (sG - gn) * mix;
        out[outIdx + 2] = bn + (sB - bn) * mix;
      } else {
        const lb = lowerBias[idx]!;
        sampleBilinearIntoVars(bufMid, rw, rh, baseX, baseY - lb * midJawOffset);
        const rm = sR;
        const gm = sG;
        const bm = sB;
        sampleBilinearIntoVars(bufWide, rw, rh, baseX, baseY - lb * wideJawOffset);
        const mix = tWide * mm;
        out[outIdx] = rm + (sR - rm) * mix;
        out[outIdx + 1] = gm + (sG - gm) * mix;
        out[outIdx + 2] = bm + (sB - bm) * mix;
      }

      out[outIdx + 3] = edgeAlpha[idx]!;
    }
  }

  roiCtx.putImageData(roiImageData, 0, 0);
}

/**
 * Renders the crisp 2048x2048 studio human presenter full-width into the 4K video canvas.
 */
export function drawAnimatedPresenter(
  ctx: SKRSContext2D,
  options: {
    presenterId: PresenterId;
    telemetry: PresenterFrameTelemetry;
    globalTimeSec: number;
    sceneLocalSec: number;
    sceneDurationSec: number;
    x: number;
    y: number;
    w: number;
    h: number;
    cropFocus?: 'tight' | 'bust' | 'wide';
    cameraSideOffset?: number;
  },
): boolean {
  const rig = loadedCache.get(options.presenterId) ?? loadedCache.get('maya');
  if (!rig) {
    return false;
  }

  const { baseCanvas, headCanvas, headCtx, outCanvas, outCtx, roiCanvas, geom } = rig;
  const blinkAlpha = computeBlinkAlpha(options.globalTimeSec);

  renderDeformedFaceRoi(rig, options.telemetry, blinkAlpha);

  // Compose ONLY the tight head+neck box (1080x1120) instead of masking 4.2M pixels
  headCtx.clearRect(0, 0, HEAD_BOX.w, HEAD_BOX.h);
  headCtx.drawImage(
    baseCanvas,
    HEAD_BOX.x,
    HEAD_BOX.y,
    HEAD_BOX.w,
    HEAD_BOX.h,
    0,
    0,
    HEAD_BOX.w,
    HEAD_BOX.h,
  );
  headCtx.drawImage(
    roiCanvas,
    geom.roi.x * OUT_SCALE - HEAD_BOX.x,
    geom.roi.y * OUT_SCALE - HEAD_BOX.y,
    geom.roi.w * OUT_SCALE,
    geom.roi.h * OUT_SCALE,
  );
  headCtx.globalCompositeOperation = 'destination-in';
  headCtx.drawImage(rig.headMaskCanvas, 0, 0);
  headCtx.globalCompositeOperation = 'source-over';

  const t = options.globalTimeSec;
  const emph = clamp01(options.telemetry.emphasis);
  const breathY = Math.sin(t * 1.9) * 6.5;
  const torsoScale = 1.0 + Math.sin(t * 1.9) * 0.005;

  const headTiltDeg =
    Math.sin(t * 1.15) * 0.95 +
    Math.sin(t * 2.35 + 0.8) * 0.45 +
    emph * 0.85 * Math.sin(t * 1.65);
  const headNodY = emph * 11.0 + breathY * 0.5;
  const headSwayX = Math.sin(t * 1.1) * 9.0;
  const headScale = 1.0 + emph * 0.022;

  outCtx.clearRect(0, 0, OUT_SIZE, OUT_SIZE);
  outCtx.save();
  outCtx.translate(OUT_SIZE / 2, OUT_SIZE * 0.72 + breathY);
  outCtx.scale(torsoScale, torsoScale);
  outCtx.translate(-OUT_SIZE / 2, -OUT_SIZE * 0.72);
  outCtx.drawImage(baseCanvas, 0, 0);
  outCtx.restore();

  const pivotX = OUT_SIZE / 2;
  const pivotY = OUT_SIZE * 0.68;
  outCtx.save();
  outCtx.translate(pivotX + headSwayX, pivotY + headNodY);
  outCtx.rotate((headTiltDeg * Math.PI) / 180);
  outCtx.scale(headScale, headScale);
  outCtx.translate(-pivotX, -pivotY);
  outCtx.drawImage(headCanvas, HEAD_BOX.x, HEAD_BOX.y);
  outCtx.restore();

  const sceneRatio = clamp01(options.sceneLocalSec / Math.max(0.5, options.sceneDurationSec));
  const baseZoom =
    options.cropFocus === 'tight'
      ? 1.15
      : options.cropFocus === 'wide'
        ? 1.02
        : 1.06;
  const camZoom = baseZoom + sceneRatio * 0.04;
  const drawW = options.w * camZoom;
  const drawH = drawW;
  const maxShift = Math.max(0, (drawW - options.w) * 0.45);
  const sideShift = Math.max(-maxShift, Math.min(maxShift, options.cameraSideOffset ?? 0));
  const dx = options.x + (options.w - drawW) / 2 + sideShift;
  const dy = options.y - drawH * (options.cropFocus === 'tight' ? 0.045 : 0.025);

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'medium';
  ctx.beginPath();
  ctx.rect(options.x, options.y, options.w, options.h);
  ctx.clip();

  ctx.fillStyle = '#0c1522';
  ctx.fillRect(options.x, options.y, options.w, options.h);
  ctx.drawImage(outCanvas, dx, dy, drawW, drawH);

  // Seamless studio fade right into the #060a12 dark lower canvas
  const fadeStart = options.y + options.h * 0.62;
  const fadeEnd = options.y + options.h;
  const bottomGrad = ctx.createLinearGradient(0, fadeStart, 0, fadeEnd);
  bottomGrad.addColorStop(0, 'rgba(6, 10, 18, 0)');
  bottomGrad.addColorStop(0.65, 'rgba(6, 10, 18, 0.78)');
  bottomGrad.addColorStop(1, 'rgba(6, 10, 18, 1)');
  ctx.fillStyle = bottomGrad;
  ctx.fillRect(options.x, fadeStart, options.w, fadeEnd - fadeStart);

  const topGrad = ctx.createLinearGradient(0, options.y, 0, options.y + options.h * 0.09);
  topGrad.addColorStop(0, 'rgba(6, 10, 18, 0.72)');
  topGrad.addColorStop(1, 'rgba(6, 10, 18, 0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(options.x, options.y, options.w, options.h * 0.09);

  ctx.restore();
  return true;
}
