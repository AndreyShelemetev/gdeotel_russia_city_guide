import type { CityPageCity } from './city-page';
import { escapeHtml } from '../utils/htmlEscape';
import { renderLayout } from './layout';

export function renderIndexPage(cities: CityPageCity[]): string {
  const regions = [...new Set(cities.map((city) => city.region_ru))].sort((a, b) => a.localeCompare(b, 'ru'));

  const cityCards = cities
    .map(
      (city) => `<li class="city-card">
              <a href="cities/${escapeHtml(city.slug)}/">${escapeHtml(city.city_ru)}</a>
              <p class="muted">${escapeHtml(city.region_ru)}</p>
            </li>`
    )
    .join('\n');

  const regionCards = regions
    .map((region) => `<li class="region-card">${escapeHtml(region)}</li>`)
    .join('\n');

  const body = `<main>
      <div class="shell">
        <article>
          <h1>Гид по городам России</h1>
          <p class="lead">Короткие путеводители по городам России: зачем ехать, что посмотреть, где удобнее остановиться, когда планировать поездку и как перейти к подбору отелей на GdeOtel.</p>

          <h2>Города</h2>
          <ul class="city-grid">
            ${cityCards}
          </ul>

          <h2>Регионы</h2>
          <ul class="region-grid">
            ${regionCards}
          </ul>

          <section class="how-to">
            <h2>Как пользоваться гидом</h2>
            <p>Выберите город, посмотрите краткие советы по районам, сезону и длительности поездки, затем переходите к странице отелей только если готовы сравнивать варианты размещения. Гид не заменяет официальный туристический портал города, но помогает быстро собрать основу маршрута.</p>
          </section>
        </article>
      </div>
    </main>`;

  return renderLayout({
    title: 'Гид по городам России: маршруты, районы и отели',
    description: 'Статический гид по городам России: что посмотреть, где остановиться, когда ехать и где подобрать отель для поездки.',
    canonicalPath: '/',
    ogType: 'website',
    body
  });
}
