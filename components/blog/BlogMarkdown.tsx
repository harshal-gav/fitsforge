import React from 'react';
import Link from 'next/link';
import { AlertTriangle, Info, Lightbulb, Sparkles } from 'lucide-react';
import {
  parseMarkdownBlocks,
  type CalloutTone,
  type InlineToken,
} from '@/lib/blog/markdown';
import type { ConversionAngle } from '@/lib/blog/schema';
import {
  BlogCalcCtaStrip,
  BlogDiyVsProBox,
  BlogProCtaCard,
} from './BlogProCtaCard';

const CALLOUT_STYLES: Record<
  CalloutTone,
  { wrapper: string; heading: string; icon: React.ReactNode }
> = {
  tip: {
    wrapper: 'border-accent-500/35 bg-accent-500/5',
    heading: 'text-accent-700 dark:text-accent-300',
    icon: <Lightbulb className="h-4 w-4" />,
  },
  important: {
    wrapper: 'border-teal-500/35 bg-teal-500/5',
    heading: 'text-teal-700 dark:text-teal-300',
    icon: <Sparkles className="h-4 w-4" />,
  },
  note: {
    wrapper: 'border-border bg-surface-muted/60',
    heading: 'text-ink',
    icon: <Info className="h-4 w-4" />,
  },
  warning: {
    wrapper: 'border-amber-500/40 bg-amber-500/10',
    heading: 'text-amber-700 dark:text-amber-300',
    icon: <AlertTriangle className="h-4 w-4" />,
  },
};

function renderInlineTokens(tokens: InlineToken[], keyPrefix: string): React.ReactNode {
  return tokens.map((token, idx) => {
    const key = `${keyPrefix}-${idx}`;
    switch (token.type) {
      case 'text':
        return <React.Fragment key={key}>{token.value}</React.Fragment>;
      case 'strong':
        return (
          <strong key={key} className="font-semibold text-ink">
            {token.value}
          </strong>
        );
      case 'em':
        return (
          <em key={key} className="italic">
            {token.value}
          </em>
        );
      case 'code':
        return (
          <code
            key={key}
            className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-[0.875em] text-ink"
          >
            {token.value}
          </code>
        );
      case 'link': {
        const isInternal = token.href.startsWith('/') || token.href.startsWith('#');
        if (isInternal) {
          return (
            <Link
              key={key}
              href={token.href}
              className="font-semibold text-accent-700 underline decoration-accent-500/50 underline-offset-2 transition hover:text-accent-600 dark:text-accent-400"
            >
              {token.label}
            </Link>
          );
        }
        return (
          <a
            key={key}
            href={token.href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-accent-700 underline decoration-accent-500/50 underline-offset-2 transition hover:text-accent-600 dark:text-accent-400"
          >
            {token.label}
          </a>
        );
      }
    }
  });
}

export interface BlogMarkdownProps {
  content: string;
  defaultAngle: ConversionAngle;
  slug: string;
}

export function BlogMarkdown({ content, defaultAngle, slug }: BlogMarkdownProps) {
  const blocks = parseMarkdownBlocks(content, defaultAngle);

  return (
    <div className="space-y-5">
      {blocks.map((block, idx) => {
        const key = `block-${idx}`;
        switch (block.type) {
          case 'heading': {
            if (block.level === 2) {
              return (
                <h2
                  key={key}
                  id={block.id}
                  className="scroll-mt-24 pt-6 text-2xl font-extrabold tracking-tight text-ink sm:text-[1.65rem]"
                >
                  {block.text}
                </h2>
              );
            }
            if (block.level === 3) {
              return (
                <h3
                  key={key}
                  id={block.id}
                  className="scroll-mt-24 pt-3 text-lg font-bold text-ink sm:text-xl"
                >
                  {block.text}
                </h3>
              );
            }
            return (
              <h4 key={key} id={block.id} className="scroll-mt-24 pt-2 text-base font-bold text-ink">
                {block.text}
              </h4>
            );
          }
          case 'paragraph':
            return (
              <p key={key} className="text-[15px] leading-7 text-ink-muted sm:text-base sm:leading-7">
                {renderInlineTokens(block.tokens, key)}
              </p>
            );
          case 'list':
            return (
              <ul
                key={key}
                className="list-disc space-y-2 pl-5 text-[15px] leading-7 text-ink-muted sm:text-base"
              >
                {block.items.map((item, itemIdx) => (
                  <li key={`${key}-li-${itemIdx}`}>{renderInlineTokens(item, `${key}-li-${itemIdx}`)}</li>
                ))}
              </ul>
            );
          case 'orderedList':
            return (
              <ol
                key={key}
                className="list-decimal space-y-2 pl-5 text-[15px] leading-7 text-ink-muted sm:text-base"
              >
                {block.items.map((item, itemIdx) => (
                  <li key={`${key}-ol-${itemIdx}`}>{renderInlineTokens(item, `${key}-ol-${itemIdx}`)}</li>
                ))}
              </ol>
            );
          case 'table':
            return (
              <div key={key} className="my-5 overflow-x-auto rounded-2xl border border-border bg-surface-card shadow-soft">
                <table className="w-full text-left text-sm">
                  <thead className="bg-surface-muted/75 text-xs font-bold uppercase tracking-wide text-ink-muted">
                    <tr>
                      {block.headers.map((header, hIdx) => (
                        <th key={`${key}-th-${hIdx}`} className="whitespace-nowrap px-4 py-3">
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border text-xs sm:text-sm">
                    {block.rows.map((row, rIdx) => (
                      <tr key={`${key}-tr-${rIdx}`} className="hover:bg-surface-muted/35">
                        {row.map((cell, cIdx) => (
                          <td
                            key={`${key}-td-${rIdx}-${cIdx}`}
                            className={`px-4 py-2.5 ${
                              cIdx === 0 ? 'font-semibold text-ink' : 'text-ink-muted'
                            }`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case 'blockquote':
            return (
              <blockquote
                key={key}
                className="my-5 space-y-2 border-l-4 border-accent-500/60 bg-surface-muted/40 py-3 pl-4 pr-3 text-sm italic text-ink-muted sm:text-[15px]"
              >
                {block.paragraphs.map((p, pIdx) => (
                  <p key={`${key}-bq-${pIdx}`}>{renderInlineTokens(p, `${key}-bq-${pIdx}`)}</p>
                ))}
              </blockquote>
            );
          case 'callout': {
            const style = CALLOUT_STYLES[block.tone];
            return (
              <div key={key} className={`my-5 rounded-2xl border p-4 sm:p-5 ${style.wrapper}`}>
                <p className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wider ${style.heading}`}>
                  {style.icon}
                  {block.title}
                </p>
                <div className="mt-2 space-y-2 text-sm leading-relaxed text-ink-muted">
                  {block.paragraphs.map((p, pIdx) => (
                    <p key={`${key}-co-${pIdx}`}>{renderInlineTokens(p, `${key}-co-${pIdx}`)}</p>
                  ))}
                </div>
              </div>
            );
          }
          case 'hr':
            return <hr key={key} className="my-8 border-border" />;
          case 'proCta':
            return <BlogProCtaCard key={key} angle={block.angle} slug={slug} />;
          case 'comparisonBox':
            return <BlogDiyVsProBox key={key} angle={block.angle} slug={slug} />;
          case 'calcCta':
            return <BlogCalcCtaStrip key={key} href={block.href} label={block.label} />;
        }
      })}
    </div>
  );
}
