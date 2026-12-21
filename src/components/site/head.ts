import type { getPublicSite } from '@/lib/cms/public.functions';
import { httpsUrl } from '@/lib/cms/model';

export type PublicSiteData = Awaited<ReturnType<typeof getPublicSite>>;

/** Head tags for a public route; `override` replaces the page-derived title, description or image. */
export function publicHead(data: PublicSiteData | undefined, override: { title?: string; description?: string; image?: string } = {}) {
  const name = data?.settings['site_name'] || 'Le Châtelet';
  const title = override.title ? `${override.title} · ${name}` : data?.page?.meta_title || (data?.page ? `${data.page.title} · ${name}` : data?.settings['meta_title'] || name);
  const description = override.description || data?.page?.meta_description || data?.settings['meta_description'] || data?.settings['tagline'] || 'Chambres d’hôtes et suites au château.';
  const image = httpsUrl(override.image) || httpsUrl(data?.page?.featured_image);
  const favicon = httpsUrl(data?.settings['favicon']);
  return {
    meta: [
      { title },
      { name: 'description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
      ...(image ? [{ property: 'og:image', content: image }, { name: 'twitter:image', content: image }] : []),
      ...(data ? [] : [{ name: 'robots', content: 'noindex' }]),
    ],
    links: favicon ? [{ rel: 'icon', href: favicon }] : [],
  };
}
