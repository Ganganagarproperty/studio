'use client';

import { useAppStore } from './use-app-store';
import en from '@/locales/en.json';
import hi from '@/locales/hi.json';

const translations = {
  en,
  hi,
};

type TranslationKeys = keyof typeof en;

export const useTranslation = () => {
  const { language } = useAppStore();

  const t = (key: TranslationKeys): string => {
    // Fallback to English if a key is missing in the current language
    return translations[language][key] || translations['en'][key] || key;
  };

  return { t, language };
};
