import path from 'node:path';
import {
  createCanvas,
  GlobalFonts,
  type Canvas,
  type CanvasGradient,
  type SKRSContext2D,
} from '@napi-rs/canvas';
import type {
  AccentTone,
  ComparisonTableScene,
  CtaCardScene,
  DuelBarsScene,
  HookScene,
  MacroRingsScene,
  MistakeCardsScene,
  StatsGridScene,
  StepListScene,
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
  gctx.fillStyle = 'rgba(148, 163, 184, 0.08)';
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

const ACCENT_PALETTE: Record<
  AccentTone,
  { main: string; soft: string; glow: string; border: string }
> = {
  emerald: {
    main: '#10b981',
    soft: 'rgba(16, 185, 129, 0.16)',
    glow: 'rgba(16, 185, 129, 0.28)',
    border: 'rgba(52, 211, 153, 0.45)',
  },
  sky: {
    main: '#38bdf8',
    soft: 'rgba(56, 189, 248, 0.16)',
    glow: 'rgba(56, 189, 248, 0.26)',
    border: 'rgba(125, 211, 252, 0.45)',
  },
  amber: {
    main: '#f59e0b',
    soft: 'rgba(245, 158, 11, 0.16)',
    glow: 'rgba(245, 158, 11, 0.26)',
    border: 'rgba(252, 211, 77, 0.45)',
  },
  rose: {
    main: '#f43f5e',
    soft: 'rgba(244, 63, 94, 0.16)',
    glow: 'rgba(244, 63, 94, 0.26)',
    border: 'rgba(251, 113, 133, 0.45)',
  },
};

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

function wrapTextLines(ctx: SKRSContext2D, text: string, maxWidth: number, maxLines = 6): string[] {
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
  maxLines = 6,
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
  accent: AccentTone,
): number {
  const palette = ACCENT_PALETTE[accent];
  setFont(ctx, 'extrabold', 25);
  const textWidth = ctx.measureText(text).width;
  const pillW = textWidth + 48;
  const pillH = 52;
  const x = centerX - pillW / 2;

  drawRoundedCard(ctx, x, y, pillW, pillH, 26, palette.soft, palette.border, 2);

  ctx.fillStyle = palette.main;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, centerX, y + pillH / 2 + 1);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  return y + pillH;
}

