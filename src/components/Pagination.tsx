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

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-col items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-4 py-3.5 shadow-xs sm:flex-row sm:px-5"
    >
      <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-slate-600">
        <span className="font-medium text-slate-800">
          {t('pagination.totalResults', { total: formatNumber(total) })}
        </span>
        <span className="text-slate-300">|</span>
        <span>
          {t('pagination.pageOf', {
            page: formatNumber(page),
            totalPages: formatNumber(totalPages),
          })}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={isPrevDisabled}
          className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          {t('actions.previous')}
        </button>

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={isNextDisabled}
          className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          {t('actions.next')}
        </button>
      </div>
    </nav>
  );
}