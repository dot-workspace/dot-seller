import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/meesho-label-cropper',
          '/meesho-6-labels-on-a4',
          '/meesho-courier-label-sorter',
          '/merge-meesho-label-pdf',
          '/meesho-profit-calculator',
        ],
        disallow: ['/admin', '/api/'],
      },
    ],
    sitemap: 'https://dot-seller.vercel.app/sitemap.xml',
  };
}
