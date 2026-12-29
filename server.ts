import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

interface SeoModule {
  isPreviewOrLocalHostname: (hostname: string) => boolean;
  parsePublicPath: (pathname: string) => ReturnType<any> | null;
  resolvePublicOrigin: (rawOrigin?: string | null) => string;
  generateRobotsTxt: (origin: string, isPreviewOrDev: boolean) => string;
  generateSitemapXml: (origin: string) => string;
  injectSeoIntoHtml: (opts: {
    templateHtml: string;
    parsed: any;
    publicOrigin: string;
    isPreviewOrDev: boolean;
    googleVerification?: string;
    bingVerification?: string;
  }) => string;
  renderNotFoundHtml: (reqPath: string, publicOrigin: string) => string;
}

async function loadSeoModule(baseDir: string, isProd: boolean): Promise<SeoModule> {
  const bundledPath = path.join(baseDir, 'dist', '_server', 'seo-server.mjs');
  if (isProd) {
    if (!fs.existsSync(bundledPath)) {
      throw new Error(`Missing production SEO bundle at ${bundledPath}. Run "npm run build" first.`);
    }
    return (await import(pathToFileURL(bundledPath).href)) as SeoModule;
  }

  // Dev mode under tsx loads live TypeScript source; fall back to built bundle under plain node
  try {
    const devEntry = pathToFileURL(path.join(baseDir, 'src', 'seo', 'server-entry.ts')).href;
    return (await import(devEntry)) as SeoModule;
  } catch (err) {
    if (fs.existsSync(bundledPath)) {
      return (await import(pathToFileURL(bundledPath).href)) as SeoModule;
    }
    throw err;
  }
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Basic in-memory rate limit & idempotency stores (bounded size)
const ipWindows = new Map<string, { count: number; resetAt: number }>();
const seenIdempotencyKeys = new Map<string, number>();

const ALLOWED_CATEGORIES = new Set([
  'prayer_time',
  'qibla',
  'calendar',
  'quran_arabic',
  'quran_translation',
  'hadith_content',
  'hadith_reference',
  'dua_text',
  'audio',
  'download_offline',
  'language_ui',
  'accessibility',
  'other',
]);

function stripCrlf(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const windowMs = 60 * 60 * 1000; // 1 hour
  const maxRequests = 8;
  const entry = ipWindows.get(ip);

  if (!entry || now > entry.resetAt) {
    if (ipWindows.size > 5000) ipWindows.clear();
    ipWindows.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (entry.count >= maxRequests) return false;
  entry.count += 1;
  return true;
}

function pruneIdempotencyKeys(): void {
  const now = Date.now();
  for (const [k, ts] of seenIdempotencyKeys.entries()) {
    if (now - ts > 10 * 60 * 1000) {
      seenIdempotencyKeys.delete(k);
    }
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function extractEmailAddress(raw: string): string {
  const angle = raw.match(/<([^>]+)>/);
  return (angle ? angle[1] : raw).trim();
}

function getReportingConfig(): {
  configured: boolean;
  recipient: string;
  from: string;
  provider: string;
  apiKey: string;
} {
  const recipient = (process.env.REPORT_RECIPIENT_EMAIL || '').trim();
  const from = (process.env.REPORT_FROM_EMAIL || '').trim();
  const provider = (process.env.REPORT_EMAIL_PROVIDER || '').trim().toLowerCase();
  const apiKey = (process.env.REPORT_EMAIL_API_KEY || '').trim();

  const configured = Boolean(
    recipient &&
      from &&
      apiKey &&
      provider === 'resend' &&
      EMAIL_RE.test(extractEmailAddress(recipient)) &&
      EMAIL_RE.test(extractEmailAddress(from))
  );
  return { configured, recipient, from, provider, apiKey };
}

async function sendReportViaProvider(params: {
  recipient: string;
  from: string;
  provider: string;
  apiKey: string;
  subject: string;
  textBody: string;
  htmlBody: string;
  replyTo?: string;
}): Promise<{ ok: boolean; statusCode?: number }> {
  if (params.provider.toLowerCase() === 'resend') {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${params.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: params.from,
        to: [params.recipient],
        subject: params.subject,
        text: params.textBody,
        html: params.htmlBody,
        ...(params.replyTo ? { reply_to: params.replyTo } : {}),
      }),
      signal: AbortSignal.timeout(10000),
    });
    return { ok: resp.ok, statusCode: resp.status };
  }

  return { ok: false, statusCode: 501 };
}

async function startServer() {
  const {
    isPreviewOrLocalHostname,
    parsePublicPath,
    resolvePublicOrigin,
    generateRobotsTxt,
    generateSitemapXml,
    injectSeoIntoHtml,
    renderNotFoundHtml,
  } = await loadSeoModule(__dirname, isProduction);

  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const cfg = getReportingConfig();
    res.json({ ok: true, reportingConfigured: cfg.configured });
  });

  app.post('/api/reports', async (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(ip)) {
      res.status(429).json({ status: 'rate_limited', error: 'Too many reports. Please wait and try again.' });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ status: 'invalid', error: 'Invalid request body.' });
      return;
    }

    const category = typeof body.category === 'string' && ALLOWED_CATEGORIES.has(body.category)
      ? body.category
      : 'other';
    const rawSubject = typeof body.subject === 'string' ? stripCrlf(body.subject).slice(0, 140) : '';
    const description = typeof body.description === 'string' ? body.description.trim().slice(0, 4000) : '';
    const rawEmail = typeof body.contactEmail === 'string' ? stripCrlf(body.contactEmail).slice(0, 160) : '';
    const idempotencyKey =
      typeof body.idempotencyKey === 'string' ? body.idempotencyKey.trim().slice(0, 64) : '';

    if (!description) {
      res.status(400).json({ status: 'invalid', error: 'Description is required.' });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const replyTo = rawEmail && emailRegex.test(rawEmail) ? rawEmail : undefined;

    if (idempotencyKey) {
      pruneIdempotencyKeys();
      if (seenIdempotencyKeys.has(idempotencyKey)) {
        res.json({ status: 'sent', duplicate: true });
        return;
      }
    }

    const cfg = getReportingConfig();

    // Never fake success when server-side email credentials are absent or invalid
    if (!cfg.configured) {
      res.status(503).json({
        status: 'not_configured',
        error: 'Email delivery is not configured on this server.',
      });
      return;
    }

    const { recipient, from, provider, apiKey } = cfg;

    const metadata =
      body.metadata && typeof body.metadata === 'object'
        ? (body.metadata as Record<string, unknown>)
        : {};

    const safeMetaLines = [
      `App Version: ${stripCrlf(String(metadata.appVersion || 'unknown')).slice(0, 32)}`,
      `Language: ${stripCrlf(String(metadata.language || 'unknown')).slice(0, 12)}`,
      `Route: ${stripCrlf(String(metadata.route || 'unknown')).slice(0, 40)}`,
      `Timezone: ${stripCrlf(String(metadata.timezone || 'unknown')).slice(0, 64)}`,
      `Prayer Method: ${stripCrlf(String(metadata.methodName || 'unknown')).slice(0, 80)}`,
      `Asr School: ${stripCrlf(String(metadata.asrSchool || 'unknown')).slice(0, 24)}`,
      metadata.provider ? `Provider: ${stripCrlf(String(metadata.provider)).slice(0, 64)}` : '',
      metadata.contentRef ? `Content Ref: ${stripCrlf(String(metadata.contentRef)).slice(0, 120)}` : '',
    ].filter(Boolean);

    const subject = `[Prayer Clock] [${category}] ${rawSubject || 'User Report'}`.slice(0, 180);
    const textBody = [
      `Category: ${category}`,
      ...safeMetaLines,
      replyTo ? `Reply Email: ${replyTo}` : '',
      '',
      '--- Report ---',
      description,
    ]
      .filter(Boolean)
      .join('\n');

    const htmlBody = `
      <h2>Prayer Clock Report</h2>
      <p><strong>Category:</strong> ${escapeHtml(category)}</p>
      <ul>${safeMetaLines.map((l) => `<li>${escapeHtml(l)}</li>`).join('')}</ul>
      ${replyTo ? `<p><strong>Reply Email:</strong> ${escapeHtml(replyTo)}</p>` : ''}
      <hr />
      <pre style="white-space:pre-wrap;font-family:sans-serif;">${escapeHtml(description)}</pre>
    `;

    try {
      const result = await sendReportViaProvider({
        recipient,
        from,
        provider,
        apiKey,
        subject,
        textBody,
        htmlBody,
        replyTo,
      });

      if (!result.ok) {
        res.status(502).json({
          status: 'error',
          error: 'Report delivery provider rejected the request.',
        });
        return;
      }

      if (idempotencyKey) {
        seenIdempotencyKeys.set(idempotencyKey, Date.now());
      }
      res.json({ status: 'sent' });
    } catch {
      res.status(502).json({ status: 'error', error: 'Unable to reach email delivery provider.' });
    }
  });

  const publicOrigin = resolvePublicOrigin(
    process.env.APP_PUBLIC_ORIGIN || process.env.SITE_ORIGIN || process.env.VITE_PUBLIC_ORIGIN
  );
  const googleVerification = (process.env.GOOGLE_SITE_VERIFICATION || '').trim();
  const bingVerification = (process.env.BING_SITE_VERIFICATION || '').trim();

  const isRequestPreviewOrDev = (req: Request): boolean => {
    if (!isProduction) return true;
    const host = (req.hostname || req.headers.host || '').split(':')[0];
    return isPreviewOrLocalHostname(host);
  };

  // Registered before express.static so dynamic robots.txt and sitemap.xml always take precedence over static fallbacks
  app.get('/robots.txt', (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(generateRobotsTxt(publicOrigin, isRequestPreviewOrDev(req)));
  });

  app.get('/sitemap.xml', (_req: Request, res: Response) => {
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(generateSitemapXml(publicOrigin));
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use('*', async (req: Request, res: Response) => {
      const reqPath = req.originalUrl.split('?')[0];
      if (reqPath.startsWith('/api/') || path.extname(reqPath)) {
        res.status(404).type('text/plain').send('Not Found');
        return;
      }
      const parsed = parsePublicPath(reqPath);
      if (!parsed) {
        res.status(404).type('html').send(renderNotFoundHtml(reqPath, publicOrigin));
        return;
      }
      try {
        const rawTemplate = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawTemplate);
        const html = injectSeoIntoHtml({
          templateHtml: transformed,
          parsed,
          publicOrigin,
          isPreviewOrDev: true,
          googleVerification,
          bingVerification,
        });
        res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(html);
      } catch (err) {
        console.error('Dev HTML render error', err);
        res.status(500).type('text/plain').send('Internal Server Error');
      }
    });
  } else {
    const distDir = path.join(__dirname, 'dist');
    const distIndexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');
    // Never expose internal compiled server bundle over HTTP
    app.use('/_server', (_req: Request, res: Response) => {
      res.status(404).type('text/plain').send('Not Found');
    });
    app.use(express.static(distDir, { index: false }));
    app.get('*', (req: Request, res: Response) => {
      const reqPath = req.path;
      if (reqPath.startsWith('/api/')) {
        res.status(404).json({ error: 'Not Found' });
        return;
      }
      const parsed = parsePublicPath(reqPath);
      if (!parsed) {
        if (path.extname(reqPath)) {
          res.status(404).type('text/plain').send('Not Found');
          return;
        }
        res.status(404).type('html').send(renderNotFoundHtml(reqPath, publicOrigin));
        return;
      }
      const html = injectSeoIntoHtml({
        templateHtml: distIndexHtml,
        parsed,
        publicOrigin,
        isPreviewOrDev: isRequestPreviewOrDev(req),
        googleVerification,
        bingVerification,
      });
      res
        .status(200)
        .set({
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'public, max-age=300',
        })
        .end(html);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Prayer Clock server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server failed to start', err);
  process.exit(1);
});
