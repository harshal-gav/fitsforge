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
  PresenterId,
  PresenterLayout,
  StatsGridScene,
  StepListScene,
  ThemeId,
  TipSpotlightScene,
  VideoScene,
  VideoScript,
} from '../types';
import { drawAnimatedPresenter, getPresenterSpec } from './presenter';

export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;
export const VIDEO_FPS = 30;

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
  const c = createCanvas(VIDEO_WIDTH, VIDEO_HEIGHT);
  const bctx = c.getContext('2d');
  const bgGrad = bctx.createLinearGradient(0, 0, 0, VIDEO_HEIGHT);
  bgGrad.addColorStop(0, palette.bgTop);
  bgGrad.addColorStop(0.5, palette.bgMid);
  bgGrad.addColorStop(1, palette.bgBottom);
  bctx.fillStyle = bgGrad;
  bctx.fillRect(0, 0, VIDEO_WIDTH, VIDEO_HEIGHT);

  bctx.fillStyle = 'rgba(226, 232, 240, 0.055)';
  for (let gx = 72; gx < VIDEO_WIDTH; gx += 72) {
    for (let gy = 180; gy < 1620; gy += 72) {
      bctx.fillRect(gx, gy, 2, 2);
    }
  }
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
  bgTop: string;
  bgMid: string;
  bgBottom: string;
  cardBg: string;
  main: string;
  mainBright: string;
  mainDark: string;
  soft: string;
  glow1: string;
  glow2: string;
  border: string;
  btnText: string;
}

