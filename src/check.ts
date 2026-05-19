import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { escapeHtml } from './utils/htmlEscape';
import { readCitiesCsv, type CityRow } from './utils/readCsv';
import { slugify } from './utils/slugify';
import { absoluteUrl, SITE_URL } from './templates/layout';

interface CheckCity extends CityRow {
  slug: string;
}

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');
const REQUIRED_DIST_FILES = ['index.html', 'sitemap.xml', 'robots.txt', '.nojekyll'] as const;

const errors: string[] = [];

function main(): void {
  for (const file of REQUIRED_DIST_FILES) {
    assertFileExists(path.join(DIST_DIR, file), `dist/${file} is missing`);
  }

  const cities = readCitiesCsv(path.join(ROOT, 'data', 'cities.csv'))
    .filter((row) => row.status.toLowerCase() === 'ready')
    .map((row) => ({
      ...row,
      slug: slugify(row.city_ru)
    }));

  assertNoEmptyGdeotelUrls(cities);
  assertNoDuplicateSlugs(cities);

  const sitemap = readRequiredFile(path.join(DIST_DIR, 'sitemap.xml'));
  const sitemapUrls = extractSitemapUrls(sitemap);
  const expectedUrls = ['/', ...cities.map((city) => `/cities/${city.slug}/`)].map(absoluteUrl);

  for (const expectedUrl of expectedUrls) {
    if (!sitemapUrls.has(expectedUrl)) {
      errors.push(`sitemap.xml does not contain ${expectedUrl}`);
    }
  }

  const titles = new Map<string, string>();
  const descriptions = new Map<string, string>();

  checkHtmlPage(path.join(DIST_DIR, 'index.html'), absoluteUrl('/'), sitemapUrls, titles, descriptions);

  for (const city of cities) {
    const filePath = path.join(DIST_DIR, 'cities', city.slug, 'index.html');
    assertFileExists(filePath, `Page for ${city.city_ru} was not created`);
    const html = checkHtmlPage(filePath, absoluteUrl(`/cities/${city.slug}/`), sitemapUrls, titles, descriptions);

    if (city.url_gdeotel.length === 0) {
      errors.push(`Empty url_gdeotel for ${city.city_ru}`);
    }

    const expectedHref = `href="${escapeHtml(city.url_gdeotel)}"`;
    if (!html.includes(expectedHref)) {
      errors.push(`Page for ${city.city_ru} does not contain GdeOtel link ${city.url_gdeotel}`);
    }
  }

  const robots = readRequiredFile(path.join(DIST_DIR, 'robots.txt'));
  const expectedSitemapLine = `Sitemap: ${SITE_URL}/sitemap.xml`;
  if (!robots.includes(expectedSitemapLine)) {
    errors.push(`robots.txt does not contain "${expectedSitemapLine}"`);
  }

  if (errors.length > 0) {
    for (const error of errors) {
      console.error(`- ${error}`);
    }
    process.exit(1);
  }

  console.log('All checks passed.');
}

function checkHtmlPage(
  filePath: string,
  expectedCanonical: string,
  sitemapUrls: Set<string>,
  titles: Map<string, string>,
  descriptions: Map<string, string>
): string {
  const html = readRequiredFile(filePath);
  const label = path.relative(ROOT, filePath);

  if (html.includes('undefined')) {
    errors.push(`${label} contains "undefined"`);
  }

  if (html.includes('null')) {
    errors.push(`${label} contains "null"`);
  }

  const title = extractTitle(html);
  if (!title) {
    errors.push(`${label} has empty or missing title`);
  } else {
    assertUniqueValue(titles, title, label, 'title');
  }

  const description = extractMetaContent(html, 'description');
  if (!description) {
    errors.push(`${label} has empty or missing meta description`);
  } else {
    assertUniqueValue(descriptions, description, label, 'description');
  }

  const h1Count = countMatches(html, /<h1\b/gi);
  if (h1Count !== 1) {
    errors.push(`${label} must contain exactly one h1, found ${h1Count}`);
  }

  const canonical = extractCanonical(html);
  if (!canonical) {
    errors.push(`${label} has missing canonical`);
  } else {
    if (canonical !== expectedCanonical) {
      errors.push(`${label} canonical ${canonical} does not match expected ${expectedCanonical}`);
    }

    if (!sitemapUrls.has(canonical)) {
      errors.push(`${label} canonical ${canonical} is not present in sitemap.xml`);
    }
  }

  return html;
}

function assertFileExists(filePath: string, message: string): void {
  if (!existsSync(filePath)) {
    errors.push(message);
  }
}

function readRequiredFile(filePath: string): string {
  if (!existsSync(filePath)) {
    errors.push(`${path.relative(ROOT, filePath)} is missing`);
    return '';
  }

  return readFileSync(filePath, 'utf8');
}

function assertNoEmptyGdeotelUrls(cities: CheckCity[]): void {
  for (const city of cities) {
    if (!city.url_gdeotel.trim()) {
      errors.push(`Empty url_gdeotel for ${city.city_ru}`);
    }
  }
}

function assertNoDuplicateSlugs(cities: CheckCity[]): void {
  const seen = new Map<string, string>();
  for (const city of cities) {
    const previousCity = seen.get(city.slug);
    if (previousCity) {
      errors.push(`Duplicate slug "${city.slug}" for ${previousCity} and ${city.city_ru}`);
    }
    seen.set(city.slug, city.city_ru);
  }
}

function assertUniqueValue(values: Map<string, string>, value: string, label: string, field: string): void {
  const previous = values.get(value);
  if (previous) {
    errors.push(`Duplicate ${field}: ${label} and ${previous}`);
  }
  values.set(value, label);
}

function extractTitle(html: string): string | null {
  return html.match(/<title>(.*?)<\/title>/is)?.[1]?.trim() ?? null;
}

function extractMetaContent(html: string, name: string): string | null {
  const regex = new RegExp(`<meta\\s+name=["']${escapeRegExp(name)}["']\\s+content=["']([^"']+)["']`, 'i');
  return html.match(regex)?.[1]?.trim() ?? null;
}

function extractCanonical(html: string): string | null {
  return html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i)?.[1]?.trim() ?? null;
}

function extractSitemapUrls(sitemap: string): Set<string> {
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/gi)].map((match) => match[1]).filter((url): url is string => Boolean(url));
  return new Set(urls);
}

function countMatches(value: string, regex: RegExp): number {
  return [...value.matchAll(regex)].length;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

main();
