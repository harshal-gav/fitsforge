import fs from 'fs';
import path from 'path';
import { parseBlogMarkdownFile } from '../../lib/blog/frontmatter';
import { buildShingles, evaluateBlogQuality } from '../../lib/blog/quality';
import { POSTS_DIR, loadCatalogs, parseCliArgs, readTopics } from './utils';

function main(): void {
  const args = parseCliArgs(process.argv.slice(2));
  const minWords = typeof args['min-words'] === 'string' ? Number(args['min-words']) : 2500;
  const catalogs = loadCatalogs();
  const topics = readTopics();

  let hasFailure = false;

  // 1. Validate topic map uniqueness & catalog integrity
  const seenSlugs = new Set<string>();
  const seenTitles = new Set<string>();
  const seenKeywords = new Set<string>();
  let topicErrors = 0;

  for (const t of topics) {
    if (seenSlugs.has(t.slug)) {
      console.error(`TOPIC ERROR: Duplicate slug "${t.slug}"`);
      topicErrors += 1;
    }
    if (seenTitles.has(t.title.toLowerCase())) {
      console.error(`TOPIC ERROR: Duplicate title "${t.title}"`);
      topicErrors += 1;
    }
    if (seenKeywords.has(t.targetKeyword.toLowerCase())) {
      console.error(`TOPIC ERROR: Duplicate targetKeyword "${t.targetKeyword}"`);
      topicErrors += 1;
    }
    for (const fId of t.relatedFoodIds) {
      if (!catalogs.validFoodIds.has(fId)) {
        console.error(`TOPIC ERROR (${t.slug}): Unknown food ID "${fId}"`);
        topicErrors += 1;
      }
    }
    for (const exSlug of t.relatedExerciseSlugs) {
      if (!catalogs.validExerciseSlugs.has(exSlug)) {
        console.error(`TOPIC ERROR (${t.slug}): Unknown exercise slug "${exSlug}"`);
        topicErrors += 1;
      }
    }
    seenSlugs.add(t.slug);
    seenTitles.add(t.title.toLowerCase());
    seenKeywords.add(t.targetKeyword.toLowerCase());
  }

  console.log(`Topics checked: ${topics.length} | Topic errors: ${topicErrors}`);
  if (topicErrors > 0) hasFailure = true;

  // 2. Validate every published Markdown post
  if (!fs.existsSync(POSTS_DIR)) {
    console.error(`POSTS_DIR missing: ${POSTS_DIR}`);
    process.exit(1);
  }

  const files = fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith('.md')).sort();
  const parsedPosts: Array<{
    file: string;
    frontmatter: ReturnType<typeof parseBlogMarkdownFile>['frontmatter'];
    content: string;
    shingles: Set<string>;
  }> = [];

  for (const file of files) {
    try {
      const raw = fs.readFileSync(path.join(POSTS_DIR, file), 'utf8');
      const { frontmatter, content } = parseBlogMarkdownFile(raw);
      if (`${frontmatter.slug}.md` !== file) {
        console.error(`POST ERROR (${file}): filename does not match frontmatter slug "${frontmatter.slug}"`);
        hasFailure = true;
      }
      parsedPosts.push({
        file,
        frontmatter,
        content,
        shingles: buildShingles(content, 5),
      });
    } catch (err) {
      console.error(`PARSE ERROR (${file}):`, err instanceof Error ? err.message : err);
      hasFailure = true;
    }
  }

  console.log(`\nValidating ${parsedPosts.length} published post(s) (minWords=${minWords}):`);
  for (const post of parsedPosts) {
    const others = parsedPosts
      .filter((p) => p.frontmatter.slug !== post.frontmatter.slug)
      .map((p) => ({ slug: p.frontmatter.slug, shingles: p.shingles }));

    const qa = evaluateBlogQuality(post.frontmatter, post.content, {
      minWords,
      validFoodIds: catalogs.validFoodIds,
      validExerciseSlugs: catalogs.validExerciseSlugs,
      validGuideSlugs: catalogs.validGuideSlugs,
      existingShingles: others,
    });

    const flag = qa.pass ? 'PASS' : 'FAIL';
    console.log(
      `  [${flag}] ${post.frontmatter.slug} | score=${qa.score}/100 | words=${qa.metrics.totalWords} (body ${qa.metrics.bodyWords}) | h2=${qa.metrics.h2Count} | tables=${qa.metrics.tableCount} | proCtas=${qa.metrics.proCtaCount} | links=${qa.metrics.internalLinkCount} | sim=${((qa.metrics.maxSimilarity ?? 0) * 100).toFixed(1)}%`,
    );
    for (const e of qa.errors) {
      console.error(`    ERROR: ${e}`);
    }
    for (const w of qa.warnings) {
      console.warn(`    WARN:  ${w}`);
    }
    if (!qa.pass) hasFailure = true;
  }

  if (hasFailure) {
    process.exit(1);
  }
  console.log('\nAll topics and published blog posts passed QA.');
}

main();
