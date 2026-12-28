import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildJsonLdGraph,
  DEFAULT_PUBLIC_ORIGIN,
  FEATURED_SEO_CITIES,
  FEATURED_SEO_SURAHS,
  getAllIndexablePaths,
  getAllIndexableSlugs,
  getPageMetadata,
  isPreviewOrLocalHostname,
  parsePublicPath,
  resolvePublicOrigin,
  SEO_LANGUAGES,
  SEO_OG_IMAGE_HEIGHT,
  SEO_OG_IMAGE_WIDTH,
} from '../seo/seo-config';
import {
  generateRobotsTxt,
  generateSitemapXml,
  injectSeoIntoHtml,
  renderNotFoundHtml,
  rewriteRelativeAssetsToRoot,
} from '../seo/seo-renderer';
import { ABOUT_CONTENT } from '../data/about-content';
import { FAQ_CATEGORIES, FAQ_ITEMS } from '../data/faq-content';
import { parseHashRoute } from '../hooks/useHashRoute';

const ROOT_DIR = process.cwd();

describe('SEO Configuration & Origin Guard', () => {
  it('defines 5 languages and 34 slugs totaling 170 unique indexable URLs', () => {
    const slugs = getAllIndexableSlugs();
    const paths = getAllIndexablePaths();

    expect(SEO_LANGUAGES).toEqual(['en', 'bn', 'hi', 'ur', 'ar']);
    expect(FEATURED_SEO_SURAHS.length).toBe(12);
    expect(FEATURED_SEO_CITIES.length).toBe(7);
    expect(slugs.length).toBe(34);
    expect(paths.length).toBe(170);
    expect(new Set(paths).size).toBe(170);
  });

  it('rejects localhost, preview, and Cloud Run hostnames from canonical origin', () => {
    expect(isPreviewOrLocalHostname('localhost')).toBe(true);
    expect(isPreviewOrLocalHostname('127.0.0.1')).toBe(true);
    expect(isPreviewOrLocalHostname('ais-dev-abc123.us-west2.run.app')).toBe(true);
    expect(isPreviewOrLocalHostname('ais-pre-xyz789.run.app')).toBe(true);
    expect(isPreviewOrLocalHostname('my-service.local')).toBe(true);
    expect(isPreviewOrLocalHostname('prayer-clock-salah-companion.ai.studio')).toBe(false);

    expect(resolvePublicOrigin('http://localhost:3000')).toBe(DEFAULT_PUBLIC_ORIGIN);
    expect(resolvePublicOrigin('https://ais-dev-123.run.app')).toBe(DEFAULT_PUBLIC_ORIGIN);
    expect(resolvePublicOrigin('https://custom.example.org/')).toBe('https://custom.example.org');
    expect(resolvePublicOrigin('not-a-url')).toBe(DEFAULT_PUBLIC_ORIGIN);
  });

  it('generates unique titles and descriptions across all 170 indexable URLs', () => {
    for (const lang of SEO_LANGUAGES) {
      const titles = new Set<string>();
      const descriptions = new Set<string>();

      for (const slug of getAllIndexableSlugs()) {
        const meta = getPageMetadata(lang, slug, DEFAULT_PUBLIC_ORIGIN);
        expect(meta.title.trim().length).toBeGreaterThan(10);
        expect(meta.description.trim().length).toBeGreaterThan(40);
        expect(meta.canonicalUrl.startsWith(DEFAULT_PUBLIC_ORIGIN)).toBe(true);
        expect(meta.canonicalUrl).not.toContain('#');
        expect(meta.canonicalUrl).not.toContain('localhost');
        expect(meta.canonicalUrl).not.toContain('run.app');
        expect(titles.has(meta.title), `Duplicate title for ${lang}/${slug}: ${meta.title}`).toBe(false);
        expect(
          descriptions.has(meta.description),
          `Duplicate description for ${lang}/${slug}: ${meta.description}`
        ).toBe(false);
        titles.add(meta.title);
        descriptions.add(meta.description);
      }
    }
  });

  it('emits reciprocal hreflang alternates across all 5 languages plus x-default', () => {
    for (const slug of getAllIndexableSlugs()) {
      for (const lang of SEO_LANGUAGES) {
        const meta = getPageMetadata(lang, slug, DEFAULT_PUBLIC_ORIGIN);
        const map = new Map(meta.alternates.map((a) => [a.hreflang, a.href]));

        expect(meta.alternates.length).toBe(6);
        for (const other of SEO_LANGUAGES) {
          const otherMeta = getPageMetadata(other, slug, DEFAULT_PUBLIC_ORIGIN);
          expect(map.get(other)).toBe(otherMeta.canonicalUrl);
        }
        expect(map.get('x-default')).toBe(getPageMetadata('en', slug, DEFAULT_PUBLIC_ORIGIN).canonicalUrl);
      }
    }
  });

  it('builds valid JSON-LD without fabricated ratings, reviews, SearchAction, or FAQPage schema', () => {
    const sampleRoutes: Array<[typeof SEO_LANGUAGES[number], string]> = [
      ['en', ''],
      ['bn', 'about'],
      ['hi', 'faq'],
      ['ur', 'quran/al-fatihah'],
      ['ar', 'prayer-times/makkah'],
    ];

    for (const [lang, slug] of sampleRoutes) {
      const meta = getPageMetadata(lang, slug, DEFAULT_PUBLIC_ORIGIN);
      const graphObj = buildJsonLdGraph(meta, DEFAULT_PUBLIC_ORIGIN);
      const serialized = JSON.stringify(graphObj);
      const parsed = JSON.parse(serialized) as { '@graph': Array<Record<string, unknown>> };

      expect(Array.isArray(parsed['@graph'])).toBe(true);
      expect(parsed['@graph'].some((node) => node['@type'] === 'WebSite')).toBe(true);
      expect(parsed['@graph'].some((node) => node['@type'] === 'WebApplication')).toBe(true);
      expect(serialized).toContain('"price":"0"');
      expect(serialized).not.toContain('aggregateRating');
      expect(serialized).not.toContain('reviewCount');
      expect(serialized).not.toContain('SearchAction');
      expect(serialized).not.toContain('FAQPage');
      expect(serialized).not.toContain('potentialAction');
    }
  });
});