const THEME_PALETTES: Record<ThemeId, ThemePalette> = {
  emerald: {
    bgTop: '#060a0f',
    bgMid: '#0a1522',
    bgBottom: '#060b10',
    cardBg: 'rgba(13, 20, 32, 0.92)',
    main: '#10b981',
    mainBright: '#34d399',
    mainDark: '#059669',
    soft: 'rgba(16, 185, 129, 0.17)',
    glow1: 'rgba(16, 185, 129, 0.30)',
    glow2: 'rgba(5, 150, 105, 0.18)',
    border: 'rgba(52, 211, 153, 0.5)',
    btnText: '#022c22',
  },
  ocean: {
    bgTop: '#050a14',
    bgMid: '#09172d',
    bgBottom: '#050b16',
    cardBg: 'rgba(12, 22, 38, 0.92)',
    main: '#38bdf8',
    mainBright: '#7dd3fc',
    mainDark: '#0284c7',
    soft: 'rgba(56, 189, 248, 0.17)',
    glow1: 'rgba(56, 189, 248, 0.30)',
    glow2: 'rgba(34, 211, 238, 0.18)',
    border: 'rgba(125, 211, 252, 0.5)',
    btnText: '#082f49',
  },
  amber: {
    bgTop: '#0e0905',
    bgMid: '#1d1309',
    bgBottom: '#0c0804',
    cardBg: 'rgba(26, 18, 12, 0.92)',
    main: '#f59e0b',
    mainBright: '#fbbf24',
    mainDark: '#d97706',
    soft: 'rgba(245, 158, 11, 0.17)',
    glow1: 'rgba(245, 158, 11, 0.28)',
    glow2: 'rgba(251, 146, 60, 0.18)',
    border: 'rgba(252, 211, 77, 0.5)',
    btnText: '#291502',
  },
  crimson: {
    bgTop: '#10060a',
    bgMid: '#210b15',
    bgBottom: '#0d0509',
    cardBg: 'rgba(28, 14, 22, 0.92)',
    main: '#fb7185',
    mainBright: '#fda4af',
    mainDark: '#e11d48',
    soft: 'rgba(251, 113, 133, 0.17)',
    glow1: 'rgba(244, 63, 94, 0.28)',
    glow2: 'rgba(251, 113, 133, 0.18)',
    border: 'rgba(253, 164, 175, 0.5)',
    btnText: '#2e0512',
  },
  violet: {
    bgTop: '#090614',
    bgMid: '#150e2b',
    bgBottom: '#080512',
    cardBg: 'rgba(20, 15, 38, 0.92)',
    main: '#a78bfa',
    mainBright: '#c4b5fd',
    mainDark: '#7c3aed',
    soft: 'rgba(167, 139, 250, 0.17)',
    glow1: 'rgba(167, 139, 250, 0.28)',
    glow2: 'rgba(192, 132, 252, 0.18)',
    border: 'rgba(196, 181, 253, 0.5)',
    btnText: '#1e0b36',
  },
  mint: {
    bgTop: '#050f0d',
    bgMid: '#081f1b',
    bgBottom: '#050d0c',
    cardBg: 'rgba(10, 26, 24, 0.92)',
    main: '#2dd4bf',
    mainBright: '#5eead4',
    mainDark: '#0d9488',
    soft: 'rgba(45, 212, 191, 0.17)',
    glow1: 'rgba(45, 212, 191, 0.28)',
    glow2: 'rgba(94, 234, 212, 0.18)',
    border: 'rgba(94, 234, 212, 0.5)',
    btnText: '#042f2e',
  },
  cobalt: {
    bgTop: '#060816',
    bgMid: '#0d1533',
    bgBottom: '#060814',
    cardBg: 'rgba(14, 20, 42, 0.92)',
    main: '#60a5fa',
    mainBright: '#93c5fd',
    mainDark: '#2563eb',
    soft: 'rgba(96, 165, 250, 0.17)',
    glow1: 'rgba(96, 165, 250, 0.28)',
    glow2: 'rgba(129, 140, 248, 0.18)',
    border: 'rgba(147, 197, 253, 0.5)',
    btnText: '#091b42',
  },
  volt: {
    bgTop: '#080c05',
    bgMid: '#131d0a',
    bgBottom: '#070b04',
    cardBg: 'rgba(18, 26, 12, 0.92)',
    main: '#a3e635',
    mainBright: '#bef264',
    mainDark: '#65a30d',
    soft: 'rgba(163, 230, 53, 0.17)',
    glow1: 'rgba(163, 230, 53, 0.26)',
    glow2: 'rgba(132, 204, 22, 0.16)',
    border: 'rgba(190, 242, 100, 0.5)',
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

function wrapTextLines(ctx: SKRSContext2D, text: string, maxWidth: number, maxLines = 4): string[] {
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
  maxLines = 4,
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

function drawBadgePill(
  ctx: SKRSContext2D,
  text: string,
  centerX: number,
  y: number,
  palette: ThemePalette,
  fontSize = 26,
): number {
  setFont(ctx, 'extrabold', fontSize);
  const textWidth = ctx.measureText(text).width;
  const pillW = Math.min(920, textWidth + 52);
  const pillH = 52;
  const x = centerX - pillW / 2;

  drawRoundedCard(ctx, x, y, pillW, pillH, 26, palette.soft, palette.border, 2);

  ctx.fillStyle = palette.mainBright;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, centerX, y + pillH / 2 + 1);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  return y + pillH;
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
  ctx.lineWidth = Math.max(4, r * 0.22);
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
  ctx.lineWidth = Math.max(4, r * 0.22);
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

function sampleMouthLevel(scene: VideoScene, sceneLocalSec: number): number {
  const tl = scene.mouthTimeline;
  if (!tl || tl.length === 0) {
    return 0.35 + 0.35 * Math.abs(Math.sin(sceneLocalSec * 7.5));
  }
  const idx = Math.min(tl.length - 1, Math.max(0, Math.round(sceneLocalSec * VIDEO_FPS)));
  return tl[idx] ?? 0;
}

function drawVoiceWavePill(
  ctx: SKRSContext2D,
  x: number,
  y: number,
  label: string,
  mouthLevel: number,
  globalTimeSec: number,
  palette: ThemePalette,
  compact = false,
): void {
  const fontSize = compact ? 18 : 20;
  setFont(ctx, 'extrabold', fontSize);
  const labelW = ctx.measureText(label).width;
  const dotOffset = compact ? 18 : 22;
  const textLeft = compact ? 32 : 38;
  const barsGap = 14;
  const barsW = compact ? 34 : 44;
  const rightPad = compact ? 16 : 20;
  const pillW = Math.ceil(textLeft + labelW + barsGap + barsW + rightPad);
  const pillH = compact ? 36 : 42;

  drawRoundedCard(ctx, x, y, pillW, pillH, pillH / 2, 'rgba(6, 10, 18, 0.84)', palette.border, 1.5);

  ctx.beginPath();
  ctx.arc(x + dotOffset, y + pillH / 2, compact ? 5 : 6, 0, Math.PI * 2);
  ctx.fillStyle = palette.mainBright;
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + textLeft, y + pillH / 2 + 1);
  ctx.textBaseline = 'alphabetic';

  const barStartX = x + textLeft + labelW + barsGap;
  const barCount = 5;
  for (let b = 0; b < barCount; b += 1) {
    const wave = 0.25 + 0.75 * Math.abs(Math.sin(globalTimeSec * 14 + b * 1.1));
    const amp = 0.22 + mouthLevel * 0.78 * wave;
    const bh = Math.max(5, Math.round((compact ? 16 : 20) * amp));
    const bx = barStartX + b * (compact ? 7 : 9);
    const by = y + (pillH - bh) / 2;
    drawRoundedCard(ctx, bx, by, compact ? 4 : 5, bh, 2, palette.mainBright);
  }
}

/**
 * Draws Hormozi-style kinetic word-by-word captions synced to the presenter's speech.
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

  // Group into snappy 2-3 word chunks staying comfortably under 17 characters
  const chunks: CaptionWord[][] = [];
  let buf: CaptionWord[] = [];
  let charCount = 0;
  for (const w of words) {
    const projectedChars = charCount + (buf.length > 0 ? 1 : 0) + w.word.length;
    if (buf.length > 0 && (buf.length >= 3 || projectedChars > 17)) {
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
  ctx.translate(VIDEO_WIDTH / 2, centerY);
  ctx.scale(popScale, popScale);
  ctx.translate(-VIDEO_WIDTH / 2, -centerY);

  const combinedChars = activeChunk.map((w) => w.word).join(' ').length;
  let fontSize = combinedChars > 16 ? 44 : 50;
  setFont(ctx, 'black', fontSize);
  const spaceW = 30;

  const isWordSpeaking = activeChunk.map(
    (item) => sceneLocalSec >= item.startSec - 0.04 && sceneLocalSec <= item.endSec + 0.06,
  );
  const measureChunk = () => {
    const wArr = activeChunk.map((w, i) => {
      const baseW = ctx.measureText(w.word.toUpperCase()).width;
      return baseW * (isWordSpeaking[i] ? 1.15 : 1.0) + 10;
    });
    const tW = wArr.reduce((a, b) => a + b, 0) + spaceW * Math.max(0, activeChunk.length - 1);
    return { wArr, tW };
  };

  let { wArr: widths, tW: totalW } = measureChunk();
  while (totalW > 860 && fontSize > 32) {
    fontSize -= 2;
    setFont(ctx, 'black', fontSize);
    ({ wArr: widths, tW: totalW } = measureChunk());
  }

  const pillW = Math.min(960, Math.max(240, totalW + 64));
  const pillH = 82;
  drawRoundedCard(
    ctx,
    VIDEO_WIDTH / 2 - pillW / 2,
    centerY - pillH / 2,
    pillW,
    pillH,
    24,
    'rgba(5, 8, 15, 0.88)',
    'rgba(255, 255, 255, 0.16)',
    1.5,
  );

  let cursorX = VIDEO_WIDTH / 2 - totalW / 2;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = 0; i < activeChunk.length; i += 1) {
    const item = activeChunk[i]!;
    const upper = item.word.toUpperCase();
    const w = widths[i]!;
    const wx = cursorX + w / 2;

    const isSpeaking = isWordSpeaking[i]!;
    const isPast = sceneLocalSec > item.endSec + 0.06;
    const wordScale = isSpeaking ? 1.12 : 1.0;

    ctx.save();
    ctx.translate(wx, centerY + 2);
    ctx.scale(wordScale, wordScale);

    ctx.lineJoin = 'round';
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#020617';
    ctx.strokeText(upper, 0, 0);

    if (isSpeaking) {
      ctx.fillStyle = '#facc15';
    } else if (item.emphasize) {
      ctx.fillStyle = palette.mainBright;
    } else {
      ctx.fillStyle = isPast ? '#f8fafc' : '#cbd5e1';
    }
    ctx.fillText(upper, 0, 0);
    ctx.restore();

    cursorX += w + spaceW;
  }

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.restore();
}

/**
 * Draws a sleek anatomical torso/limb highlight icon for exercise cues.
 */
function drawMuscleTargetIcon(
  ctx: SKRSContext2D,
  cx: number,
  cy: number,
  muscleGroup: string,
  palette: ThemePalette,
): void {
  const m = muscleGroup.toLowerCase();
  ctx.save();
  drawRoundedCard(ctx, cx - 58, cy - 58, 116, 116, 28, palette.soft, palette.border, 2);

  // Stylized athletic torso/body outline
  ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
  // Head
  ctx.beginPath();
  ctx.arc(cx, cy - 32, 11, 0, Math.PI * 2);
  ctx.fill();
  // Torso
  ctx.beginPath();
  ctx.roundRect(cx - 22, cy - 17, 44, 40, 10);
  ctx.fill();
  // Arms
  ctx.beginPath();
  ctx.roundRect(cx - 35, cy - 15, 10, 34, 5);
  ctx.roundRect(cx + 25, cy - 15, 10, 34, 5);
  ctx.fill();
  // Legs
  ctx.beginPath();
  ctx.roundRect(cx - 19, cy + 25, 16, 24, 6);
  ctx.roundRect(cx + 3, cy + 25, 16, 24, 6);
  ctx.fill();

  // Glowing targeted muscle region
  ctx.fillStyle = palette.mainBright;
  if (m.includes('chest')) {
    ctx.beginPath();
    ctx.roundRect(cx - 18, cy - 13, 36, 16, 6);
    ctx.fill();
  } else if (m.includes('shoulder') || m.includes('delt')) {
    ctx.beginPath();
    ctx.arc(cx - 24, cy - 11, 9, 0, Math.PI * 2);
    ctx.arc(cx + 24, cy - 11, 9, 0, Math.PI * 2);
    ctx.fill();
  } else if (m.includes('back') || m.includes('lat')) {
    ctx.beginPath();
    ctx.roundRect(cx - 20, cy - 14, 40, 24, 8);
    ctx.fill();
  } else if (m.includes('arm') || m.includes('bicep') || m.includes('tricep')) {
    ctx.beginPath();
    ctx.roundRect(cx - 36, cy - 12, 11, 26, 5);
    ctx.roundRect(cx + 25, cy - 12, 11, 26, 5);
    ctx.fill();
  } else if (m.includes('core') || m.includes('ab')) {
    ctx.beginPath();
    ctx.roundRect(cx - 14, cy - 1, 28, 22, 6);
    ctx.fill();
  } else {
    // Legs / Quads / Hamstrings / Glutes / Calves / Full Body
    ctx.beginPath();
    ctx.roundRect(cx - 20, cy + 25, 17, 24, 6);
    ctx.roundRect(cx + 3, cy + 25, 17, 24, 6);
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
    drawMuscleTargetIcon(ctx, x + 58, y + 58, scene.muscleGroup ?? 'Full Body', palette);
    return;
  }

  drawRoundedCard(ctx, x, y, 116, 116, 28, palette.soft, palette.border, 2);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (scene.visualTag === 'winner') {
    // Gold trophy crown icon
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(x + 28, y + 76);
    ctx.lineTo(x + 34, y + 40);
    ctx.lineTo(x + 50, y + 58);
    ctx.lineTo(x + 58, y + 32);
    ctx.lineTo(x + 66, y + 58);
    ctx.lineTo(x + 82, y + 40);
    ctx.lineTo(x + 88, y + 76);
    ctx.closePath();
    ctx.fill();
    drawRoundedCard(ctx, x + 30, y + 80, 56, 10, 5, '#facc15');
  } else if (scene.visualTag === 'food') {
    // Stylized macro bowl / plate rings
    ctx.beginPath();
    ctx.arc(x + 58, y + 58, 34, 0, Math.PI * 2);
    ctx.strokeStyle = palette.mainBright;
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 58, y + 58, 18, 0, Math.PI * 2);
    ctx.fillStyle = palette.mainBright;
    ctx.fill();
  } else {
    drawBrandEmblem(ctx, x + 18, y + 18, 80, palette);
  }
  ctx.restore();
}

function renderBackgroundAndChrome(
  ctx: SKRSContext2D,
  script: VideoScript,
  globalTimeSec: number,
  sceneIndex: number,
  sceneLocalSec: number,
  sceneDurationSec: number,
  palette: ThemePalette,
): void {
  ctx.drawImage(getThemeBgBase(script.themeId, palette), 0, 0);

  const orb1X = 240 + Math.sin(globalTimeSec * 0.65) * 120;
  const orb1Y = 440 + Math.cos(globalTimeSec * 0.5) * 90;
  const rad1 = ctx.createRadialGradient(orb1X, orb1Y, 20, orb1X, orb1Y, 520);
  rad1.addColorStop(0, palette.glow1);
  rad1.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = rad1;
  ctx.fillRect(0, 0, VIDEO_WIDTH, 1100);

  const orb2X = 860 + Math.cos(globalTimeSec * 0.55) * 100;
  const orb2Y = 1320 + Math.sin(globalTimeSec * 0.6) * 110;
  const rad2 = ctx.createRadialGradient(orb2X, orb2Y, 20, orb2X, orb2Y, 500);
  rad2.addColorStop(0, palette.glow2);
  rad2.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = rad2;
  ctx.fillRect(0, 760, VIDEO_WIDTH, 1160);

  // Top story progress bars
  const barPadding = 56;
  const gap = 10;
  const totalBarWidth = VIDEO_WIDTH - barPadding * 2;
  const segmentWidth =
    (totalBarWidth - gap * (script.scenes.length - 1)) / Math.max(1, script.scenes.length);

  for (let i = 0; i < script.scenes.length; i += 1) {
    const sx = barPadding + i * (segmentWidth + gap);
    drawRoundedCard(ctx, sx, 84, segmentWidth, 8, 4, 'rgba(255, 255, 255, 0.16)');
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
        84,
        Math.max(8, segmentWidth * fillRatio),
        8,
        4,
        palette.mainBright,
      );
    }
  }

  // Brand header
  drawBrandEmblem(ctx, 56, 110, 48, palette);
  ctx.fillStyle = '#ffffff';
  setFont(ctx, 'black', 28);
  ctx.fillText('FitsForge', 118, 144);

  // Timer pill
  const secElapsed = Math.min(Math.floor(globalTimeSec), Math.ceil(script.totalDurationSec));
  const secTotal = Math.round(script.totalDurationSec);
  const timeText = `00:${String(secElapsed).padStart(2, '0')} / 00:${String(secTotal).padStart(2, '0')}`;
  drawRoundedCard(ctx, 792, 110, 232, 46, 23, palette.cardBg, 'rgba(148, 163, 184, 0.25)', 1.5);
  ctx.fillStyle = '#e2e8f0';
  setFont(ctx, 'bold', 22);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(timeText, 908, 134);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  // Safe-zone bottom CTA strip (above YT/IG/FB bottom UI)
  drawRoundedCard(ctx, 130, 1534, 820, 62, 31, palette.cardBg, palette.border, 2);
  ctx.fillStyle = palette.mainBright;
  setFont(ctx, 'extrabold', 25);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('fitsforge.com   ·   Free Tools & $9.99/mo Pro', VIDEO_WIDTH / 2, 1566);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function renderPresenterStage(
  ctx: SKRSContext2D,
  options: {
    presenterId: PresenterId;
    layout: PresenterLayout;
    scene: VideoScene;
    mouthLevel: number;
    globalTimeSec: number;
    sceneLocalSec: number;
    palette: ThemePalette;
  },
): { contentTopY: number; captionCenterY: number } {
  const { presenterId, layout, scene, mouthLevel, globalTimeSec, sceneLocalSec, palette } = options;
  const spec = getPresenterSpec(presenterId);
  const pose = scene.presenterPose ?? 'neutral';

  if (layout === 'hero') {
    const camX = 52;
    const camY = 174;
    const camW = 976;
    const camH = 692;
    const hasPresenter = drawAnimatedPresenter(ctx, {
      presenterId,
      pose,
      mouthLevel,
      globalTimeSec,
      sceneLocalSec,
      sceneDurationSec: scene.durationSec,
      x: camX,
      y: camY,
      w: camW,
      h: camH,
      radius: 36,
      cropFocus: 'bust',
      borderColor: palette.border,
      glowColor: palette.mainBright,
    });
    if (hasPresenter) {
      drawVoiceWavePill(
        ctx,
        camX + 24,
        camY + 24,
        spec.displayName.toUpperCase(),
        mouthLevel,
        globalTimeSec,
        palette,
      );
    }
    return { contentTopY: 820, captionCenterY: 1415 };
  }

  if (layout === 'split') {
    const camX = 56;
    const camY = 174;
    const camW = 968;
    const camH = 485;
    const hasPresenter = drawAnimatedPresenter(ctx, {
      presenterId,
      pose,
      mouthLevel,
      globalTimeSec,
      sceneLocalSec,
      sceneDurationSec: scene.durationSec,
      x: camX,
      y: camY,
      w: camW,
      h: camH,
      radius: 32,
      cropFocus: 'medium',
      borderColor: palette.border,
      glowColor: palette.mainBright,
    });
    if (hasPresenter) {
      drawVoiceWavePill(
        ctx,
        camX + 22,
        camY + 20,
        `${spec.displayName.toUpperCase()} · ${spec.roleLabel}`,
        mouthLevel,
        globalTimeSec,
        palette,
        true,
      );
    }
    // Kinetic captions sit neatly just below the presenter cam edge
    return { contentTopY: 744, captionCenterY: 676 };
  }

  // 'pip': Side-by-side Coach Cam on top-left + Scene Badge & Title on top-right
  const camX = 56;
  const camY = 174;
  const camW = 286;
  const camH = 296;
  const hasPresenter = drawAnimatedPresenter(ctx, {
    presenterId,
    pose,
    mouthLevel,
    globalTimeSec,
    sceneLocalSec,
    sceneDurationSec: scene.durationSec,
    x: camX,
    y: camY,
    w: camW,
    h: camH,
    radius: 30,
    cropFocus: 'tight',
    borderColor: palette.border,
    glowColor: palette.mainBright,
  });
  if (hasPresenter) {
    drawVoiceWavePill(
      ctx,
      camX + 16,
      camY + camH - 50,
      spec.shortName,
      mouthLevel,
      globalTimeSec,
      palette,
      true,
    );
  }

  // Title header block on right of PiP cam
  const enterP = easeOutCubic(clamp01(sceneLocalSec / 0.32));
  const titleX = hasPresenter ? 372 : 64;
  const titleW = hasPresenter ? 652 : 952;
  ctx.save();
  ctx.globalAlpha = 0.2 + 0.8 * enterP;

  setFont(ctx, 'extrabold', 22);
  const badgeW = Math.min(titleW, ctx.measureText(scene.badge).width + 40);
  drawRoundedCard(ctx, titleX, camY + 8, badgeW, 44, 22, palette.soft, palette.border, 1.5);
  ctx.fillStyle = palette.mainBright;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(scene.badge, titleX + badgeW / 2, camY + 31);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = '#ffffff';
  setFont(ctx, 'black', 48);
  const endTitleY = drawWrappedText(ctx, scene.title, titleX, camY + 114, titleW, 56, 2);

  if (scene.subtitle) {
    ctx.fillStyle = '#cbd5e1';
    setFont(ctx, 'medium', 30);
    drawWrappedText(ctx, scene.subtitle, titleX, endTitleY + 10, titleW, 38, 2);
  }
  ctx.restore();

  return { contentTopY: 618, captionCenterY: 534 };
}