function drawCheckIcon(ctx: SKRSContext2D, cx: number, cy: number, r: number, color: string): void {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(cx - r * 0.42, cy + r * 0.02);
  ctx.lineTo(cx - r * 0.1, cy + r * 0.34);
  ctx.lineTo(cx + r * 0.44, cy - r * 0.32);
  ctx.strokeStyle = '#090c12';
  ctx.lineWidth = Math.max(3, r * 0.22);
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

function drawBrandEmblem(ctx: SKRSContext2D, x: number, y: number, size: number): void {
  ctx.save();
  const grad = ctx.createLinearGradient(x, y, x + size, y + size);
  grad.addColorStop(0, '#34d399');
  grad.addColorStop(1, '#059669');
  drawRoundedCard(ctx, x, y, size, size, Math.round(size * 0.26), grad);

  ctx.fillStyle = '#052e16';
  setFont(ctx, 'black', Math.round(size * 0.46));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('FF', x + size / 2, y + size / 2 + 1);
  ctx.restore();
}

function drawSceneHeader(ctx: SKRSContext2D, scene: VideoScene, enterProgress: number): number {
  const palette = ACCENT_PALETTE[scene.accent];
  const slideY = (1 - easeOutCubic(enterProgress)) * 28;
  const startY = 235 + slideY;

  ctx.save();
  ctx.globalAlpha = 0.15 + 0.85 * easeOutCubic(enterProgress);

  const badgeBottom = drawBadgePill(ctx, scene.badge, VIDEO_WIDTH / 2, startY, scene.accent);

  ctx.fillStyle = '#f8fafc';
  ctx.textAlign = 'center';
  setFont(ctx, 'black', 58);
  const titleLines = wrapTextLines(ctx, scene.title, 940, 3);
  let y = badgeBottom + 70;
  for (const line of titleLines) {
    ctx.fillText(line, VIDEO_WIDTH / 2, y);
    y += 70;
  }

  if (scene.subtitle) {
    ctx.fillStyle = '#94a3b8';
    setFont(ctx, 'medium', 31);
    y = drawWrappedText(ctx, scene.subtitle, VIDEO_WIDTH / 2, y + 6, 900, 42, 2);
  }

  // Thin glowing divider
  ctx.beginPath();
  ctx.moveTo(VIDEO_WIDTH / 2 - 90, y + 16);
  ctx.lineTo(VIDEO_WIDTH / 2 + 90, y + 16);
  ctx.strokeStyle = palette.main;
  ctx.lineWidth = 4;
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
  accent: AccentTone,
): void {
  const palette = ACCENT_PALETTE[accent];

  // Base dark gradient (#090c12 -> #0d1522)
  const bgGrad = ctx.createLinearGradient(0, 0, 0, VIDEO_HEIGHT);
  bgGrad.addColorStop(0, '#070a10');
  bgGrad.addColorStop(0.5, '#0b1220');
  bgGrad.addColorStop(1, '#070b12');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, VIDEO_WIDTH, VIDEO_HEIGHT);

  // Subtle drifting ambient radial glow orbs
  const orb1X = 240 + Math.sin(globalTimeSec * 0.45) * 110;
  const orb1Y = 460 + Math.cos(globalTimeSec * 0.35) * 90;
  const rad1 = ctx.createRadialGradient(orb1X, orb1Y, 20, orb1X, orb1Y, 540);
  rad1.addColorStop(0, palette.glow);
  rad1.addColorStop(1, 'rgba(9, 12, 18, 0)');
  ctx.fillStyle = rad1;
  ctx.fillRect(0, 0, VIDEO_WIDTH, VIDEO_HEIGHT);

  const orb2X = 860 + Math.cos(globalTimeSec * 0.38) * 100;
  const orb2Y = 1320 + Math.sin(globalTimeSec * 0.42) * 110;
  const rad2 = ctx.createRadialGradient(orb2X, orb2Y, 20, orb2X, orb2Y, 520);
  rad2.addColorStop(0, 'rgba(16, 185, 129, 0.14)');
  rad2.addColorStop(1, 'rgba(9, 12, 18, 0)');
  ctx.fillStyle = rad2;
  ctx.fillRect(0, 0, VIDEO_WIDTH, VIDEO_HEIGHT);

  // Subtle architectural dot grid (cached offscreen canvas)
  ctx.drawImage(getDotGridCanvas(), 0, 0);

  // Top safe-zone story progress bars (y = 88)
  const barPadding = 64;
  const gap = 10;
  const totalBarWidth = VIDEO_WIDTH - barPadding * 2;
  const segmentWidth =
    (totalBarWidth - gap * (script.scenes.length - 1)) / Math.max(1, script.scenes.length);

  for (let i = 0; i < script.scenes.length; i += 1) {
    const sx = barPadding + i * (segmentWidth + gap);
    drawRoundedCard(ctx, sx, 92, segmentWidth, 8, 4, 'rgba(255, 255, 255, 0.16)');
    let fillRatio = 0;
    if (i < sceneIndex) {
      fillRatio = 1;
    } else if (i === sceneIndex) {
      fillRatio = clamp01(sceneLocalSec / Math.max(0.1, sceneDurationSec));
    }
    if (fillRatio > 0) {
      drawRoundedCard(ctx, sx, 92, Math.max(8, segmentWidth * fillRatio), 8, 4, palette.main);
    }
  }

  // Top header row (y = 126)
  drawBrandEmblem(ctx, 64, 124, 52);
  ctx.fillStyle = '#f8fafc';
  setFont(ctx, 'extrabold', 28);
  ctx.fillText('FitsForge', 132, 159);

  // Timer pill on top-right
  const secElapsed = Math.min(Math.floor(globalTimeSec), Math.ceil(script.totalDurationSec));
  const secTotal = Math.round(script.totalDurationSec);
  const timeText = `00:${String(secElapsed).padStart(2, '0')} / 00:${String(secTotal).padStart(2, '0')}`;
  drawRoundedCard(
    ctx,
    790,
    124,
    226,
    48,
    24,
    'rgba(15, 20, 30, 0.85)',
    'rgba(148, 163, 184, 0.25)',
    1.5,
  );
  ctx.fillStyle = '#cbd5e1';
  setFont(ctx, 'semibold', 22);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(timeText, 903, 149);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  // Bottom safe-zone subtle conversion bar (above Reels/Shorts caption overlay, y = 1560)
  drawRoundedCard(
    ctx,
    180,
    1555,
    720,
    62,
    31,
    'rgba(15, 23, 42, 0.86)',
    'rgba(16, 185, 129, 0.38)',
    2,
  );
  ctx.fillStyle = '#34d399';
  setFont(ctx, 'bold', 23);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Pro $9.99/mo: Workouts + 7-Day Meals  |  fitsforge.com', VIDEO_WIDTH / 2, 1587);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function renderHookScene(
  ctx: SKRSContext2D,
  scene: HookScene,
  localSec: number,
  globalTimeSec: number,
): void {
  const palette = ACCENT_PALETTE[scene.accent];
  // Start almost fully visible at t=0 so frame 0 / thumbnail is crisp!
  const pop = 0.94 + 0.06 * easeOutBack(clamp01(localSec / 0.35));

  ctx.save();
  ctx.translate(VIDEO_WIDTH / 2, 860);
  ctx.scale(pop, pop);
  ctx.translate(-VIDEO_WIDTH / 2, -860);

  const badgeBottom = drawBadgePill(ctx, scene.badge, VIDEO_WIDTH / 2, 310, scene.accent);

  ctx.fillStyle = palette.main;
  setFont(ctx, 'extrabold', 28);
  ctx.textAlign = 'center';
  ctx.fillText(scene.kicker, VIDEO_WIDTH / 2, badgeBottom + 78);

  // Massive Hook Headline
  ctx.fillStyle = '#ffffff';
  setFont(ctx, 'black', 74);
  const titleLines = wrapTextLines(ctx, scene.title, 920, 4);
  let y = badgeBottom + 165;
  for (const line of titleLines) {
    ctx.fillText(line, VIDEO_WIDTH / 2, y);
    y += 88;
  }

  if (scene.subtitle) {
    ctx.fillStyle = '#cbd5e1';
    setFont(ctx, 'medium', 35);
    y = drawWrappedText(ctx, scene.subtitle, VIDEO_WIDTH / 2, y + 18, 860, 48, 3);
  }

  // Hero metric callout card
  if (scene.heroMetric) {
    const cardY = Math.max(y + 42, 920);
    const cardW = 760;
    const cardH = 260;
    const cardX = (VIDEO_WIDTH - cardW) / 2;

    const pulse = 1 + Math.sin(globalTimeSec * 4) * 0.012;
    ctx.save();
    ctx.translate(VIDEO_WIDTH / 2, cardY + cardH / 2);
    ctx.scale(pulse, pulse);
    ctx.translate(-VIDEO_WIDTH / 2, -(cardY + cardH / 2));

    drawRoundedCard(
      ctx,
      cardX,
      cardY,
      cardW,
      cardH,
      34,
      'rgba(15, 20, 30, 0.92)',
      palette.border,
      3,
    );
    ctx.fillStyle = palette.main;
    setFont(ctx, 'black', 106);
    ctx.textAlign = 'center';
    ctx.fillText(scene.heroMetric, VIDEO_WIDTH / 2, cardY + 142);

    if (scene.heroUnit) {
      ctx.fillStyle = '#e2e8f0';
      setFont(ctx, 'bold', 32);
      ctx.fillText(scene.heroUnit, VIDEO_WIDTH / 2, cardY + 210);
    }
    ctx.restore();
  }

  // Highlight Pills row
  const pills = scene.highlightPills.slice(0, 3);
  if (pills.length > 0) {
    const pillY = 1280;
    setFont(ctx, 'bold', 25);
    const widths = pills.map((p) => ctx.measureText(p).width + 44);
    const gap = 16;
    const totalW = widths.reduce((a, b) => a + b, 0) + gap * (pills.length - 1);
    let px = (VIDEO_WIDTH - totalW) / 2;
    for (let i = 0; i < pills.length; i += 1) {
      const pw = widths[i]!;
      drawRoundedCard(
        ctx,
        px,
        pillY,
        pw,
        54,
        27,
        'rgba(30, 41, 59, 0.85)',
        'rgba(148, 163, 184, 0.3)',
        1.5,
      );
      ctx.fillStyle = '#f1f5f9';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pills[i]!, px + pw / 2, pillY + 28);
      px += pw + gap;
    }
  }

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.restore();
}

