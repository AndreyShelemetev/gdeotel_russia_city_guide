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
  },
  Ярославль: {
    nominative: 'Ярославль',
    genitive: 'Ярославля',
    dative: 'Ярославлю',
    accusative: 'Ярославль',
    prepositional: 'Ярославле'
  },
  Ставрополь: {
    nominative: 'Ставрополь',
    genitive: 'Ставрополя',
    dative: 'Ставрополю',
    accusative: 'Ставрополь',
    prepositional: 'Ставрополе'
  },
  Севастополь: {
    nominative: 'Севастополь',
    genitive: 'Севастополя',
    dative: 'Севастополю',
    accusative: 'Севастополь',
    prepositional: 'Севастополе'
  },
  Симферополь: {
    nominative: 'Симферополь',
    genitive: 'Симферополя',
    dative: 'Симферополю',
    accusative: 'Симферополь',
    prepositional: 'Симферополе'
  },
  Терскол: {
    nominative: 'Терскол',
    genitive: 'Терскола',
    dative: 'Терсколу',
    accusative: 'Терскол',
    prepositional: 'Терсколе'
  },
  Тобольск: {
    nominative: 'Тобольск',
    genitive: 'Тобольска',
    dative: 'Тобольску',
    accusative: 'Тобольск',
    prepositional: 'Тобольске'
  },
  'Ростов-на-Дону': {
    nominative: 'Ростов-на-Дону',
    genitive: 'Ростова-на-Дону',
    dative: 'Ростову-на-Дону',
    accusative: 'Ростов-на-Дону',
    prepositional: 'Ростове-на-Дону'
  },
  'Комсомольск-на-Амуре': {
    nominative: 'Комсомольск-на-Амуре',
    genitive: 'Комсомольска-на-Амуре',
    dative: 'Комсомольску-на-Амуре',
    accusative: 'Комсомольск-на-Амуре',
    prepositional: 'Комсомольске-на-Амуре'
  },
  'Петропавловск-Камчатский': {
    nominative: 'Петропавловск-Камчатский',
    genitive: 'Петропавловска-Камчатского',
    dative: 'Петропавловску-Камчатскому',
    accusative: 'Петропавловск-Камчатский',
    prepositional: 'Петропавловске-Камчатском'
  },
  'Минеральные Воды': {
    nominative: 'Минеральные Воды',
    genitive: 'Минеральных Вод',
    dative: 'Минеральным Водам',
    accusative: 'Минеральные Воды',
    prepositional: 'Минеральных Водах'
  },
  'Пушкинские Горы': {
    nominative: 'Пушкинские Горы',
    genitive: 'Пушкинских Гор',
    dative: 'Пушкинским Горам',
    accusative: 'Пушкинские Горы',
    prepositional: 'Пушкинских Горах'
  },
  'Великие Луки': {
    nominative: 'Великие Луки',
    genitive: 'Великих Лук',
    dative: 'Великим Лукам',
    accusative: 'Великие Луки',
    prepositional: 'Великих Луках'
  }
};

export function getCityForms(city: string): CityForms {
  return CITY_FORMS[city] ?? inferCityForms(city);
}

export function travelToCity(city: string): string {
  return `в ${getCityForms(city).accusative}`;
}

export function stayInCity(city: string): string {
  return `в ${getCityForms(city).prepositional}`;
}

function inferCityForms(city: string): CityForms {
  const nominative = city;

  if (city.endsWith('а')) {
    const stem = city.slice(0, -1);
    const softGenitive = /[гкхжчшщ]$/i.test(stem);

    return {
      nominative,
      genitive: `${stem}${softGenitive ? 'и' : 'ы'}`,
      dative: `${stem}е`,
      accusative: `${stem}у`,
      prepositional: `${stem}е`
    };
  }

  if (city.endsWith('я')) {
    const stem = city.slice(0, -1);

    return {
      nominative,
      genitive: `${stem}и`,
      dative: `${stem}и`,
      accusative: `${stem}ю`,
      prepositional: `${stem}и`
    };
  }

  if (city.endsWith('ск') || city.endsWith('цк') || city.endsWith('жск')) {
    return masculineConsonantForms(city, 'е');
  }

  if (/[бвгджзклмнпрстфхцчшщ]$/i.test(city)) {
    return masculineConsonantForms(city, 'е');
  }

  if (city.endsWith('ый')) {
    const stem = city.slice(0, -2);

    return {
      nominative,
      genitive: `${stem}ого`,
      dative: `${stem}ому`,
      accusative: city,
      prepositional: `${stem}ом`
    };
  }

  if (city.endsWith('ий')) {
    const stem = city.slice(0, -2);

    return {
      nominative,
      genitive: `${stem}его`,
      dative: `${stem}ему`,
      accusative: city,
      prepositional: `${stem}ем`
    };
  }

  if (city.endsWith('ь')) {
    const stem = city.slice(0, -1);

    return {
      nominative,
      genitive: `${stem}и`,
      dative: `${stem}и`,
      accusative: city,
      prepositional: `${stem}и`
    };
  }

  return {
    nominative,
    genitive: city,
    dative: city,
    accusative: city,
    prepositional: city
  };
}

function masculineConsonantForms(city: string, prepositionalEnding: string): CityForms {
  return {
    nominative: city,
    genitive: `${city}а`,
    dative: `${city}у`,
    accusative: city,
    prepositional: `${city}${prepositionalEnding}`
  };
}
