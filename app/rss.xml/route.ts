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

function escapeXml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function plain(value: string) {
  return value.replace(/`([^`]+)`/g, '$1').replace(/\*\*([^*]+)\*\*/g, '$1');
}

function rfc822(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? new Date().toUTCString() : date.toUTCString();
}

export function GET() {
  const site = siteUrl;
  const items = [...data.items]
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
    .map((item) => {
      const title = plain(item.title);
      return `    <item>
      <title>${escapeXml(title)}</title>
      <link>${escapeXml(item.url)}</link>
      <guid isPermaLink="true">${escapeXml(item.url)}</guid>
      <pubDate>${rfc822(item.date)}</pubDate>
      <category>${escapeXml(item.category)}</category>
      <description>${escapeXml(`${item.shortSha} · ${title}`)}</description>
    </item>`;
    })
    .join('\n');

  const lastBuildDate = rfc822(data.items[0]?.date ?? data.fetchedAt);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Chunkwake — журнал разработки</title>
    <link>${site}/ru/changelog/</link>
    <atom:link href="${site}/rss.xml" rel="self" type="application/rss+xml"/>
    <description>Коммиты ядра Chunkwake в ветке ${escapeXml(data.branch)}: плагины, редстоун, жители, производительность и API.</description>
    <language>ru</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <docs>https://www.rssboard.org/rss-specification</docs>
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      'content-type': 'application/rss+xml; charset=utf-8',
      'cache-control': 'public, max-age=1800',
    },
  });
}
