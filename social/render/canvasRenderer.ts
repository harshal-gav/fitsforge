import path from 'node:path';
import {
  createCanvas,
  GlobalFonts,
  type Canvas,
  type CanvasGradient,
  type SKRSContext2D,
} from '@napi-rs/canvas';
import type {
  ComparisonTableScene,
  CtaCardScene,
  DuelBarsScene,
  HookScene,
  MacroRingsScene,
  MistakeCardsScene,
  StatsGridScene,
  StepListScene,
  ThemeId,
  VideoScene,
  VideoScript,
} from '../types';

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
let dotGridCanvas: Canvas | null = null;

function getDotGridCanvas(): Canvas {
  if (dotGridCanvas) {
    return dotGridCanvas;
  }
  const grid = createCanvas(VIDEO_WIDTH, VIDEO_HEIGHT);
  const gctx = grid.getContext('2d');
  gctx.fillStyle = 'rgba(226, 232, 240, 0.065)';
  for (let gx = 72; gx < VIDEO_WIDTH; gx += 72) {
    for (let gy = 180; gy < 1660; gy += 72) {
      gctx.fillRect(gx, gy, 2, 2);
    }
  }
  dotGridCanvas = grid;
  return grid;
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
    bgMid: '#0a1420',
    bgBottom: '#060b10',
    cardBg: 'rgba(13, 20, 30, 0.9)',
    main: '#10b981',
    mainBright: '#34d399',
    mainDark: '#059669',
    soft: 'rgba(16, 185, 129, 0.16)',
    glow1: 'rgba(16, 185, 129, 0.3)',
    glow2: 'rgba(5, 150, 105, 0.18)',
    border: 'rgba(52, 211, 153, 0.45)',
    btnText: '#022c22',
  },
  ocean: {
    bgTop: '#050a14',
    bgMid: '#09162a',
    bgBottom: '#050b16',
    cardBg: 'rgba(12, 22, 38, 0.9)',
    main: '#38bdf8',
    mainBright: '#7dd3fc',
    mainDark: '#0284c7',
    soft: 'rgba(56, 189, 248, 0.16)',
    glow1: 'rgba(56, 189, 248, 0.3)',
    glow2: 'rgba(34, 211, 238, 0.18)',
    border: 'rgba(125, 211, 252, 0.45)',
    btnText: '#082f49',
  },
  amber: {
    bgTop: '#0e0905',
    bgMid: '#1c1208',
    bgBottom: '#0c0804',
    cardBg: 'rgba(26, 18, 12, 0.9)',
    main: '#f59e0b',
    mainBright: '#fbbf24',
    mainDark: '#d97706',
    soft: 'rgba(245, 158, 11, 0.16)',
    glow1: 'rgba(245, 158, 11, 0.28)',
    glow2: 'rgba(251, 146, 60, 0.18)',
    border: 'rgba(252, 211, 77, 0.45)',
    btnText: '#291502',
  },
  crimson: {
    bgTop: '#10060a',
    bgMid: '#1f0b14',
    bgBottom: '#0d0509',
    cardBg: 'rgba(28, 14, 22, 0.9)',
    main: '#fb7185',
    mainBright: '#fda4af',
    mainDark: '#e11d48',
    soft: 'rgba(251, 113, 133, 0.16)',
    glow1: 'rgba(244, 63, 94, 0.28)',
    glow2: 'rgba(251, 113, 133, 0.18)',
    border: 'rgba(253, 164, 175, 0.45)',
    btnText: '#2e0512',
  },
  violet: {
    bgTop: '#090614',
    bgMid: '#140d28',
    bgBottom: '#080512',
    cardBg: 'rgba(20, 15, 38, 0.9)',
    main: '#a78bfa',
    mainBright: '#c4b5fd',
    mainDark: '#7c3aed',
    soft: 'rgba(167, 139, 250, 0.16)',
    glow1: 'rgba(167, 139, 250, 0.28)',
    glow2: 'rgba(192, 132, 252, 0.18)',
    border: 'rgba(196, 181, 253, 0.45)',
    btnText: '#1e0b36',
  },
  mint: {
    bgTop: '#050f0d',
    bgMid: '#081e1a',
    bgBottom: '#050d0c',
    cardBg: 'rgba(10, 26, 24, 0.9)',
    main: '#2dd4bf',
    mainBright: '#5eead4',
    mainDark: '#0d9488',
    soft: 'rgba(45, 212, 191, 0.16)',
    glow1: 'rgba(45, 212, 191, 0.28)',
    glow2: 'rgba(94, 234, 212, 0.18)',
    border: 'rgba(94, 234, 212, 0.45)',
    btnText: '#042f2e',
  },
  cobalt: {
    bgTop: '#060816',
    bgMid: '#0d1430',
    bgBottom: '#060814',
    cardBg: 'rgba(14, 20, 42, 0.9)',
    main: '#60a5fa',
    mainBright: '#93c5fd',
    mainDark: '#2563eb',
    soft: 'rgba(96, 165, 250, 0.16)',
    glow1: 'rgba(96, 165, 250, 0.28)',
    glow2: 'rgba(129, 140, 248, 0.18)',
    border: 'rgba(147, 197, 253, 0.45)',
    btnText: '#091b42',
  },
  volt: {
    bgTop: '#080c05',
    bgMid: '#121c09',
    bgBottom: '#070b04',
    cardBg: 'rgba(18, 26, 12, 0.9)',
    main: '#a3e635',
    mainBright: '#bef264',
    mainDark: '#65a30d',
    soft: 'rgba(163, 230, 53, 0.16)',
    glow1: 'rgba(163, 230, 53, 0.26)',
    glow2: 'rgba(132, 204, 22, 0.16)',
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
): number {
  setFont(ctx, 'extrabold', 28);
  const textWidth = ctx.measureText(text).width;
  const pillW = Math.min(920, textWidth + 56);
  const pillH = 58;
  const x = centerX - pillW / 2;

  drawRoundedCard(ctx, x, y, pillW, pillH, 29, palette.soft, palette.border, 2);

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

function drawWarningIcon(
  ctx: SKRSContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string,
): void {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx + r * 0.92, cy + r * 0.78);
  ctx.lineTo(cx - r * 0.92, cy + r * 0.78);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();

  ctx.fillStyle = '#090c12';
  setFont(ctx, 'black', Math.round(r * 1.15));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('!', cx, cy + r * 0.2);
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

function drawSceneHeader(
  ctx: SKRSContext2D,
  scene: VideoScene,
  enterProgress: number,
  palette: ThemePalette,
): number {
  const slideY = (1 - easeOutCubic(enterProgress)) * 24;
  const startY = 230 + slideY;

  ctx.save();
  ctx.globalAlpha = 0.2 + 0.8 * easeOutCubic(enterProgress);

  const badgeBottom = drawBadgePill(ctx, scene.badge, VIDEO_WIDTH / 2, startY, palette);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  setFont(ctx, 'black', 66);
  const titleLines = wrapTextLines(ctx, scene.title, 940, 2);
  let y = badgeBottom + 78;
  for (const line of titleLines) {
    ctx.fillText(line, VIDEO_WIDTH / 2, y);
    y += 78;
  }

  if (scene.subtitle) {
    ctx.fillStyle = '#cbd5e1';
    setFont(ctx, 'medium', 36);
    y = drawWrappedText(ctx, scene.subtitle, VIDEO_WIDTH / 2, y + 6, 900, 46, 2);
  }

  ctx.beginPath();
  ctx.moveTo(VIDEO_WIDTH / 2 - 80, y + 14);
  ctx.lineTo(VIDEO_WIDTH / 2 + 80, y + 14);
  ctx.strokeStyle = palette.main;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.restore();
  return y + 48;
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
  const bgGrad = ctx.createLinearGradient(0, 0, 0, VIDEO_HEIGHT);
  bgGrad.addColorStop(0, palette.bgTop);
  bgGrad.addColorStop(0.5, palette.bgMid);
  bgGrad.addColorStop(1, palette.bgBottom);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, VIDEO_WIDTH, VIDEO_HEIGHT);

  const orb1X = 240 + Math.sin(globalTimeSec * 0.45) * 110;
  const orb1Y = 460 + Math.cos(globalTimeSec * 0.35) * 90;
  const rad1 = ctx.createRadialGradient(orb1X, orb1Y, 20, orb1X, orb1Y, 560);
  rad1.addColorStop(0, palette.glow1);
  rad1.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = rad1;
  ctx.fillRect(0, 0, VIDEO_WIDTH, VIDEO_HEIGHT);

  const orb2X = 860 + Math.cos(globalTimeSec * 0.38) * 100;
  const orb2Y = 1320 + Math.sin(globalTimeSec * 0.42) * 110;
  const rad2 = ctx.createRadialGradient(orb2X, orb2Y, 20, orb2X, orb2Y, 540);
  rad2.addColorStop(0, palette.glow2);
  rad2.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = rad2;
  ctx.fillRect(0, 0, VIDEO_WIDTH, VIDEO_HEIGHT);

  ctx.drawImage(getDotGridCanvas(), 0, 0);

  // Top story progress bars
  const barPadding = 64;
  const gap = 12;
  const totalBarWidth = VIDEO_WIDTH - barPadding * 2;
  const segmentWidth =
    (totalBarWidth - gap * (script.scenes.length - 1)) / Math.max(1, script.scenes.length);

  for (let i = 0; i < script.scenes.length; i += 1) {
    const sx = barPadding + i * (segmentWidth + gap);
    drawRoundedCard(ctx, sx, 92, segmentWidth, 9, 4.5, 'rgba(255, 255, 255, 0.16)');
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
        92,
        Math.max(9, segmentWidth * fillRatio),
        9,
        4.5,
        palette.mainBright,
      );
    }
  }

  // Brand header
  drawBrandEmblem(ctx, 64, 124, 54, palette);
  ctx.fillStyle = '#ffffff';
  setFont(ctx, 'black', 30);
  ctx.fillText('FitsForge', 134, 160);

  // Timer pill
  const secElapsed = Math.min(Math.floor(globalTimeSec), Math.ceil(script.totalDurationSec));
  const secTotal = Math.round(script.totalDurationSec);
  const timeText = `00:${String(secElapsed).padStart(2, '0')} / 00:${String(secTotal).padStart(2, '0')}`;
  drawRoundedCard(ctx, 780, 124, 236, 50, 25, palette.cardBg, 'rgba(148, 163, 184, 0.25)', 1.5);
  ctx.fillStyle = '#e2e8f0';
  setFont(ctx, 'bold', 24);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(timeText, 898, 150);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  // Minimal safe-zone conversion bar
  drawRoundedCard(ctx, 140, 1550, 800, 68, 34, palette.cardBg, palette.border, 2);
  ctx.fillStyle = palette.mainBright;
  setFont(ctx, 'extrabold', 27);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('fitsforge.com   ·   $9.99/mo Pro App', VIDEO_WIDTH / 2, 1585);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function renderHookScene(
  ctx: SKRSContext2D,
  scene: HookScene,
  localSec: number,
  globalTimeSec: number,
  palette: ThemePalette,
): void {
  const pop = 0.94 + 0.06 * easeOutBack(clamp01(localSec / 0.35));

  ctx.save();
  ctx.translate(VIDEO_WIDTH / 2, 860);
  ctx.scale(pop, pop);
  ctx.translate(-VIDEO_WIDTH / 2, -860);

  const badgeBottom = drawBadgePill(ctx, scene.badge, VIDEO_WIDTH / 2, 300, palette);

  ctx.fillStyle = palette.mainBright;
  setFont(ctx, 'extrabold', 32);
  ctx.textAlign = 'center';
  ctx.fillText(scene.kicker, VIDEO_WIDTH / 2, badgeBottom + 76);

  // Big Minimal Hook Headline
  ctx.fillStyle = '#ffffff';
  setFont(ctx, 'black', 84);
  const titleLines = wrapTextLines(ctx, scene.title, 920, 3);
  let y = badgeBottom + 174;
  for (const line of titleLines) {
    ctx.fillText(line, VIDEO_WIDTH / 2, y);
    y += 96;
  }

  if (scene.subtitle) {
    ctx.fillStyle = '#cbd5e1';
    setFont(ctx, 'semibold', 38);
    y = drawWrappedText(ctx, scene.subtitle, VIDEO_WIDTH / 2, y + 18, 860, 50, 2);
  }

  if (scene.heroMetric) {
    const cardY = Math.max(y + 42, 920);
    const cardW = 780;
    const cardH = 276;
    const cardX = (VIDEO_WIDTH - cardW) / 2;

    const pulse = 1 + Math.sin(globalTimeSec * 4) * 0.014;
    ctx.save();
    ctx.translate(VIDEO_WIDTH / 2, cardY + cardH / 2);
    ctx.scale(pulse, pulse);
    ctx.translate(-VIDEO_WIDTH / 2, -(cardY + cardH / 2));

    drawRoundedCard(ctx, cardX, cardY, cardW, cardH, 38, palette.cardBg, palette.border, 3);
    ctx.fillStyle = palette.mainBright;
    setFont(ctx, 'black', 124);
    ctx.textAlign = 'center';
    ctx.fillText(scene.heroMetric, VIDEO_WIDTH / 2, cardY + 150);

    if (scene.heroUnit) {
      ctx.fillStyle = '#f1f5f9';
      setFont(ctx, 'bold', 36);
      ctx.fillText(scene.heroUnit, VIDEO_WIDTH / 2, cardY + 224);
    }
    ctx.restore();
  }

  const pills = scene.highlightPills.slice(0, 3);
  if (pills.length > 0) {
    const pillY = 1300;
    setFont(ctx, 'bold', 28);
    const widths = pills.map((p) => ctx.measureText(p).width + 48);
    const gap = 18;
    const totalW = widths.reduce((a, b) => a + b, 0) + gap * (pills.length - 1);
    let px = (VIDEO_WIDTH - totalW) / 2;
    for (let i = 0; i < pills.length; i += 1) {
      const pw = widths[i]!;
      drawRoundedCard(ctx, px, pillY, pw, 58, 29, palette.cardBg, 'rgba(148, 163, 184, 0.3)', 1.5);
      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pills[i]!, px + pw / 2, pillY + 30);
      px += pw + gap;
    }
  }

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.restore();
}

