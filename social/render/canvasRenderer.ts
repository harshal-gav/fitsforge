import path from 'node:path';
import {
  createCanvas,
  GlobalFonts,
  type Canvas,
  type CanvasGradient,
  type SKRSContext2D,
} from '@napi-rs/canvas';
import type {
  CaptionWord,
  ComparisonTableScene,
  CtaCardScene,
  DuelBarsScene,
  HookScene,
  MacroRingsScene,
  MistakeCardsScene,
  PresenterFrameTelemetry,
  PresenterId,
  StatsGridScene,
  StepListScene,
  ThemeId,
  TipSpotlightScene,
  VideoScene,
  VideoScript,
} from '../types';
import { drawAnimatedPresenter } from './presenter';

export const VIDEO_WIDTH = 2160;
export const VIDEO_HEIGHT = 3840;
export const VIDEO_FPS = 30;
const LOGICAL_WIDTH = 1080;
const LOGICAL_HEIGHT = 1920;
const UI_SCALE = VIDEO_WIDTH / LOGICAL_WIDTH;

const FONT_FAMILIES = {
  regular: 'InterReg',
  medium: 'InterMed',
  semibold: 'InterSemi',
  bold: 'InterBold',
  extrabold: 'InterExtra',
  black: 'InterBlack',
} as const;

let fontsRegistered = false;
const bgCache = new Map<ThemeId, Canvas>();

function getThemeBgBase(themeId: ThemeId, palette: ThemePalette): Canvas {
  const existing = bgCache.get(themeId);
  if (existing) {
    return existing;
  }
  const c = createCanvas(LOGICAL_WIDTH, LOGICAL_HEIGHT);
  const bctx = c.getContext('2d');
  const bgGrad = bctx.createLinearGradient(0, 0, 0, LOGICAL_HEIGHT);
  bgGrad.addColorStop(0, '#060a12');
  bgGrad.addColorStop(0.65, '#060a12');
  bgGrad.addColorStop(1, palette.bgBottom);
  bctx.fillStyle = bgGrad;
  bctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
  bgCache.set(themeId, c);
  return c;
}

export function ensureFontsRegistered(): void {
  if (fontsRegistered) {
    return;
  }
  const base = path.resolve(process.cwd(), 'node_modules/@expo-google-fonts/inter');
  const map: Array<[string, string]> = [
    [path.join(base, '400Regular/Inter_400Regular.ttf'), FONT_FAMILIES.regular],
    [path.join(base, '500Medium/Inter_500Medium.ttf'), FONT_FAMILIES.medium],
    [path.join(base, '600SemiBold/Inter_600SemiBold.ttf'), FONT_FAMILIES.semibold],
    [path.join(base, '700Bold/Inter_700Bold.ttf'), FONT_FAMILIES.bold],
    [path.join(base, '800ExtraBold/Inter_800ExtraBold.ttf'), FONT_FAMILIES.extrabold],
    [path.join(base, '900Black/Inter_900Black.ttf'), FONT_FAMILIES.black],
  ];
  for (const [fontPath, family] of map) {
    GlobalFonts.registerFromPath(fontPath, family);
  }
  fontsRegistered = true;
}

interface ThemePalette {
  bgBottom: string;
  cardBg: string;
  main: string;
  mainBright: string;
  mainDark: string;
  soft: string;
  border: string;
  btnText: string;
}

const THEME_PALETTES: Record<ThemeId, ThemePalette> = {
  emerald: {
    bgBottom: '#060b10',
    cardBg: 'rgba(13, 20, 32, 0.90)',
    main: '#10b981',
    mainBright: '#34d399',
    mainDark: '#059669',
    soft: 'rgba(16, 185, 129, 0.16)',
    border: 'rgba(52, 211, 153, 0.45)',
    btnText: '#022c22',
  },
  ocean: {
    bgBottom: '#050b16',
    cardBg: 'rgba(12, 22, 38, 0.90)',
    main: '#38bdf8',
    mainBright: '#7dd3fc',
    mainDark: '#0284c7',
    soft: 'rgba(56, 189, 248, 0.16)',
    border: 'rgba(125, 211, 252, 0.45)',
    btnText: '#082f49',
  },
  amber: {
    bgBottom: '#0c0804',
    cardBg: 'rgba(26, 18, 12, 0.90)',
    main: '#f59e0b',
    mainBright: '#fbbf24',
    mainDark: '#d97706',
    soft: 'rgba(245, 158, 11, 0.16)',
    border: 'rgba(252, 211, 77, 0.45)',
    btnText: '#291502',
  },
  crimson: {
    bgBottom: '#0d0509',
    cardBg: 'rgba(28, 14, 22, 0.90)',
    main: '#fb7185',
    mainBright: '#fda4af',
    mainDark: '#e11d48',
    soft: 'rgba(251, 113, 133, 0.16)',
    border: 'rgba(253, 164, 175, 0.45)',
    btnText: '#2e0512',
  },
  violet: {
    bgBottom: '#080512',
    cardBg: 'rgba(20, 15, 38, 0.90)',
    main: '#a78bfa',
    mainBright: '#c4b5fd',
    mainDark: '#7c3aed',
    soft: 'rgba(167, 139, 250, 0.16)',
    border: 'rgba(196, 181, 253, 0.45)',
    btnText: '#1e0b36',
  },
  mint: {
    bgBottom: '#050d0c',
    cardBg: 'rgba(10, 26, 24, 0.90)',
    main: '#2dd4bf',
    mainBright: '#5eead4',
    mainDark: '#0d9488',
    soft: 'rgba(45, 212, 191, 0.16)',
    border: 'rgba(94, 234, 212, 0.45)',
    btnText: '#042f2e',
  },
  cobalt: {
    bgBottom: '#060814',
    cardBg: 'rgba(14, 20, 42, 0.90)',
    main: '#60a5fa',
    mainBright: '#93c5fd',
    mainDark: '#2563eb',
    soft: 'rgba(96, 165, 250, 0.16)',
    border: 'rgba(147, 197, 253, 0.45)',
    btnText: '#091b42',
  },
  volt: {
    bgBottom: '#070b04',
    cardBg: 'rgba(18, 26, 12, 0.90)',
    main: '#a3e635',
    mainBright: '#bef264',
    mainDark: '#65a30d',
    soft: 'rgba(163, 230, 53, 0.16)',
    border: 'rgba(190, 242, 100, 0.45)',
    btnText: '#1a2e05',
  },
};

