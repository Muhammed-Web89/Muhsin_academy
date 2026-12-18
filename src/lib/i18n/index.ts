import { LessonRecord } from '../academy-types';
import { ar } from './dictionaries/ar';
import { en } from './dictionaries/en';
import { ru } from './dictionaries/ru';
import { tr } from './dictionaries/tr';
import { uz } from './dictionaries/uz';
import { Dictionary, Locale, LocaleMeta } from './types';

export type { Dictionary, Locale, LocaleMeta };

export const LOCALES: LocaleMeta[] = [
  { code: 'tr', nativeName: 'Türkçe', short: 'TR', dir: 'ltr' },
  { code: 'ar', nativeName: 'العربية', short: 'AR', dir: 'rtl' },
  { code: 'uz', nativeName: 'Oʻzbekcha', short: 'UZ', dir: 'ltr' },
  { code: 'ru', nativeName: 'Русский', short: 'RU', dir: 'ltr' },
  { code: 'en', nativeName: 'English', short: 'EN', dir: 'ltr' },
];

export const DICTIONARIES: Record<Locale, Dictionary> = {
  tr,
  ar,
  uz,
  ru,
  en,
};

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale] ?? tr;
}

export function isRtlLocale(locale: Locale): boolean {
  return locale === 'ar';
}

/** Applies localized UI strings for the 5 built-in lessons while keeping custom admin lessons intact. */
export function getLessonLocalized<T extends LessonRecord>(
  lesson: T,
  locale: Locale
): T {
  const dict = getDictionary(locale);
  const key = lesson.id as keyof Dictionary['lessons'];
  const localized = dict.lessons[key];
  if (!localized) return lesson;

  return {
    ...lesson,
    badge: localized.badge,
    navTitle: localized.navTitle,
    title: localized.title,
    subtitle: localized.subtitle,
    summary: localized.summary ?? lesson.summary,
    dialogues: lesson.dialogues
      ? lesson.dialogues.map((line, idx) => ({
          ...line,
          tr: localized.dialogueTranslations?.[idx] ?? line.tr,
        }))
      : undefined,
    quiz: {
      ...lesson.quiz,
      q: localized.quizQ,
      options: localized.quizOptions,
    },
  };
}