function renderHookScene(
  ctx: SKRSContext2D,
  scene: HookScene,
  localSec: number,
  globalTimeSec: number,
  palette: ThemePalette,
): void {
  const pop = 0.94 + 0.06 * easeOutBack(clamp01(localSec / 0.28));

  ctx.save();
  ctx.translate(VIDEO_WIDTH / 2, 1080);
  ctx.scale(pop, pop);
  ctx.translate(-VIDEO_WIDTH / 2, -1080);

  // High-contrast kicker pill overlapping bottom of hero presenter frame
  const badgeBottom = drawBadgePill(ctx, scene.kicker, VIDEO_WIDTH / 2, 820, palette, 28);

  // Giant Viral Hook Headline
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  setFont(ctx, 'black', 72);
  ctx.lineJoin = 'round';
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(2, 6, 23, 0.9)';
  const titleLines = wrapTextLines(ctx, scene.title, 920, 2);
  let y = badgeBottom + 88;
  for (const line of titleLines) {
    ctx.strokeText(line, VIDEO_WIDTH / 2, y);
    ctx.fillText(line, VIDEO_WIDTH / 2, y);
    y += 82;
  }

  if (scene.subtitle) {
    ctx.fillStyle = '#e2e8f0';
    setFont(ctx, 'semibold', 34);
    y = drawWrappedText(ctx, scene.subtitle, VIDEO_WIDTH / 2, y + 4, 880, 44, 1);
  }

  if (scene.heroMetric) {
    const cardY = Math.max(y + 18, 1086);
    const cardW = 790;
    const cardH = 198;
    const cardX = (VIDEO_WIDTH - cardW) / 2;

    const pulse = 1 + Math.sin(globalTimeSec * 5) * 0.015;
    ctx.save();
    ctx.translate(VIDEO_WIDTH / 2, cardY + cardH / 2);
    ctx.scale(pulse, pulse);
    ctx.translate(-VIDEO_WIDTH / 2, -(cardY + cardH / 2));

    drawRoundedCard(ctx, cardX, cardY, cardW, cardH, 34, palette.cardBg, palette.border, 3);
    ctx.fillStyle = palette.mainBright;
    setFont(ctx, 'black', scene.heroMetric.length > 5 ? 86 : 102);
    ctx.textAlign = 'center';
    ctx.fillText(scene.heroMetric, VIDEO_WIDTH / 2, cardY + 114);

    if (scene.heroUnit) {
      ctx.fillStyle = '#f8fafc';
      setFont(ctx, 'bold', 32);
      ctx.fillText(scene.heroUnit, VIDEO_WIDTH / 2, cardY + 168);
    }
    ctx.restore();
  }

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.restore();
}