function getThemePalette(themeId: ThemeId): ThemePalette {
  return THEME_PALETTES[themeId] ?? THEME_PALETTES.emerald;
}

function clamp01(val: number): number {
  return Math.max(0, Math.min(1, val));
}

function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

function easeOutBack(t: number): number {
  const x = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function setFont(ctx: SKRSContext2D, weight: keyof typeof FONT_FAMILIES, sizePx: number): void {
  ctx.font = `${sizePx}px ${FONT_FAMILIES[weight]}`;
}

function wrapTextLines(ctx: SKRSContext2D, text: string, maxWidth: number, maxLines = 2): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
      }
      current = word;
      if (lines.length === maxLines) {
        break;
      }
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function drawWrappedText(
  ctx: SKRSContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 2,
): number {
  const lines = wrapTextLines(ctx, text, maxWidth, maxLines);
  for (let i = 0; i < lines.length; i += 1) {
    ctx.fillText(lines[i]!, x, y + i * lineHeight);
  }
  return y + lines.length * lineHeight;
}

function drawRoundedCard(
  ctx: SKRSContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  fill: string | CanvasGradient,
  stroke?: string,
  lineWidth = 2,
): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

function drawCheckIcon(
  ctx: SKRSContext2D,
  cx: number,
  cy: number,
  r: number,
  fillColor: string,
  checkColor: string,
): void {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = fillColor;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(cx - r * 0.42, cy + r * 0.02);
  ctx.lineTo(cx - r * 0.1, cy + r * 0.34);
  ctx.lineTo(cx + r * 0.44, cy - r * 0.32);
  ctx.strokeStyle = checkColor;
  ctx.lineWidth = Math.max(3.5, r * 0.22);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

function drawCrossIcon(
  ctx: SKRSContext2D,
  cx: number,
  cy: number,
  r: number,
  fillColor: string,
  strokeColor: string,
): void {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = fillColor;
  ctx.fill();

  const d = r * 0.38;
  ctx.beginPath();
  ctx.moveTo(cx - d, cy - d);
  ctx.lineTo(cx + d, cy + d);
  ctx.moveTo(cx + d, cy - d);
  ctx.lineTo(cx - d, cy + d);
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = Math.max(3.5, r * 0.22);
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();
}

function drawBrandEmblem(
  ctx: SKRSContext2D,
  x: number,
  y: number,
  size: number,
  palette: ThemePalette,
): void {
  ctx.save();
  const grad = ctx.createLinearGradient(x, y, x + size, y + size);
  grad.addColorStop(0, palette.mainBright);
  grad.addColorStop(1, palette.mainDark);
  drawRoundedCard(ctx, x, y, size, size, Math.round(size * 0.26), grad);

  ctx.fillStyle = palette.btnText;
  setFont(ctx, 'black', Math.round(size * 0.46));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('FF', x + size / 2, y + size / 2 + 1);
  ctx.restore();
}

function samplePresenterTelemetry(
  scene: VideoScene,
  sceneLocalSec: number,
): PresenterFrameTelemetry {
  const pt = scene.presenterTimeline;
  if (pt && pt.length > 0) {
    const idx = Math.min(pt.length - 1, Math.max(0, Math.round(sceneLocalSec * VIDEO_FPS)));
    return pt[idx]!;
  }
  const tl = scene.mouthTimeline;
  if (tl && tl.length > 0) {
    const idx = Math.min(tl.length - 1, Math.max(0, Math.round(sceneLocalSec * VIDEO_FPS)));
    const open = tl[idx] ?? 0;
    return { open, width: 0.45, emphasis: open * 0.6 };
  }
  const open = 0.25 + 0.35 * Math.abs(Math.sin(sceneLocalSec * 6.5));
  return { open, width: 0.45, emphasis: 0.35 };
}

/**
 * Borderless floating kinetic captions (max 2-3 crisp words) positioned at the presenter chest fade.
 */
function drawKineticCaptions(
  ctx: SKRSContext2D,
  scene: VideoScene,
  sceneLocalSec: number,
  centerY: number,
  palette: ThemePalette,
): void {
  const words = scene.captionWords;
  if (!words || words.length === 0) {
    return;
  }

  const chunks: CaptionWord[][] = [];
  let buf: CaptionWord[] = [];
  let charCount = 0;
  for (const w of words) {
    const projectedChars = charCount + (buf.length > 0 ? 1 : 0) + w.word.length;
    if (buf.length > 0 && (buf.length >= 3 || projectedChars > 16)) {
      chunks.push(buf);
      buf = [];
      charCount = 0;
    }
    buf.push(w);
    charCount += (buf.length > 1 ? 1 : 0) + w.word.length;
    if (/[.!?]$/.test(w.word)) {
      chunks.push(buf);
      buf = [];
      charCount = 0;
    }
  }
  if (buf.length > 0) {
    chunks.push(buf);
  }

  let activeChunkIdx = chunks.findIndex((chunk) => {
    const first = chunk[0]!;
    const last = chunk[chunk.length - 1]!;
    return sceneLocalSec >= first.startSec - 0.08 && sceneLocalSec <= last.endSec + 0.14;
  });
  if (activeChunkIdx < 0) {
    activeChunkIdx = chunks.findIndex((chunk) => sceneLocalSec < chunk[0]!.startSec);
    if (activeChunkIdx < 0) {
      activeChunkIdx = chunks.length - 1;
    }
  }

  const activeChunk = chunks[activeChunkIdx];
  if (!activeChunk || activeChunk.length === 0) {
    return;
  }

  const chunkStart = activeChunk[0]!.startSec;
  const popScale =
    0.95 + 0.05 * easeOutBack(clamp01((sceneLocalSec - (chunkStart - 0.06)) / 0.14));

  ctx.save();
  ctx.translate(LOGICAL_WIDTH / 2, centerY);
  ctx.scale(popScale, popScale);
  ctx.translate(-LOGICAL_WIDTH / 2, -centerY);

  const combinedChars = activeChunk.map((w) => w.word).join(' ').length;
  let fontSize = combinedChars > 15 ? 44 : 50;
  setFont(ctx, 'black', fontSize);
  const spaceW = 28;

  const isWordSpeaking = activeChunk.map(
    (item) => sceneLocalSec >= item.startSec - 0.04 && sceneLocalSec <= item.endSec + 0.06,
  );
  const measureChunk = () => {
    const wArr = activeChunk.map((w, i) => {
      const baseW = ctx.measureText(w.word.toUpperCase()).width;
      return baseW * (isWordSpeaking[i] ? 1.14 : 1.0) + 10;
    });
    const tW = wArr.reduce((a, b) => a + b, 0) + spaceW * Math.max(0, activeChunk.length - 1);
    return { wArr, tW };
  };

  let { wArr: widths, tW: totalW } = measureChunk();
  while (totalW > 880 && fontSize > 32) {
    fontSize -= 2;
    setFont(ctx, 'black', fontSize);
    ({ wArr: widths, tW: totalW } = measureChunk());
  }

  let cursorX = LOGICAL_WIDTH / 2 - totalW / 2;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = 0; i < activeChunk.length; i += 1) {
    const item = activeChunk[i]!;
    const upper = item.word.toUpperCase();
    const w = widths[i]!;
    const wx = cursorX + w / 2;

    const isSpeaking = isWordSpeaking[i]!;
    const isPast = sceneLocalSec > item.endSec + 0.06;
    const wordScale = isSpeaking ? 1.11 : 1.0;

    ctx.save();
    ctx.translate(wx, centerY);
    ctx.scale(wordScale, wordScale);

    ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 4;

    ctx.lineJoin = 'round';
    ctx.lineWidth = 11;
    ctx.strokeStyle = '#020617';
    ctx.strokeText(upper, 0, 0);

    ctx.shadowColor = 'transparent';
    if (isSpeaking) {
      ctx.fillStyle = '#facc15';
    } else if (item.emphasize) {
      ctx.fillStyle = palette.mainBright;
    } else {
      ctx.fillStyle = isPast ? '#ffffff' : '#e2e8f0';
    }
    ctx.fillText(upper, 0, 0);
    ctx.restore();

    cursorX += w + spaceW;
  }

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.restore();
}