function renderStatsGridScene(ctx: SKRSContext2D, scene: StatsGridScene, localSec: number): void {
  const headerBottom = drawSceneHeader(ctx, scene, clamp01(localSec / 0.35));
  const cols = 2;
  const cardW = 456;
  const cardH = 310;
  const gap = 36;
  const startX = (VIDEO_WIDTH - (cardW * cols + gap)) / 2;
  const startY = Math.max(headerBottom + 36, 560);

  for (let i = 0; i < Math.min(4, scene.stats.length); i += 1) {
    const stat = scene.stats[i]!;
    const delay = i * 0.16;
    const p = easeOutCubic(clamp01((localSec - delay) / 0.45));
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = startX + col * (cardW + gap);
    const y = startY + row * (cardH + gap) + (1 - p) * 40;
    const palette = ACCENT_PALETTE[stat.accent ?? scene.accent];

    ctx.save();
    ctx.globalAlpha = p;
    drawRoundedCard(ctx, x, y, cardW, cardH, 28, 'rgba(15, 20, 30, 0.92)', palette.border, 2);

    // Top accent bar inside card
    drawRoundedCard(ctx, x + 28, y + 28, 72, 8, 4, palette.main);

    ctx.fillStyle = '#94a3b8';
    setFont(ctx, 'bold', 27);
    ctx.fillText(stat.label.toUpperCase(), x + 28, y + 90);

    let displayVal = stat.value;
    if (stat.numericTarget !== undefined) {
      const countP = easeOutCubic(clamp01((localSec - delay) / 0.9));
      const numVal = Math.round(stat.numericTarget * countP);
      displayVal = `${numVal}${stat.unit ?? ''}`;
    }

    ctx.fillStyle = '#f8fafc';
    setFont(ctx, 'black', displayVal.length > 10 ? 44 : 58);
    drawWrappedText(ctx, displayVal, x + 28, y + 178, cardW - 56, 60, 2);
    ctx.restore();
  }

  if (scene.footerNote) {
    const p = easeOutCubic(clamp01((localSec - 0.6) / 0.4));
    ctx.save();
    ctx.globalAlpha = p;
    drawRoundedCard(
      ctx,
      64,
      1310,
      952,
      86,
      20,
      'rgba(15, 23, 42, 0.85)',
      'rgba(148, 163, 184, 0.25)',
      1.5,
    );
    ctx.fillStyle = '#cbd5e1';
    setFont(ctx, 'semibold', 26);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(scene.footerNote, VIDEO_WIDTH / 2, 1354);
    ctx.restore();
  }
}

