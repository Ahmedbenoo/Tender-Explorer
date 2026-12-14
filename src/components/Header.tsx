'use client';

import React from 'react';
import { useI18n } from '@/context/I18nContext';

interface HeaderProps {
  savedOnly: boolean;
  savedCount: number;
  onToggleSavedOnly: () => void;
}

export function Header({
  savedOnly,
  savedCount,
  onToggleSavedOnly,
}: HeaderProps) {
  const { t, toggleLocale, formatNumber } = useI18n();

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {t('app.title')}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {t('app.subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onToggleSavedOnly}
            aria-pressed={savedOnly}
            className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer ${
              savedOnly
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span>{t('actions.savedTenders')}</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                savedOnly
                  ? 'bg-blue-500 text-white'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              {formatNumber(savedCount)}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleLocale}
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100 cursor-pointer"
          >
            {t('app.switchLang')}
          </button>
        </div>
      </div>
    </header>
  );
}