function renderTipSpotlightScene(
  ctx: SKRSContext2D,
  scene: TipSpotlightScene,
  localSec: number,
  contentTopY: number,
  palette: ThemePalette,
): void {
  const enterP = easeOutCubic(clamp01(localSec / 0.3));
  const slideY = (1 - enterP) * 32;

  ctx.save();
  ctx.globalAlpha = enterP;

  const cardX = 56;
  const cardY = contentTopY + slideY;
  const cardW = 968;
  const cardH = 1502 - contentTopY;

  drawRoundedCard(ctx, cardX, cardY, cardW, cardH, 34, palette.cardBg, palette.border, 2.5);

  // Progress bar across top of card if progressTotal is provided
  if (scene.progressCurrent && scene.progressTotal) {
    const barW = cardW - 88;
    const barX = cardX + 44;
    const barY = cardY + 34;
    drawRoundedCard(ctx, barX, barY, barW, 10, 5, 'rgba(148, 163, 184, 0.2)');
    const fillRatio = clamp01(scene.progressCurrent / Math.max(1, scene.progressTotal));
    drawRoundedCard(ctx, barX, barY, Math.max(12, barW * fillRatio), 10, 5, palette.mainBright);
  }

  // Step / Topic Pill
  setFont(ctx, 'extrabold', 25);
  const pillW = Math.min(680, ctx.measureText(scene.stepLabel).width + 44);
  drawRoundedCard(ctx, cardX + 44, cardY + 66, pillW, 48, 24, palette.soft, palette.border, 1.5);
  ctx.fillStyle = palette.mainBright;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(scene.stepLabel, cardX + 44 + pillW / 2, cardY + 91);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  // Visual icon / muscle diagram on right side of top area
  drawVisualTagBadge(ctx, scene, cardX + cardW - 160, cardY + 66, palette);

  // Big Headline
  ctx.fillStyle = '#ffffff';
  setFont(ctx, 'black', 54);
  const afterTitleY = drawWrappedText(
    ctx,
    scene.headline,
    cardX + 44,
    cardY + 184,
    cardW - 228,
    62,
    2,
  );

  // Detailed Cue Box
  const detailY = Math.max(afterTitleY + 26, cardY + 276);
  ctx.fillStyle = '#e2e8f0';
  setFont(ctx, 'semibold', 38);
  const afterDetailY = drawWrappedText(
    ctx,
    scene.detail,
    cardX + 44,
    detailY,
    cardW - 88,
    50,
    4,
  );

  // Bottom callout / tempo / metric highlight box
  const bottomBoxY = Math.max(afterDetailY + 24, cardY + cardH - 178);
  if (scene.metricValue || scene.tempoLabel) {
    drawRoundedCard(
      ctx,
      cardX + 44,
      bottomBoxY,
      cardW - 88,
      130,
      24,
      palette.soft,
      palette.border,
      2,
    );
    ctx.fillStyle = '#94a3b8';
    setFont(ctx, 'extrabold', 22);
    ctx.fillText(
      (scene.metricLabel ?? 'TEMPO & FOCUS').toUpperCase(),
      cardX + 76,
      bottomBoxY + 46,
    );
    ctx.fillStyle = palette.mainBright;
    setFont(ctx, 'black', 38);
    ctx.fillText(scene.metricValue ?? scene.tempoLabel ?? '', cardX + 76, bottomBoxY + 98);
  }

  ctx.restore();
}

