'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, GitCommitHorizontal, Rss, Search, X } from 'lucide-react';
import changelog from '@/content/data/changelog.json';
import { links } from '@/lib/shared';
import { readQueryParams, replaceQueryParams } from '@/lib/url-params';
import type { Lang } from '@/lib/i18n';

type Commit = {
  sha: string;
  shortSha: string;
  date: string;
  category: string;
  title: string;
  url: string;
};

type ChangelogData = {
  source: string;
  branch: string;
  fetchedAt: string;
  items: Commit[];
};

const data = changelog as ChangelogData;
const PAGE_SIZE = 30;

const months = {
  ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
} as const;

const categoryLabels: Record<string, Record<Lang, string>> = {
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

const ui = {
  ru: {
    eyebrow: 'Журнал',
    title: 'Последние коммиты',
    lead: 'Ветка `ver/26.4.1`, свежие сверху; ссылка ведёт на коммит в GitHub.',
    count: 'коммитов',
    last: 'последний',
    note: 'Загружаются последние 80 коммитов, показываем по 30 с кнопкой «Показать ещё». Заголовки — авторские, поэтому на английской странице они остаются на языке оригинала.',
    empty: 'Коммитов пока нет.',
    emptyFilter: 'По этому запросу коммитов нет.',
    all: 'Все коммиты',
    search: 'Поиск по заголовку, категории или SHA',
    clear: 'Очистить поиск',
    allCategories: 'Все',
    found: (shown: number, total: number) => `Показано ${shown} из ${total}`,
    more: (remaining: number) => `Показать ещё (${remaining})`,
    reset: 'Сбросить фильтры',
    rss: 'RSS',
    jsonFeed: 'JSON Feed',
  },
  en: {
    eyebrow: 'Log',
    title: 'Latest commits',
    lead: 'The `ver/26.4.1` branch, newest first; each link opens the commit on GitHub.',
    count: 'commits',
    last: 'latest',
    note: 'The latest 80 commits are loaded and shown 30 at a time with a Show more button. Titles are author-written, so they stay in their original language on this page.',
    empty: 'No commits yet.',
    emptyFilter: 'No commits match this query.',
    all: 'All commits',
    search: 'Search title, category or SHA',
    clear: 'Clear search',
    allCategories: 'All',
    found: (shown: number, total: number) => `Showing ${shown} of ${total}`,
    more: (remaining: number) => `Show more (${remaining})`,
    reset: 'Reset filters',
    rss: 'RSS',
    jsonFeed: 'JSON Feed',
  },
} as const;

function renderInline(value: string) {
  return value.split(/(`[^`]+`)/g).map((part, index) =>
    part.startsWith('`') && part.endsWith('`') && part.length > 2 ? (
      <code key={index}>{part.slice(1, -1)}</code>
    ) : (
      <span key={index}>{part}</span>
    ),
  );
}

function formatDay(iso: string, locale: Lang) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const day = date.getUTCDate();
  const month = months[locale][date.getUTCMonth()];
  const year = date.getUTCFullYear();
  return locale === 'ru' ? `${day} ${month} ${year}` : `${month} ${day}, ${year}`;
}

function formatTime(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return `${iso.slice(11, 16)} UTC`;
}

function groupByDay(items: Commit[]) {
  const groups = new Map<string, Commit[]>();
  for (const item of items) {
    const day = item.date.slice(0, 10);
    const list = groups.get(day);
    if (list) list.push(item);
    else groups.set(day, [item]);
  }
  return [...groups.entries()];
}

export function Changelog({ lang }: { lang: Lang }) {
  const t = ui[lang];
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [urlReady, setUrlReady] = useState(false);

  useEffect(() => {
    const params = readQueryParams();
    const nextQuery = params.get('q') ?? '';
    const nextCategory = params.get('category');
    setQuery(nextQuery);
    if (nextCategory && data.items.some((item) => item.category === nextCategory)) {
      setCategory(nextCategory);
    }
    setUrlReady(true);
  }, []);

  useEffect(() => {
    if (!urlReady) return;
    replaceQueryParams({
      q: query.trim() || undefined,
      category: category === 'all' ? undefined : category,
    });
  }, [urlReady, query, category]);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of data.items) {
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([id, count]) => ({
        id,
        count,
        label: categoryLabels[id]?.[lang] ?? id,
      }));
  }, [lang]);

  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const filtered = useMemo(() => {
    return data.items.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (terms.length === 0) return true;
      const label = categoryLabels[item.category]?.[lang] ?? item.category;
      const haystack = `${item.title} ${item.shortSha} ${item.sha} ${item.category} ${label} ${item.date}`.toLowerCase();
      return terms.every((term) => haystack.includes(term));
    });
  }, [category, lang, terms]);

  const visible = filtered.slice(0, limit);
  const groups = groupByDay(visible);
  const latest = data.items[0];
  const remaining = filtered.length - visible.length;
  const isFiltered = query.trim() !== '' || category !== 'all';

  function reset() {
    setQuery('');
    setCategory('all');
    setLimit(PAGE_SIZE);
  }

  return (
    <div className="cw-log">
      <div className="cw-log-stats">
        <div className="cw-log-stat">
          <strong>{data.items.length}</strong>
          <span>{t.count}</span>
        </div>
        <div className="cw-log-stat">
          <strong>{data.items.length > 0 ? formatDay(latest.date, lang) : '—'}</strong>
          <span>{t.last}</span>
        </div>
        <div className="cw-log-stat is-wide">
          <strong>{data.branch}</strong>
          <span>{data.source}</span>
        </div>
      </div>

      <div className="cw-log-toolbar">
        <label className="cw-log-search">
          <Search size={14} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setLimit(PAGE_SIZE);
            }}
            placeholder={t.search}
            aria-label={t.search}
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setLimit(PAGE_SIZE);
              }}
              aria-label={t.clear}
            >
              <X size={13} aria-hidden="true" />
            </button>
          ) : null}
        </label>
      </div>

      {categories.length > 0 ? (
        <div className="cw-log-categories" role="group" aria-label={t.allCategories}>
          <button
            type="button"
            className={`cw-log-category${category === 'all' ? ' is-active' : ''}`}
            aria-pressed={category === 'all'}
            onClick={() => {
              setCategory('all');
              setLimit(PAGE_SIZE);
            }}
          >
            {t.allCategories}
            <span>{data.items.length}</span>
          </button>
          {categories.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`cw-log-category is-${item.id}${category === item.id ? ' is-active' : ''}`}
              aria-pressed={category === item.id}
              onClick={() => {
                setCategory(item.id);
                setLimit(PAGE_SIZE);
              }}
            >
              {item.label}
              <span>{item.count}</span>
            </button>
          ))}
        </div>
      ) : null}

      <div className="cw-log-count" aria-live="polite">
        <span>{t.found(visible.length, filtered.length)}</span>
        {isFiltered ? (
          <button type="button" className="cw-log-reset" onClick={reset}>
            {t.reset}
          </button>
        ) : null}
      </div>

      {data.items.length === 0 ? <p className="cw-log-empty">{t.empty}</p> : null}
      {data.items.length > 0 && filtered.length === 0 ? (
        <div className="cw-log-empty">
          <p>{t.emptyFilter}</p>
          <button type="button" className="cw-btn" onClick={reset}>
            {t.reset}
          </button>
        </div>
      ) : null}

      <div className="cw-log-groups">
        {groups.map(([day, items]) => (
          <section className="cw-log-day" key={day}>
            <h2>
              <time dateTime={day}>{formatDay(day, lang)}</time>
              <span>{items.length}</span>
            </h2>
            <ol>
              {items.map((item) => (
                <li key={item.sha}>
                  <a href={item.url} target="_blank" rel="noreferrer" className="cw-log-row">
                    <span className="cw-log-time">{formatTime(item.date)}</span>
                    <span className={`cw-log-tag is-${item.category}`}>
                      {categoryLabels[item.category]?.[lang] ?? item.category}
                    </span>
                    <span className="cw-log-title">{renderInline(item.title)}</span>
                    <span className="cw-log-sha">{item.shortSha}</span>
                  </a>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>

      {remaining > 0 ? (
        <div className="cw-log-more">
          <button
            type="button"
            className="cw-btn"
            onClick={() => setLimit((value) => value + PAGE_SIZE)}
          >
            {t.more(remaining)}
          </button>
        </div>
      ) : null}

      <p className="cw-log-note">
        <GitCommitHorizontal size={12} aria-hidden="true" />
        {t.note}
      </p>

      <div className="cw-log-links">
        <a href={`${links.github}/commits/${data.branch}`} target="_blank" rel="noreferrer" className="cw-btn">
          {t.all}
          <ArrowUpRight size={12} aria-hidden="true" />
        </a>
        <a href="/rss.xml" className="cw-btn">
          <Rss size={12} aria-hidden="true" />
          {t.rss}
        </a>
        <a href="/feed.json" className="cw-btn">
          {t.jsonFeed}
        </a>
      </div>
    </div>
  );
}