function renderStatsGridScene(
  ctx: SKRSContext2D,
  scene: StatsGridScene,
  localSec: number,
  palette: ThemePalette,
): void {
  const headerBottom = drawSceneHeader(ctx, scene, clamp01(localSec / 0.35), palette);
  const cols = 2;
  const cardW = 458;
  const cardH = 340;
  const gap = 36;
  const startX = (VIDEO_WIDTH - (cardW * cols + gap)) / 2;
  const startY = Math.max(headerBottom + 36, 540);

  for (let i = 0; i < Math.min(4, scene.stats.length); i += 1) {
    const stat = scene.stats[i]!;
    const delay = i * 0.14;
    const p = easeOutCubic(clamp01((localSec - delay) / 0.42));
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = startX + col * (cardW + gap);
    const y = startY + row * (cardH + gap) + (1 - p) * 36;

    ctx.save();
    ctx.globalAlpha = p;
    drawRoundedCard(ctx, x, y, cardW, cardH, 32, palette.cardBg, palette.border, 2);
    drawRoundedCard(ctx, x + 32, y + 32, 82, 9, 4.5, palette.mainBright);

    ctx.fillStyle = '#94a3b8';
    setFont(ctx, 'extrabold', 30);
    ctx.fillText(stat.label.toUpperCase(), x + 32, y + 102);

    let displayVal = stat.value;
    if (stat.numericTarget !== undefined) {
      const countP = easeOutCubic(clamp01((localSec - delay) / 0.85));
      const numVal = Math.round(stat.numericTarget * countP);
      displayVal = `${numVal}${stat.unit ?? ''}`;
    }

    ctx.fillStyle = '#ffffff';
    setFont(ctx, 'black', displayVal.length > 9 ? 50 : 66);
    drawWrappedText(ctx, displayVal, x + 32, y + 205, cardW - 64, 68, 2);
    ctx.restore();
  }
}