function renderMistakeCardsScene(
  ctx: SKRSContext2D,
  scene: MistakeCardsScene,
  localSec: number,
  contentTopY: number,
  palette: ThemePalette,
): void {
  const m0 = scene.mistakes[0];
  if (!m0) {
    return;
  }

  const cardW = 968;
  const availableH = 1502 - contentTopY;
  const gap = 24;
  const topH = Math.floor((availableH - gap) * 0.54);
  const botH = availableH - gap - topH;

  // Mistake Red Card
  const p1 = easeOutCubic(clamp01(localSec / 0.34));
  ctx.save();
  ctx.globalAlpha = p1;
  const y1 = contentTopY + (1 - p1) * 28;
  drawRoundedCard(
    ctx,
    56,
    y1,
    cardW,
    topH,
    32,
    'rgba(36, 12, 20, 0.94)',
    'rgba(244, 63, 94, 0.65)',
    3,
  );
  drawCrossIcon(ctx, 114, y1 + 66, 28, '#f43f5e', '#ffffff');
  ctx.fillStyle = '#fda4af';
  setFont(ctx, 'extrabold', 28);
  ctx.fillText("DON'T DO THIS · MISTAKE", 164, y1 + 76);

  ctx.fillStyle = '#ffffff';
  setFont(ctx, 'black', 40);
  drawWrappedText(ctx, m0.mistake, 96, y1 + 150, cardW - 96, 52, 3);
  ctx.restore();

  // Fix Emerald Card
  const p2 = easeOutCubic(clamp01((localSec - 0.35) / 0.38));
  ctx.save();
  ctx.globalAlpha = p2;
  const y2 = contentTopY + topH + gap + (1 - p2) * 28;
  drawRoundedCard(ctx, 56, y2, cardW, botH, 32, palette.soft, palette.border, 3);
  drawCheckIcon(ctx, 114, y2 + 64, 28, palette.mainBright, palette.btnText);
  ctx.fillStyle = palette.mainBright;
  setFont(ctx, 'extrabold', 28);
  ctx.fillText('DO THIS INSTEAD · INSTANT FIX', 164, y2 + 74);

  ctx.fillStyle = '#ffffff';
  setFont(ctx, 'bold', 38);
  drawWrappedText(ctx, m0.fixHint, 96, y2 + 144, cardW - 96, 48, 3);
  ctx.restore();
}