function drawMuscleTargetIcon(
  ctx: SKRSContext2D,
  cx: number,
  cy: number,
  muscleGroup: string,
  palette: ThemePalette,
): void {
  const m = muscleGroup.toLowerCase();
  ctx.save();
  drawRoundedCard(ctx, cx - 54, cy - 54, 108, 108, 24, palette.soft, palette.border, 2);

  ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.beginPath();
  ctx.arc(cx, cy - 30, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(cx - 20, cy - 16, 40, 38, 9);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(cx - 32, cy - 14, 9, 32, 4.5);
  ctx.roundRect(cx + 23, cy - 14, 9, 32, 4.5);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(cx - 18, cy + 24, 15, 22, 5);
  ctx.roundRect(cx + 3, cy + 24, 15, 22, 5);
  ctx.fill();

  ctx.fillStyle = palette.mainBright;
  if (m.includes('chest')) {
    ctx.beginPath();
    ctx.roundRect(cx - 16, cy - 12, 32, 15, 5);
    ctx.fill();
  } else if (m.includes('shoulder') || m.includes('delt')) {
    ctx.beginPath();
    ctx.arc(cx - 22, cy - 10, 8, 0, Math.PI * 2);
    ctx.arc(cx + 22, cy - 10, 8, 0, Math.PI * 2);
    ctx.fill();
  } else if (m.includes('back') || m.includes('lat')) {
    ctx.beginPath();
    ctx.roundRect(cx - 18, cy - 13, 36, 22, 7);
    ctx.fill();
  } else if (m.includes('arm') || m.includes('bicep') || m.includes('tricep')) {
    ctx.beginPath();
    ctx.roundRect(cx - 33, cy - 11, 10, 24, 5);
    ctx.roundRect(cx + 23, cy - 11, 10, 24, 5);
    ctx.fill();
  } else if (m.includes('core') || m.includes('ab')) {
    ctx.beginPath();
    ctx.roundRect(cx - 13, cy - 1, 26, 20, 5);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.roundRect(cx - 19, cy + 24, 16, 22, 5);
    ctx.roundRect(cx + 3, cy + 24, 16, 22, 5);
    ctx.fill();
  }
  ctx.restore();
}

function drawVisualTagBadge(
  ctx: SKRSContext2D,
  scene: TipSpotlightScene,
  x: number,
  y: number,
  palette: ThemePalette,
): void {
  if (scene.visualTag === 'exercise') {
    drawMuscleTargetIcon(ctx, x + 54, y + 54, scene.muscleGroup ?? 'Full Body', palette);
    return;
  }
  drawRoundedCard(ctx, x, y, 108, 108, 24, palette.soft, palette.border, 2);
  ctx.save();
  if (scene.visualTag === 'winner') {
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(x + 26, y + 72);
    ctx.lineTo(x + 32, y + 38);
    ctx.lineTo(x + 46, y + 54);
    ctx.lineTo(x + 54, y + 30);
    ctx.lineTo(x + 62, y + 54);
    ctx.lineTo(x + 76, y + 38);
    ctx.lineTo(x + 82, y + 72);
    ctx.closePath();
    ctx.fill();
    drawRoundedCard(ctx, x + 28, y + 76, 52, 9, 4.5, '#facc15');
  } else if (scene.visualTag === 'food') {
    ctx.beginPath();
    ctx.arc(x + 54, y + 54, 31, 0, Math.PI * 2);
    ctx.strokeStyle = palette.mainBright;
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 54, y + 54, 16, 0, Math.PI * 2);
    ctx.fillStyle = palette.mainBright;
    ctx.fill();
  } else {
    drawBrandEmblem(ctx, x + 16, y + 16, 76, palette);
  }
  ctx.restore();
}

