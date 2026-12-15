'use client';

import React from 'react';
import { useI18n } from '@/context/I18nContext';

interface PaginationProps {
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (newPage: number) => void;
}

export function Pagination({
  page,
  totalPages,
  total,
  onPageChange,
}: PaginationProps) {
  const { t, formatNumber } = useI18n();

  if (total <= 0) {
    return null;
  }

  const isPrevDisabled = page <= 1 || totalPages <= 1;
  const isNextDisabled = page >= totalPages || totalPages <= 1;

  const buttonClass = (disabled: boolean) =>
    `min-w-0 flex-1 rounded-lg border px-3.5 py-1.5 text-sm font-medium transition-colors sm:flex-none ${
      disabled
        ? 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400'
        : 'cursor-pointer border-saved bg-saved text-white hover:bg-saved-hover'
    }`;

  return (
    <nav
      aria-label={t('pagination.label')}
      className="flex min-w-0 flex-col items-stretch justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:gap-4 sm:px-5 sm:py-3.5"
    >
      <div className="flex min-w-0 flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-xs text-slate-600 sm:justify-start sm:text-start sm:text-sm">
        <span className="font-medium text-slate-600">
          {renderWithColoredNumbers(
            t('pagination.totalResults', { total: formatNumber(total) })
          )}
        </span>
        <span className="text-slate-300">|</span>
        <span>
          {renderWithColoredNumbers(
            t('pagination.pageOf', {
              page: formatNumber(page),
              totalPages: formatNumber(totalPages),
            })
          )}
        </span>
      </div>

      <div className="flex w-full min-w-0 items-center gap-2 sm:w-auto">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={isPrevDisabled}
          className={buttonClass(isPrevDisabled)}
        >
          {t('actions.previous')}
        </button>

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={isNextDisabled}
          className={buttonClass(isNextDisabled)}
        >
          {t('actions.next')}
        </button>
      </div>
    </nav>
  );
}

function renderWithColoredNumbers(text: string) {
  const parts = text.split(/([0-9\u0660-\u0669\u06F0-\u06F9]+)/);

  return parts.map((part, index) =>
    /^[0-9\u0660-\u0669\u06F0-\u06F9]+$/.test(part) ? (
      <span key={index} className="font-bold text-saved">
        {part}
      </span>
    ) : (
      part
    )
  );
}