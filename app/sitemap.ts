import type { MetadataRoute } from 'next';
import changelog from '@/content/data/changelog.json';
import commandsData from '@/content/data/commands.json';
import docsMeta from '@/content/data/docs-meta.json';
import releaseData from '@/content/data/release.json';
import sourceData from '@/content/data/source.json';
import { benchmarksData } from '@/lib/benchmarks';
import { featureMatrix } from '@/lib/feature-matrix';
import { i18n, type Lang } from '@/lib/i18n';
import { pluginData } from '@/lib/plugins';
import { siteUrl as base } from '@/lib/seo';
import { source } from '@/lib/source';

export const dynamic = 'force-static';

type SitemapEntry = {
  lastModified?: string;
  changeFrequency?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority?: number;
};

const staticPages: { path: string; updated?: string; priority: number; changeFrequency: SitemapEntry['changeFrequency'] }[] = [
  { path: '', updated: sourceData.fetchedAt, priority: 1, changeFrequency: 'daily' },
  {
    path: '/benchmarks',
    updated: benchmarksData.syncedAt,
    priority: 0.8,
    changeFrequency: 'weekly',
  },
  {
    path: '/compatibility',
    updated: pluginData.testedAt,
    priority: 0.8,
    changeFrequency: 'weekly',
  },
  {
    path: '/changelog',
    updated: (changelog as { fetchedAt?: string }).fetchedAt,
    priority: 0.7,
    changeFrequency: 'daily',
  },
  {
    path: '/status',
    updated: featureMatrix.fetchedAt,
    priority: 0.7,
    changeFrequency: 'weekly',
  },
  {
    path: '/download',
    updated:
      (releaseData as { release?: { publishedAt?: string | null } | null }).release?.publishedAt ??
      (releaseData as { fetchedAt?: string }).fetchedAt,
    priority: 0.7,
    changeFrequency: 'weekly',
  },
  { path: '/support', priority: 0.4, changeFrequency: 'monthly' },
];

const docsMetaUpdated = (docsMeta as { updated?: Record<string, string> }).updated ?? {};
const commandsUpdated = (commandsData as { fetchedAt?: string }).fetchedAt;

function dataDateForDocs(slug: string) {
  if (slug === 'feature-matrix') return featureMatrix.fetchedAt;
  if (slug === 'commands') return commandsUpdated;
  return undefined;
}

function docsEntries(lang: Lang) {
  const entries = new Map<string, SitemapEntry>();
  for (const page of source.getPages(lang)) {
    const slug = page.slugs.join('/');
    const path = slug ? `/docs/${slug}` : '/docs';
    const file = `content/docs/${slug || 'index'}${lang === 'en' ? '.en' : ''}.mdx`;
    const updated = dataDateForDocs(slug) ?? docsMetaUpdated[file];
    entries.set(path, {
      ...(updated ? { lastModified: updated } : {}),
      priority: path === '/docs' ? 0.9 : 0.7,
      changeFrequency: slug === 'feature-matrix' || slug === 'commands' ? 'weekly' : 'monthly',
    });
  }
  return entries;
}

export default function sitemap(): MetadataRoute.Sitemap {
  return i18n.languages.flatMap((lang) => {
    const pages = new Map<string, SitemapEntry>();
    for (const item of staticPages) {
      pages.set(item.path, {
        ...(item.updated ? { lastModified: item.updated } : {}),
        changeFrequency: item.changeFrequency,
        priority: item.priority,
      });
    }
    for (const [path, entry] of docsEntries(lang)) {
      pages.set(path, entry);
    }

    return [...pages.entries()].map(([path, entry]) => ({
      url: `${base}/${lang}${path}/`,
      ...entry,
    }));
  });
}