function renderStepListScene(ctx: SKRSContext2D, scene: StepListScene, localSec: number): void {
  const headerBottom = drawSceneHeader(ctx, scene, clamp01(localSec / 0.35));
  const steps = scene.steps.slice(0, 4);
  const startY = Math.max(headerBottom + 24, 520);
  const cardW = 952;
  const availableH = 1440 - startY;
  const gap = 22;
  const cardH = Math.min(230, Math.floor((availableH - gap * (steps.length - 1)) / steps.length));

  const perStepDuration = (scene.durationSec - 0.5) / Math.max(1, steps.length);
  const activeIndex = Math.min(
    steps.length - 1,
    Math.floor(Math.max(0, localSec - 0.25) / perStepDuration),
  );

  for (let i = 0; i < steps.length; i += 1) {
    const step = steps[i]!;
    const enterP = easeOutCubic(clamp01((localSec - i * 0.14) / 0.4));
    const isActive = i === activeIndex;
    const isDone = i < activeIndex;
    const palette = ACCENT_PALETTE[scene.accent];

    const x = 64 + (1 - enterP) * 40;
    const y = startY + i * (cardH + gap);

    ctx.save();
    ctx.globalAlpha = enterP;
    drawRoundedCard(
      ctx,
      x,
      y,
      cardW,
      cardH,
      26,
      isActive ? 'rgba(16, 185, 129, 0.14)' : 'rgba(15, 20, 30, 0.9)',
      isActive ? palette.main : 'rgba(148, 163, 184, 0.22)',
      isActive ? 3 : 1.5,
    );

    if (isDone) {
      drawCheckIcon(ctx, x + 58, y + cardH / 2, 26, palette.main);
    } else {
      drawRoundedCard(
        ctx,
        x + 32,
        y + cardH / 2 - 26,
        52,
        52,
        26,
        isActive ? palette.main : 'rgba(30, 41, 59, 0.9)',
      );
      ctx.fillStyle = isActive ? '#052e16' : '#f1f5f9';
      setFont(ctx, 'black', 26);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), x + 58, y + cardH / 2 + 1);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
    }

    ctx.fillStyle = isActive ? '#34d399' : '#f8fafc';
    setFont(ctx, 'extrabold', 30);
    ctx.fillText(step.heading, x + 108, y + 54);

    ctx.fillStyle = '#cbd5e1';
    setFont(ctx, 'medium', 27);
    drawWrappedText(ctx, step.detail, x + 108, y + 98, cardW - 140, 36, 3);
    ctx.restore();
  }

  if (scene.footerNote) {
    ctx.fillStyle = '#94a3b8';
    setFont(ctx, 'semibold', 24);
    ctx.textAlign = 'center';
    ctx.fillText(scene.footerNote, VIDEO_WIDTH / 2, 1495);
    ctx.textAlign = 'left';
  }
}

