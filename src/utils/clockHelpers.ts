import type { Language } from '../types';

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'] as const;

export function toArabicDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => ARABIC_DIGITS[Number(digit)]);
}

export interface FormattedClock {
  mode: Language;
  timeText: string;
  secondsText: string;
  dateText: string;
  shortDateText: string;
}

/**
 * Formate l'heure réelle du téléphone en français (ex: "11h10")
 * ou en arabe avec chiffres orientaux (ex: "١١:١٠").
 */
export function formatClockForMode(date: Date, mode: Language): FormattedClock {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');

  if (mode === 'ar') {
    const arDate = new Intl.DateTimeFormat('ar-EG-u-nu-arab', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(date);
    const arShortDate = new Intl.DateTimeFormat('ar-EG-u-nu-arab', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    }).format(date);

    return {
      mode: 'ar',
      timeText: `${toArabicDigits(hh)}:${toArabicDigits(mm)}`,
      secondsText: toArabicDigits(ss),
      dateText: arDate,
      shortDateText: arShortDate,
    };
  }

  const frDate = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
  }).format(date);
  const frShortDate = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  }).format(date);

  return {
    mode: 'fr',
    timeText: `${hh}h${mm}`,
    secondsText: ss,
    dateText: frDate,
    shortDateText: frShortDate,
  };
}
