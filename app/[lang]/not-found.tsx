'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getCopy } from '@/lib/dictionary';

export default function NotFound() {
  const isEn = (usePathname() ?? '').startsWith('/en');
  const copy = getCopy(isEn ? 'en' : 'ru');

  return (
    <div className="cw-404">
      <span className="cw-404-code">404</span>
      <h1>{isEn ? 'Page not found' : 'Страница не найдена'}</h1>
      <p>
        {isEn
          ? 'The page may have moved or been removed. Open the documentation or return home.'
          : 'Возможно, страница переехала или была удалена. Откройте документацию или вернитесь на главную.'}
      </p>
      <div className="cw-hero-actions">
        <Link className="cw-btn cw-btn-primary" href={`/${isEn ? 'en' : 'ru'}/docs`}>
          {copy.nav.docs}
        </Link>
        <Link className="cw-btn" href={isEn ? '/en' : '/ru'}>
          {isEn ? 'Home' : 'На главную'}
        </Link>
      </div>
    </div>
  );
}
