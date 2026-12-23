'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ExternalLink, Menu, X } from 'lucide-react';
import { links } from '@/lib/shared';

const nav = {
  ru: {
    menu: 'Открыть меню',
    close: 'Закрыть меню',
    title: 'Разделы сайта',
    items: [
      ['Документация', '/docs'],
      ['Быстрый старт', '/docs/getting-started'],
      ['Миграция', '/docs/migrating'],
      ['Разработка плагинов', '/docs/plugins'],
      ['Совместимость', '/compatibility'],
      ['Фич-матрица', '/docs/feature-matrix'],
      ['Замеры', '/benchmarks'],
      ['Журнал разработки', '/changelog'],
      ['Статус и этапы', '/status'],
      ['Скачать', '/download'],
      ['Поддержать', '/support'],
    ],
    github: 'GitHub',
  },
  en: {
    menu: 'Open menu',
    close: 'Close menu',
    title: 'Site sections',
    items: [
      ['Documentation', '/docs'],
      ['Quick start', '/docs/getting-started'],
      ['Migration', '/docs/migrating'],
      ['Plugin development', '/docs/plugins'],
      ['Compatibility', '/compatibility'],
      ['Feature matrix', '/docs/feature-matrix'],
      ['Benchmarks', '/benchmarks'],
      ['Development log', '/changelog'],
      ['Status and milestones', '/status'],
      ['Download', '/download'],
      ['Support', '/support'],
    ],
    github: 'GitHub',
  },
} as const;

export function MobileNav({ lang }: { lang: string }) {
  const locale = lang === 'en' ? 'en' : 'ru';
  const t = nav[locale];
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="cw-mobile-nav">
      <button
        type="button"
        className="cw-mobile-trigger"
        aria-expanded={open}
        aria-controls="cw-mobile-menu"
        aria-label={open ? t.close : t.menu}
        title={open ? t.close : t.menu}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
      </button>

      {open ? (
        <>
          <button
            type="button"
            className="cw-mobile-backdrop"
            aria-label={t.close}
            tabIndex={-1}
            onClick={() => setOpen(false)}
          />
          <nav id="cw-mobile-menu" className="cw-mobile-menu" aria-label={t.title}>
            <span className="cw-mobile-menu-title">{t.title}</span>
            <ul>
              {t.items.map(([label, path]) => (
                <li key={path}>
                  <Link href={`/${locale}${path}`} prefetch={false} onClick={() => setOpen(false)}>
                    {label}
                  </Link>
                </li>
              ))}
              <li>
                <a href={links.github} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>
                  {t.github}
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
              </li>
            </ul>
          </nav>
        </>
      ) : null}
    </div>
  );
}
