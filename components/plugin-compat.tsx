'use client';

import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ArrowUpRight, Check, Search, X } from 'lucide-react';
import type { Lang } from '@/lib/i18n';
import { readQueryParams, replaceQueryParams } from '@/lib/url-params';
import {
  pluginData,
  pluginGate,
  pluginKindLabels,
  pluginStatusLabels,
  pluginTotals,
  type PluginEntry,
  type PluginStatus,
} from '@/lib/plugins';

type StatusFilter = 'all' | PluginStatus;
type Sort = 'default' | 'name' | 'status';

const statusOrder: Record<PluginStatus, number> = {
  works: 0,
  partial: 1,
  unsupported: 2,
};

const ui = {
  ru: {
    tested: 'плагинов',
    works: 'рабочих',
    partial: 'частично',
    unsupported: 'не работает',
    gateStat: 'гейт',
    verifiedOn: 'Проверено на core',
    details: 'Что работает',
    limits: 'Ограничения',
    site: 'Сайт плагина',
    gateTitle: 'Гейт плагинов',
    gateEnabled: 'включилось',
    gateFailures: 'Не включились',
    gateExcluded: 'Не входят в стенд',
    gateVerified: 'Также проверены',
    noteTitle: 'Граница совместимости',
    note: 'Плагины, которые используют внутренности CraftBukkit, Netty или `ServerLevel`, могут работать не полностью. В таблице для каждого плагина указано, что именно проверено.',
    howTitle: 'Как проверяем',
    how: [
      'Собираем релизную сборку и запускаем реальный сервер с `plugins/*.jar`.',
      'Смотрим лог включения: `N of N enabled`, ошибки загрузки и предупреждения `api: <метод>`.',
      'Выполняем команды плагина и проверяем результат в мире, а не только факт регистрации.',
      'Ограничения и открытые места записываем в `docs/feature-matrix.md` вместе с датой.',
    ],
    matrix: 'Фич-матрица',
    dev: 'Разработка плагинов',
    about: 'О запуске плагинов',
    search: 'Поиск по плагину, описанию или ограничению',
    clear: 'Очистить поиск',
    filter: 'Статус',
    all: 'Все',
    sort: 'Сортировка',
    sortDefault: 'Как в списке',
    sortName: 'По имени',
    sortStatus: 'По статусу',
    found: (shown: number, total: number) => `Показано ${shown} из ${total}`,
    empty: 'Ничего не найдено. Измените запрос или сбросьте фильтры.',
    reset: 'Сбросить фильтры',
  },
  en: {
    tested: 'plugins',
    works: 'working',
    partial: 'partial',
    unsupported: 'unsupported',
    gateStat: 'gate',
    verifiedOn: 'Verified on core',
    details: 'What works',
    limits: 'Limits',
    site: 'Plugin site',
    gateTitle: 'Plugin gate',
    gateEnabled: 'enabled',
    gateFailures: 'Did not enable',
    gateExcluded: 'Not in the gate',
    gateVerified: 'Also verified',
    noteTitle: 'Compatibility boundary',
    note: 'Plugins that use CraftBukkit, Netty or `ServerLevel` internals may not work fully. Each row states what was actually verified.',
    howTitle: 'How we test',
    how: [
      'Build a release binary and start a real server with `plugins/*.jar`.',
      'Read the enable log: `N of N enabled`, load errors and `api: <method>` warnings.',
      'Run the plugin commands and check the result in the world, not just registration.',
      'Record limits and open gaps in `docs/feature-matrix.md` with the date.',
    ],
    matrix: 'Feature matrix',
    dev: 'Plugin development',
    about: 'Running plugins',
    search: 'Search by plugin, summary or limit',
    clear: 'Clear search',
    filter: 'Status',
    all: 'All',
    sort: 'Sort',
    sortDefault: 'List order',
    sortName: 'By name',
    sortStatus: 'By status',
    found: (shown: number, total: number) => `Showing ${shown} of ${total}`,
    empty: 'Nothing matched. Try another query or reset the filters.',
    reset: 'Reset filters',
  },
} as const;

const statusIcon: Record<PluginStatus, typeof Check> = {
  works: Check,
  partial: AlertTriangle,
  unsupported: X,
};