function renderTopChrome(
  ctx: SKRSContext2D,
  script: VideoScript,
  globalTimeSec: number,
  sceneIndex: number,
  sceneLocalSec: number,
  sceneDurationSec: number,
  palette: ThemePalette,
): void {
  // Top story progress bars
  const barPadding = 48;
  const gap = 8;
  const totalBarWidth = LOGICAL_WIDTH - barPadding * 2;
  const segmentWidth =
    (totalBarWidth - gap * (script.scenes.length - 1)) / Math.max(1, script.scenes.length);

  for (let i = 0; i < script.scenes.length; i += 1) {
    const sx = barPadding + i * (segmentWidth + gap);
    drawRoundedCard(ctx, sx, 76, segmentWidth, 6, 3, 'rgba(255, 255, 255, 0.22)');
    let fillRatio = 0;
    if (i < sceneIndex) {
      fillRatio = 1;
    } else if (i === sceneIndex) {
      fillRatio = clamp01(sceneLocalSec / Math.max(0.1, sceneDurationSec));
    }
    if (fillRatio > 0) {
      drawRoundedCard(
        ctx,
        sx,
        76,
        Math.max(6, segmentWidth * fillRatio),
        6,
        3,
        palette.mainBright,
      );
    }
  }

  // Minimal unobtrusive brand mark + timer floating over studio top
  drawBrandEmblem(ctx, 48, 98, 40, palette);
  ctx.fillStyle = 'rgba(248, 250, 252, 0.9)';
  setFont(ctx, 'extrabold', 24);
  ctx.fillText('FitsForge', 100, 126);

  const secElapsed = Math.min(Math.floor(globalTimeSec), Math.ceil(script.totalDurationSec));
  const secTotal = Math.round(script.totalDurationSec);
  const timeText = `00:${String(secElapsed).padStart(2, '0')} / 00:${String(secTotal).padStart(2, '0')}`;
  drawRoundedCard(
    ctx,
    820,
    98,
    212,
    40,
    20,
    'rgba(6, 10, 18, 0.55)',
    'rgba(148, 163, 184, 0.25)',
    1,
  );
  ctx.fillStyle = '#e2e8f0';
  setFont(ctx, 'bold', 20);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(timeText, 926, 119);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  // Subtle minimal safe-zone URL footer
  ctx.fillStyle = 'rgba(148, 163, 184, 0.72)';
  setFont(ctx, 'bold', 21);
  ctx.textAlign = 'center';
  ctx.fillText('fitsforge.com  ·  Free Tools & $9.99/mo Pro', LOGICAL_WIDTH / 2, 1582);
  ctx.textAlign = 'left';
}

// Bottom 35% Ultra-Minimal Visual Strip: y = 1230 .. 1545 (315px height)
const STRIP_Y = 1230;
const STRIP_H = 312;

function renderHookStrip(
  ctx: SKRSContext2D,
  scene: HookScene,
  localSec: number,
  globalTimeSec: number,
  palette: ThemePalette,
): void {
  const pop = 0.94 + 0.06 * easeOutBack(clamp01(localSec / 0.28));

  ctx.save();
  ctx.translate(LOGICAL_WIDTH / 2, STRIP_Y + STRIP_H / 2);
  ctx.scale(pop, pop);
  ctx.translate(-LOGICAL_WIDTH / 2, -(STRIP_Y + STRIP_H / 2));

  // Compact kicker chip
  setFont(ctx, 'extrabold', 24);
  const kw = Math.min(820, ctx.measureText(scene.kicker).width + 44);
  drawRoundedCard(
    ctx,
    LOGICAL_WIDTH / 2 - kw / 2,
    STRIP_Y + 6,
    kw,
    44,
    22,
    palette.soft,
    palette.border,
    1.5,
  );
  ctx.fillStyle = palette.mainBright;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(scene.kicker, LOGICAL_WIDTH / 2, STRIP_Y + 29);
  ctx.textBaseline = 'alphabetic';

  // Punchy 1-2 line Hook Title
  ctx.fillStyle = '#ffffff';
  setFont(ctx, 'black', 58);
  const lines = wrapTextLines(ctx, scene.title, 960, 2);
  let y = STRIP_Y + 114;
  for (const line of lines) {
    ctx.fillText(line, LOGICAL_WIDTH / 2, y);
    y += 64;
  }

  // Single compact glowing metric pill
  if (scene.heroMetric) {
    const label = scene.heroUnit ? `${scene.heroMetric}  ·  ${scene.heroUnit}` : scene.heroMetric;
    setFont(ctx, 'black', 32);
    const pillW = Math.min(940, ctx.measureText(label).width + 72);
    const pillY = Math.max(y + 10, STRIP_Y + 216);
    const pulse = 1 + Math.sin(globalTimeSec * 5) * 0.015;
    ctx.save();
    ctx.translate(LOGICAL_WIDTH / 2, pillY + 34);
    ctx.scale(pulse, pulse);
    ctx.translate(-LOGICAL_WIDTH / 2, -(pillY + 34));
    drawRoundedCard(
      ctx,
      LOGICAL_WIDTH / 2 - pillW / 2,
      pillY,
      pillW,
      68,
      34,
      palette.cardBg,
      palette.border,
      2.5,
    );
    ctx.fillStyle = palette.mainBright;
    ctx.textBaseline = 'middle';
    ctx.fillText(label, LOGICAL_WIDTH / 2, pillY + 35);
    ctx.restore();
  }

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.restore();
}

