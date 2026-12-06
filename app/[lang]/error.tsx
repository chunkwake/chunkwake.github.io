'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const isEn = (usePathname() ?? '').startsWith('/en');

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="cw-404">
      <span className="cw-404-code">{isEn ? 'error · runtime' : 'ошибка · runtime'}</span>
      <h1>{isEn ? 'This page could not be loaded' : 'Не удалось открыть страницу'}</h1>
      <p>
        {isEn
          ? 'Try again or return to the documentation.'
          : 'Повторите попытку или вернитесь в документацию.'}
      </p>
      <div className="cw-hero-actions">
        <button type="button" className="cw-btn cw-btn-primary" onClick={reset}>
          {isEn ? 'Try again' : 'Попробовать снова'}
        </button>
        <Link className="cw-btn" href={`/${isEn ? 'en' : 'ru'}/docs`}>
          {isEn ? 'Documentation' : 'Документация'}
        </Link>
      </div>
    </div>
  );
}
