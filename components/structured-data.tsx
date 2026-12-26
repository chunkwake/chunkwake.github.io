import { links, mcVersion } from '@/lib/shared';
import { siteUrl } from '@/lib/seo';

export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}

const siteText = {
  ru: {
    description:
      'Серверное ядро Minecraft 26.4.1 на Rust: ванильное поведение и плагины Paper/Folia через paper-api.jar в JVM внутри процесса.',
    docs: 'Документация',
  },
  en: {
    description:
      'A Minecraft 26.4.1 server core written in Rust: vanilla behaviour and Paper/Folia plugins through paper-api.jar in an in-process JVM.',
    docs: 'Documentation',
  },
} as const;

export function SiteJsonLd({ lang }: { lang: 'ru' | 'en' }) {
  const copy = siteText[lang];
  return (
    <JsonLd
      data={[
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'Chunkwake',
          url: `${siteUrl}/${lang}/`,
          description: copy.description,
          inLanguage: lang,
          potentialAction: {
            '@type': 'SearchAction',
            target: `${siteUrl}/${lang}/?q={search_term_string}`,
            'query-input': 'required name=search_term_string',
          },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'SoftwareSourceCode',
          name: 'Chunkwake',
          description: copy.description,
          url: `${siteUrl}/${lang}/`,
          codeRepository: links.github,
          programmingLanguage: ['Rust', 'Java'],
          license: links.license,
          version: mcVersion,
          targetProduct: `Minecraft Java Edition ${mcVersion}`,
        },
      ]}
    />
  );
}

export function DocJsonLd({
  lang,
  title,
  description,
  path,
  updated,
}: {
  lang: 'ru' | 'en';
  title: string;
  description?: string;
  path: string;
  updated?: string;
}) {
  const copy = siteText[lang];
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const pageUrl = `${siteUrl}/${lang}${cleanPath}${cleanPath === '/' ? '' : '/'}`;
  const docsUrl = `${siteUrl}/${lang}/docs/`;
  const article: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: title,
    ...(description ? { description } : {}),
    url: pageUrl,
    mainEntityOfPage: pageUrl,
    inLanguage: lang,
    ...(updated ? { dateModified: updated } : {}),
    publisher: { '@type': 'Organization', name: 'Chunkwake', url: siteUrl },
    isPartOf: { '@type': 'WebSite', name: 'Chunkwake', url: `${siteUrl}/${lang}/` },
  };
  const breadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Chunkwake', item: `${siteUrl}/${lang}/` },
      { '@type': 'ListItem', position: 2, name: copy.docs, item: docsUrl },
      { '@type': 'ListItem', position: 3, name: title, item: pageUrl },
    ],
  };
  return <JsonLd data={[article, breadcrumbs]} />;
}