describe('Clean URL Parsing & Legacy Hash Compatibility', () => {
  it('parses clean localized routes, featured Surahs, numeric Surahs, and 7 cities', () => {
    expect(parsePublicPath('/en/')).toMatchObject({ lang: 'en', slug: '', route: 'home' });
    expect(parsePublicPath('/bn/about')).toMatchObject({ lang: 'bn', slug: 'about', route: 'about' });
    expect(parsePublicPath('/hi/faq')).toMatchObject({ lang: 'hi', slug: 'faq', route: 'faq' });
    expect(parsePublicPath('/ar/prayer-times/makkah')).toMatchObject({
      lang: 'ar',
      slug: 'prayer-times/makkah',
      route: 'home',
      cityDef: { id: 'makkah' },
    });
    expect(parsePublicPath('/en/quran/al-fatihah')).toMatchObject({
      lang: 'en',
      slug: 'quran/al-fatihah',
      route: 'quran',
      param: '1',
    });
    expect(parsePublicPath('/ur/quran/36')).toMatchObject({
      lang: 'ur',
      route: 'quran',
      param: '36',
    });
    expect(parsePublicPath('/bn/duas')).toMatchObject({ lang: 'bn', route: 'dua' });
    expect(parsePublicPath('/en/learn')).toMatchObject({ lang: 'en', route: 'dua', param: 'learn' });
    expect(parsePublicPath('/en/tasbih')).toMatchObject({ lang: 'en', route: 'dua', param: 'tasbih' });
    expect(parsePublicPath('/en/qibla')).toMatchObject({ lang: 'en', route: 'home', openQiblaModal: true });
    expect(parsePublicPath('/en/islamic-calendar')).toMatchObject({ lang: 'en', route: 'calendar' });
  });

  it('returns null for unknown routes so server returns genuine HTTP 404', () => {
    expect(parsePublicPath('/this-does-not-exist')).toBeNull();
    expect(parsePublicPath('/en/nonexistent-page')).toBeNull();
    expect(parsePublicPath('/xx/about')).toBeNull();
    expect(parsePublicPath('/en/prayer-times/atlantis')).toBeNull();
    expect(parsePublicPath('/en/quran/999')).toBeNull();
  });

  it('keeps legacy hash routes working identically', () => {
    expect(parseHashRoute('#/home')).toEqual({ route: 'home', param: undefined });
    expect(parseHashRoute('#/quran/1')).toEqual({ route: 'quran', param: '1' });
    expect(parseHashRoute('#/dua/saved')).toEqual({ route: 'dua', param: 'saved' });
    expect(parseHashRoute('#/about')).toEqual({ route: 'about', param: undefined });
    expect(parseHashRoute('#/faq')).toEqual({ route: 'faq', param: undefined });
  });
});