function renderMistakeStrip(
  ctx: SKRSContext2D,
  scene: MistakeCardsScene,
  localSec: number,
  palette: ThemePalette,
): void {
  const m0 = scene.mistakes[0];
  if (!m0) {
    return;
  }

  const cardW = 976;
  const x = 52;
  const rowH = 140;
  const gap = 20;

  // Compact Don't Row
  const p1 = easeOutCubic(clamp01(localSec / 0.3));
  ctx.save();
  ctx.globalAlpha = p1;
  const y1 = STRIP_Y + 6 + (1 - p1) * 18;
  drawRoundedCard(
    ctx,
    x,
    y1,
    cardW,
    rowH,
    26,
    'rgba(36, 12, 20, 0.94)',
    'rgba(244, 63, 94, 0.65)',
    2.5,
  );
  drawCrossIcon(ctx, x + 52, y1 + rowH / 2, 24, '#f43f5e', '#ffffff');
  ctx.fillStyle = '#fda4af';
  setFont(ctx, 'extrabold', 22);
  ctx.fillText("DON'T DO THIS", x + 98, y1 + 42);
  ctx.fillStyle = '#ffffff';
  setFont(ctx, 'bold', 32);
  drawWrappedText(ctx, m0.mistake, x + 98, y1 + 88, cardW - 130, 38, 1);
  ctx.restore();

  // Compact Fix Row
  const p2 = easeOutCubic(clamp01((localSec - 0.28) / 0.34));
  ctx.save();
  ctx.globalAlpha = p2;
  const y2 = STRIP_Y + 6 + rowH + gap + (1 - p2) * 18;
  drawRoundedCard(ctx, x, y2, cardW, rowH, 26, palette.soft, palette.border, 2.5);
  drawCheckIcon(ctx, x + 52, y2 + rowH / 2, 24, palette.mainBright, palette.btnText);
  ctx.fillStyle = palette.mainBright;
  setFont(ctx, 'extrabold', 22);
  ctx.fillText('DO THIS INSTEAD', x + 98, y2 + 42);
  ctx.fillStyle = '#ffffff';
  setFont(ctx, 'bold', 32);
  drawWrappedText(ctx, m0.fixHint, x + 98, y2 + 88, cardW - 130, 38, 1);
  ctx.restore();
}

function renderTipSpotlightStrip(
  ctx: SKRSContext2D,
  scene: TipSpotlightScene,
  localSec: number,
  palette: ThemePalette,
): void {
  const p = easeOutCubic(clamp01(localSec / 0.28));
  const y = STRIP_Y + 6 + (1 - p) * 20;
  const cardW = 976;
  const cardH = 296;

  ctx.save();
  ctx.globalAlpha = p;
  drawRoundedCard(ctx, 52, y, cardW, cardH, 30, palette.cardBg, palette.border, 2.5);

  // Left Visual Icon (Muscle target / Food ring / Winner trophy / Brand)
  drawVisualTagBadge(ctx, scene, 84, y + 36, palette);

  // Step dots bar if progressTotal > 1
  const textX = 220;
  const textW = cardW - 208;
  if (scene.progressCurrent && scene.progressTotal) {
    const total = scene.progressTotal;
    const dotW = 36;
    const dotGap = 10;
    for (let i = 0; i < total; i += 1) {
      const active = i + 1 <= scene.progressCurrent;
      drawRoundedCard(
        ctx,
        textX + i * (dotW + dotGap),
        y + 38,
        dotW,
        9,
        4.5,
        active ? palette.mainBright : 'rgba(148, 163, 184, 0.25)',
      );
    }
    ctx.fillStyle = palette.mainBright;
    setFont(ctx, 'extrabold', 22);
    ctx.fillText(scene.stepLabel, textX + total * (dotW + dotGap) + 14, y + 49);
  } else {
    ctx.fillStyle = palette.mainBright;
    setFont(ctx, 'extrabold', 23);
    ctx.fillText(scene.stepLabel, textX, y + 49);
  }

  // Punchy Headline
  ctx.fillStyle = '#ffffff';
  setFont(ctx, 'black', 42);
  ctx.fillText(scene.headline, textX, y + 108);

  // Short crisp single/two-line cue
  ctx.fillStyle = '#cbd5e1';
  setFont(ctx, 'semibold', 31);
  drawWrappedText(ctx, scene.detail, textX, y + 158, textW, 40, 2);

  // Bottom mini metric chip
  const chipLabel = scene.metricValue ?? scene.tempoLabel;
  if (chipLabel) {
    setFont(ctx, 'extrabold', 23);
    const cw = Math.min(textW, ctx.measureText(chipLabel).width + 42);
    drawRoundedCard(ctx, textX, y + 226, cw, 44, 22, palette.soft, palette.border, 1.5);
    ctx.fillStyle = palette.mainBright;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(chipLabel, textX + cw / 2, y + 249);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }

  ctx.restore();
}

