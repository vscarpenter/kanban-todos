import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import robots from '@/app/robots';
import { SITE_URL, serializeJsonLd, webApplicationJsonLd } from '@/lib/seo';

describe('sitemap', () => {
  it('lists every public page as an absolute URL with a trailing slash', () => {
    const urls = sitemap().map((entry) => entry.url);

    expect(urls).toEqual([
      `${SITE_URL}/`,
      `${SITE_URL}/about/`,
      `${SITE_URL}/install/`,
      `${SITE_URL}/privacy/`,
      `${SITE_URL}/terms/`,
    ]);
  });
});

describe('robots', () => {
  it('allows all crawlers and points them at the sitemap', () => {
    const result = robots();

    expect(result.rules).toEqual({ userAgent: '*', allow: '/' });
    expect(result.sitemap).toBe(`${SITE_URL}/sitemap.xml`);
  });
});

describe('structured data', () => {
  it('describes Cascade as a free WebApplication at the site URL', () => {
    expect(webApplicationJsonLd).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'Cascade',
      url: `${SITE_URL}/`,
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    });
  });

  it('serializes to JSON that cannot close the script tag early', () => {
    const serialized = serializeJsonLd({ name: '</script><script>alert(1)</script>' });

    expect(serialized).not.toContain('<');
    expect(JSON.parse(serialized)).toEqual({ name: '</script><script>alert(1)</script>' });
  });
});
