import { copyFile, cp, mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { loadCityContent } from './utils/content';
import { readCitiesCsv, type CityRow } from './utils/readCsv';
import { slugify } from './utils/slugify';
import {
  ANCHOR_TEMPLATES,
  DESCRIPTION_TEMPLATES,
  H1_TEMPLATES,
  selectSeoTemplate,
  TITLE_TEMPLATES
} from './utils/seoTemplates';
import { renderCityPage, type CityPageCity } from './templates/city-page';
import { renderIndexPage } from './templates/index-page';
import { renderRobots } from './templates/robots';
import { renderSitemap } from './templates/sitemap';

interface BuildCity extends CityRow {
  slug: string;
}

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');
const CITIES_CSV = path.join(ROOT, 'data', 'cities.csv');
const CITY_CONTENT = path.join(ROOT, 'data', 'city-content.json');
const PUBLIC_NOJEKYLL = path.join(ROOT, 'public', '.nojekyll');

async function main(): Promise<void> {
  const publishToPagesRoot = process.argv.includes('--pages-root');

  await rm(DIST_DIR, { recursive: true, force: true });
  await mkdir(DIST_DIR, { recursive: true });

  const rows = readCitiesCsv(CITIES_CSV);
  const readyCities = rows
    .filter((row) => row.status.toLowerCase() === 'ready')
    .map((row) => ({
      ...row,
      slug: slugify(row.city_ru)
    }));

  assertUniqueSlugs(readyCities);

  const content = loadCityContent(CITY_CONTENT);
  const cityPages: CityPageCity[] = readyCities.map((city) => ({
    city_ru: city.city_ru,
    region_ru: city.region_ru,
    url_gdeotel: city.url_gdeotel,
    slug: city.slug
  }));

  const createdPages: string[] = [];

  for (const [index, city] of readyCities.entries()) {
    const cityContent = content[city.city_ru];
    if (!cityContent) {
      throw new Error(`Missing content for ready city "${city.city_ru}"`);
    }

    const pagePath = `/cities/${city.slug}/`;
    const html = renderCityPage({
      city,
      content: cityContent,
      title: selectSeoTemplate(TITLE_TEMPLATES, city.city_ru, index),
      description: selectSeoTemplate(DESCRIPTION_TEMPLATES, city.city_ru, index),
      h1: selectSeoTemplate(H1_TEMPLATES, city.city_ru, index),
      anchor: selectSeoTemplate(ANCHOR_TEMPLATES, city.city_ru, index),
      relatedCities: getRelatedCities(cityPages, index)
    });

    const outputFile = path.join(DIST_DIR, 'cities', city.slug, 'index.html');
    await mkdir(path.dirname(outputFile), { recursive: true });
    await writeFile(outputFile, html, 'utf8');
    createdPages.push(pagePath);
  }

  await writeFile(path.join(DIST_DIR, 'index.html'), renderIndexPage(cityPages), 'utf8');
  await writeFile(path.join(DIST_DIR, 'sitemap.xml'), renderSitemap(['/', ...createdPages]), 'utf8');
  await writeFile(path.join(DIST_DIR, 'robots.txt'), renderRobots(), 'utf8');
  await copyFile(PUBLIC_NOJEKYLL, path.join(DIST_DIR, '.nojekyll'));

  if (publishToPagesRoot) {
    await publishDistToPagesRoot();
  }

  console.log('Created pages:');
  console.log('/');
  for (const page of createdPages) {
    console.log(page);
  }

  if (publishToPagesRoot) {
    console.log('Published generated files to repository root for branch-based GitHub Pages.');
  }
}

function assertUniqueSlugs(cities: BuildCity[]): void {
  const seen = new Map<string, string>();
  for (const city of cities) {
    if (!city.slug) {
      throw new Error(`Empty slug generated for "${city.city_ru}"`);
    }

    const previousCity = seen.get(city.slug);
    if (previousCity) {
      throw new Error(`Duplicate slug "${city.slug}" for "${previousCity}" and "${city.city_ru}"`);
    }

    seen.set(city.slug, city.city_ru);
  }
}

function getRelatedCities(cities: CityPageCity[], index: number): CityPageCity[] {
  if (cities.length <= 1) {
    return [];
  }

  const related: CityPageCity[] = [];
  let offset = 1;

  while (related.length < Math.min(3, cities.length - 1)) {
    const next = cities[(index + offset) % cities.length];
    if (next) {
      related.push(next);
    }
    offset += 1;
  }

  return related;
}

async function publishDistToPagesRoot(): Promise<void> {
  await rm(path.join(ROOT, 'cities'), { recursive: true, force: true });
  await rm(path.join(ROOT, 'index.html'), { force: true });
  await rm(path.join(ROOT, 'sitemap.xml'), { force: true });
  await rm(path.join(ROOT, 'robots.txt'), { force: true });
  await rm(path.join(ROOT, '.nojekyll'), { force: true });

  await cp(path.join(DIST_DIR, 'cities'), path.join(ROOT, 'cities'), { recursive: true });
  await copyFile(path.join(DIST_DIR, 'index.html'), path.join(ROOT, 'index.html'));
  await copyFile(path.join(DIST_DIR, 'sitemap.xml'), path.join(ROOT, 'sitemap.xml'));
  await copyFile(path.join(DIST_DIR, 'robots.txt'), path.join(ROOT, 'robots.txt'));
  await copyFile(path.join(DIST_DIR, '.nojekyll'), path.join(ROOT, '.nojekyll'));
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
