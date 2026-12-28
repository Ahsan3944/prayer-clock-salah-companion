import {
  buildJsonLdGraph,
  buildPublicPath,
  DEFAULT_PUBLIC_ORIGIN,
  FEATURED_SEO_CITIES,
  FEATURED_SEO_SURAHS,
  getAllIndexablePaths,
  getPageMetadata,
  LANG_NATIVE_LABELS,
  ParsedPublicPath,
  ResolvedPageMetadata,
  resolvePublicOrigin,
  SEO_LANGUAGES,
  SEO_LASTMOD_DATE,
  SEO_OG_IMAGE_HEIGHT,
  SEO_OG_IMAGE_PATH,
  SEO_OG_IMAGE_WIDTH,
  SEO_SITE_NAME,
} from './seo-config';
import { ABOUT_CONTENT } from '../data/about-content';
import { FAQ_ITEMS } from '../data/faq-content';
import { getSurahMeta } from '../data/surahs-meta';
import { DUA_CATEGORIES } from '../data/dua-categories';
import { calculateLocalPrayerTimes, CALCULATION_METHODS } from '../services/astronomical-engine';
import { getQiblaInfo } from '../services/qibla';
import { getNowInTimezone, getTimezoneOffsetHours } from '../services/prayer-service';
import { SupportedLanguage } from '../types';

function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeJsonForScript(obj: unknown): string {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

/**
 * Rewrites relative `./` asset URLs emitted by Vite (`base: './'`) to root-absolute `/`
 * when serving nested clean URLs such as `/en/about` or `/bn/quran/al-fatihah`.
 */
export function rewriteRelativeAssetsToRoot(html: string): string {
  return html
    .replace(/(href|src)="\.\/([^"]+)"/g, '$1="/$2"')
    .replace(/'\.\/sw\.js'/g, "'/sw.js'");
}

function renderHeaderLinks(meta: ResolvedPageMetadata): string {
  const navLinks = meta.internalLinks
    .map((l) => `<a href="${esc(l.href)}" style="margin-inline-end:12px;color:#065f46;text-decoration:none;font-size:14px;">${esc(l.label)}</a>`)
    .join('');
  const langLinks = SEO_LANGUAGES.map((l) => {
    const href = buildPublicPath(l, meta.slug);
    return `<a href="${esc(href)}" hreflang="${l}" style="margin-inline-end:10px;font-size:13px;color:#334155;">${esc(LANG_NATIVE_LABELS[l])}</a>`;
  }).join('');
  return `
    <header style="padding:14px 16px;border-bottom:1px solid #e2e8f0;background:#ffffff;">
      <div style="max-width:896px;margin:0 auto;">
        <div style="font-weight:700;color:#065f46;margin-bottom:8px;">${esc(SEO_SITE_NAME)}</div>
        <nav aria-label="Primary">${navLinks}</nav>
        <div style="margin-top:8px;" aria-label="Languages">${langLinks}</div>
      </div>
    </header>
  `;
}

