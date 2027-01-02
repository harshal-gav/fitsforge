export type VideoFormat =
  'exercise_form' | 'food_spotlight' | 'food_battle' | 'goal_blueprint' | 'fitsforge_promo';

export type ThemeId =
  'emerald' | 'ocean' | 'amber' | 'crimson' | 'violet' | 'mint' | 'cobalt' | 'volt';

export type AccentTone = 'emerald' | 'sky' | 'amber' | 'rose';

export type AudioMood = 'energetic' | 'clean' | 'versus';

export type PresenterId = 'alex' | 'maya';

export type PresenterLayout = 'hero' | 'split' | 'pip';

export type PresenterPose = 'neutral' | 'gesture';

export interface CaptionWord {
  word: string;
  startSec: number;
  endSec: number;
  emphasize?: boolean;
}

export interface PresenterFrameTelemetry {
  open: number;
  width: number;
  emphasis: number;
}

export interface SceneBase {
  id: string;
  durationSec: number;
  badge: string;
  title: string;
  subtitle?: string;
  accent: AccentTone;
  voiceText?: string;
  presenterLayout?: PresenterLayout;
  presenterPose?: PresenterPose;
  captionWords?: CaptionWord[];
  mouthTimeline?: number[];
  presenterTimeline?: PresenterFrameTelemetry[];
}

export interface HookScene extends SceneBase {
  kind: 'hook';
  kicker: string;
  heroMetric?: string;
  heroUnit?: string;
  highlightPills: string[];
}

export interface StatCell {
  label: string;
  value: string;
  numericTarget?: number;
  unit?: string;
  accent?: AccentTone;
}

export interface StatsGridScene extends SceneBase {
  kind: 'stats_grid';
  stats: StatCell[];
  footerNote?: string;
}

export interface StepItem {
  heading: string;
  detail: string;
}

export interface StepListScene extends SceneBase {
  kind: 'step_list';
  steps: StepItem[];
  footerNote?: string;
}

export interface MistakeItem {
  mistake: string;
  fixHint: string;
}

export interface MistakeCardsScene extends SceneBase {
  kind: 'mistake_cards';
  mistakes: MistakeItem[];
}

export interface MacroRingsScene extends SceneBase {
  kind: 'macro_rings';
  servingLabel: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  highlights: Array<{ label: string; value: string }>;
}

export interface DuelRound {
  metric: string;
  leftValue: string;
  rightValue: string;
  leftPct: number;
  rightPct: number;
  winner: 'left' | 'right' | 'tie';
}

export interface DuelBarsScene extends SceneBase {
  kind: 'duel_bars';
  leftName: string;
  leftSub: string;
  rightName: string;
  rightSub: string;
  rounds: DuelRound[];
  verdict: string;
}

export interface ComparisonTableRow {
  feature: string;
  leftText: string;
  rightText: string;
  highlightLeft?: boolean;
}

export interface ComparisonTableScene extends SceneBase {
  kind: 'comparison_table';
  leftColumn: string;
  rightColumn: string;
  rows: ComparisonTableRow[];
  callout: string;
}

export interface CtaCardScene extends SceneBase {
  kind: 'cta_card';
  headline: string;
  subheadline: string;
  priceTag: string;
  valueBullets: string[];
  ctaUrlLabel: string;
}

export interface TipSpotlightScene extends SceneBase {
  kind: 'tip_spotlight';
  stepLabel: string;
  headline: string;
  detail: string;
  metricValue?: string;
  metricLabel?: string;
  calloutBadge?: string;
  visualTag?: 'exercise' | 'food' | 'winner' | 'app';
  muscleGroup?: string;
  tempoLabel?: string;
  progressCurrent?: number;
  progressTotal?: number;
}

export type VideoScene =
  | HookScene
  | StatsGridScene
  | StepListScene
  | MistakeCardsScene
  | MacroRingsScene
  | DuelBarsScene
  | ComparisonTableScene
  | CtaCardScene
  | TipSpotlightScene;

export interface VideoScript {
  id: string;
  date: string;
  format: VideoFormat;
  slug: string;
  topicLabel: string;
  coverKicker: string;
  coverTitle: string;
  coverSubtitle: string;
  totalDurationSec: number;
  audioMood: AudioMood;
  audioVariant: number;
  albumTrackId?: string;
  albumTrackTitle?: string;
  voiceId?: string;
  presenterId?: PresenterId;
  themeId: ThemeId;
  scenes: VideoScene[];
  ctaUrl: string;
  youtubeTitle: string;
  youtubeDescription: string;
  youtubeTags: string[];
  instagramCaption: string;
  instagramHashtags: string[];
  facebookTitle: string;
  facebookDescription: string;
  facebookHashtags: string[];
  hashtags: string[];
}

export interface TopicEntry {
  format: VideoFormat;
  slug: string;
  title: string;
}

export interface DailySelection {
  date: string;
  hour?: number;
  runNumber?: number;
  dayIndex: number;
  topic: TopicEntry;
}

export interface RenderOutput {
  videoPath: string;
  coverPath: string;
  audioPath: string;
  metadataPath: string;
  durationSec: number;
  width: number;
  height: number;
  fps: number;
  sizeBytes: number;
}

export type PlatformTarget = 'youtube' | 'instagram' | 'facebook';

export interface PublishResult {
  platform: PlatformTarget;
  status: 'published' | 'skipped' | 'failed';
  postId?: string;
  postUrl?: string;
  reason?: string;
}
