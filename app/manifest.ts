import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'LifeOS — Personal Transformation',
    short_name: 'LifeOS',
    description: 'Your personal health, fitness, nutrition and career companion.',
    start_url: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#f6f8f5',
    theme_color: '#f6f8f5',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