describe('SSR HTML Injection, Sitemap, Robots & Assets', () => {
  const sampleTemplate = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf-8');

  it('rewrites relative ./ asset paths to root-absolute for nested clean URLs', () => {
    const rewritten = rewriteRelativeAssetsToRoot(
      '<script src="./assets/index.js"></script><link href="./icon.svg" /><link href="./manifest.json" />'
    );
    expect(rewritten).toContain('src="/assets/index.js"');
    expect(rewritten).toContain('href="/icon.svg"');
    expect(rewritten).toContain('href="/manifest.json"');
  });

  it('injects RTL dir, localized title, canonical, JSON-LD, and SSR prayer times for Arabic Makkah', () => {
    const parsed = parsePublicPath('/ar/prayer-times/makkah')!;
    const html = injectSeoIntoHtml({
      templateHtml: sampleTemplate,
      parsed,
      publicOrigin: DEFAULT_PUBLIC_ORIGIN,
      isPreviewOrDev: false,
    });

    expect(html).toContain('<html lang="ar" dir="rtl"');
    expect(html).toContain('<meta name="robots" content="index, follow"');
    expect(html).toContain(`href="${DEFAULT_PUBLIC_ORIGIN}/ar/prayer-times/makkah"`);
    expect(html).toContain('application/ld+json');
    expect(html).toContain('<h1');
    expect(html).toContain('مكة');
    expect(html).not.toContain('ais-dev-');
    expect(html).not.toContain('GEMINI_API_KEY');
    expect(html).not.toContain('REPORT_EMAIL_API_KEY');
  });

  it('enforces noindex, nofollow on dev/preview environments and injects optional verification tokens only when supplied', () => {
    const parsed = parsePublicPath('/en/about')!;
    const previewHtml = injectSeoIntoHtml({
      templateHtml: sampleTemplate,
      parsed,
      publicOrigin: DEFAULT_PUBLIC_ORIGIN,
      isPreviewOrDev: true,
    });
    expect(previewHtml).toContain('<meta name="robots" content="noindex, nofollow"');
    expect(previewHtml).not.toContain('google-site-verification');
    expect(previewHtml).not.toContain('msvalidate.01');

    const verifiedHtml = injectSeoIntoHtml({
      templateHtml: sampleTemplate,
      parsed,
      publicOrigin: DEFAULT_PUBLIC_ORIGIN,
      isPreviewOrDev: false,
      googleVerification: 'test-google-token',
      bingVerification: 'test-bing-token',
    });
    expect(verifiedHtml).toContain('name="google-site-verification" content="test-google-token"');
    expect(verifiedHtml).toContain('name="msvalidate.01" content="test-bing-token"');
  });

  it('renders genuine noindex 404 HTML for unknown paths', () => {
    const html = renderNotFoundHtml('/en/unknown-page', DEFAULT_PUBLIC_ORIGIN);
    expect(html).toContain('noindex, nofollow');
    expect(html).toContain('404');
    expect(html).toContain(`href="${DEFAULT_PUBLIC_ORIGIN}/en/"`);
    expect(html).toContain('href="/en/about"');
    expect(html).toContain('href="/en/faq"');
  });

  it('generates valid sitemap.xml with 170 URLs and clean robots.txt for dev vs prod', () => {
    const sitemap = generateSitemapXml(DEFAULT_PUBLIC_ORIGIN);
    const urlMatches = sitemap.match(/<url>/g) || [];
    expect(urlMatches.length).toBe(170);
    expect(sitemap).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(sitemap).toContain('xmlns:xhtml="http://www.w3.org/1999/xhtml"');
    expect(sitemap).not.toContain('localhost');
    expect(sitemap).not.toContain('run.app');
    expect(sitemap).not.toContain('#');

    const devRobots = generateRobotsTxt(DEFAULT_PUBLIC_ORIGIN, true);
    expect(devRobots).toContain('Disallow: /');
    expect(devRobots).not.toContain('Allow: /');

    const prodRobots = generateRobotsTxt(DEFAULT_PUBLIC_ORIGIN, false);
    expect(prodRobots).toContain('Allow: /');
    expect(prodRobots).toContain('Disallow: /api/');
    expect(prodRobots).toContain(`Sitemap: ${DEFAULT_PUBLIC_ORIGIN}/sitemap.xml`);
  });

  it('keeps public/robots.txt, public/sitemap.xml, and public/og-image.jpg present and valid', () => {
    const robotsPath = path.join(ROOT_DIR, 'public/robots.txt');
    const sitemapPath = path.join(ROOT_DIR, 'public/sitemap.xml');
    const ogPath = path.join(ROOT_DIR, 'public/og-image.jpg');

    expect(fs.existsSync(robotsPath)).toBe(true);
    expect(fs.existsSync(sitemapPath)).toBe(true);
    expect(fs.existsSync(ogPath)).toBe(true);

    const staticSitemap = fs.readFileSync(sitemapPath, 'utf-8');
    expect((staticSitemap.match(/<url>/g) || []).length).toBe(170);
    expect(SEO_OG_IMAGE_WIDTH).toBe(1376);
    expect(SEO_OG_IMAGE_HEIGHT).toBe(768);
    expect(fs.statSync(ogPath).size).toBeGreaterThan(10000);
  });
});

