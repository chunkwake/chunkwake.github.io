import changelog from '@/content/data/changelog.json';
import { siteUrl } from '@/lib/seo';

export const dynamic = 'force-static';

type Commit = {
  sha: string;
  shortSha: string;
  date: string;
  category: string;
  title: string;
  url: string;
};

type ChangelogData = {
  branch: string;
  fetchedAt: string;
  items: Commit[];
};

const data = changelog as ChangelogData;

function plain(value: string) {
  return value.replace(/`([^`]+)`/g, '$1').replace(/\*\*([^*]+)\*\*/g, '$1');
}

export function GET() {
  const feed = {
    version: 'https://jsonfeed.org/version/1.1',
    title: 'Chunkwake — журнал разработки',
    home_page_url: `${siteUrl}/ru/changelog/`,
    feed_url: `${siteUrl}/feed.json`,
    description: `Коммиты ядра Chunkwake в ветке ${data.branch}: плагины, редстоун, жители, производительность и API.`,
    language: 'ru',
    icon: `${siteUrl}/icon-512.png`,
    items: [...data.items]
      .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
      .map((item) => ({
        id: item.url,
        url: item.url,
        title: plain(item.title),
        content_text: `${item.shortSha} · ${plain(item.title)}`,
        date_published: item.date,
        tags: [item.category],
      })),
  };

  return new Response(`${JSON.stringify(feed, null, 2)}\n`, {
    headers: {
      'content-type': 'application/feed+json; charset=utf-8',
      'cache-control': 'public, max-age=1800',
    },
  });
}