function renderStepListScene(
  ctx: SKRSContext2D,
  scene: StepListScene,
  localSec: number,
  palette: ThemePalette,
): void {
  const headerBottom = drawSceneHeader(ctx, scene, clamp01(localSec / 0.35), palette);
  const steps = scene.steps.slice(0, 3);
  const startY = Math.max(headerBottom + 32, 520);
  const cardW = 952;
  const availableH = 1480 - startY;
  const gap = 28;
  const cardH = Math.min(285, Math.floor((availableH - gap * (steps.length - 1)) / steps.length));

  const perStepDuration = (scene.durationSec - 0.5) / Math.max(1, steps.length);
  const activeIndex = Math.min(
    steps.length - 1,
    Math.floor(Math.max(0, localSec - 0.25) / perStepDuration),
  );

  for (let i = 0; i < steps.length; i += 1) {
    const step = steps[i]!;
    const enterP = easeOutCubic(clamp01((localSec - i * 0.14) / 0.38));
    const isActive = i === activeIndex;
    const isDone = i < activeIndex;

    const x = 64 + (1 - enterP) * 36;
    const y = startY + i * (cardH + gap);

    ctx.save();
    ctx.globalAlpha = enterP;
    drawRoundedCard(
      ctx,
      x,
      y,
      cardW,
      cardH,
      30,
      isActive ? palette.soft : palette.cardBg,
      isActive ? palette.mainBright : 'rgba(148, 163, 184, 0.24)',
      isActive ? 3 : 1.5,
    );

    if (isDone) {
      drawCheckIcon(ctx, x + 64, y + cardH / 2, 30, palette.main, palette.btnText);
    } else {
      drawRoundedCard(
        ctx,
        x + 34,
        y + cardH / 2 - 30,
        60,
        60,
        30,
        isActive ? palette.mainBright : 'rgba(30, 41, 59, 0.9)',
      );
      ctx.fillStyle = isActive ? palette.btnText : '#ffffff';
      setFont(ctx, 'black', 30);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), x + 64, y + cardH / 2 + 1);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
    }

    ctx.fillStyle = isActive ? palette.mainBright : '#ffffff';
    setFont(ctx, 'black', 38);
    ctx.fillText(step.heading, x + 124, y + 86);

    ctx.fillStyle = '#e2e8f0';
    setFont(ctx, 'medium', 34);
    drawWrappedText(ctx, step.detail, x + 124, y + 144, cardW - 156, 44, 3);
    ctx.restore();
  }
}

