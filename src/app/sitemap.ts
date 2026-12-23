import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/site';
import { LEGAL_IS_DRAFT } from '@/features/legal/content';

/** Routes served by this app. Add entries here as pages are migrated. */
const ROUTES = ['/', '/events', '/events/the-fifteen', '/partners', '/about', '/podcast', '/invite'] as const;

/** Listed once their text is approved; until then they are drafts and noindex. */
const LEGAL_ROUTES = LEGAL_IS_DRAFT ? [] : ['/privacy', '/terms'];

export default function sitemap(): MetadataRoute.Sitemap {
  return [...ROUTES, ...LEGAL_ROUTES].map((path) => ({
    url: new URL(path, siteConfig.url).toString(),
    changeFrequency: 'weekly',
    priority: path === '/' ? 1 : 0.7,
  }));
}
