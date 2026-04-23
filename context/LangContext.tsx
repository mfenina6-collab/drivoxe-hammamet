'use client';
import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { translations, type Lang, type T } from '@/lib/i18n';

type LangCtx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: T;
};

const LangContext = createContext<LangCtx>({
  lang: 'en',
  setLang: () => {},
  t: translations.en,
});

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('fr');

  useEffect(() => {
    // 1. Check localStorage (user previously chose manually)
    const stored = localStorage.getItem('drivoxe-lang') as Lang | null;
    if (stored === 'en' || stored === 'fr') {
      setLangState(stored);
      return;
    }
    // 2. Default to French (primary language)
    setLangState('fr');
  }, []);

  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem('drivoxe-lang', l);
  };

  return (
    <LangContext.Provider value={{ lang, setLang, t: translations[lang] }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  return useContext(LangContext);
}
