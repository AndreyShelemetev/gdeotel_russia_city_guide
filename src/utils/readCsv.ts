import { readFileSync } from 'node:fs';
import { parse } from 'csv-parse/sync';

export interface CityRow {
  city_ru: string;
  region_ru: string;
  url_gdeotel: string;
  status: string;
}

const REQUIRED_COLUMNS = ['city_ru', 'region_ru', 'url_gdeotel', 'status'] as const;

export function readCitiesCsv(filePath: string): CityRow[] {
  const csv = readFileSync(filePath, 'utf8');
  const rows = parse(csv, {
    columns: true,
    skip_empty_lines: true,
    trim: true
  }) as Partial<CityRow>[];

  return rows.map((row, index) => {
    return {
      city_ru: getRequiredString(row, 'city_ru', index),
      region_ru: getRequiredString(row, 'region_ru', index),
      url_gdeotel: getRequiredString(row, 'url_gdeotel', index),
      status: getRequiredString(row, 'status', index)
    };
  });
}

function getRequiredString(row: Partial<CityRow>, column: (typeof REQUIRED_COLUMNS)[number], index: number): string {
  const value = row[column];
  if (typeof value !== 'string') {
    throw new Error(`Missing column "${column}" in data/cities.csv row ${index + 2}`);
  }

  return value.trim();
}
