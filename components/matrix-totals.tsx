'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { featureMatrix } from '@/lib/feature-matrix';

export function MatrixTotals() {
  const pathname = usePathname();
  const isEn = pathname?.startsWith('/en') ?? false;
  const totals = featureMatrix.totals;

  if (isEn) {
    return (
      <p>
        Feature matrix: <strong>{totals.ready}</strong> mechanics ready, <strong>{totals.partial}</strong>{' '}
        partial, <strong>{totals.missing}</strong> not started
        {totals.unknown > 0 ? (
          <>
            , <strong>{totals.unknown}</strong> unknown
          </>
        ) : null}
        . Line-by-line status is on the{' '}
        <Link href="/en/docs/feature-matrix">feature matrix page</Link>.
      </p>
    );
  }

  return (
    <p>
      В фич-матрице: <strong>{totals.ready}</strong> механик готово, <strong>{totals.partial}</strong>{' '}
      частично, <strong>{totals.missing}</strong> не начато
      {totals.unknown > 0 ? (
        <>
          , <strong>{totals.unknown}</strong> с нераспознанным статусом
        </>
      ) : null}
      . Построчные статусы — на{' '}
      <Link href="/ru/docs/feature-matrix">странице фич-матрицы</Link>.
    </p>
  );
}
