'use client';

import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

const text = {
  ru: 'Нет сети — открыта сохранённая копия страницы.',
  en: 'You are offline — showing a saved copy of the page.',
} as const;

export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return;
    if (!('serviceWorker' in navigator)) return;

    const register = () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    };

    if (document.readyState === 'complete') {
      register();
      return;
    }
    window.addEventListener('load', register, { once: true });
    return () => window.removeEventListener('load', register);
  }, []);

  return null;
}

export function OfflineBanner({ lang }: { lang: 'ru' | 'en' }) {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);

  if (!offline) return null;

  return (
    <div className="cw-offline" role="status" aria-live="polite">
      <WifiOff size={14} aria-hidden="true" />
      <span>{text[lang]}</span>
    </div>
  );
}
