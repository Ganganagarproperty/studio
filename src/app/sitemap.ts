import type { MetadataRoute } from 'next';

const BASE = 'https://www.ganganagarproperty.com';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const routes: Array<[string, number, MetadataRoute.Sitemap[number]['changeFrequency']]> = [
    ['/', 1, 'daily'],
    ['/listings', 0.9, 'daily'],
    ['/upload', 0.8, 'weekly'],
    ['/requirements', 0.8, 'weekly'],
    ['/notifications', 0.7, 'daily'],
    ['/news', 0.8, 'daily'],
    ['/map', 0.6, 'weekly'],
    ['/terms-and-conditions', 0.3, 'yearly'],
  ];
  return routes.map(([path, priority, changeFrequency]) => ({
    url: `${BASE}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  }));
}
