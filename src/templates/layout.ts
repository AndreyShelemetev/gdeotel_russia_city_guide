import { escapeHtml, safeJsonLd } from '../utils/htmlEscape';

export const SITE_URL = 'https://andreyshelemetev.github.io/gdeotel_russia_city_guide';
export const EXTERNAL_LINK_REL = '';

export interface LayoutOptions {
  title: string;
  description: string;
  canonicalPath: string;
  ogType: 'website' | 'article';
  body: string;
  jsonLd?: unknown;
}

export function absoluteUrl(pathname: string): string {
  if (pathname === '/') {
    return `${SITE_URL}/`;
  }

  return `${SITE_URL}${pathname}`;
}

export function renderLayout(options: LayoutOptions): string {
  const canonical = absoluteUrl(options.canonicalPath);
  const homeHref = options.canonicalPath === '/' ? './' : '../../';
  const jsonLd = options.jsonLd
    ? `\n    <script type="application/ld+json">${safeJsonLd(options.jsonLd)}</script>`
    : '';

  return `<!doctype html>
<html lang="ru">
  <head>
    <meta charset="utf-8">
    <title>${escapeHtml(options.title)}</title>
    <meta name="description" content="${escapeHtml(options.description)}">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <link rel="canonical" href="${escapeHtml(canonical)}">
    <meta property="og:title" content="${escapeHtml(options.title)}">
    <meta property="og:description" content="${escapeHtml(options.description)}">
    <meta property="og:type" content="${escapeHtml(options.ogType)}">
    <meta property="og:url" content="${escapeHtml(canonical)}">
    <style>
      :root {
        color-scheme: light;
        --bg: #ffffff;
        --page: #f5f7f8;
        --text: #1d252d;
        --muted: #5c6975;
        --border: #d9e0e6;
        --link: #0b5cad;
        --link-hover: #073f78;
        --accent: #0b7f6b;
        --accent-soft: #e8f5f1;
        --warm-soft: #fff4df;
        --shadow: 0 18px 50px rgba(24, 38, 50, 0.08);
      }

      * {
        box-sizing: border-box;
      }

      body {
        margin: 0;
        font-family: Arial, Helvetica, sans-serif;
        line-height: 1.65;
        color: var(--text);
        background: var(--bg);
      }

      a {
        color: var(--link);
        text-decoration-thickness: 1px;
        text-underline-offset: 3px;
      }

      a:hover {
        color: var(--link-hover);
      }

      .site-header,
      .site-footer {
        background: var(--bg);
        border-bottom: 1px solid var(--border);
      }

      .site-footer {
        border-top: 1px solid var(--border);
        border-bottom: 0;
      }

      .shell {
        width: min(100% - 32px, 960px);
        margin: 0 auto;
      }

      .site-header .shell,
      .site-footer .shell {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        min-height: 68px;
      }

      .brand {
        font-weight: 700;
        color: var(--text);
        text-decoration: none;
      }

      .top-link {
        font-size: 15px;
        color: var(--muted);
      }

      main {
        background: var(--page);
        padding: 34px 0 42px;
      }

      article,
      .panel {
        background: var(--bg);
        border: 1px solid var(--border);
        border-radius: 8px;
        box-shadow: var(--shadow);
      }

      article {
        padding: clamp(22px, 4vw, 44px);
      }

      h1,
      h2,
      h3 {
        line-height: 1.22;
        margin: 0;
        letter-spacing: 0;
      }

      h1 {
        font-size: clamp(30px, 5vw, 46px);
        max-width: 850px;
      }

      h2 {
        margin-top: 34px;
        font-size: clamp(22px, 3vw, 28px);
      }

      h3 {
        margin-top: 18px;
        font-size: 18px;
      }

      p {
        margin: 14px 0 0;
      }

      .lead {
        margin-top: 18px;
        font-size: 18px;
        color: #33414e;
      }

      .meta-line {
        margin: 0 0 14px;
        color: var(--muted);
        font-size: 15px;
      }

      .section-list {
        display: grid;
        gap: 12px;
        padding: 0;
        margin: 16px 0 0;
        list-style: none;
      }

      .section-list li {
        padding: 14px 16px;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: #fbfcfd;
      }

      .cta {
        margin-top: 20px;
        padding: 22px;
        border: 1px solid #b7dccf;
        border-radius: 8px;
        background: var(--accent-soft);
      }

      .cta p {
        margin-top: 8px;
      }

      .cta-link {
        display: inline-block;
        margin-top: 14px;
        padding: 11px 16px;
        border-radius: 6px;
        background: var(--accent);
        color: #ffffff;
        font-weight: 700;
        text-decoration: none;
      }

      .cta-link:hover {
        color: #ffffff;
        background: #096856;
      }

      .faq-list {
        display: grid;
        gap: 12px;
        margin-top: 16px;
      }

      .faq-item {
        padding: 16px;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: #fbfcfd;
      }

      .faq-item h3 {
        margin-top: 0;
      }

      .city-grid,
      .region-grid {
        display: grid;
        gap: 14px;
        padding: 0;
        margin: 18px 0 0;
        list-style: none;
      }

      .city-grid {
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      }

      .region-grid {
        grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      }

      .city-card,
      .region-card {
        padding: 16px;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: #ffffff;
      }

      .city-card a {
        font-weight: 700;
      }

      .muted {
        color: var(--muted);
      }

      .how-to {
        margin-top: 28px;
        padding: 22px;
        border-radius: 8px;
        background: var(--warm-soft);
        border: 1px solid #ead7ad;
      }

      .related {
        margin-top: 34px;
        padding: 22px;
        border-radius: 8px;
        border: 1px solid var(--border);
        background: #ffffff;
      }

      .related h2 {
        margin-top: 0;
      }

      .related ul {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        padding: 0;
        margin: 14px 0 0;
        list-style: none;
      }

      .related a {
        display: inline-block;
        padding: 9px 12px;
        border: 1px solid var(--border);
        border-radius: 6px;
        background: #fbfcfd;
        text-decoration: none;
      }

      .footer-note {
        font-size: 14px;
        color: var(--muted);
      }

      @media (max-width: 640px) {
        .shell {
          width: min(100% - 22px, 960px);
        }

        .site-header .shell,
        .site-footer .shell {
          align-items: flex-start;
          flex-direction: column;
          justify-content: center;
          padding: 14px 0;
        }

        main {
          padding: 20px 0 28px;
        }

        article {
          padding: 20px;
        }

        .lead {
          font-size: 16px;
        }

        .cta {
          padding: 18px;
        }
      }
    </style>${jsonLd}
  </head>
  <body>
    <header class="site-header">
      <div class="shell">
        <a class="brand" href="${homeHref}">Гид по городам России</a>
        <a class="top-link" href="${homeHref}">Все города</a>
      </div>
    </header>
    ${options.body}
    <footer class="site-footer">
      <div class="shell">
        <span class="footer-note">Гид помогает спланировать поездку и выбрать район для проживания.</span>
        <span class="footer-note">Статический сайт для GitHub Pages.</span>
      </div>
    </footer>
  </body>
</html>
`;
}
