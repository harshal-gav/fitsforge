import fs from 'fs';
import { BLOG_CATEGORIES, type BlogCategory } from '../../lib/blog/schema';
import { DRAFTS_DIR, POSTS_DIR, readTopics } from './utils';

function main(): void {
  const topics = readTopics();
  const postFiles = fs.existsSync(POSTS_DIR)
    ? fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith('.md')).length
    : 0;
  const draftFiles = fs.existsSync(DRAFTS_DIR)
    ? fs.readdirSync(DRAFTS_DIR).filter((f) => f.endsWith('.md')).length
    : 0;

  const byCategory = new Map<
    BlogCategory,
    { total: number; published: number; queued: number; draft: number }
  >();
  for (const cat of BLOG_CATEGORIES) {
    byCategory.set(cat, { total: 0, published: 0, queued: 0, draft: 0 });
  }
  for (const t of topics) {
    const entry = byCategory.get(t.category)!;
    entry.total += 1;
    entry[t.status] += 1;
  }

  console.log(`FitsForge SEO Blog Engine Status`);
  console.log(`  Total topics in map : ${topics.length}`);
  console.log(`  Published .md files : ${postFiles}`);
  console.log(`  Draft .md files     : ${draftFiles}`);
  console.log('\nBy Category:');
  for (const cat of BLOG_CATEGORIES) {
    const e = byCategory.get(cat)!;
    console.log(
      `  ${cat.padEnd(18)} total=${String(e.total).padStart(3)} | published=${String(e.published).padStart(3)} | queued=${String(e.queued).padStart(3)} | draft=${String(e.draft).padStart(2)}`,
    );
  }
}

main();
