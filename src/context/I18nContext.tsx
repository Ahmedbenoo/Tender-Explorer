'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import arMessages from '../../locales/ar.json';
import enMessages from '../../locales/en.json';
import { Locale } from '@/types/tender';

type MessagesDictionary = Record<string, unknown>;

export interface I18nContextValue {
  locale: Locale;
  dir: 'rtl' | 'ltr';
  setLocale: (lang: Locale) => void;
  toggleLocale: () => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string;
  formatCurrency: (amount: number, currency?: string) => string;
  formatDate: (dateInput: string | Date, options?: Intl.DateTimeFormatOptions) => string;
}

const STORAGE_KEY = 'tender_explorer_locale';
const DEFAULT_LOCALE: Locale = 'ar';

const MESSAGES_BY_LOCALE: Record<Locale, MessagesDictionary> = {
  ar: arMessages as MessagesDictionary,
  en: enMessages as MessagesDictionary,
};

const I18nContext = createContext<I18nContextValue | undefined>(undefined);

function getNestedValue(obj: MessagesDictionary, keyPath: string): string | undefined {
  const parts = keyPath.split('.');
  let current: unknown = obj;

  for (const part of parts) {
    if (current && typeof current === 'object' && part in current) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }

  return typeof current === 'string' ? current : undefined;
}

function interpolateTemplate(
  template: string,
  vars?: Record<string, string | number>
): string {
  if (!vars) return template;

  return template.replace(/\{\{(\w+)\}\}/g, (_, varName: string) => {
    return varName in vars ? String(vars[varName]) : `{{${varName}}}`;
  });
}

function getIntlLocale(locale: Locale): string {
  return locale === 'ar' ? 'ar-SA' : 'en-US';
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'ar' || saved === 'en') {
        setLocaleState(saved);
      }
    } catch {
      // تجاهل أخطاء الوصول إلى localStorage إن وجدت
    }
  }, []);

  const dir: 'rtl' | 'ltr' = locale === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;

    try {
      window.localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // تجاهل أخطاء الكتابة إلى localStorage إن وجدت
    }
  }, [locale, dir]);

  const setLocale = useCallback((lang: Locale) => {
    setLocaleState(lang);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState((prev) => (prev === 'ar' ? 'en' : 'ar'));
  }, []);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>): string => {
      const activeDict = MESSAGES_BY_LOCALE[locale];
      const fallbackDict = MESSAGES_BY_LOCALE[DEFAULT_LOCALE];

      const raw =
        getNestedValue(activeDict, key) ??
        getNestedValue(fallbackDict, key) ??
        key;

      return interpolateTemplate(raw, vars);
    },
    [locale]
  );

  const formatNumber = useCallback(
    (value: number, options?: Intl.NumberFormatOptions): string => {
      return new Intl.NumberFormat(getIntlLocale(locale), options).format(value);
    },
    [locale]
  );

  const formatCurrency = useCallback(
    (amount: number, currency: string = 'SAR'): string => {
      return new Intl.NumberFormat(getIntlLocale(locale), {
        style: 'currency',
        currency,
        maximumFractionDigits: 0,
      }).format(amount);
    },
    [locale]
  );

  const formatDate = useCallback(
    (
      dateInput: string | Date,
      options: Intl.DateTimeFormatOptions = {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }
    ): string => {
      const dateObj = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
      if (Number.isNaN(dateObj.getTime())) {
        return typeof dateInput === 'string' ? dateInput : '';
      }
      return new Intl.DateTimeFormat(getIntlLocale(locale), options).format(dateObj);
    },
    [locale]
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      dir,
      setLocale,
      toggleLocale,
      t,
      formatNumber,
      formatCurrency,
      formatDate,
    }),
    [
      locale,
      dir,
      setLocale,
      toggleLocale,
      t,
      formatNumber,
      formatCurrency,
      formatDate,
    ]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return ctx;
}