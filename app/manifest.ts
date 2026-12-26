import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Chunkwake — сервер Minecraft на Rust',
    short_name: 'Chunkwake',
    description:
      'Серверное ядро Minecraft 26.4.1 на Rust с плагинами Paper/Folia через paper-api.jar внутри процесса.',
    start_url: '/ru/',
    scope: '/',
    display: 'standalone',
    background_color: '#181818',
    theme_color: '#181818',
    lang: 'ru',
    categories: ['games', 'developer'],
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
      {
        src: '/icon-maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
    shortcuts: [
      {
        name: 'Документация',
        short_name: 'Документация',
        description: 'Быстрый старт, эксплуатация и разработка плагинов',
        url: '/ru/docs/',
        icons: [{ src: '/icon-192.png', sizes: '192x192' }],
      },
      {
        name: 'Замеры',
        short_name: 'Замеры',
        description: 'A/B p99, лабораторный стенд, память и хранилище',
        url: '/ru/benchmarks/',
        icons: [{ src: '/icon-192.png', sizes: '192x192' }],
      },
      {
        name: 'Загрузка',
        short_name: 'Загрузка',
        description: 'Релизы и контрольные суммы',
        url: '/ru/download/',
        icons: [{ src: '/icon-192.png', sizes: '192x192' }],
      },
    ],
    screenshots: [
      {
        src: '/og-ru.png',
        sizes: '1200x630',
        type: 'image/png',
        form_factor: 'wide',
        label: 'Chunkwake — сервер Minecraft на Rust',
      },
    ],
  };
}
