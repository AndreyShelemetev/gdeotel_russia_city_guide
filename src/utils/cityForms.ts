export interface CityForms {
  nominative: string;
  genitive: string;
  dative: string;
  accusative: string;
  prepositional: string;
}

const CITY_FORMS: Record<string, CityForms> = {
  Москва: {
    nominative: 'Москва',
    genitive: 'Москвы',
    dative: 'Москве',
    accusative: 'Москву',
    prepositional: 'Москве'
  },
  Сочи: {
    nominative: 'Сочи',
    genitive: 'Сочи',
    dative: 'Сочи',
    accusative: 'Сочи',
    prepositional: 'Сочи'
  },
  'Санкт-Петербург': {
    nominative: 'Санкт-Петербург',
    genitive: 'Санкт-Петербурга',
    dative: 'Санкт-Петербургу',
    accusative: 'Санкт-Петербург',
    prepositional: 'Санкт-Петербурге'
  },
  Кисловодск: {
    nominative: 'Кисловодск',
    genitive: 'Кисловодска',
    dative: 'Кисловодску',
    accusative: 'Кисловодск',
    prepositional: 'Кисловодске'
  },
  Казань: {
    nominative: 'Казань',
    genitive: 'Казани',
    dative: 'Казани',
    accusative: 'Казань',
    prepositional: 'Казани'
  },
  'Нижний Новгород': {
    nominative: 'Нижний Новгород',
    genitive: 'Нижнего Новгорода',
    dative: 'Нижнему Новгороду',
    accusative: 'Нижний Новгород',
    prepositional: 'Нижнем Новгороде'
  },
  'Йошкар-Ола': {
    nominative: 'Йошкар-Ола',
    genitive: 'Йошкар-Олы',
    dative: 'Йошкар-Оле',
    accusative: 'Йошкар-Олу',
    prepositional: 'Йошкар-Оле'
  }
};

export function getCityForms(city: string): CityForms {
  return CITY_FORMS[city] ?? {
    nominative: city,
    genitive: city,
    dative: city,
    accusative: city,
    prepositional: city
  };
}

export function travelToCity(city: string): string {
  return `в ${getCityForms(city).accusative}`;
}

export function stayInCity(city: string): string {
  return `в ${getCityForms(city).prepositional}`;
}
