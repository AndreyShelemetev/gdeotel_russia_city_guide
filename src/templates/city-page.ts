import type { CityContent } from '../utils/content';
import { stayInCity, travelToCity } from '../utils/cityForms';
import { escapeHtml } from '../utils/htmlEscape';
import { absoluteUrl, EXTERNAL_LINK_REL, renderLayout } from './layout';

export interface CityPageCity {
  city_ru: string;
  region_ru: string;
  url_gdeotel: string;
  slug: string;
}

export interface CityPageOptions {
  city: CityPageCity;
  content: CityContent;
  title: string;
  description: string;
  h1: string;
  anchor: string;
  relatedCities: CityPageCity[];
}

export function renderCityPage(options: CityPageOptions): string {
  const { city, content } = options;
  const canonicalPath = `/cities/${city.slug}/`;
  const canonicalUrl = absoluteUrl(canonicalPath);
  const travelPhrase = travelToCity(city.city_ru);
  const stayPhrase = stayInCity(city.city_ru);
  const relAttribute = EXTERNAL_LINK_REL ? ` rel="${escapeHtml(EXTERNAL_LINK_REL)}"` : '';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TouristDestination',
        '@id': `${canonicalUrl}#destination`,
        name: city.city_ru,
        description: content.intro,
        url: canonicalUrl,
        address: {
          '@type': 'PostalAddress',
          addressLocality: city.city_ru,
          addressRegion: city.region_ru,
          addressCountry: 'RU'
        },
        touristType: content.for_whom,
        containsPlace: content.what_to_see.map((name) => ({
          '@type': 'TouristAttraction',
          name
        }))
      },
      {
        '@type': 'FAQPage',
        '@id': `${canonicalUrl}#faq`,
        mainEntity: content.faq.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer
          }
        }))
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonicalUrl}#breadcrumbs`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Гид по городам России',
            item: absoluteUrl('/')
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: city.city_ru,
            item: canonicalUrl
          }
        ]
      }
    ]
  };

  const sights = content.what_to_see
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join('\n');

  const faq = content.faq
    .map(
      (item) => `<section class="faq-item">
              <h3>${escapeHtml(item.question)}</h3>
              <p>${escapeHtml(item.answer)}</p>
            </section>`
    )
    .join('\n');

  const related = options.relatedCities
    .map((relatedCity) => `<li><a href="../${escapeHtml(relatedCity.slug)}/">${escapeHtml(relatedCity.city_ru)}</a></li>`)
    .join('\n');

  const body = `<main>
      <div class="shell">
        <article>
          <p class="meta-line">${escapeHtml(city.region_ru)}</p>
          <h1>${escapeHtml(options.h1)}</h1>
          <p class="lead">${escapeHtml(content.intro)}</p>

          <h2>Зачем ехать ${escapeHtml(travelPhrase)}</h2>
          <p>${escapeHtml(content.why_go)}</p>

          <h2>Где лучше остановиться</h2>
          <p>${escapeHtml(content.where_to_stay)}</p>

          <h2>Что посмотреть</h2>
          <ul class="section-list">
            ${sights}
          </ul>

          <h2>Когда лучше ехать</h2>
          <p>${escapeHtml(content.best_time)}</p>

          <h2>На сколько дней ехать</h2>
          <p>${escapeHtml(content.days)}</p>

          <h2>Кому подойдёт поездка</h2>
          <p>${escapeHtml(content.for_whom)}</p>

          <h2>Где искать отели ${escapeHtml(stayPhrase)}</h2>
          <p>${escapeHtml(content.hotel_block)}</p>

          <section class="cta" aria-label="Подбор отелей">
            <h2>Подобрать отель для поездки</h2>
            <p>На GdeOtel можно перейти к странице города и сравнить доступные варианты размещения без лишних переходов по разным каталогам.</p>
            <a class="cta-link" href="${escapeHtml(city.url_gdeotel)}"${relAttribute}>${escapeHtml(options.anchor)}</a>
          </section>

          <h2>Вопросы и ответы</h2>
          <div class="faq-list">
            ${faq}
          </div>

          <section class="related">
            <h2>Другие города для поездки</h2>
            <ul>
              ${related}
            </ul>
          </section>
        </article>
      </div>
    </main>`;

  return renderLayout({
    title: options.title,
    description: options.description,
    canonicalPath,
    ogType: 'article',
    body,
    jsonLd
  });
}