function renderInline(value: string) {
  return value.split(/(`[^`]+`)/g).map((part, index) =>
    part.startsWith('`') && part.endsWith('`') && part.length > 2 ? (
      <code key={index}>{part.slice(1, -1)}</code>
    ) : (
      <span key={index}>{part}</span>
    ),
  );
}

function PluginCard({ plugin, locale }: { plugin: PluginEntry; locale: Lang }) {
  const t = ui[locale];
  const Icon = statusIcon[plugin.status];
  const details = plugin.details[locale];
  const limits = plugin.limits[locale];

  return (
    <article
      id={`plugin-${plugin.id}`}
      tabIndex={-1}
      className={`cw-compat-card is-${plugin.status}`}
    >
      <header className="cw-compat-head">
        <div className="cw-compat-name">
          <h2>{plugin.name}</h2>
          <span className="cw-compat-version">{plugin.version}</span>
        </div>
        <span className={`cw-compat-status is-${plugin.status}`}>
          <Icon size={11} aria-hidden="true" />
          {pluginStatusLabels[plugin.status][locale]}
        </span>
      </header>

      <p className="cw-compat-kind">{pluginKindLabels[plugin.kind][locale]}</p>
      <p className="cw-compat-summary">{plugin.summary[locale]}</p>

      <div className="cw-compat-block">
        <h3>{t.details}</h3>
        <ul>
          {details.map((item) => (
            <li key={item}>
              <Check size={11} aria-hidden="true" />
              <span>{renderInline(item)}</span>
            </li>
          ))}
        </ul>
      </div>

      {limits.length > 0 ? (
        <div className="cw-compat-block is-limit">
          <h3>{t.limits}</h3>
          <ul>
            {limits.map((item) => (
              <li key={item}>
                <AlertTriangle size={11} aria-hidden="true" />
                <span>{renderInline(item)}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <footer className="cw-compat-foot">
        <a href={plugin.url} target="_blank" rel="noreferrer">
          {t.site} <ArrowUpRight size={11} aria-hidden="true" />
        </a>
      </footer>
    </article>
  );
}

export function PluginCompatibility({ lang }: { lang: Lang }) {
  const t = ui[lang];
  const totals = pluginTotals();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sort, setSort] = useState<Sort>('default');
  const [urlReady, setUrlReady] = useState(false);

  useEffect(() => {
    const params = readQueryParams();
    const nextQuery = params.get('q') ?? '';
    const nextStatus = params.get('status');
    const nextSort = params.get('sort');
    setQuery(nextQuery);
    if (nextStatus === 'works' || nextStatus === 'partial' || nextStatus === 'unsupported') {
      setStatusFilter(nextStatus);
    }
    if (nextSort === 'name' || nextSort === 'status' || nextSort === 'default') setSort(nextSort);
    setUrlReady(true);
  }, []);

  useEffect(() => {
    if (!urlReady) return;
    replaceQueryParams({
      q: query.trim() || undefined,
      status: statusFilter === 'all' ? undefined : statusFilter,
      sort: sort === 'default' ? undefined : sort,
    });
  }, [urlReady, query, statusFilter, sort]);

  const gateIssues = pluginGate
    ? pluginGate.failures.length > 0
      ? pluginGate.failures
      : (pluginGate.excluded ?? [])
    : [];
  const gateIssuesLabel =
    pluginGate && pluginGate.failures.length > 0 ? t.gateFailures : t.gateExcluded;

  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const counts = useMemo(() => {
    const result: Record<StatusFilter, number> = {
      all: pluginData.plugins.length,
      works: 0,
      partial: 0,
      unsupported: 0,
    };
    for (const plugin of pluginData.plugins) result[plugin.status] += 1;
    return result;
  }, []);

  const visible = useMemo(() => {
    const matched = pluginData.plugins.filter((plugin) => {
      if (statusFilter !== 'all' && plugin.status !== statusFilter) return false;
      if (terms.length === 0) return true;
      const haystack = [
        plugin.name,
        plugin.version,
        plugin.summary[lang],
        plugin.details[lang].join(' '),
        plugin.limits[lang].join(' '),
        pluginKindLabels[plugin.kind][lang],
        pluginStatusLabels[plugin.status][lang],
      ]
        .join(' ')
        .toLowerCase();
      return terms.every((term) => haystack.includes(term));
    });

    if (sort === 'name') return [...matched].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'status') {
      return [...matched].sort(
        (a, b) => statusOrder[a.status] - statusOrder[b.status] || a.name.localeCompare(b.name),
      );
    }
    return matched;
  }, [lang, sort, statusFilter, terms]);

  const filtered = query.trim() !== '' || statusFilter !== 'all' || sort !== 'default';

  function reset() {
    setQuery('');
    setStatusFilter('all');
    setSort('default');
  }

  const filters: { id: StatusFilter; label: string }[] = [
    { id: 'all', label: t.all },
    { id: 'works', label: pluginStatusLabels.works[lang] },
    { id: 'partial', label: pluginStatusLabels.partial[lang] },
    { id: 'unsupported', label: pluginStatusLabels.unsupported[lang] },
  ];

  return (
    <div className="cw-compat">
      <div className="cw-compat-stats">
        <div className="cw-compat-stat">
          <strong>{totals.total}</strong>
          <span>{t.tested}</span>
        </div>
        <div className="cw-compat-stat is-works">
          <strong>{totals.works}</strong>
          <span>{t.works}</span>
        </div>
        <div className="cw-compat-stat">
          <strong>{pluginGate ? `${pluginGate.enabled}/${pluginGate.total}` : '—'}</strong>
          <span>{t.gateStat}</span>
        </div>
        <div className="cw-compat-stat">
          <strong>{pluginData.testedAt}</strong>
          <span>
            {t.verifiedOn}{' '}
            <a
              href={`https://github.com/chunkwake/core/commit/${pluginData.coreSha}`}
              target="_blank"
              rel="noreferrer"
              className="cw-compat-sha"
            >
              {pluginData.coreSha.slice(0, 8)}
            </a>
          </span>
        </div>
      </div>

      {pluginGate ? (
        <section className="cw-gate">
          <div className="cw-gate-head">
            <div>
              <h2>{t.gateTitle}</h2>
              <p>{pluginGate.note[lang]}</p>
            </div>
            <div className="cw-gate-count">
              <strong>{pluginGate.enabled}</strong>
              <span>
                / {pluginGate.total} {t.gateEnabled}
              </span>
              <time dateTime={pluginGate.date}>{pluginGate.date}</time>
            </div>
          </div>

          <div
            className="cw-gate-bar"
            role="img"
            aria-label={`${pluginGate.enabled} / ${pluginGate.total}`}
          >
            <span
              style={{ width: `${Math.round((pluginGate.enabled / pluginGate.total) * 100)}%` }}
            />
          </div>

          <div className="cw-gate-cols">
            <div>
              <h3>{gateIssuesLabel}</h3>
              <ul className="cw-gate-failures">
                {gateIssues.map((failure) => (
                  <li key={failure.name}>
                    <div>
                      <strong>{failure.name}</strong>
                      {failure.version ? <span>{failure.version}</span> : null}
                    </div>
                    <p>{renderInline(failure.reason[lang])}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3>{t.gateVerified}</h3>
              <ul className="cw-gate-chips">
                {pluginGate.verified.map((plugin) => (
                  <li key={plugin.name}>
                    {plugin.name}
                    <span>{plugin.version}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      ) : null}

      <div className="cw-compat-toolbar">
        <label className="cw-compat-search">
          <Search size={14} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t.search}
            aria-label={t.search}
          />
          {query ? (
            <button type="button" onClick={() => setQuery('')} aria-label={t.clear}>
              <X size={13} aria-hidden="true" />
            </button>
          ) : null}
        </label>

        <div className="cw-compat-filters" role="group" aria-label={t.filter}>
          {filters.map((filter) => (
            <button
              key={filter.id}
              type="button"
              className={`cw-compat-chip${statusFilter === filter.id ? ' is-active' : ''} is-${filter.id}`}
              aria-pressed={statusFilter === filter.id}
              onClick={() => setStatusFilter(filter.id)}
            >
              {filter.label}
              <span>{counts[filter.id]}</span>
            </button>
          ))}
        </div>

        <label className="cw-compat-sort">
          <span>{t.sort}</span>
          <select value={sort} onChange={(event) => setSort(event.target.value as Sort)}>
            <option value="default">{t.sortDefault}</option>
            <option value="status">{t.sortStatus}</option>
            <option value="name">{t.sortName}</option>
          </select>
        </label>
      </div>

      <div className="cw-compat-count" aria-live="polite">
        <span>{t.found(visible.length, pluginData.plugins.length)}</span>
        {filtered ? (
          <button type="button" className="cw-compat-reset" onClick={reset}>
            {t.reset}
          </button>
        ) : null}
      </div>

      {visible.length > 0 ? (
        <div className="cw-compat-grid">
          {visible.map((plugin) => (
            <PluginCard key={plugin.id} plugin={plugin} locale={lang} />
          ))}
        </div>
      ) : (
        <div className="cw-compat-empty">
          <p>{t.empty}</p>
          <button type="button" className="cw-btn" onClick={reset}>
            {t.reset}
          </button>
        </div>
      )}

      <section className="cw-compat-note">
        <h2>{t.noteTitle}</h2>
        <p>{renderInline(t.note)}</p>
      </section>

      <section className="cw-compat-how">
        <h2>{t.howTitle}</h2>
        <ol>
          {t.how.map((item) => (
            <li key={item}>{renderInline(item)}</li>
          ))}
        </ol>
        <div className="cw-compat-links">
          <a href={`/${lang}/docs/feature-matrix`} className="cw-btn">
            {t.matrix}
          </a>
          <a href={`/${lang}/docs/plugins`} className="cw-btn">
            {t.dev}
          </a>
          <a href={`/${lang}/docs/running`} className="cw-btn">
            {t.about}
          </a>
        </div>
      </section>
    </div>
  );
}