function renderMistakeCardsScene(
  ctx: SKRSContext2D,
  scene: MistakeCardsScene,
  localSec: number,
  palette: ThemePalette,
): void {
  const headerBottom = drawSceneHeader(ctx, scene, clamp01(localSec / 0.35), palette);
  const items = scene.mistakes.slice(0, 2);
  const startY = Math.max(headerBottom + 36, 540);
  const cardW = 952;
  const cardH = 385;
  const gap = 36;

  for (let i = 0; i < items.length; i += 1) {
    const item = items[i]!;
    const enterP = easeOutCubic(clamp01((localSec - i * 0.25) / 0.42));
    const x = 64 + (1 - enterP) * 70;
    const y = startY + i * (cardH + gap);

    ctx.save();
    ctx.globalAlpha = enterP;
    drawRoundedCard(
      ctx,
      x,
      y,
      cardW,
      cardH,
      32,
      'rgba(32, 14, 22, 0.92)',
      'rgba(244, 63, 94, 0.55)',
      2.5,
    );

    drawWarningIcon(ctx, x + 64, y + 82, 30, '#fb7185');

    ctx.fillStyle = '#fda4af';
    setFont(ctx, 'extrabold', 28);
    ctx.fillText(`MISTAKE #${i + 1}`, x + 118, y + 92);

    ctx.fillStyle = '#ffffff';
    setFont(ctx, 'bold', 38);
    const nextY = drawWrappedText(ctx, item.mistake, x + 48, y + 166, cardW - 96, 48, 3);

    ctx.fillStyle = palette.mainBright;
    setFont(ctx, 'bold', 32);
    drawWrappedText(
      ctx,
      `Fix: ${item.fixHint}`,
      x + 48,
      Math.max(nextY + 20, y + 314),
      cardW - 96,
      40,
      2,
    );

    ctx.restore();
  }
}

