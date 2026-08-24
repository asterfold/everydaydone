import type { MetadataRoute } from 'next';
import { SITE_URL } from './site-config';
import { toolDetails } from './tool-details';

export default function sitemap(): MetadataRoute.Sitemap {
  const tools: MetadataRoute.Sitemap = Object.keys(toolDetails).map((slug) => ({
    url: `${SITE_URL}/tools/${slug}`,
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  return [
    {
      url: SITE_URL,
      changeFrequency: 'weekly',
      priority: 1,
    },
    ...tools,
  ];
}