function renderStepListScene(
  ctx: SKRSContext2D,
  scene: StepListScene,
  localSec: number,
  contentTopY: number,
  palette: ThemePalette,
): void {
  const steps = scene.steps.slice(0, 3);
  const startY = contentTopY;
  const cardW = 968;
  const availableH = 1502 - startY;
  const gap = 22;
  const cardH = Math.min(340, Math.floor((availableH - gap * (steps.length - 1)) / steps.length));

  const perStepDuration = (scene.durationSec - 0.3) / Math.max(1, steps.length);
  const activeIndex = Math.min(
    steps.length - 1,
    Math.floor(Math.max(0, localSec - 0.15) / perStepDuration),
  );

  for (let i = 0; i < steps.length; i += 1) {
    const step = steps[i]!;
    const enterP = easeOutCubic(clamp01((localSec - i * 0.12) / 0.34));
    const isActive = i === activeIndex;
    const isDone = i < activeIndex;

    const x = 56 + (1 - enterP) * 32;
    const y = startY + i * (cardH + gap);

    ctx.save();
    ctx.globalAlpha = enterP;
    drawRoundedCard(
      ctx,
      x,
      y,
      cardW,
      cardH,
      28,
      isActive ? palette.soft : palette.cardBg,
      isActive ? palette.mainBright : 'rgba(148, 163, 184, 0.24)',
      isActive ? 3 : 1.5,
    );

    if (isDone) {
      drawCheckIcon(ctx, x + 58, y + cardH / 2, 28, palette.main, palette.btnText);
    } else {
      drawRoundedCard(
        ctx,
        x + 30,
        y + cardH / 2 - 28,
        56,
        56,
        28,
        isActive ? palette.mainBright : 'rgba(30, 41, 59, 0.9)',
      );
      ctx.fillStyle = isActive ? palette.btnText : '#ffffff';
      setFont(ctx, 'black', 28);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), x + 58, y + cardH / 2 + 1);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
    }

    ctx.fillStyle = isActive ? palette.mainBright : '#ffffff';
    setFont(ctx, 'black', 38);
    ctx.fillText(step.heading, x + 114, y + 82);

    ctx.fillStyle = '#e2e8f0';
    setFont(ctx, 'medium', 32);
    drawWrappedText(ctx, step.detail, x + 114, y + 136, cardW - 144, 42, 3);
    ctx.restore();
  }
}

function renderStatsGridScene(
  ctx: SKRSContext2D,
  scene: StatsGridScene,
  localSec: number,
  contentTopY: number,
  palette: ThemePalette,
): void {
  const cols = 2;
  const cardW = 468;
  const availableH = 1502 - contentTopY;
  const gap = 30;
  const cardH = Math.min(390, Math.floor((availableH - gap) / 2));
  const startX = (VIDEO_WIDTH - (cardW * cols + gap)) / 2;
  const startY = contentTopY;

  for (let i = 0; i < Math.min(4, scene.stats.length); i += 1) {
    const stat = scene.stats[i]!;
    const delay = i * 0.12;
    const p = easeOutCubic(clamp01((localSec - delay) / 0.36));
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = startX + col * (cardW + gap);
    const y = startY + row * (cardH + gap) + (1 - p) * 28;

    ctx.save();
    ctx.globalAlpha = p;
    drawRoundedCard(ctx, x, y, cardW, cardH, 30, palette.cardBg, palette.border, 2);
    drawRoundedCard(ctx, x + 32, y + 32, 82, 9, 4.5, palette.mainBright);

    ctx.fillStyle = '#94a3b8';
    setFont(ctx, 'extrabold', 28);
    ctx.fillText(stat.label.toUpperCase(), x + 32, y + 98);

    let displayVal = stat.value;
    if (stat.numericTarget !== undefined) {
      const countP = easeOutCubic(clamp01((localSec - delay) / 0.75));
      const numVal = Math.round(stat.numericTarget * countP);
      displayVal = `${numVal}${stat.unit ?? ''}`;
    }

    ctx.fillStyle = '#ffffff';
    setFont(ctx, 'black', displayVal.length > 9 ? 46 : 60);
    drawWrappedText(ctx, displayVal, x + 32, y + 194, cardW - 64, 62, 2);
    ctx.restore();
  }
}

