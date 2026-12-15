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
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 shadow-sm backdrop-blur-md">
      <div className="mx-auto flex w-full min-w-0 max-w-7xl flex-row items-center justify-between gap-2 px-4 py-3 sm:gap-4 sm:px-6 sm:py-4 lg:px-8">
        <h1 className="min-w-0">
          <img
            src="/logo.png?v=3"
            alt={t('app.title')}
            className="h-11 w-auto max-w-full object-contain sm:h-14"
          />
        </h1>

        <div className="flex shrink-0 flex-nowrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleSavedOnly}
            aria-pressed={savedOnly}
            aria-label={t('actions.savedTenders')}
            className={`inline-flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border text-xs font-medium transition-colors cursor-pointer sm:h-auto sm:w-auto sm:gap-2 sm:px-3.5 sm:py-2 sm:text-sm ${
              savedCount > 0 ? 'px-2' : 'w-9'
            } ${
              savedOnly
                ? 'border-saved bg-saved text-white hover:bg-saved-hover'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <BookmarkIcon filled={savedOnly} />
            <span className="hidden sm:inline">{t('actions.savedTenders')}</span>
            {savedCount > 0 && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold sm:px-2 sm:text-xs ${
                  savedOnly
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {formatNumber(savedCount)}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={toggleLocale}
            aria-label={t('app.switchLang')}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-slate-300 bg-slate-50 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100 cursor-pointer sm:h-auto sm:w-auto sm:gap-2 sm:px-3.5 sm:py-2 sm:text-sm"
          >
            <LanguageIcon />
            <span className="hidden sm:inline">{t('app.switchLang')}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

function BookmarkIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="h-4 w-4 shrink-0"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    >
      <path d="M7 4.5h10a1 1 0 0 1 1 1V20l-6-3.5L6 20V5.5a1 1 0 0 1 1-1z" />
    </svg>
  );
}

function LanguageIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="h-4 w-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3c2.6 2.7 3.9 5.7 3.9 9s-1.3 6.3-3.9 9c-2.6-2.7-3.9-5.7-3.9-9s1.3-6.3 3.9-9z" />
    </svg>
  );
}