function renderStepListStrip(
  ctx: SKRSContext2D,
  scene: StepListScene,
  localSec: number,
  palette: ThemePalette,
): void {
  const steps = scene.steps.slice(0, 2);
  const x = 52;
  const cardW = 976;
  const rowH = steps.length === 1 ? 260 : 140;
  const gap = 20;

  const perStepDuration = (scene.durationSec - 0.3) / Math.max(1, steps.length);
  const activeIndex = Math.min(
    steps.length - 1,
    Math.floor(Math.max(0, localSec - 0.15) / perStepDuration),
  );

  for (let i = 0; i < steps.length; i += 1) {
    const step = steps[i]!;
    const enterP = easeOutCubic(clamp01((localSec - i * 0.12) / 0.3));
    const isActive = i === activeIndex;
    const isDone = i < activeIndex;
    const y = STRIP_Y + 6 + i * (rowH + gap) + (1 - enterP) * 16;

    ctx.save();
    ctx.globalAlpha = enterP;
    drawRoundedCard(
      ctx,
      x,
      y,
      cardW,
      rowH,
      26,
      isActive ? palette.soft : palette.cardBg,
      isActive ? palette.mainBright : 'rgba(148, 163, 184, 0.25)',
      isActive ? 2.5 : 1.5,
    );

    if (isDone) {
      drawCheckIcon(ctx, x + 52, y + rowH / 2, 22, palette.main, palette.btnText);
    } else {
      drawRoundedCard(
        ctx,
        x + 30,
        y + rowH / 2 - 22,
        44,
        44,
        22,
        isActive ? palette.mainBright : 'rgba(30, 41, 59, 0.9)',
      );
      ctx.fillStyle = isActive ? palette.btnText : '#ffffff';
      setFont(ctx, 'black', 24);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), x + 52, y + rowH / 2 + 1);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
    }

    ctx.fillStyle = isActive ? palette.mainBright : '#ffffff';
    setFont(ctx, 'black', 32);
    ctx.fillText(step.heading, x + 98, y + 52);

    ctx.fillStyle = '#cbd5e1';
    setFont(ctx, 'medium', 27);
    drawWrappedText(ctx, step.detail, x + 98, y + 98, cardW - 130, 34, 1);
    ctx.restore();
  }
}

function renderStatsGridStrip(
  ctx: SKRSContext2D,
  scene: StatsGridScene,
  localSec: number,
  palette: ThemePalette,
): void {
  const cols = 2;
  const cardW = 478;
  const cardH = 140;
  const gap = 20;
  const startX = (LOGICAL_WIDTH - (cardW * cols + gap)) / 2;

  for (let i = 0; i < Math.min(4, scene.stats.length); i += 1) {
    const stat = scene.stats[i]!;
    const delay = i * 0.1;
    const p = easeOutCubic(clamp01((localSec - delay) / 0.3));
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = startX + col * (cardW + gap);
    const y = STRIP_Y + 6 + row * (cardH + gap) + (1 - p) * 16;

    ctx.save();
    ctx.globalAlpha = p;
    drawRoundedCard(ctx, x, y, cardW, cardH, 24, palette.cardBg, palette.border, 2);

    ctx.fillStyle = '#94a3b8';
    setFont(ctx, 'extrabold', 22);
    ctx.fillText(stat.label.toUpperCase(), x + 28, y + 46);

    let displayVal = stat.value;
    if (stat.numericTarget !== undefined) {
      const countP = easeOutCubic(clamp01((localSec - delay) / 0.7));
      displayVal = `${Math.round(stat.numericTarget * countP)}${stat.unit ?? ''}`;
    }

    ctx.fillStyle = '#ffffff';
    setFont(ctx, 'black', displayVal.length > 12 ? 34 : 44);
    ctx.fillText(displayVal, x + 28, y + 106);
    ctx.restore();
  }
}