function renderMacroRingsScene(
  ctx: SKRSContext2D,
  scene: MacroRingsScene,
  localSec: number,
  contentTopY: number,
  palette: ThemePalette,
): void {
  const ringSweep = easeOutCubic(clamp01((localSec - 0.1) / 0.85));

  const heroY = contentTopY;
  drawRoundedCard(ctx, 56, heroY, 968, 176, 30, palette.cardBg, palette.border, 2);

  ctx.fillStyle = '#94a3b8';
  setFont(ctx, 'bold', 26);
  ctx.fillText(scene.servingLabel.toUpperCase(), 100, heroY + 58);

  ctx.fillStyle = '#ffffff';
  setFont(ctx, 'black', 70);
  ctx.fillText(`${Math.round(scene.calories * ringSweep)} kcal`, 100, heroY + 138);

  ctx.fillStyle = palette.mainBright;
  setFont(ctx, 'extrabold', 34);
  ctx.textAlign = 'right';
  ctx.fillText(`${scene.fiberG}g Fiber`, 980, heroY + 128);
  ctx.textAlign = 'left';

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

  const ringY = heroY + 204;
  const cardW = 306;
  const cardH = 388;
  const gap = 25;

  for (let i = 0; i < rings.length; i += 1) {
    const r = rings[i]!;
    const cx = 56 + i * (cardW + gap) + cardW / 2;
    const cy = ringY + 150;
    const cardX = 56 + i * (cardW + gap);

    drawRoundedCard(
      ctx,
      cardX,
      ringY,
      cardW,
      cardH,
      28,
      palette.cardBg,
      'rgba(148, 163, 184, 0.24)',
      1.5,
    );

    ctx.beginPath();
    ctx.arc(cx, cy, 88, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = 20;
    ctx.stroke();

    const sweepAngle = Math.max(0.15, r.share) * Math.PI * 2 * ringSweep;
    ctx.beginPath();
    ctx.arc(cx, cy, 88, -Math.PI / 2, -Math.PI / 2 + sweepAngle);
    ctx.strokeStyle = r.color;
    ctx.lineWidth = 20;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    setFont(ctx, 'black', 46);
    ctx.fillText(`${Number((r.grams * ringSweep).toFixed(1))}g`, cx, cy + 14);

    ctx.fillStyle = r.color;
    setFont(ctx, 'extrabold', 28);
    ctx.fillText(r.label, cx, ringY + 314);

    ctx.fillStyle = '#cbd5e1';
    setFont(ctx, 'semibold', 25);
    ctx.fillText(`${Math.round(r.share * 100)}%`, cx, ringY + 352);
  }
  ctx.textAlign = 'left';

  const hiY = ringY + cardH + 26;
  const hiW = 470;
  const hiH = Math.min(160, Math.max(124, 1502 - hiY));
  for (let i = 0; i < Math.min(2, scene.highlights.length); i += 1) {
    const hi = scene.highlights[i]!;
    const hx = 56 + i * (hiW + 28);
    const p = easeOutCubic(clamp01((localSec - (0.3 + i * 0.14)) / 0.32));

    ctx.save();
    ctx.globalAlpha = p;
    drawRoundedCard(ctx, hx, hiY, hiW, hiH, 26, palette.cardBg, palette.border, 1.5);
    ctx.fillStyle = '#94a3b8';
    setFont(ctx, 'bold', 24);
    ctx.fillText(hi.label.toUpperCase(), hx + 30, hiY + 50);
    ctx.fillStyle = '#ffffff';
    setFont(ctx, 'black', 36);
    ctx.fillText(hi.value, hx + 30, hiY + 104);
    ctx.restore();
  }
}

function renderDuelBarsScene(
  ctx: SKRSContext2D,
  scene: DuelBarsScene,
  localSec: number,
  contentTopY: number,
  palette: ThemePalette,
): void {
  const topY = contentTopY;
  const headerCardH = 114;
  drawRoundedCard(ctx, 56, topY, 468, headerCardH, 24, palette.soft, palette.border, 2);
  drawRoundedCard(
    ctx,
    556,
    topY,
    468,
    headerCardH,
    24,
    'rgba(56, 189, 248, 0.15)',
    'rgba(56, 189, 248, 0.45)',
    2,
  );

  ctx.fillStyle = palette.mainBright;
  setFont(ctx, 'black', scene.leftName.length > 18 ? 24 : 28);
  ctx.fillText(scene.leftName, 84, topY + 50);
  ctx.fillStyle = '#e2e8f0';
  setFont(ctx, 'medium', 22);
  ctx.fillText(scene.leftSub, 84, topY + 88);

  ctx.fillStyle = '#7dd3fc';
  setFont(ctx, 'black', scene.rightName.length > 18 ? 24 : 28);
  ctx.fillText(scene.rightName, 584, topY + 50);
  ctx.fillStyle = '#e2e8f0';
  setFont(ctx, 'medium', 22);
  ctx.fillText(scene.rightSub, 584, topY + 88);

  const rounds = scene.rounds.slice(0, 3);
  const roundStartY = topY + headerCardH + 20;
  const verdictH = 116;
  const available = 1502 - verdictH - 20 - roundStartY;
  const roundGap = 18;
  const roundH = Math.min(
    182,
    Math.floor((available - roundGap * (rounds.length - 1)) / rounds.length),
  );

  for (let i = 0; i < rounds.length; i += 1) {
    const round = rounds[i]!;
    const delay = i * 0.4;
    const barP = easeOutCubic(clamp01((localSec - delay) / 0.65));
    const y = roundStartY + i * (roundH + roundGap);

    ctx.save();
    ctx.globalAlpha = clamp01((localSec - delay * 0.5) / 0.3);
    drawRoundedCard(ctx, 56, y, 968, roundH, 24, palette.cardBg, 'rgba(148, 163, 184, 0.22)', 1.5);

    ctx.fillStyle = '#94a3b8';
    setFont(ctx, 'extrabold', 22);
    ctx.textAlign = 'center';
    ctx.fillText(round.metric.toUpperCase(), VIDEO_WIDTH / 2, y + 36);
    ctx.textAlign = 'left';

    ctx.fillStyle = round.winner === 'left' ? palette.mainBright : '#f8fafc';
    setFont(ctx, 'black', 40);
    ctx.fillText(round.leftValue, 88, y + 90);

    ctx.fillStyle = round.winner === 'right' ? '#7dd3fc' : '#f8fafc';
    ctx.textAlign = 'right';
    ctx.fillText(round.rightValue, 992, y + 90);
    ctx.textAlign = 'left';

    const barTrackW = 428;
    const barH = 22;
    const barY = y + roundH - 38;
    const leftBarW = Math.max(14, Math.round(((barTrackW * round.leftPct) / 100) * barP));
    const rightBarW = Math.max(14, Math.round(((barTrackW * round.rightPct) / 100) * barP));

    drawRoundedCard(ctx, 88, barY, barTrackW, barH, 11, 'rgba(30, 41, 59, 0.9)');
    drawRoundedCard(
      ctx,
      88 + barTrackW - leftBarW,
      barY,
      leftBarW,
      barH,
      11,
      round.winner === 'left' ? palette.mainBright : '#475569',
    );

    drawRoundedCard(ctx, 564, barY, barTrackW, barH, 11, 'rgba(30, 41, 59, 0.9)');
    drawRoundedCard(
      ctx,
      564,
      barY,
      rightBarW,
      barH,
      11,
      round.winner === 'right' ? '#38bdf8' : '#475569',
    );

    ctx.restore();
  }

  const verdictY = roundStartY + rounds.length * (roundH + roundGap) + 16;
  const verdictP = easeOutCubic(clamp01((localSec - 1.5) / 0.4));
  ctx.save();
  ctx.globalAlpha = verdictP;
  drawRoundedCard(ctx, 56, verdictY, 968, verdictH, 26, palette.soft, palette.border, 2.5);
  ctx.fillStyle = '#ffffff';
  setFont(ctx, 'bold', 30);
  ctx.textAlign = 'center';
  drawWrappedText(ctx, scene.verdict, VIDEO_WIDTH / 2, verdictY + 50, 880, 38, 2);
  ctx.restore();
}

function renderComparisonTableScene(
  ctx: SKRSContext2D,
  scene: ComparisonTableScene,
  localSec: number,
  contentTopY: number,
  palette: ThemePalette,
): void {
  const tableY = contentTopY;

  drawRoundedCard(ctx, 56, tableY, 968, 76, 22, palette.cardBg, 'rgba(148, 163, 184, 0.25)', 1.5);
  ctx.fillStyle = '#94a3b8';
  setFont(ctx, 'extrabold', 24);
  ctx.fillText('FEATURE', 88, tableY + 47);
  ctx.fillStyle = palette.mainBright;
  ctx.fillText(scene.leftColumn.toUpperCase(), 416, tableY + 47);
  ctx.fillStyle = '#94a3b8';
  ctx.fillText(scene.rightColumn.toUpperCase(), 732, tableY + 47);

  const rows = scene.rows.slice(0, 3);
  const rowStartY = tableY + 94;
  const rowH = 192;
  const rowGap = 20;

  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i]!;
    const p = easeOutCubic(clamp01((localSec - i * 0.2) / 0.36));
    const y = rowStartY + i * (rowH + rowGap) + (1 - p) * 24;

    ctx.save();
    ctx.globalAlpha = p;
    drawRoundedCard(ctx, 56, y, 968, rowH, 26, palette.cardBg, 'rgba(148, 163, 184, 0.22)', 1.5);

    ctx.fillStyle = '#ffffff';
    setFont(ctx, 'bold', 29);
    drawWrappedText(ctx, row.feature, 88, y + 72, 295, 36, 3);

    drawRoundedCard(ctx, 406, y + 24, 296, rowH - 48, 18, palette.soft, palette.border, 1.5);
    ctx.fillStyle = palette.mainBright;
    setFont(ctx, 'extrabold', 28);
    drawWrappedText(ctx, row.leftText, 426, y + 76, 256, 36, 2);

    ctx.fillStyle = '#cbd5e1';
    setFont(ctx, 'medium', 27);
    drawWrappedText(ctx, row.rightText, 732, y + 76, 264, 36, 2);
    ctx.restore();
  }

  const calloutY = rowStartY + rows.length * (rowH + rowGap) + 16;
  const calloutP = easeOutCubic(clamp01((localSec - 0.75) / 0.35));
  ctx.save();
  ctx.globalAlpha = calloutP;
  drawRoundedCard(ctx, 56, calloutY, 968, 118, 26, palette.soft, palette.border, 2);
  ctx.fillStyle = '#ffffff';
  setFont(ctx, 'bold', 29);
  ctx.textAlign = 'center';
  drawWrappedText(ctx, scene.callout, VIDEO_WIDTH / 2, calloutY + 52, 880, 38, 2);
  ctx.restore();
}

