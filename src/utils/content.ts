import { readFileSync } from 'node:fs';

export interface FaqItem {
  question: string;
  answer: string;
}

export interface CityContent {
  intro: string;
  why_go: string;
  where_to_stay: string;
  what_to_see: string[];
  best_time: string;
  days: string;
  for_whom: string;
  hotel_block: string;
  faq: FaqItem[];
}

type UnknownRecord = Record<string, unknown>;

const REQUIRED_TEXT_FIELDS = [
  'intro',
  'why_go',
  'where_to_stay',
  'best_time',
  'days',
  'for_whom',
  'hotel_block'
] as const;

export function loadCityContent(filePath: string): Record<string, CityContent> {
  const parsed = JSON.parse(readFileSync(filePath, 'utf8')) as unknown;

  if (!isRecord(parsed)) {
    throw new Error('data/city-content.json must contain an object');
  }

  const content: Record<string, CityContent> = {};
  for (const [city, value] of Object.entries(parsed)) {
    content[city] = parseCityContent(city, value);
  }

  return content;
}

function parseCityContent(city: string, value: unknown): CityContent {
  if (!isRecord(value)) {
    throw new Error(`Content for "${city}" must be an object`);
  }

  for (const field of REQUIRED_TEXT_FIELDS) {
    if (!isNonEmptyString(value[field])) {
      throw new Error(`Content for "${city}" has empty "${field}"`);
    }
  }

  if (!Array.isArray(value.what_to_see) || value.what_to_see.length < 5 || !value.what_to_see.every(isNonEmptyString)) {
    throw new Error(`Content for "${city}" must include at least 5 what_to_see items`);
  }

  if (!Array.isArray(value.faq) || value.faq.length === 0) {
    throw new Error(`Content for "${city}" must include FAQ items`);
  }

  const intro = getTextField(value, 'intro', city);
  const whyGo = getTextField(value, 'why_go', city);
  const whereToStay = getTextField(value, 'where_to_stay', city);
  const bestTime = getTextField(value, 'best_time', city);
  const days = getTextField(value, 'days', city);
  const forWhom = getTextField(value, 'for_whom', city);
  const hotelBlock = getTextField(value, 'hotel_block', city);
  const whatToSee = value.what_to_see;

  const faq = value.faq.map((item, index) => {
    if (!isRecord(item) || !isNonEmptyString(item.question) || !isNonEmptyString(item.answer)) {
      throw new Error(`FAQ item ${index + 1} for "${city}" is invalid`);
    }

    return {
      question: item.question,
      answer: item.answer
    };
  });

  return {
    intro,
    why_go: whyGo,
    where_to_stay: whereToStay,
    what_to_see: whatToSee,
    best_time: bestTime,
    days,
    for_whom: forWhom,
    hotel_block: hotelBlock,
    faq
  };
}

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function getTextField(record: UnknownRecord, field: (typeof REQUIRED_TEXT_FIELDS)[number], city: string): string {
  const value = record[field];
  if (!isNonEmptyString(value)) {
    throw new Error(`Content for "${city}" has empty "${field}"`);
  }

  return value;
}
