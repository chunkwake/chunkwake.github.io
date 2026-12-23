'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useState } from 'react';
import { useSearchHotkeys } from '@/lib/use-search-hotkeys';

const SearchDialog = dynamic(() => import('./search-dialog'), {
  ssr: false,
});

export function SiteSearch({ lang, label }: { lang: string; label: string }) {
  const [open, setOpen] = useState(false);
  const [initialQuery, setInitialQuery] = useState<string | undefined>(undefined);
  const openSearch = useCallback(() => {
    setInitialQuery(undefined);
    setOpen(true);
  }, []);

  // SearchAction target: /ru/?q=... (or /en/?q=...) opens the palette filled.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const path = window.location.pathname.replace(/\/+$/, '') || '';
    if (path !== `/${lang}`) return;
    const query = new URLSearchParams(window.location.search).get('q')?.trim();
    if (query) {
      setInitialQuery(query);
      setOpen(true);
    }
  }, [lang]);

  useSearchHotkeys(openSearch, !open);

  return (
    <>
      <button
        type="button"
        className="cw-search-trigger"
        onClick={openSearch}
        aria-label={label}
        aria-keyshortcuts="/ Control+K Meta+K"
        title={`${label} (/)`}
      >
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
          <path d="m20 20-4.2-4.2" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
        <kbd className="cw-search-kbd">/</kbd>
      </button>
      {open ? (
        <SearchDialog
          open
          onOpenChange={setOpen}
          lang={lang === 'en' ? 'en' : 'ru'}
          initialQuery={initialQuery}
        />
      ) : null}
    </>
  );
}