function renderMistakeCardsScene(
  ctx: SKRSContext2D,
  scene: MistakeCardsScene,
  localSec: number,
): void {
  const headerBottom = drawSceneHeader(ctx, scene, clamp01(localSec / 0.35));
  const items = scene.mistakes.slice(0, 3);
  const startY = Math.max(headerBottom + 32, 540);
  const cardW = 952;
  const cardH = 265;
  const gap = 28;

  for (let i = 0; i < items.length; i += 1) {
    const item = items[i]!;
    const enterP = easeOutCubic(clamp01((localSec - i * 0.25) / 0.45));
    const x = 64 + (1 - enterP) * 90;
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
      'rgba(28, 15, 22, 0.92)',
      'rgba(244, 63, 94, 0.48)',
      2.5,
    );

    drawWarningIcon(ctx, x + 58, y + 72, 26, '#f43f5e');

    ctx.fillStyle = '#fda4af';
    setFont(ctx, 'extrabold', 25);
    ctx.fillText(`MISTAKE #${i + 1}`, x + 104, y + 79);

    ctx.fillStyle = '#f8fafc';
    setFont(ctx, 'bold', 30);
    const nextY = drawWrappedText(ctx, item.mistake, x + 42, y + 135, cardW - 84, 39, 2);

    ctx.fillStyle = '#34d399';
    setFont(ctx, 'semibold', 25);
    drawWrappedText(
      ctx,
      `Fix: ${item.fixHint}`,
      x + 42,
      Math.max(nextY + 12, y + 216),
      cardW - 84,
      32,
      1,
    );

    ctx.restore();
  }
}

