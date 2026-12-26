import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import changelog from '@/content/data/changelog.json';
import { DataFreshness } from '@/components/data-freshness';

type Commit = {
  sha: string;
  shortSha: string;
  date: string;
  category: string;
  title: string;
  url: string;
};

const categoryLabels: Record<string, Record<'ru' | 'en', string>> = {
  api: { ru: 'API', en: 'API' },
  perf: { ru: 'производительность', en: 'performance' },
  ci: { ru: 'CI', en: 'CI' },
  docs: { ru: 'документация', en: 'docs' },
  villagers: { ru: 'жители', en: 'villagers' },
  plugins: { ru: 'плагины', en: 'plugins' },
  redstone: { ru: 'редстоун', en: 'redstone' },
  worldgen: { ru: 'генерация', en: 'worldgen' },
  network: { ru: 'сеть', en: 'network' },
  world: { ru: 'мир', en: 'world' },
  storage: { ru: 'хранение', en: 'storage' },
  commands: { ru: 'команды', en: 'commands' },
  bridge: { ru: 'мост', en: 'bridge' },
  security: { ru: 'безопасность', en: 'security' },
  observability: { ru: 'наблюдаемость', en: 'observability' },
  build: { ru: 'сборка', en: 'build' },
  core: { ru: 'ядро', en: 'core' },
};

const months = {
  ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
} as const;

const ui = {
  ru: {
    eyebrow: 'Обновления',
    title: 'Последние изменения в ядре.',
    lead: 'Свежие коммиты ветки `ver/26.4.1` и снимок core, из которого собрана эта страница.',
    all: 'Весь журнал разработки',
    changes: 'Что нового',
  },
  en: {
    eyebrow: 'Updates',
    title: 'Latest core changes.',
    lead: 'Recent commits on `ver/26.4.1` and the core snapshot this page was built from.',
    all: 'Full development log',
    changes: 'What changed',
  },
} as const;

function day(iso: string, lang: 'ru' | 'en') {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso.slice(0, 10);
  const d = date.getUTCDate();
  const m = months[lang][date.getUTCMonth()];
  const y = date.getUTCFullYear();
  return lang === 'ru' ? `${d} ${m} ${y}` : `${m} ${d}, ${y}`;
}

function inline(value: string) {
  return value.split(/(`[^`]+`)/g).map((part, index) =>
    part.startsWith('`') && part.endsWith('`') && part.length > 2 ? (
      <code key={index}>{part.slice(1, -1)}</code>
    ) : (
      <span key={index}>{part}</span>
    ),
  );
}

export function LatestChanges({ lang }: { lang: string }) {
  const locale = lang === 'en' ? 'en' : 'ru';
  const t = ui[locale];
  const items = (changelog as { items: Commit[] }).items.slice(0, 3);
  if (items.length === 0) return null;

  return (
    <section className="cw-section cw-latest" data-reveal>
      <div className="cw-split-head">
        <div>
          <div className="cw-eyebrow">{t.eyebrow}</div>
          <h2>{t.title}</h2>
        </div>
        <p>{t.lead}</p>
      </div>

      <div className="cw-latest-panel">
        <div className="cw-latest-list">
          {items.map((item) => (
            <a
              key={item.sha}
              href={item.url}
              target="_blank"
              rel="noreferrer"
              className="cw-latest-row"
            >
              <time dateTime={item.date}>{day(item.date, locale)}</time>
              <span className={`cw-log-tag is-${item.category}`}>
                {categoryLabels[item.category]?.[locale] ?? item.category}
              </span>
              <span className="cw-latest-title">{inline(item.title)}</span>
              <span className="cw-latest-sha">{item.shortSha}</span>
              <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          ))}
        </div>

        <div className="cw-latest-foot">
          <DataFreshness lang={locale} />
          <Link href={`/${locale}/changelog`} prefetch={false}>
            {t.all} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
