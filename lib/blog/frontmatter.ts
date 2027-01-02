import { BlogFrontmatterSchema, type BlogFrontmatter } from './schema';

function parseScalar(raw: string): string | number | boolean {
  const trimmed = raw.trim();
  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;
  if (/^-?\d+(?:\.\d+)?$/.test(trimmed)) return Number(trimmed);
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    const inner = trimmed.slice(1, -1);
    if (trimmed.startsWith('"')) {
      return inner
        .replace(/\\n/g, '\n')
        .replace(/\\"/g, '"')
        .replace(/\\\\/g, '\\');
    }
    return inner.replace(/''/g, "'");
  }
  return trimmed;
}

function splitFrontmatterAndBody(rawFile: string): { yaml: string; body: string } {
  const normalized = rawFile.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) {
    throw new Error('Markdown file must start with YAML frontmatter delimiter (---).');
  }
  const endIdx = normalized.indexOf('\n---\n', 4);
  if (endIdx === -1) {
    throw new Error('Missing closing YAML frontmatter delimiter (---).');
  }
  return {
    yaml: normalized.slice(4, endIdx),
    body: normalized.slice(endIdx + 5).trim(),
  };
}

/**
 * Parses the structured YAML subset emitted for FitsForge blog frontmatter:
 * scalars, folded/escaped quoted strings, inline [] arrays, block string arrays,
 * and block arrays of flat key/value objects (faqs, citations, relatedLinks).
 */
export function parseFrontmatterYaml(yaml: string): Record<string, unknown> {
  const lines = yaml.split('\n');
  const result: Record<string, unknown> = {};
  let i = 0;

  while (i < lines.length) {
    const line = lines[i] ?? '';
    if (!line.trim() || line.trim().startsWith('#')) {
      i += 1;
      continue;
    }

    const keyMatch = /^([a-zA-Z0-9_]+):(?:\s*(.*))?$/.exec(line);
    if (!keyMatch) {
      throw new Error(`Invalid frontmatter line ${i + 1}: "${line}"`);
    }
    const key = keyMatch[1] ?? '';
    const rest = (keyMatch[2] ?? '').trim();
    i += 1;

    if (rest === '[]') {
      result[key] = [];
      continue;
    }

    if (rest.startsWith('[') && rest.endsWith(']')) {
      const inner = rest.slice(1, -1).trim();
      if (!inner) {
        result[key] = [];
      } else {
        result[key] = inner
          .split(',')
          .map((item) => parseScalar(item));
      }
      continue;
    }

    if (rest !== '') {
      result[key] = parseScalar(rest);
      continue;
    }

    // Block list follows
    const items: unknown[] = [];
    while (i < lines.length) {
      const next = lines[i] ?? '';
      if (!next.trim() || next.trim().startsWith('#')) {
        i += 1;
        continue;
      }
      if (!/^\s+-\s*/.test(next)) {
        break;
      }

      const itemIndent = (next.match(/^(\s*)/)?.[1] ?? '').length;
      const afterDash = next.trim().replace(/^-\s*/, '');
      i += 1;

      // Check if this is an object entry (e.g. `- q: "..."`)
      const objFirstMatch = /^([a-zA-Z0-9_]+):\s*(.*)$/.exec(afterDash);
      if (objFirstMatch && !afterDash.startsWith('"') && !afterDash.startsWith("'")) {
        const obj: Record<string, unknown> = {};
        obj[objFirstMatch[1] ?? ''] = parseScalar(objFirstMatch[2] ?? '');

        while (i < lines.length) {
          const propLine = lines[i] ?? '';
          if (!propLine.trim()) {
            i += 1;
            continue;
          }
          const propIndent = (propLine.match(/^(\s*)/)?.[1] ?? '').length;
          if (propIndent <= itemIndent) break;
          const propMatch = /^\s+([a-zA-Z0-9_]+):\s*(.*)$/.exec(propLine);
          if (!propMatch) break;
          obj[propMatch[1] ?? ''] = parseScalar(propMatch[2] ?? '');
          i += 1;
        }
        items.push(obj);
      } else {
        items.push(parseScalar(afterDash));
      }
    }

    result[key] = items;
  }

  return result;
}

