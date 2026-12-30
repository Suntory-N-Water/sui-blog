import type { Locale } from '../lib/locale';

const TIME_ZONE = 'Asia/Tokyo';

const dateParts = new Intl.DateTimeFormat('en-US', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

function partsOf(date: Date) {
  const found: Record<string, string> = {};
  for (const part of dateParts.formatToParts(date)) {
    found[part.type] = part.value;
  }
  return found;
}

const englishDate = new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, dateStyle: 'medium' });

export function formatIndexDate(date: Date | null | undefined, locale: Locale) {
  if (!date) {
    return null;
  }
  if (locale === 'en') {
    return englishDate.format(date);
  }
  const { year, month, day } = partsOf(date);
  return `${year}/${Number(month)}/${Number(day)}`;
}
