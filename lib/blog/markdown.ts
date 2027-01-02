import type { ConversionAngle } from './schema';
import { CONVERSION_ANGLES } from './schema';

export type InlineToken =
  | { type: 'text'; value: string }
  | { type: 'strong'; value: string }
  | { type: 'em'; value: string }
  | { type: 'code'; value: string }
  | { type: 'link'; label: string; href: string };

export type CalloutTone = 'tip' | 'important' | 'note' | 'warning';

export type MarkdownBlock =
  | { type: 'heading'; level: 2 | 3 | 4; id: string; text: string }
  | { type: 'paragraph'; tokens: InlineToken[] }
  | { type: 'list'; items: InlineToken[][] }
  | { type: 'orderedList'; items: InlineToken[][] }
  | { type: 'table'; caption?: string; headers: string[]; rows: string[][] }
  | { type: 'blockquote'; paragraphs: InlineToken[][] }
  | { type: 'callout'; tone: CalloutTone; title: string; paragraphs: InlineToken[][] }
  | { type: 'hr' }
  | { type: 'proCta'; angle: ConversionAngle }
  | { type: 'calcCta'; href: string; label: string }
  | { type: 'comparisonBox'; angle: ConversionAngle };

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[`*_~[\]()]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function isSafeHref(href: string): boolean {
  const trimmed = href.trim();
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  if (trimmed.startsWith('#')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function parseInline(raw: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  const pattern =
    /(\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|`([^`]+)`|\*([^*]+)\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', value: raw.slice(lastIndex, match.index) });
    }
    if (match[2] !== undefined && match[3] !== undefined) {
      const href = match[3];
      if (isSafeHref(href)) {
        tokens.push({ type: 'link', label: match[2], href });
      } else {
        tokens.push({ type: 'text', value: match[2] });
      }
    } else if (match[4] !== undefined) {
      tokens.push({ type: 'strong', value: match[4] });
    } else if (match[5] !== undefined) {
      tokens.push({ type: 'code', value: match[5] });
    } else if (match[6] !== undefined) {
      tokens.push({ type: 'em', value: match[6] });
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < raw.length) {
    tokens.push({ type: 'text', value: raw.slice(lastIndex) });
  }
  return tokens;
}

function isTableSeparator(line: string): boolean {
  return /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(line);
}

function splitTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

function normalizeAngle(value: string, fallback: ConversionAngle): ConversionAngle {
  const trimmed = value.trim() as ConversionAngle;
  return (CONVERSION_ANGLES as readonly string[]).includes(trimmed) ? trimmed : fallback;
}

export function parseMarkdownBlocks(
  markdown: string,
  defaultAngle: ConversionAngle = 'deficit-plan',
): MarkdownBlock[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: MarkdownBlock[] = [];
  const usedHeadingIds = new Map<string, number>();

  const uniqueHeadingId = (rawText: string): string => {
    const base = slugifyHeading(rawText) || 'section';
    const seen = usedHeadingIds.get(base) ?? 0;
    usedHeadingIds.set(base, seen + 1);
    return seen === 0 ? base : `${base}-${seen + 1}`;
  };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i] ?? '';
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push({ type: 'hr' });
      i += 1;
      continue;
    }

    // Custom conversion CTA marker: [[PRO_CTA:angle]]
    const proCtaMatch = /^\[\[PRO_CTA:([a-z-]+)\]\]$/.exec(trimmed);
    if (proCtaMatch) {
      blocks.push({ type: 'proCta', angle: normalizeAngle(proCtaMatch[1] ?? '', defaultAngle) });
      i += 1;
      continue;
    }

    // Custom DIY vs Pro comparison marker: [[COMPARISON_BOX:angle]]
    const compMatch = /^\[\[COMPARISON_BOX:([a-z-]+)\]\]$/.exec(trimmed);
    if (compMatch) {
      blocks.push({
        type: 'comparisonBox',
        angle: normalizeAngle(compMatch[1] ?? '', defaultAngle),
      });
      i += 1;
      continue;
    }

    // Custom calculator handoff marker: [[CALC_CTA:/calculators/tdee|Calculate Your TDEE]]
    const calcMatch = /^\[\[CALC_CTA:([^|\]]+)\|([^\]]+)\]\]$/.exec(trimmed);
    if (calcMatch) {
      const href = (calcMatch[1] ?? '').trim();
      const label = (calcMatch[2] ?? '').trim();
      if (isSafeHref(href) && label) {
        blocks.push({ type: 'calcCta', href, label });
      }
      i += 1;
      continue;
    }

    // Heading (h2..h4; demote h1 to h2 since page renders the title as h1)
    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      const rawHashes = headingMatch[1]?.length ?? 2;
      const level = (rawHashes <= 2 ? 2 : rawHashes === 3 ? 3 : 4) as 2 | 3 | 4;
      const text = (headingMatch[2] ?? '').replace(/\s+#+$/, '').trim();
      blocks.push({ type: 'heading', level, id: uniqueHeadingId(text), text });
      i += 1;
      continue;
    }

    // Markdown table
    if (trimmed.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1] ?? '')) {
      const headers = splitTableRow(trimmed);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length) {
        const rowLine = (lines[i] ?? '').trim();
        if (!rowLine || !rowLine.includes('|')) break;
        const cells = splitTableRow(rowLine);
        if (cells.length > 0) {
          rows.push(cells);
        }
        i += 1;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }

    // Blockquote or GitHub-style alert callout
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && (lines[i] ?? '').trim().startsWith('>')) {
        quoteLines.push((lines[i] ?? '').trim().replace(/^>\s?/, ''));
        i += 1;
      }
      const firstLine = quoteLines[0] ?? '';
      const alertMatch = /^\[!(TIP|IMPORTANT|NOTE|WARNING)\]\s*(.*)$/i.exec(firstLine);
      if (alertMatch) {
        const tone = (alertMatch[1] ?? 'note').toLowerCase() as CalloutTone;
        const titleDefaults: Record<CalloutTone, string> = {
          tip: 'Actionable Tip',
          important: 'Key Takeaway',
          note: 'Evidence Note',
          warning: 'Watch Out',
        };
        const title = alertMatch[2]?.trim() || titleDefaults[tone];
        const bodyLines = quoteLines.slice(1).join('\n').split(/\n{2,}/).filter((p) => p.trim());
        blocks.push({
          type: 'callout',
          tone,
          title,
          paragraphs: bodyLines.map((p) => parseInline(p.replace(/\n/g, ' ').trim())),
        });
      } else {
        const bodyLines = quoteLines.join('\n').split(/\n{2,}/).filter((p) => p.trim());
        blocks.push({
          type: 'blockquote',
          paragraphs: bodyLines.map((p) => parseInline(p.replace(/\n/g, ' ').trim())),
        });
      }
      continue;
    }

    // Unordered list
    if (/^[-*+]\s+/.test(trimmed)) {
      const items: InlineToken[][] = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i] ?? '')) {
        const itemText = (lines[i] ?? '').trim().replace(/^[-*+]\s+/, '');
        items.push(parseInline(itemText));
        i += 1;
      }
      blocks.push({ type: 'list', items });
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: InlineToken[][] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i] ?? '')) {
        const itemText = (lines[i] ?? '').trim().replace(/^\d+\.\s+/, '');
        items.push(parseInline(itemText));
        i += 1;
      }
      blocks.push({ type: 'orderedList', items });
      continue;
    }

    // Paragraph (absorb consecutive plain lines until blank line or structural marker)
    const paraLines: string[] = [];
    while (i < lines.length) {
      const cur = (lines[i] ?? '').trim();
      if (
        !cur ||
        /^(#{1,4})\s+/.test(cur) ||
        /^[-*+]\s+/.test(cur) ||
        /^\d+\.\s+/.test(cur) ||
        cur.startsWith('>') ||
        /^(-{3,}|\*{3,}|_{3,})$/.test(cur) ||
        /^\[\[(PRO_CTA|COMPARISON_BOX|CALC_CTA):/.test(cur) ||
        (cur.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1] ?? ''))
      ) {
        break;
      }
      paraLines.push(cur);
      i += 1;
    }
    if (paraLines.length > 0) {
      blocks.push({ type: 'paragraph', tokens: parseInline(paraLines.join(' ')) });
    }
  }

  return blocks;
}

export function extractTocFromMarkdown(markdown: string): Array<{
  id: string;
  text: string;
  level: 2 | 3;
}> {
  return parseMarkdownBlocks(markdown)
    .filter((b): b is Extract<MarkdownBlock, { type: 'heading' }> => b.type === 'heading' && b.level <= 3)
    .map((h) => ({ id: h.id, text: h.text, level: h.level as 2 | 3 }));
}