function renderCtaCardScene(
  ctx: SKRSContext2D,
  scene: CtaCardScene,
  localSec: number,
  globalTimeSec: number,
  contentTopY: number,
  palette: ThemePalette,
): void {
  const cardY = contentTopY;
  const cardH = 1502 - cardY;
  const pop = 0.94 + 0.06 * easeOutBack(clamp01(localSec / 0.35));

  ctx.save();
  ctx.translate(VIDEO_WIDTH / 2, cardY + cardH / 2);
  ctx.scale(pop, pop);
  ctx.translate(-VIDEO_WIDTH / 2, -(cardY + cardH / 2));

  drawRoundedCard(ctx, 56, cardY, 968, cardH, 36, palette.cardBg, palette.border, 3);

  drawBrandEmblem(ctx, VIDEO_WIDTH / 2 - 46, cardY + 34, 92, palette);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  setFont(ctx, 'black', scene.headline.length > 26 ? 46 : 52);
  ctx.fillText(scene.headline, VIDEO_WIDTH / 2, cardY + 190);

  ctx.fillStyle = '#cbd5e1';
  setFont(ctx, 'medium', 30);
  drawWrappedText(ctx, scene.subheadline, VIDEO_WIDTH / 2, cardY + 242, 820, 38, 1);

  drawRoundedCard(ctx, 180, cardY + 292, 720, 68, 34, palette.soft, palette.border, 2);
  ctx.fillStyle = palette.mainBright;
  setFont(ctx, 'black', 33);
  ctx.textBaseline = 'middle';
  ctx.fillText(scene.priceTag, VIDEO_WIDTH / 2, cardY + 327);
  ctx.textBaseline = 'alphabetic';

  ctx.textAlign = 'left';
  let by = cardY + 420;
  for (const bullet of scene.valueBullets.slice(0, 3)) {
    drawCheckIcon(ctx, 134, by - 10, 20, palette.mainBright, palette.btnText);
    ctx.fillStyle = '#ffffff';
    setFont(ctx, 'bold', 31);
    ctx.fillText(bullet, 174, by);
    by += 62;
  }

  const pulse = 1 + Math.sin(globalTimeSec * 5.5) * 0.018;
  const btnY = cardY + cardH - 134;
  ctx.save();
  ctx.translate(VIDEO_WIDTH / 2, btnY + 50);
  ctx.scale(pulse, pulse);
  ctx.translate(-VIDEO_WIDTH / 2, -(btnY + 50));

  const btnGrad = ctx.createLinearGradient(120, btnY, 960, btnY + 100);
  btnGrad.addColorStop(0, palette.mainBright);
  btnGrad.addColorStop(1, palette.mainDark);
  drawRoundedCard(ctx, 120, btnY, 840, 100, 50, btnGrad);
  ctx.fillStyle = palette.btnText;
  setFont(ctx, 'black', 38);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(scene.ctaUrlLabel, VIDEO_WIDTH / 2, btnY + 51);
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
  renderBackgroundAndChrome(
    ctx,
    script,
    globalTimeSec,
    sceneIndex,
    sceneLocalSec,
    scene.durationSec,
    palette,
  );

  const presenterId: PresenterId = script.presenterId ?? 'alex';
  const layout: PresenterLayout =
    scene.presenterLayout ?? (scene.kind === 'hook' ? 'hero' : 'split');
  const mouthLevel = sampleMouthLevel(scene, sceneLocalSec);

  const stage = renderPresenterStage(ctx, {
    presenterId,
    layout,
    scene,
    mouthLevel,
    globalTimeSec,
    sceneLocalSec,
    palette,
  });

  switch (scene.kind) {
    case 'hook':
      renderHookScene(ctx, scene, sceneLocalSec, globalTimeSec, palette);
      break;
    case 'tip_spotlight':
      renderTipSpotlightScene(ctx, scene, sceneLocalSec, stage.contentTopY, palette);
      break;
    case 'stats_grid':
      renderStatsGridScene(ctx, scene, sceneLocalSec, stage.contentTopY, palette);
      break;
    case 'step_list':
      renderStepListScene(ctx, scene, sceneLocalSec, stage.contentTopY, palette);
      break;
    case 'mistake_cards':
      renderMistakeCardsScene(ctx, scene, sceneLocalSec, stage.contentTopY, palette);
      break;
    case 'macro_rings':
      renderMacroRingsScene(ctx, scene, sceneLocalSec, stage.contentTopY, palette);
      break;
    case 'duel_bars':
      renderDuelBarsScene(ctx, scene, sceneLocalSec, stage.contentTopY, palette);
      break;
    case 'comparison_table':
      renderComparisonTableScene(ctx, scene, sceneLocalSec, stage.contentTopY, palette);
      break;
    case 'cta_card':
      renderCtaCardScene(ctx, scene, sceneLocalSec, globalTimeSec, stage.contentTopY, palette);
      break;
  }

  // Draw kinetic word-by-word captions on top of stage/seam so they are always sharpest
  drawKineticCaptions(ctx, scene, sceneLocalSec, stage.captionCenterY, palette);
}

export function createVideoCanvas(): Canvas {
  ensureFontsRegistered();
  return createCanvas(VIDEO_WIDTH, VIDEO_HEIGHT);
}
