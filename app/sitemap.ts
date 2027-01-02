import type { MetadataRoute } from 'next';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { getAllBlogSummaries } from '@/lib/blog/loader';
import { BLOG_CATEGORIES } from '@/lib/blog/schema';
import { COMPARISON_PAGES } from '@/lib/content/comparisons';
import { GUIDE_ARTICLES } from '@/lib/content/guides';
import { USE_CASE_PAGES } from '@/lib/content/useCases';
import { getAllFoods, getFoodCategoryHubs } from '@/lib/generators/mealPlanner';
import { getAllExercises, getExerciseMuscleHubs } from '@/lib/generators/workoutGenerator';

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUpdated = new Date(`${BRAND_CONFIG.contentLastUpdated}T00:00:00Z`);
  const dataUpdated = new Date(`${BRAND_CONFIG.contentLastUpdated}T00:00:00Z`);
  const baseUrl = BRAND_CONFIG.url;

  const staticRoutes: Array<{
    path: string;
    priority: number;
    changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
  }> = [
    { path: '', priority: 1.0, changeFrequency: 'weekly' },
    { path: '/pricing', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/calculators', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/calculators/tdee', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/calculators/bmr', priority: 0.85, changeFrequency: 'monthly' },
    { path: '/calculators/macro', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/calculators/protein', priority: 0.85, changeFrequency: 'monthly' },
    { path: '/foods', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/exercises', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/guides', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/blog', priority: 0.95, changeFrequency: 'daily' },
    { path: '/compare', priority: 0.85, changeFrequency: 'monthly' },
    { path: '/use-cases', priority: 0.85, changeFrequency: 'monthly' },
    { path: '/about', priority: 0.7, changeFrequency: 'monthly' },
    { path: '/authors', priority: 0.7, changeFrequency: 'monthly' },
    { path: '/editorial-policy', priority: 0.7, changeFrequency: 'monthly' },
    { path: '/contact', priority: 0.6, changeFrequency: 'monthly' },
    { path: '/medical-disclaimer', priority: 0.5, changeFrequency: 'yearly' },
    { path: '/privacy', priority: 0.3, changeFrequency: 'yearly' },
    { path: '/terms', priority: 0.3, changeFrequency: 'yearly' },
    { path: '/refund-policy', priority: 0.3, changeFrequency: 'yearly' },
  ];

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((r) => ({
    url: `${baseUrl}${r.path}`,
    lastModified: siteUpdated,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));

  const comparisonEntries: MetadataRoute.Sitemap = COMPARISON_PAGES.map((c) => ({
    url: `${baseUrl}/compare/${c.slug}`,
    lastModified: siteUpdated,
    changeFrequency: 'monthly',
    priority: 0.85,
  }));

  const useCaseEntries: MetadataRoute.Sitemap = USE_CASE_PAGES.map((u) => ({
    url: `${baseUrl}/use-cases/${u.slug}`,
    lastModified: siteUpdated,
    changeFrequency: 'monthly',
    priority: 0.85,
  }));

  const guideEntries: MetadataRoute.Sitemap = GUIDE_ARTICLES.map((g) => ({
    url: `${baseUrl}/guides/${g.slug}`,
    lastModified: new Date(`${g.lastUpdated}T00:00:00Z`),
    changeFrequency: 'monthly',
    priority: 0.85,
  }));

  const blogCategoryEntries: MetadataRoute.Sitemap = BLOG_CATEGORIES.map((category) => ({
    url: `${baseUrl}/blog/category/${category}`,
    lastModified: siteUpdated,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const blogEntries: MetadataRoute.Sitemap = getAllBlogSummaries().map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(`${post.updatedAt}T00:00:00Z`),
    changeFrequency: 'monthly',
    priority: post.featured ? 0.9 : 0.8,
  }));

  const foodCategoryEntries: MetadataRoute.Sitemap = getFoodCategoryHubs().map((hub) => ({
    url: `${baseUrl}/foods/category/${hub.slug}`,
    lastModified: dataUpdated,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const foodEntries: MetadataRoute.Sitemap = getAllFoods().map((food) => ({
    url: `${baseUrl}/foods/${food.id}`,
    lastModified: dataUpdated,
    changeFrequency: 'monthly',
    priority: 0.65,
  }));

  const exerciseMuscleEntries: MetadataRoute.Sitemap = getExerciseMuscleHubs().map((hub) => ({
    url: `${baseUrl}/exercises/muscle/${hub.slug}`,
    lastModified: dataUpdated,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const exerciseEntries: MetadataRoute.Sitemap = getAllExercises().map((ex) => ({
    url: `${baseUrl}/exercises/${ex.slug}`,
    lastModified: dataUpdated,
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  return [
    ...staticEntries,
    ...comparisonEntries,
    ...useCaseEntries,
    ...guideEntries,
    ...blogCategoryEntries,
    ...blogEntries,
    ...foodCategoryEntries,
    ...foodEntries,
    ...exerciseMuscleEntries,
    ...exerciseEntries,
  ];
}