describe('About (18 Sections) & FAQ (35 Questions) Content Integrity', () => {
  it('provides 18 localized About sections in all 5 languages', () => {
    for (const lang of SEO_LANGUAGES) {
      expect(ABOUT_CONTENT[lang].sections.length).toBe(18);
      for (const sec of ABOUT_CONTENT[lang].sections) {
        expect(sec.id.trim().length).toBeGreaterThan(0);
        expect(sec.heading.trim().length).toBeGreaterThan(3);
        expect(sec.paragraphs.length).toBeGreaterThan(0);
      }
    }
  });

  it('provides 35 localized FAQ items across 6 categories with unique IDs', () => {
    expect(FAQ_CATEGORIES.length).toBe(6);
    expect(FAQ_ITEMS.length).toBe(35);

    const ids = new Set<string>();
    const validCategories = new Set(FAQ_CATEGORIES.map((c) => c.id));

    for (const item of FAQ_ITEMS) {
      expect(ids.has(item.id), `Duplicate FAQ ID: ${item.id}`).toBe(false);
      ids.add(item.id);
      expect(validCategories.has(item.category)).toBe(true);
      for (const lang of SEO_LANGUAGES) {
        expect(item.question[lang].trim().length).toBeGreaterThan(5);
        expect(item.answer[lang].trim().length).toBeGreaterThan(15);
      }
    }
  });
});