function renderMacroRingsScene(
  ctx: SKRSContext2D,
  scene: MacroRingsScene,
  localSec: number,
  palette: ThemePalette,
): void {
  const headerBottom = drawSceneHeader(ctx, scene, clamp01(localSec / 0.35), palette);
  const ringSweep = easeOutCubic(clamp01((localSec - 0.15) / 1.0));

  const heroY = Math.max(headerBottom + 24, 520);
  drawRoundedCard(ctx, 64, heroY, 952, 184, 30, palette.cardBg, palette.border, 2);

  ctx.fillStyle = '#94a3b8';
  setFont(ctx, 'bold', 28);
  ctx.fillText(scene.servingLabel.toUpperCase(), 108, heroY + 62);

  ctx.fillStyle = '#ffffff';
  setFont(ctx, 'black', 72);
  ctx.fillText(`${Math.round(scene.calories * ringSweep)} kcal`, 108, heroY + 144);

  ctx.fillStyle = palette.mainBright;
  setFont(ctx, 'extrabold', 36);
  ctx.textAlign = 'right';
  ctx.fillText(`${scene.fiberG}g Fiber`, 972, heroY + 132);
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

  const ringY = heroY + 218;
  const cardW = 300;
  const cardH = 385;
  const gap = 26;

  for (let i = 0; i < rings.length; i += 1) {
    const r = rings[i]!;
    const cx = 64 + i * (cardW + gap) + cardW / 2;
    const cy = ringY + 150;
    const cardX = 64 + i * (cardW + gap);

    drawRoundedCard(
      ctx,
      cardX,
      ringY,
      cardW,
      cardH,
      30,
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
    ctx.fillText(r.label, cx, ringY + 312);

    ctx.fillStyle = '#cbd5e1';
    setFont(ctx, 'semibold', 25);
    ctx.fillText(`${Math.round(r.share * 100)}%`, cx, ringY + 350);
  }
  ctx.textAlign = 'left';

  // Bottom 2 minimal highlight cards
  const hiY = ringY + cardH + 30;
  const hiW = 462;
  const hiH = 148;
  for (let i = 0; i < Math.min(2, scene.highlights.length); i += 1) {
    const hi = scene.highlights[i]!;
    const hx = 64 + i * (hiW + 28);
    const p = easeOutCubic(clamp01((localSec - (0.4 + i * 0.14)) / 0.35));

    ctx.save();
    ctx.globalAlpha = p;
    drawRoundedCard(ctx, hx, hiY, hiW, hiH, 26, palette.cardBg, palette.border, 1.5);
    ctx.fillStyle = '#94a3b8';
    setFont(ctx, 'bold', 25);
    ctx.fillText(hi.label.toUpperCase(), hx + 32, hiY + 54);
    ctx.fillStyle = '#ffffff';
    setFont(ctx, 'black', 42);
    ctx.fillText(hi.value, hx + 32, hiY + 110);
    ctx.restore();
  }
}

function renderDuelBarsScene(
  ctx: SKRSContext2D,
  scene: DuelBarsScene,
  localSec: number,
  palette: ThemePalette,
): void {
  const headerBottom = drawSceneHeader(ctx, scene, clamp01(localSec / 0.35), palette);
  const topY = Math.max(headerBottom + 18, 460);

  const headerCardH = 128;
  drawRoundedCard(ctx, 64, topY, 456, headerCardH, 26, palette.soft, palette.border, 2);
  drawRoundedCard(
    ctx,
    560,
    topY,
    456,
    headerCardH,
    26,
    'rgba(56, 189, 248, 0.15)',
    'rgba(56, 189, 248, 0.45)',
    2,
  );

  ctx.fillStyle = palette.mainBright;
  setFont(ctx, 'black', 30);
  ctx.fillText(scene.leftName, 92, topY + 56);
  ctx.fillStyle = '#e2e8f0';
  setFont(ctx, 'medium', 24);
  ctx.fillText(scene.leftSub, 92, topY + 98);

  ctx.fillStyle = '#7dd3fc';
  setFont(ctx, 'black', 30);
  ctx.fillText(scene.rightName, 588, topY + 56);
  ctx.fillStyle = '#e2e8f0';
  setFont(ctx, 'medium', 24);
  ctx.fillText(scene.rightSub, 588, topY + 98);

  const rounds = scene.rounds.slice(0, 3);
  const roundStartY = topY + headerCardH + 26;
  const verdictH = 132;
  const available = 1510 - verdictH - 22 - roundStartY;
  const roundGap = 20;
  const roundH = Math.min(
    185,
    Math.floor((available - roundGap * (rounds.length - 1)) / rounds.length),
  );

  for (let i = 0; i < rounds.length; i += 1) {
    const round = rounds[i]!;
    const delay = i * 0.45;
    const barP = easeOutCubic(clamp01((localSec - delay) / 0.75));
    const y = roundStartY + i * (roundH + roundGap);

    ctx.save();
    ctx.globalAlpha = clamp01((localSec - delay * 0.6) / 0.35);
    drawRoundedCard(ctx, 64, y, 952, roundH, 24, palette.cardBg, 'rgba(148, 163, 184, 0.22)', 1.5);

    ctx.fillStyle = '#94a3b8';
    setFont(ctx, 'extrabold', 24);
    ctx.textAlign = 'center';
    ctx.fillText(round.metric.toUpperCase(), VIDEO_WIDTH / 2, y + 40);
    ctx.textAlign = 'left';

    ctx.fillStyle = round.winner === 'left' ? palette.mainBright : '#f8fafc';
    setFont(ctx, 'black', 42);
    ctx.fillText(round.leftValue, 96, y + 96);

    ctx.fillStyle = round.winner === 'right' ? '#7dd3fc' : '#f8fafc';
    ctx.textAlign = 'right';
    ctx.fillText(round.rightValue, 984, y + 96);
    ctx.textAlign = 'left';

    const barTrackW = 420;
    const barH = 22;
    const barY = y + roundH - 42;
    const leftBarW = Math.max(14, Math.round(((barTrackW * round.leftPct) / 100) * barP));
    const rightBarW = Math.max(14, Math.round(((barTrackW * round.rightPct) / 100) * barP));

    drawRoundedCard(ctx, 96, barY, barTrackW, barH, 11, 'rgba(30, 41, 59, 0.9)');
    drawRoundedCard(
      ctx,
      96 + barTrackW - leftBarW,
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

  const verdictY = roundStartY + rounds.length * (roundH + roundGap) + 14;
  const verdictP = easeOutCubic(clamp01((localSec - 1.8) / 0.45));
  ctx.save();
  ctx.globalAlpha = verdictP;
  drawRoundedCard(ctx, 64, verdictY, 952, verdictH, 28, palette.soft, palette.border, 2.5);
  ctx.fillStyle = '#ffffff';
  setFont(ctx, 'bold', 32);
  ctx.textAlign = 'center';
  drawWrappedText(ctx, scene.verdict, VIDEO_WIDTH / 2, verdictY + 58, 860, 42, 2);
  ctx.restore();
}

function renderComparisonTableScene(
  ctx: SKRSContext2D,
  scene: ComparisonTableScene,
  localSec: number,
  palette: ThemePalette,
): void {
  const headerBottom = drawSceneHeader(ctx, scene, clamp01(localSec / 0.35), palette);
  const tableY = Math.max(headerBottom + 24, 500);

  drawRoundedCard(ctx, 64, tableY, 952, 80, 22, palette.cardBg, 'rgba(148, 163, 184, 0.25)', 1.5);
  ctx.fillStyle = '#94a3b8';
  setFont(ctx, 'extrabold', 25);
  ctx.fillText('FEATURE', 96, tableY + 49);
  ctx.fillStyle = palette.mainBright;
  ctx.fillText(scene.leftColumn.toUpperCase(), 420, tableY + 49);
  ctx.fillStyle = '#94a3b8';
  ctx.fillText(scene.rightColumn.toUpperCase(), 730, tableY + 49);

  const rows = scene.rows.slice(0, 3);
  const rowStartY = tableY + 100;
  const rowH = 190;
  const rowGap = 22;

  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i]!;
    const p = easeOutCubic(clamp01((localSec - i * 0.22) / 0.4));
    const y = rowStartY + i * (rowH + rowGap) + (1 - p) * 28;

    ctx.save();
    ctx.globalAlpha = p;
    drawRoundedCard(ctx, 64, y, 952, rowH, 26, palette.cardBg, 'rgba(148, 163, 184, 0.22)', 1.5);

    ctx.fillStyle = '#ffffff';
    setFont(ctx, 'bold', 30);
    drawWrappedText(ctx, row.feature, 96, y + 72, 295, 38, 3);

    drawRoundedCard(ctx, 410, y + 26, 290, rowH - 52, 18, palette.soft, palette.border, 1.5);
    ctx.fillStyle = palette.mainBright;
    setFont(ctx, 'extrabold', 29);
    drawWrappedText(ctx, row.leftText, 430, y + 78, 250, 38, 2);

    ctx.fillStyle = '#cbd5e1';
    setFont(ctx, 'medium', 28);
    drawWrappedText(ctx, row.rightText, 730, y + 78, 260, 38, 2);
    ctx.restore();
  }

  const calloutY = rowStartY + rows.length * (rowH + rowGap) + 12;
  const calloutP = easeOutCubic(clamp01((localSec - 0.9) / 0.4));
  ctx.save();
  ctx.globalAlpha = calloutP;
  drawRoundedCard(ctx, 64, calloutY, 952, 122, 26, palette.soft, palette.border, 2);
  ctx.fillStyle = '#ffffff';
  setFont(ctx, 'bold', 30);
  ctx.textAlign = 'center';
  drawWrappedText(ctx, scene.callout, VIDEO_WIDTH / 2, calloutY + 54, 860, 40, 2);
  ctx.restore();
}

function renderCtaCardScene(
  ctx: SKRSContext2D,
  scene: CtaCardScene,
  localSec: number,
  globalTimeSec: number,
  palette: ThemePalette,
): void {
  const headerBottom = drawSceneHeader(ctx, scene, clamp01(localSec / 0.35), palette);
  const cardY = Math.max(headerBottom + 24, 490);
  const pop = 0.94 + 0.06 * easeOutBack(clamp01(localSec / 0.42));

  ctx.save();
  ctx.translate(VIDEO_WIDTH / 2, cardY + 450);
  ctx.scale(pop, pop);
  ctx.translate(-VIDEO_WIDTH / 2, -(cardY + 450));

  drawRoundedCard(ctx, 64, cardY, 952, 900, 40, palette.cardBg, palette.border, 3);

  drawBrandEmblem(ctx, VIDEO_WIDTH / 2 - 54, cardY + 46, 108, palette);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  setFont(ctx, 'black', 62);
  ctx.fillText(scene.headline, VIDEO_WIDTH / 2, cardY + 232);

  ctx.fillStyle = '#cbd5e1';
  setFont(ctx, 'medium', 34);
  drawWrappedText(ctx, scene.subheadline, VIDEO_WIDTH / 2, cardY + 292, 820, 44, 2);

  // Price badge
  drawRoundedCard(ctx, 180, cardY + 372, 720, 78, 39, palette.soft, palette.border, 2.5);
  ctx.fillStyle = palette.mainBright;
  setFont(ctx, 'black', 36);
  ctx.textBaseline = 'middle';
  ctx.fillText(scene.priceTag, VIDEO_WIDTH / 2, cardY + 412);
  ctx.textBaseline = 'alphabetic';

  // Big clear value bullets
  ctx.textAlign = 'left';
  let by = cardY + 516;
  for (const bullet of scene.valueBullets.slice(0, 3)) {
    drawCheckIcon(ctx, 134, by - 10, 22, palette.mainBright, palette.btnText);
    ctx.fillStyle = '#ffffff';
    setFont(ctx, 'bold', 34);
    ctx.fillText(bullet, 180, by);
    by += 74;
  }

  // Animated CTA Button
  const pulse = 1 + Math.sin(globalTimeSec * 5) * 0.016;
  ctx.save();
  ctx.translate(VIDEO_WIDTH / 2, cardY + 800);
  ctx.scale(pulse, pulse);
  ctx.translate(-VIDEO_WIDTH / 2, -(cardY + 800));

  const btnGrad = ctx.createLinearGradient(120, cardY + 744, 960, cardY + 856);
  btnGrad.addColorStop(0, palette.mainBright);
  btnGrad.addColorStop(1, palette.mainDark);
  drawRoundedCard(ctx, 120, cardY + 744, 840, 112, 56, btnGrad);
  ctx.fillStyle = palette.btnText;
  setFont(ctx, 'black', 40);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(scene.ctaUrlLabel, VIDEO_WIDTH / 2, cardY + 801);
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

  switch (scene.kind) {
    case 'hook':
      renderHookScene(ctx, scene, sceneLocalSec, globalTimeSec, palette);
      break;
    case 'stats_grid':
      renderStatsGridScene(ctx, scene, sceneLocalSec, palette);
      break;
    case 'step_list':
      renderStepListScene(ctx, scene, sceneLocalSec, palette);
      break;
    case 'mistake_cards':
      renderMistakeCardsScene(ctx, scene, sceneLocalSec, palette);
      break;
    case 'macro_rings':
      renderMacroRingsScene(ctx, scene, sceneLocalSec, palette);
      break;
    case 'duel_bars':
      renderDuelBarsScene(ctx, scene, sceneLocalSec, palette);
      break;
    case 'comparison_table':
      renderComparisonTableScene(ctx, scene, sceneLocalSec, palette);
      break;
    case 'cta_card':
      renderCtaCardScene(ctx, scene, sceneLocalSec, globalTimeSec, palette);
      break;
  }
}

export function createVideoCanvas(): Canvas {
  ensureFontsRegistered();
  return createCanvas(VIDEO_WIDTH, VIDEO_HEIGHT);
}
