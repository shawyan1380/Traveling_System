import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { Language, LocalizedText } from '../types';
import fa, { type TranslationSchema } from '../i18n/fa';
import en from '../i18n/en';
import { readStorage, writeStorage } from '../services/storage';

interface LanguageContextValue {
  lang: Language;
  dir: 'rtl' | 'ltr';
  t: TranslationSchema;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  pick: (text?: LocalizedText | string) => string;
}

const STORAGE_KEY = 'safarnegar_lang';

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(() => readStorage<Language>(STORAGE_KEY, 'fa'));

  const dir: 'rtl' | 'ltr' = lang === 'fa' ? 'rtl' : 'ltr';
  const t = lang === 'fa' ? fa : en;

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    writeStorage(STORAGE_KEY, lang);
  }, [lang, dir]);

  const setLanguage = useCallback((next: Language) => {
    setLangState(next);
  }, []);

  const toggleLanguage = useCallback(() => {
    setLangState((prev) => (prev === 'fa' ? 'en' : 'fa'));
  }, []);

  const pick = useCallback(
    (text?: LocalizedText | string) => {
      if (!text) return '';
      if (typeof text === 'string') return text;
      return text[lang] || text.fa || text.en || '';
    },
    [lang]
  );

  return (
    <LanguageContext.Provider value={{ lang, dir, t, setLanguage, toggleLanguage, pick }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