function renderCityScheduleSection(meta: ResolvedPageMetadata): string {
  if (!meta.cityDef) return '';
  const { city, names, countries } = meta.cityDef;
  const now = new Date();
  const cityLocalNow = getNowInTimezone(city.timezone, now);
  const offsetHours = getTimezoneOffsetHours(city.timezone, now);
  const times = calculateLocalPrayerTimes(
    cityLocalNow,
    city.latitude,
    city.longitude,
    offsetHours,
    city.recommendedMethodId,
    'standard',
    'angle_based'
  );
  const qibla = getQiblaInfo(city.latitude, city.longitude);
  const methodName = CALCULATION_METHODS[city.recommendedMethodId]?.name || 'MWL';
  const dateLabel = new Intl.DateTimeFormat('en-CA', {
    timeZone: city.timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);

  return `
    <section style="margin-top:20px;padding:16px;border:1px solid #cbd5e1;border-radius:12px;background:#f8fafc;">
      <h2 style="font-size:18px;margin:0 0 8px 0;">${esc(names[meta.lang])}, ${esc(countries[meta.lang])} — ${esc(dateLabel)}</h2>
      <p style="margin:0 0 12px 0;font-size:13px;color:#475569;">${esc(city.timezone)} · ${esc(methodName)} · Qibla ${qibla.bearing}° ${esc(qibla.cardinal)}</p>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        <tbody>
          <tr><th style="text-align:start;padding:6px 0;">Fajr</th><td style="text-align:end;padding:6px 0;font-family:monospace;">${esc(times.Fajr)}</td></tr>
          <tr><th style="text-align:start;padding:6px 0;">Sunrise</th><td style="text-align:end;padding:6px 0;font-family:monospace;">${esc(times.Sunrise)}</td></tr>
          <tr><th style="text-align:start;padding:6px 0;">Dhuhr</th><td style="text-align:end;padding:6px 0;font-family:monospace;">${esc(times.Dhuhr)}</td></tr>
          <tr><th style="text-align:start;padding:6px 0;">Asr</th><td style="text-align:end;padding:6px 0;font-family:monospace;">${esc(times.Asr)}</td></tr>
          <tr><th style="text-align:start;padding:6px 0;">Maghrib</th><td style="text-align:end;padding:6px 0;font-family:monospace;">${esc(times.Maghrib)}</td></tr>
          <tr><th style="text-align:start;padding:6px 0;">Isha</th><td style="text-align:end;padding:6px 0;font-family:monospace;">${esc(times.Isha)}</td></tr>
        </tbody>
      </table>
      <p style="margin:12px 0 0 0;font-size:12px;color:#64748b;">Calculated locally using astronomical solar angles. Always verify Jamaat times with your local mosque.</p>
    </section>
  `;
}

function renderContextualBody(meta: ResolvedPageMetadata): string {
  const sections: string[] = [];

  if (meta.slug === 'about') {
    const about = ABOUT_CONTENT[meta.lang] || ABOUT_CONTENT.en;
    sections.push(`<p style="font-size:15px;line-height:1.7;">${esc(about.intro)}</p>`);
    for (const s of about.sections) {
      const paras = s.paragraphs.map((p) => `<p style="font-size:14px;line-height:1.7;margin:6px 0;">${esc(p)}</p>`).join('');
      sections.push(`<section id="${esc(s.id)}" style="margin-top:18px;"><h2 style="font-size:17px;margin:0 0 6px 0;">${esc(s.heading)}</h2>${paras}</section>`);
    }
  } else if (meta.slug === 'faq') {
    for (const q of FAQ_ITEMS) {
      sections.push(
        `<section id="${esc(q.id)}" style="margin-top:14px;padding-bottom:10px;border-bottom:1px solid #e2e8f0;"><h2 style="font-size:16px;margin:0 0 4px 0;">${esc(q.question[meta.lang] || q.question.en)}</h2><p style="font-size:14px;line-height:1.65;margin:0;">${esc(q.answer[meta.lang] || q.answer.en)}</p></section>`
      );
    }
  } else if (meta.slug === 'prayer-times' || meta.cityDef) {
    if (meta.cityDef) {
      sections.push(renderCityScheduleSection(meta));
    }
    const cityLinks = FEATURED_SEO_CITIES.map(
      (c) => `<li><a href="${esc(buildPublicPath(meta.lang, `prayer-times/${c.slug}`))}">${esc(c.names[meta.lang])}, ${esc(c.countries[meta.lang])}</a></li>`
    ).join('');
    sections.push(`<section style="margin-top:18px;"><h2 style="font-size:17px;">City Prayer Times</h2><ul style="line-height:1.8;">${cityLinks}</ul></section>`);
  } else if (meta.slug === 'quran' || meta.surahNumber) {
    if (meta.surahNumber) {
      const sm = getSurahMeta(meta.surahNumber);
      if (sm) {
        sections.push(
          `<section style="margin-top:16px;padding:16px;border:1px solid #cbd5e1;border-radius:12px;"><p lang="ar" dir="rtl" style="font-size:28px;margin:0;">${esc(sm.nameAr)}</p><p style="font-size:14px;margin:8px 0 0 0;">${esc(sm.nameEn)} · ${sm.ayahs} Ayahs · Juz ${sm.juzStart} · ${esc(sm.revelation)}</p></section>`
        );
      }
    }
    const surahLinks = FEATURED_SEO_SURAHS.map((s) => {
      const sm = getSurahMeta(s.number);
      const label = sm ? `${sm.number}. ${meta.lang === 'bn' ? sm.nameBn : meta.lang === 'ar' ? sm.nameAr : sm.nameEn}` : `Surah ${s.number}`;
      return `<li><a href="${esc(buildPublicPath(meta.lang, `quran/${s.slug}`))}">${esc(label)}</a></li>`;
    }).join('');
    sections.push(`<section style="margin-top:18px;"><h2 style="font-size:17px;">Featured Surahs</h2><ul style="line-height:1.8;">${surahLinks}</ul></section>`);
  } else if (meta.slug === 'duas' || meta.slug === 'duas/morning' || meta.slug === 'duas/evening') {
    const catLinks = DUA_CATEGORIES.map((c) => `<li>${esc(c.title[meta.lang] || c.title.en)}</li>`).join('');
    sections.push(
      `<section style="margin-top:18px;"><p><a href="${esc(buildPublicPath(meta.lang, 'duas/morning'))}">Morning Adhkar</a> · <a href="${esc(buildPublicPath(meta.lang, 'duas/evening'))}">Evening Adhkar</a> · <a href="${esc(buildPublicPath(meta.lang, 'learn'))}">15 Lessons</a></p><ul style="line-height:1.7;">${catLinks}</ul></section>`
    );
  } else {
    const cityLinks = FEATURED_SEO_CITIES.map(
      (c) => `<a href="${esc(buildPublicPath(meta.lang, `prayer-times/${c.slug}`))}" style="margin-inline-end:10px;">${esc(c.names[meta.lang])}</a>`
    ).join('');
    const surahLinks = FEATURED_SEO_SURAHS.slice(0, 6)
      .map((s) => {
        const sm = getSurahMeta(s.number);
        const label = sm ? (meta.lang === 'bn' ? sm.nameBn : meta.lang === 'ar' ? sm.nameAr : sm.nameEn) : s.slug;
        return `<a href="${esc(buildPublicPath(meta.lang, `quran/${s.slug}`))}" style="margin-inline-end:10px;">${esc(label)}</a>`;
      })
      .join('');
    sections.push(
      `<section style="margin-top:18px;font-size:14px;line-height:1.8;"><div>${cityLinks}</div><div style="margin-top:6px;">${surahLinks}</div></section>`
    );
  }

  return sections.join('\n');
}

export interface InjectSeoOptions {
  templateHtml: string;
  parsed: ParsedPublicPath;
  publicOrigin: string;
  isPreviewOrDev: boolean;
  googleVerification?: string;
  bingVerification?: string;
}

export function injectSeoIntoHtml(options: InjectSeoOptions): string {
  const origin = resolvePublicOrigin(options.publicOrigin || DEFAULT_PUBLIC_ORIGIN);
  const meta = getPageMetadata(options.parsed.lang, options.parsed.slug, origin);
  const jsonLd = buildJsonLdGraph(meta, origin);
  const ogImageUrl = `${origin}${SEO_OG_IMAGE_PATH}`;
  const robotsContent = options.isPreviewOrDev ? 'noindex, nofollow' : 'index, follow';

  const hreflangTags = meta.alternates
    .map((a) => `    <link rel="alternate" hreflang="${esc(a.hreflang)}" href="${esc(a.href)}" />`)
    .join('\n');

  const verificationTags = [
    options.googleVerification?.trim()
      ? `    <meta name="google-site-verification" content="${esc(options.googleVerification.trim())}" />`
      : '',
    options.bingVerification?.trim()
      ? `    <meta name="msvalidate.01" content="${esc(options.bingVerification.trim())}" />`
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  const headBlock = [
    `    <title>${esc(meta.title)}</title>`,
    `    <meta name="description" content="${esc(meta.description)}" />`,
    `    <meta name="robots" content="${robotsContent}" />`,
    `    <link rel="canonical" href="${esc(meta.canonicalUrl)}" />`,
    hreflangTags,
    `    <meta property="og:title" content="${esc(meta.title)}" />`,
    `    <meta property="og:description" content="${esc(meta.description)}" />`,
    `    <meta property="og:type" content="website" />`,
    `    <meta property="og:url" content="${esc(meta.ogUrl)}" />`,
    `    <meta property="og:site_name" content="${esc(SEO_SITE_NAME)}" />`,
    `    <meta property="og:locale" content="${esc(meta.ogLocale)}" />`,
    `    <meta property="og:image" content="${esc(ogImageUrl)}" />`,
    `    <meta property="og:image:width" content="${SEO_OG_IMAGE_WIDTH}" />`,
    `    <meta property="og:image:height" content="${SEO_OG_IMAGE_HEIGHT}" />`,
    `    <meta property="og:image:alt" content="${esc(SEO_SITE_NAME)}" />`,
    `    <meta name="twitter:card" content="summary_large_image" />`,
    `    <meta name="twitter:title" content="${esc(meta.title)}" />`,
    `    <meta name="twitter:description" content="${esc(meta.description)}" />`,
    `    <meta name="twitter:image" content="${esc(ogImageUrl)}" />`,
    verificationTags,
    `    <script type="application/ld+json">${escapeJsonForScript(jsonLd)}</script>`,
  ]
    .filter(Boolean)
    .join('\n');

  let html = rewriteRelativeAssetsToRoot(options.templateHtml);

  // Set exact html lang & dir attributes
  html = html.replace(/<html[^>]*>/i, `<html lang="${meta.lang}" dir="${meta.dir}">`);

  // Strip old title/description/OG/Twitter tags we are replacing
  html = html
    .replace(/\s*<title>[\s\S]*?<\/title>/i, '')
    .replace(/\s*<meta\s+name="description"[^>]*>/i, '')
    .replace(/\s*<meta\s+name="robots"[^>]*>/i, '')
    .replace(/\s*<link\s+rel="canonical"[^>]*>/i, '')
    .replace(/\s*<meta\s+property="og:[^"]+"[^>]*>/gi, '')
    .replace(/\s*<meta\s+name="twitter:[^"]+"[^>]*>/gi, '')
    .replace(/\s*<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/gi, '');

  html = html.replace(/<\/head>/i, `${headBlock}\n  </head>`);

  const ssrBody = `
    <div id="root">
      ${renderHeaderLinks(meta)}
      <main style="max-width:896px;margin:0 auto;padding:24px 16px;font-family:'Plus Jakarta Sans',system-ui,sans-serif;color:#0f172a;">
        <h1 style="font-size:26px;font-weight:700;margin:0 0 10px 0;">${esc(meta.h1)}</h1>
        <p style="font-size:15px;line-height:1.7;color:#334155;margin:0;">${esc(meta.lead)}</p>
        ${renderContextualBody(meta)}
      </main>
    </div>`;

  html = html.replace(/<div\s+id="root"\s*><\/div>/i, ssrBody.trim());
  return html;
}

export function renderNotFoundHtml(pathname: string, publicOrigin: string): string {
  const origin = resolvePublicOrigin(publicOrigin || DEFAULT_PUBLIC_ORIGIN);
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Page Not Found (404) | ${esc(SEO_SITE_NAME)}</title>
    <meta name="robots" content="noindex, nofollow" />
    <link rel="icon" type="image/svg+xml" href="/icon.svg" />
  </head>
  <body style="font-family:system-ui,sans-serif;background:#f8fafc;color:#0f172a;padding:48px 16px;text-align:center;">
    <main style="max-width:520px;margin:0 auto;background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:32px;">
      <h1 style="font-size:28px;margin:0 0 8px 0;color:#065f46;">404</h1>
      <p style="margin:0 0 20px 0;color:#475569;">The page <code>${esc(pathname)}</code> could not be found on ${esc(SEO_SITE_NAME)}.</p>
      <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
        <a href="${esc(origin)}/en/" style="padding:10px 18px;border-radius:10px;background:#047857;color:#fff;text-decoration:none;font-weight:600;">Go Home</a>
        <a href="/en/about" style="padding:10px 18px;border-radius:10px;background:#f1f5f9;color:#0f172a;text-decoration:none;font-weight:600;">About</a>
        <a href="/en/faq" style="padding:10px 18px;border-radius:10px;background:#f1f5f9;color:#0f172a;text-decoration:none;font-weight:600;">FAQ</a>
      </div>
    </main>
  </body>
</html>`;
}

export function generateSitemapXml(publicOrigin: string): string {
  const origin = resolvePublicOrigin(publicOrigin || DEFAULT_PUBLIC_ORIGIN);
  const paths = getAllIndexablePaths();

  const entries = paths.map((p) => {
    const parsed = p.replace(/^\/(en|bn|hi|ur|ar)\/?/, '');
    const alternates = [
      ...SEO_LANGUAGES.map(
        (l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${esc(`${origin}${buildPublicPath(l, parsed)}`)}" />`
      ),
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${esc(`${origin}${buildPublicPath('en', parsed)}`)}" />`,
    ].join('\n');

    return [
      '  <url>',
      `    <loc>${esc(`${origin}${p}`)}</loc>`,
      `    <lastmod>${SEO_LASTMOD_DATE}</lastmod>`,
      alternates,
      '  </url>',
    ].join('\n');
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n');
}

export function generateRobotsTxt(publicOrigin: string, isPreviewOrDev: boolean): string {
  const origin = resolvePublicOrigin(publicOrigin || DEFAULT_PUBLIC_ORIGIN);
  if (isPreviewOrDev) {
    return ['User-agent: *', 'Disallow: /', ''].join('\n');
  }
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    '',
    `Sitemap: ${origin}/sitemap.xml`,
    '',
  ].join('\n');
}
