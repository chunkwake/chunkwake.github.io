import type { Metadata } from 'next';
import { DataFreshness } from '@/components/data-freshness';
import { DownloadPanel } from '@/components/download-panel';
import { LangNotFound } from '@/components/lang-not-found';
import { getCopy } from '@/lib/dictionary';
import { isLang } from '@/lib/i18n';
import { releaseData } from '@/lib/release';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const copy = getCopy(lang);
  return pageMetadata({
    lang,
    path: '/download',
    title: lang === 'en' ? 'Download' : 'Загрузка',
    description: copy.download.lead,
  });
}

export default async function DownloadPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) return <LangNotFound lang={lang} />;
  const copy = getCopy(lang);

  return (
    <div className="cw-page">
      <header className="cw-page-head">
        <div className="cw-eyebrow">{lang === 'en' ? 'download' : 'загрузка'}</div>
        <h1>{copy.download.title}</h1>
        <p>{copy.download.lead}</p>
        <DataFreshness lang={lang} />
      </header>
      <h2 className="sr-only">
        {lang === 'en' ? 'Release files and checksums' : 'Файлы релиза и контрольные суммы'}
      </h2>
      <DownloadPanel copy={copy} release={releaseData.release} lang={lang} />
    </div>
  );
}