function renderMacroRingsScene(ctx: SKRSContext2D, scene: MacroRingsScene, localSec: number): void {
  const headerBottom = drawSceneHeader(ctx, scene, clamp01(localSec / 0.35));
  const ringSweep = easeOutCubic(clamp01((localSec - 0.15) / 1.1));

  // Main Calories + Serving card
  const heroY = Math.max(headerBottom + 24, 520);
  drawRoundedCard(
    ctx,
    64,
    heroY,
    952,
    175,
    28,
    'rgba(15, 20, 30, 0.92)',
    'rgba(16, 185, 129, 0.4)',
    2,
  );

  ctx.fillStyle = '#94a3b8';
  setFont(ctx, 'bold', 25);
  ctx.fillText(`SERVING: ${scene.servingLabel.toUpperCase()}`, 104, heroY + 62);

  ctx.fillStyle = '#ffffff';
  setFont(ctx, 'black', 62);
  ctx.fillText(`${Math.round(scene.calories * ringSweep)} kcal`, 104, heroY + 134);

  ctx.fillStyle = '#34d399';
  setFont(ctx, 'extrabold', 32);
  ctx.textAlign = 'right';
  ctx.fillText(`${scene.fiberG}g Fiber`, 976, heroY + 122);
  ctx.textAlign = 'left';

  // 3 Animated Macro Ring Cards
  const macroSumKcal = Math.max(1, scene.proteinG * 4 + scene.carbsG * 4 + scene.fatG * 9);
  const rings = [
    {
      label: 'PROTEIN',
      grams: scene.proteinG,
      share: (scene.proteinG * 4) / macroSumKcal,
      color: '#10b981',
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

  const ringY = heroY + 210;
  const cardW = 300;
  const cardH = 360;
  const gap = 26;

  for (let i = 0; i < rings.length; i += 1) {
    const r = rings[i]!;
    const cx = 64 + i * (cardW + gap) + cardW / 2;
    const cy = ringY + 145;
    const cardX = 64 + i * (cardW + gap);

    drawRoundedCard(
      ctx,
      cardX,
      ringY,
      cardW,
      cardH,
      28,
      'rgba(15, 20, 30, 0.92)',
      'rgba(148, 163, 184, 0.22)',
      1.5,
    );

    // Track arc
    ctx.beginPath();
    ctx.arc(cx, cy, 82, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = 18;
    ctx.stroke();

    // Animated value arc
    const sweepAngle = Math.max(0.15, r.share) * Math.PI * 2 * ringSweep;
    ctx.beginPath();
    ctx.arc(cx, cy, 82, -Math.PI / 2, -Math.PI / 2 + sweepAngle);
    ctx.strokeStyle = r.color;
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    setFont(ctx, 'black', 40);
    ctx.fillText(`${Number((r.grams * ringSweep).toFixed(1))}g`, cx, cy + 12);

    ctx.fillStyle = r.color;
    setFont(ctx, 'extrabold', 25);
    ctx.fillText(r.label, cx, ringY + 292);

    ctx.fillStyle = '#94a3b8';
    setFont(ctx, 'semibold', 23);
    ctx.fillText(`${Math.round(r.share * 100)}% energy`, cx, ringY + 328);
  }
  ctx.textAlign = 'left';

  // Highlights grid
  const hiY = ringY + cardH + 28;
  const hiCols = 2;
  const hiW = 462;
  const hiH = 112;
  for (let i = 0; i < Math.min(4, scene.highlights.length); i += 1) {
    const hi = scene.highlights[i]!;
    const col = i % hiCols;
    const row = Math.floor(i / hiCols);
    const hx = 64 + col * (hiW + 28);
    const hy = hiY + row * (hiH + 20);
    const p = easeOutCubic(clamp01((localSec - (0.4 + i * 0.12)) / 0.35));

    ctx.save();
    ctx.globalAlpha = p;
    drawRoundedCard(
      ctx,
      hx,
      hy,
      hiW,
      hiH,
      22,
      'rgba(15, 20, 30, 0.88)',
      'rgba(148, 163, 184, 0.2)',
      1.5,
    );
    ctx.fillStyle = '#94a3b8';
    setFont(ctx, 'bold', 22);
    ctx.fillText(hi.label.toUpperCase(), hx + 28, hy + 42);
    ctx.fillStyle = '#f8fafc';
    setFont(ctx, 'extrabold', 34);
    ctx.fillText(hi.value, hx + 28, hy + 86);
    ctx.restore();
  }
}

function renderDuelBarsScene(ctx: SKRSContext2D, scene: DuelBarsScene, localSec: number): void {
  const headerBottom = drawSceneHeader(ctx, scene, clamp01(localSec / 0.35));
  const topY = Math.max(headerBottom + 10, 480);

  // Competitor headers
  const headerCardH = 114;
  drawRoundedCard(
    ctx,
    64,
    topY,
    456,
    headerCardH,
    22,
    'rgba(16, 185, 129, 0.15)',
    'rgba(16, 185, 129, 0.45)',
    2,
  );
  drawRoundedCard(
    ctx,
    560,
    topY,
    456,
    headerCardH,
    22,
    'rgba(56, 189, 248, 0.15)',
    'rgba(56, 189, 248, 0.45)',
    2,
  );

  ctx.fillStyle = '#34d399';
  setFont(ctx, 'extrabold', 25);
  ctx.fillText(scene.leftName, 90, topY + 48);
  ctx.fillStyle = '#cbd5e1';
  setFont(ctx, 'medium', 21);
  ctx.fillText(scene.leftSub, 90, topY + 84);

  ctx.fillStyle = '#38bdf8';
  setFont(ctx, 'extrabold', 25);
  ctx.fillText(scene.rightName, 586, topY + 48);
  ctx.fillStyle = '#cbd5e1';
  setFont(ctx, 'medium', 21);
  ctx.fillText(scene.rightSub, 586, topY + 84);

  const rounds = scene.rounds.slice(0, 4);
  const roundStartY = topY + headerCardH + 22;
  const verdictH = 112;
  const availableForRounds = 1525 - verdictH - 18 - roundStartY;
  const roundGap = 14;
  const roundH = Math.min(
    136,
    Math.floor((availableForRounds - roundGap * (rounds.length - 1)) / rounds.length),
  );

  for (let i = 0; i < rounds.length; i += 1) {
    const round = rounds[i]!;
    const delay = i * 0.45;
    const barP = easeOutCubic(clamp01((localSec - delay) / 0.75));
    const y = roundStartY + i * (roundH + roundGap);

    ctx.save();
    ctx.globalAlpha = clamp01((localSec - delay * 0.6) / 0.35);
    drawRoundedCard(
      ctx,
      64,
      y,
      952,
      roundH,
      20,
      'rgba(15, 20, 30, 0.9)',
      'rgba(148, 163, 184, 0.2)',
      1.5,
    );

    ctx.fillStyle = '#94a3b8';
    setFont(ctx, 'bold', 20);
    ctx.textAlign = 'center';
    ctx.fillText(round.metric.toUpperCase(), VIDEO_WIDTH / 2, y + 32);
    ctx.textAlign = 'left';

    // Values
    ctx.fillStyle = round.winner === 'left' ? '#34d399' : '#f1f5f9';
    setFont(ctx, 'black', 30);
    ctx.fillText(round.leftValue, 94, y + 70);

    ctx.fillStyle = round.winner === 'right' ? '#38bdf8' : '#f1f5f9';
    ctx.textAlign = 'right';
    ctx.fillText(round.rightValue, 986, y + 70);
    ctx.textAlign = 'left';

    // Dual racing bars from center
    const barTrackW = 420;
    const barH = 16;
    const barY = y + roundH - 34;
    const leftBarW = Math.max(12, Math.round(((barTrackW * round.leftPct) / 100) * barP));
    const rightBarW = Math.max(12, Math.round(((barTrackW * round.rightPct) / 100) * barP));

    drawRoundedCard(ctx, 94, barY, barTrackW, barH, 8, 'rgba(30, 41, 59, 0.9)');
    drawRoundedCard(
      ctx,
      94 + barTrackW - leftBarW,
      barY,
      leftBarW,
      barH,
      8,
      round.winner === 'left' ? '#10b981' : '#475569',
    );

    drawRoundedCard(ctx, 566, barY, barTrackW, barH, 8, 'rgba(30, 41, 59, 0.9)');
    drawRoundedCard(
      ctx,
      566,
      barY,
      rightBarW,
      barH,
      8,
      round.winner === 'right' ? '#38bdf8' : '#475569',
    );

    ctx.restore();
  }

  // Verdict card dynamically placed below rounds with safe clearance
  const verdictY = roundStartY + rounds.length * (roundH + roundGap) + 6;
  const verdictP = easeOutCubic(clamp01((localSec - 2.4) / 0.5));
  ctx.save();
  ctx.globalAlpha = verdictP;
  drawRoundedCard(
    ctx,
    64,
    verdictY,
    952,
    verdictH,
    24,
    'rgba(16, 185, 129, 0.16)',
    'rgba(52, 211, 153, 0.55)',
    2.5,
  );
  ctx.fillStyle = '#ecfdf5';
  setFont(ctx, 'bold', 26);
  ctx.textAlign = 'center';
  drawWrappedText(ctx, `VERDICT: ${scene.verdict}`, VIDEO_WIDTH / 2, verdictY + 46, 880, 36, 2);
  ctx.restore();
}

function renderComparisonTableScene(
  ctx: SKRSContext2D,
  scene: ComparisonTableScene,
  localSec: number,
): void {
  const headerBottom = drawSceneHeader(ctx, scene, clamp01(localSec / 0.35));
  const tableY = Math.max(headerBottom + 24, 520);

  // Column Header
  drawRoundedCard(
    ctx,
    64,
    tableY,
    952,
    76,
    20,
    'rgba(15, 23, 42, 0.95)',
    'rgba(148, 163, 184, 0.25)',
    1.5,
  );
  ctx.fillStyle = '#94a3b8';
  setFont(ctx, 'extrabold', 23);
  ctx.fillText('FEATURE', 92, tableY + 46);
  ctx.fillStyle = '#34d399';
  ctx.fillText(scene.leftColumn.toUpperCase(), 420, tableY + 46);
  ctx.fillStyle = '#94a3b8';
  ctx.fillText(scene.rightColumn.toUpperCase(), 720, tableY + 46);

  const rows = scene.rows.slice(0, 4);
  const rowStartY = tableY + 94;
  const rowH = 152;
  const rowGap = 18;

  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i]!;
    const p = easeOutCubic(clamp01((localSec - i * 0.25) / 0.45));
    const y = rowStartY + i * (rowH + rowGap) + (1 - p) * 28;

    ctx.save();
    ctx.globalAlpha = p;
    drawRoundedCard(
      ctx,
      64,
      y,
      952,
      rowH,
      22,
      'rgba(15, 20, 30, 0.92)',
      'rgba(148, 163, 184, 0.2)',
      1.5,
    );

    ctx.fillStyle = '#f8fafc';
    setFont(ctx, 'bold', 26);
    drawWrappedText(ctx, row.feature, 92, y + 58, 295, 34, 3);

    // Highlighted left FitsForge pill
    drawRoundedCard(
      ctx,
      408,
      y + 24,
      286,
      rowH - 48,
      16,
      'rgba(16, 185, 129, 0.14)',
      'rgba(16, 185, 129, 0.45)',
      1.5,
    );
    ctx.fillStyle = '#6ee7b7';
    setFont(ctx, 'extrabold', 25);
    drawWrappedText(ctx, row.leftText, 426, y + 66, 250, 34, 2);

    ctx.fillStyle = '#94a3b8';
    setFont(ctx, 'medium', 24);
    drawWrappedText(ctx, row.rightText, 720, y + 66, 270, 34, 2);
    ctx.restore();
  }

  const calloutP = easeOutCubic(clamp01((localSec - 1.1) / 0.4));
  ctx.save();
  ctx.globalAlpha = calloutP;
  drawRoundedCard(
    ctx,
    64,
    1340,
    952,
    120,
    24,
    'rgba(16, 185, 129, 0.14)',
    'rgba(52, 211, 153, 0.45)',
    2,
  );
  ctx.fillStyle = '#ecfdf5';
  setFont(ctx, 'semibold', 27);
  ctx.textAlign = 'center';
  drawWrappedText(ctx, scene.callout, VIDEO_WIDTH / 2, 1388, 880, 38, 2);
  ctx.restore();
}

function renderCtaCardScene(
  ctx: SKRSContext2D,
  scene: CtaCardScene,
  localSec: number,
  globalTimeSec: number,
): void {
  const headerBottom = drawSceneHeader(ctx, scene, clamp01(localSec / 0.35));
  const cardY = Math.max(headerBottom + 24, 520);
  const pop = 0.94 + 0.06 * easeOutBack(clamp01(localSec / 0.45));

  ctx.save();
  ctx.translate(VIDEO_WIDTH / 2, cardY + 420);
  ctx.scale(pop, pop);
  ctx.translate(-VIDEO_WIDTH / 2, -(cardY + 420));

  drawRoundedCard(
    ctx,
    64,
    cardY,
    952,
    840,
    38,
    'rgba(15, 20, 30, 0.96)',
    'rgba(52, 211, 153, 0.55)',
    3,
  );

  drawBrandEmblem(ctx, VIDEO_WIDTH / 2 - 52, cardY + 52, 104);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  setFont(ctx, 'black', 56);
  ctx.fillText(scene.headline, VIDEO_WIDTH / 2, cardY + 230);

  ctx.fillStyle = '#cbd5e1';
  setFont(ctx, 'medium', 31);
  drawWrappedText(ctx, scene.subheadline, VIDEO_WIDTH / 2, cardY + 286, 820, 42, 2);

  // Price badge
  drawRoundedCard(
    ctx,
    220,
    cardY + 382,
    640,
    68,
    34,
    'rgba(16, 185, 129, 0.16)',
    'rgba(52, 211, 153, 0.5)',
    2,
  );
  ctx.fillStyle = '#34d399';
  setFont(ctx, 'extrabold', 30);
  ctx.textBaseline = 'middle';
  ctx.fillText(scene.priceTag, VIDEO_WIDTH / 2, cardY + 417);
  ctx.textBaseline = 'alphabetic';

  // Value bullets
  ctx.textAlign = 'left';
  let by = cardY + 505;
  for (const bullet of scene.valueBullets.slice(0, 3)) {
    drawCheckIcon(ctx, 134, by - 9, 18, '#10b981');
    ctx.fillStyle = '#f1f5f9';
    setFont(ctx, 'semibold', 27);
    ctx.fillText(bullet, 174, by);
    by += 62;
  }

  // Animated CTA Button
  const pulse = 1 + Math.sin(globalTimeSec * 5) * 0.015;
  ctx.save();
  ctx.translate(VIDEO_WIDTH / 2, cardY + 746);
  ctx.scale(pulse, pulse);
  ctx.translate(-VIDEO_WIDTH / 2, -(cardY + 746));

  const btnGrad = ctx.createLinearGradient(140, cardY + 696, 940, cardY + 796);
  btnGrad.addColorStop(0, '#34d399');
  btnGrad.addColorStop(1, '#059669');
  drawRoundedCard(ctx, 140, cardY + 696, 800, 100, 50, btnGrad);
  ctx.fillStyle = '#022c22';
  setFont(ctx, 'black', 34);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(scene.ctaUrlLabel, VIDEO_WIDTH / 2, cardY + 747);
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

  // Determine active scene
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
    scene.accent,
  );

  switch (scene.kind) {
    case 'hook':
      renderHookScene(ctx, scene, sceneLocalSec, globalTimeSec);
      break;
    case 'stats_grid':
      renderStatsGridScene(ctx, scene, sceneLocalSec);
      break;
    case 'step_list':
      renderStepListScene(ctx, scene, sceneLocalSec);
      break;
    case 'mistake_cards':
      renderMistakeCardsScene(ctx, scene, sceneLocalSec);
      break;
    case 'macro_rings':
      renderMacroRingsScene(ctx, scene, sceneLocalSec);
      break;
    case 'duel_bars':
      renderDuelBarsScene(ctx, scene, sceneLocalSec);
      break;
    case 'comparison_table':
      renderComparisonTableScene(ctx, scene, sceneLocalSec);
      break;
    case 'cta_card':
      renderCtaCardScene(ctx, scene, sceneLocalSec, globalTimeSec);
      break;
  }
}

export function createVideoCanvas(): Canvas {
  ensureFontsRegistered();
  return createCanvas(VIDEO_WIDTH, VIDEO_HEIGHT);
}
