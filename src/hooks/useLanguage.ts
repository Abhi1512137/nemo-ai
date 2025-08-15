import { useState, useCallback } from 'react';
import { translations, type Language } from '@/utils/languages';

export const useLanguage = (defaultLanguage: Language = 'en') => {
  const [currentLanguage, setCurrentLanguage] = useState<Language>(defaultLanguage);

  const translate = useCallback((key: string, language: Language = currentLanguage): string => {
    const keys = key.split('.');
    let value: any = translations[language];
    
    for (const k of keys) {
      value = value?.[k];
    }
    
    return value || key;
  }, [currentLanguage]);

  const changeLanguage = useCallback((language: Language) => {
    setCurrentLanguage(language);
  }, []);

  return {
    currentLanguage,
    changeLanguage,
    translate,
    t: translate
  };
};