export function parseBlogMarkdownFile(rawFile: string): {
  frontmatter: BlogFrontmatter;
  content: string;
} {
  const { yaml, body } = splitFrontmatterAndBody(rawFile);
  const parsed = parseFrontmatterYaml(yaml);
  const frontmatter = BlogFrontmatterSchema.parse(parsed);
  return { frontmatter, content: body };
}

function escapeYamlString(value: string): string {
  return `"${value.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n')}"`;
}

export function serializeBlogMarkdownFile(
  fm: BlogFrontmatter,
  content: string,
): string {
  const lines: string[] = ['---'];
  lines.push(`slug: ${escapeYamlString(fm.slug)}`);
  lines.push(`title: ${escapeYamlString(fm.title)}`);
  lines.push(`metaTitle: ${escapeYamlString(fm.metaTitle)}`);
  lines.push(`metaDescription: ${escapeYamlString(fm.metaDescription)}`);
  lines.push(`category: ${escapeYamlString(fm.category)}`);
  lines.push(`cluster: ${escapeYamlString(fm.cluster)}`);
  lines.push(`targetKeyword: ${escapeYamlString(fm.targetKeyword)}`);
  lines.push('secondaryKeywords:');
  for (const kw of fm.secondaryKeywords) {
    lines.push(`  - ${escapeYamlString(kw)}`);
  }
  lines.push(`searchIntent: ${escapeYamlString(fm.searchIntent)}`);
  lines.push(`conversionAngle: ${escapeYamlString(fm.conversionAngle)}`);
  lines.push(`calculatorLink: ${escapeYamlString(fm.calculatorLink)}`);
  lines.push(`featured: ${fm.featured ? 'true' : 'false'}`);
  lines.push(`publishedAt: ${escapeYamlString(fm.publishedAt)}`);
  lines.push(`updatedAt: ${escapeYamlString(fm.updatedAt)}`);
  lines.push(`author: ${escapeYamlString(fm.author)}`);
  lines.push(`directAnswer: ${escapeYamlString(fm.directAnswer)}`);
  lines.push('keyTakeaways:');
  for (const item of fm.keyTakeaways) {
    lines.push(`  - ${escapeYamlString(item)}`);
  }
  lines.push('faqs:');
  for (const faq of fm.faqs) {
    lines.push(`  - q: ${escapeYamlString(faq.q)}`);
    lines.push(`    a: ${escapeYamlString(faq.a)}`);
  }
  lines.push('citations:');
  for (const cit of fm.citations) {
    lines.push(`  - label: ${escapeYamlString(cit.label)}`);
    lines.push(`    source: ${escapeYamlString(cit.source)}`);
    lines.push(`    url: ${escapeYamlString(cit.url)}`);
  }
  lines.push('relatedLinks:');
  for (const link of fm.relatedLinks) {
    lines.push(`  - label: ${escapeYamlString(link.label)}`);
    lines.push(`    href: ${escapeYamlString(link.href)}`);
  }
  if (fm.relatedFoodIds.length === 0) {
    lines.push('relatedFoodIds: []');
  } else {
    lines.push('relatedFoodIds:');
    for (const id of fm.relatedFoodIds) {
      lines.push(`  - ${escapeYamlString(id)}`);
    }
  }
  if (fm.relatedExerciseSlugs.length === 0) {
    lines.push('relatedExerciseSlugs: []');
  } else {
    lines.push('relatedExerciseSlugs:');
    for (const s of fm.relatedExerciseSlugs) {
      lines.push(`  - ${escapeYamlString(s)}`);
    }
  }
  lines.push('---');
  lines.push('');
  lines.push(content.trim());
  lines.push('');
  return lines.join('\n');
}