function renderMacroRingsStrip(
  ctx: SKRSContext2D,
  scene: MacroRingsScene,
  localSec: number,
  palette: ThemePalette,
): void {
  const sweep = easeOutCubic(clamp01((localSec - 0.1) / 0.8));
  const y = STRIP_Y + 6;
  const h = 296;

  // Left summary calorie block
  drawRoundedCard(ctx, 52, y, 272, h, 28, palette.cardBg, palette.border, 2);
  ctx.fillStyle = '#94a3b8';
  setFont(ctx, 'extrabold', 20);
  ctx.fillText('CALORIES', 80, y + 52);
  ctx.fillStyle = '#ffffff';
  setFont(ctx, 'black', 56);
  ctx.fillText(String(Math.round(scene.calories * sweep)), 80, y + 124);
  ctx.fillStyle = '#cbd5e1';
  setFont(ctx, 'bold', 24);
  ctx.fillText('kcal', 80, y + 162);
  drawRoundedCard(ctx, 80, y + 208, 212, 52, 26, palette.soft, palette.border, 1.5);
  ctx.fillStyle = palette.mainBright;
  setFont(ctx, 'extrabold', 24);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${scene.fiberG}g Fiber`, 186, y + 235);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  const macroSumKcal = Math.max(1, scene.proteinG * 4 + scene.carbsG * 4 + scene.fatG * 9);
  const rings = [
    {
      label: 'PROTEIN',
      grams: scene.proteinG,
      share: (scene.proteinG * 4) / macroSumKcal,
      color: '#34d399',
    },
    {
      label: 'CARBS',
      grams: scene.carbsG,
      share: (scene.carbsG * 4) / macroSumKcal,
      color: '#38bdf8',
    },
    {
      label: 'FAT',
      grams: scene.fatG,
      share: (scene.fatG * 9) / macroSumKcal,
      color: '#f59e0b',
    },
  ];

  const startX = 342;
  const cardW = 216;
  const gap = 19;
  for (let i = 0; i < rings.length; i += 1) {
    const r = rings[i]!;
    const cardX = startX + i * (cardW + gap);
    const cx = cardX + cardW / 2;
    const cy = y + 114;

    drawRoundedCard(ctx, cardX, y, cardW, h, 26, palette.cardBg, 'rgba(148, 163, 184, 0.25)', 1.5);

    ctx.beginPath();
    ctx.arc(cx, cy, 62, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = 14;
    ctx.stroke();

    const angle = Math.max(0.15, r.share) * Math.PI * 2 * sweep;
    ctx.beginPath();
    ctx.arc(cx, cy, 62, -Math.PI / 2, -Math.PI / 2 + angle);
    ctx.strokeStyle = r.color;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    setFont(ctx, 'black', 34);
    ctx.fillText(`${Number((r.grams * sweep).toFixed(1))}g`, cx, cy + 12);

    ctx.fillStyle = r.color;
    setFont(ctx, 'extrabold', 22);
    ctx.fillText(r.label, cx, y + 234);

    ctx.fillStyle = '#cbd5e1';
    setFont(ctx, 'bold', 22);
    ctx.fillText(`${Math.round(r.share * 100)}%`, cx, y + 266);
  }
  ctx.textAlign = 'left';
}

function renderDuelBarsStrip(
  ctx: SKRSContext2D,
  scene: DuelBarsScene,
  localSec: number,
  palette: ThemePalette,
): void {
  const x = 52;
  const w = 976;
  const y = STRIP_Y + 4;
  drawRoundedCard(ctx, x, y, w, 304, 28, palette.cardBg, palette.border, 2);

  // Header names
  ctx.fillStyle = palette.mainBright;
  setFont(ctx, 'black', 26);
  ctx.fillText(scene.leftName, x + 30, y + 44);
  ctx.fillStyle = '#94a3b8';
  ctx.textAlign = 'center';
  setFont(ctx, 'extrabold', 20);
  ctx.fillText('VS', LOGICAL_WIDTH / 2, y + 42);
  ctx.fillStyle = '#7dd3fc';
  ctx.textAlign = 'right';
  setFont(ctx, 'black', 26);
  ctx.fillText(scene.rightName, x + w - 30, y + 44);
  ctx.textAlign = 'left';

  const rounds = scene.rounds.slice(0, 3);
  for (let i = 0; i < rounds.length; i += 1) {
    const r = rounds[i]!;
    const barP = easeOutCubic(clamp01((localSec - i * 0.3) / 0.55));
    const ry = y + 66 + i * 74;

    ctx.fillStyle = r.winner === 'left' ? palette.mainBright : '#f8fafc';
    setFont(ctx, 'black', 28);
    ctx.fillText(r.leftValue, x + 30, ry + 24);

    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'center';
    setFont(ctx, 'extrabold', 19);
    ctx.fillText(r.metric.toUpperCase(), LOGICAL_WIDTH / 2, ry + 22);

    ctx.fillStyle = r.winner === 'right' ? '#7dd3fc' : '#f8fafc';
    ctx.textAlign = 'right';
    setFont(ctx, 'black', 28);
    ctx.fillText(r.rightValue, x + w - 30, ry + 24);
    ctx.textAlign = 'left';

    const trackW = 430;
    const lw = Math.max(12, Math.round(((trackW * r.leftPct) / 100) * barP));
    const rw = Math.max(12, Math.round(((trackW * r.rightPct) / 100) * barP));

    drawRoundedCard(ctx, x + 30, ry + 36, trackW, 14, 7, 'rgba(30, 41, 59, 0.9)');
    drawRoundedCard(
      ctx,
      x + 30 + trackW - lw,
      ry + 36,
      lw,
      14,
      7,
      r.winner === 'left' ? palette.mainBright : '#475569',
    );
    drawRoundedCard(ctx, LOGICAL_WIDTH / 2 + 28, ry + 36, trackW, 14, 7, 'rgba(30, 41, 59, 0.9)');
    drawRoundedCard(
      ctx,
      LOGICAL_WIDTH / 2 + 28,
      ry + 36,
      rw,
      14,
      7,
      r.winner === 'right' ? '#38bdf8' : '#475569',
    );
  }
}

function renderComparisonTableStrip(
  ctx: SKRSContext2D,
  scene: ComparisonTableScene,
  localSec: number,
  palette: ThemePalette,
): void {
  const x = 52;
  const w = 976;
  const y = STRIP_Y + 4;
  drawRoundedCard(ctx, x, y, w, 304, 28, palette.cardBg, palette.border, 2);

  ctx.fillStyle = '#94a3b8';
  setFont(ctx, 'extrabold', 21);
  ctx.fillText('FEATURE', x + 28, y + 42);
  ctx.fillStyle = palette.mainBright;
  ctx.fillText(scene.leftColumn.toUpperCase(), x + 380, y + 42);
  ctx.fillStyle = '#94a3b8';
  ctx.fillText(scene.rightColumn.toUpperCase(), x + 700, y + 42);

  const rows = scene.rows.slice(0, 3);
  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i]!;
    const p = easeOutCubic(clamp01((localSec - i * 0.16) / 0.3));
    const ry = y + 60 + i * 78;

    ctx.save();
    ctx.globalAlpha = p;
    drawRoundedCard(ctx, x + 20, ry, w - 40, 68, 16, 'rgba(15, 23, 42, 0.65)');
    ctx.fillStyle = '#ffffff';
    setFont(ctx, 'bold', 24);
    ctx.fillText(row.feature.slice(0, 24), x + 36, ry + 42);

    ctx.fillStyle = palette.mainBright;
    setFont(ctx, 'extrabold', 24);
    ctx.fillText(row.leftText.slice(0, 22), x + 380, ry + 42);

    ctx.fillStyle = '#94a3b8';
    setFont(ctx, 'medium', 23);
    ctx.fillText(row.rightText.slice(0, 22), x + 700, ry + 42);
    ctx.restore();
  }
}

function renderCtaStrip(
  ctx: SKRSContext2D,
  scene: CtaCardScene,
  localSec: number,
  globalTimeSec: number,
  palette: ThemePalette,
): void {
  const pop = 0.95 + 0.05 * easeOutBack(clamp01(localSec / 0.3));
  const x = 52;
  const y = STRIP_Y + 6;
  const w = 976;
  const h = 296;

  ctx.save();
  ctx.translate(LOGICAL_WIDTH / 2, y + h / 2);
  ctx.scale(pop, pop);
  ctx.translate(-LOGICAL_WIDTH / 2, -(y + h / 2));

  drawRoundedCard(ctx, x, y, w, h, 30, palette.cardBg, palette.border, 2.5);
  drawBrandEmblem(ctx, x + 36, y + 34, 68, palette);

  ctx.fillStyle = '#ffffff';
  setFont(ctx, 'black', scene.headline.length > 26 ? 38 : 42);
  ctx.fillText(scene.headline, x + 124, y + 72);

  ctx.fillStyle = palette.mainBright;
  setFont(ctx, 'extrabold', 24);
  ctx.fillText(`Free Tools Forever  ·  ${scene.priceTag}`, x + 124, y + 108);

  // Compact 3 feature pills in 1 clean row
  const pills = ['Workouts', '7-Day Meals', 'Zero Ads'];
  let px = x + 36;
  const py = y + 140;
  setFont(ctx, 'bold', 22);
  for (const label of pills) {
    const pw = ctx.measureText(label).width + 44;
    drawRoundedCard(ctx, px, py, pw, 42, 21, palette.soft, palette.border, 1.5);
    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, px + pw / 2, py + 22);
    px += pw + 14;
  }
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  const pulse = 1 + Math.sin(globalTimeSec * 5.5) * 0.015;
  const btnY = y + 204;
  ctx.save();
  ctx.translate(LOGICAL_WIDTH / 2, btnY + 34);
  ctx.scale(pulse, pulse);
  ctx.translate(-LOGICAL_WIDTH / 2, -(btnY + 34));
  const btnGrad = ctx.createLinearGradient(x + 36, btnY, x + w - 36, btnY + 68);
  btnGrad.addColorStop(0, palette.mainBright);
  btnGrad.addColorStop(1, palette.mainDark);
  drawRoundedCard(ctx, x + 36, btnY, w - 72, 68, 34, btnGrad);
  ctx.fillStyle = palette.btnText;
  setFont(ctx, 'black', 32);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(scene.ctaUrlLabel, LOGICAL_WIDTH / 2, btnY + 35);
  ctx.restore();

  ctx.restore();
}

export function renderFrameToCanvas(
  canvas: Canvas,
  script: VideoScript,
  globalTimeSec: number,
): void {
  ensureFontsRegistered();
  const ctx = canvas.getContext('2d');
  const palette = getThemePalette(script.themeId);

  let elapsed = 0;
  let sceneIndex = script.scenes.length - 1;
  let sceneLocalSec = 0;
  for (let i = 0; i < script.scenes.length; i += 1) {
    const s = script.scenes[i]!;
    if (globalTimeSec < elapsed + s.durationSec || i === script.scenes.length - 1) {
      sceneIndex = i;
      sceneLocalSec = Math.max(0, globalTimeSec - elapsed);
      break;
    }
    elapsed += s.durationSec;
  }

  const scene = script.scenes[sceneIndex]!;

  ctx.save();
  ctx.scale(UI_SCALE, UI_SCALE);
  ctx.drawImage(getThemeBgBase(script.themeId, palette), 0, 0);
  ctx.restore();

  const presenterId: PresenterId = script.presenterId ?? 'maya';
  const telemetry = samplePresenterTelemetry(scene, sceneLocalSec);

  const cropFocus =
    scene.kind === 'hook' || scene.kind === 'cta_card'
      ? 'tight'
      : scene.kind === 'macro_rings' || scene.kind === 'duel_bars' || scene.kind === 'stats_grid'
        ? 'wide'
        : 'bust';
  const cameraSideOffset = (sceneIndex % 2 === 0 ? -8 : 8) * UI_SCALE;

  // Render presenter directly in native 4K device pixels (2160 x 2470) for maximum sharpness
  drawAnimatedPresenter(ctx, {
    presenterId,
    telemetry,
    globalTimeSec,
    sceneLocalSec,
    sceneDurationSec: scene.durationSec,
    x: 0,
    y: 0,
    w: VIDEO_WIDTH,
    h: Math.round(1290 * UI_SCALE),
    cropFocus,
    cameraSideOffset,
  });

  // Render all typography, cards, macro rings, and captions in scaled 4K vector space
  ctx.save();
  ctx.scale(UI_SCALE, UI_SCALE);

  renderTopChrome(
    ctx,
    script,
    globalTimeSec,
    sceneIndex,
    sceneLocalSec,
    scene.durationSec,
    palette,
  );

  switch (scene.kind) {
    case 'hook':
      renderHookStrip(ctx, scene, sceneLocalSec, globalTimeSec, palette);
      break;
    case 'tip_spotlight':
      renderTipSpotlightStrip(ctx, scene, sceneLocalSec, palette);
      break;
    case 'stats_grid':
      renderStatsGridStrip(ctx, scene, sceneLocalSec, palette);
      break;
    case 'step_list':
      renderStepListStrip(ctx, scene, sceneLocalSec, palette);
      break;
    case 'mistake_cards':
      renderMistakeStrip(ctx, scene, sceneLocalSec, palette);
      break;
    case 'macro_rings':
      renderMacroRingsStrip(ctx, scene, sceneLocalSec, palette);
      break;
    case 'duel_bars':
      renderDuelBarsStrip(ctx, scene, sceneLocalSec, palette);
      break;
    case 'comparison_table':
      renderComparisonTableStrip(ctx, scene, sceneLocalSec, palette);
      break;
    case 'cta_card':
      renderCtaStrip(ctx, scene, sceneLocalSec, globalTimeSec, palette);
      break;
  }

  // Borderless bold kinetic captions floating cleanly across presenter chest fade
  drawKineticCaptions(ctx, scene, sceneLocalSec, 1148, palette);
  ctx.restore();
}

export function createVideoCanvas(): Canvas {
  ensureFontsRegistered();
  return createCanvas(VIDEO_WIDTH, VIDEO_HEIGHT);
}
