'use client';

import React from 'react';
import { useI18n } from '@/context/I18nContext';
import { Category, Region, TenderStatus } from '@/types/tender';

export type SortOrder = 'soonest' | 'latest';

const CATEGORIES: Category[] = [
  'it',
  'construction',
  'healthcare',
  'consulting',
  'maintenance',
  'supplies',
];

const STATUSES: TenderStatus[] = [
  'open',
  'closing_soon',
  'closed',
  'awarded',
];

const REGIONS: Region[] = [
  'riyadh',
  'makkah',
  'eastern',
  'madinah',
  'qassim',
  'asir',
];

interface FiltersBarProps {
  searchQuery: string;
  category: Category | 'all';
  status: TenderStatus | 'all';
  region: Region | 'all';
  sort: SortOrder;
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: Category | 'all') => void;
  onStatusChange: (value: TenderStatus | 'all') => void;
  onRegionChange: (value: Region | 'all') => void;
  onSortChange: (value: SortOrder) => void;
  onResetFilters: () => void;
}

export function FiltersBar({
  searchQuery,
  category,
  status,
  region,
  sort,
  onSearchChange,
  onCategoryChange,
  onStatusChange,
  onRegionChange,
  onSortChange,
  onResetFilters,
}: FiltersBarProps) {
  const { t } = useI18n();

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    category !== 'all' ||
    status !== 'all' ||
    region !== 'all' ||
    sort !== 'soonest';

  return (
    <section
      aria-label={t('filters.searchLabel')}
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {/* البحث بالعنوان */}
        <div className="lg:col-span-2">
          <label
            htmlFor="tender-search"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            {t('filters.searchLabel')}
          </label>
          <input
            id="tender-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t('filters.searchPlaceholder')}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
          />
        </div>

        {/* التصنيف */}
        <div>
          <label
            htmlFor="tender-category"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            {t('filters.category')}
          </label>
          <select
            id="tender-category"
            value={category}
            onChange={(e) =>
              onCategoryChange(e.target.value as Category | 'all')
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
          >
            <option value="all">{t('filters.allCategories')}</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {t(`categories.${cat}`)}
              </option>
            ))}
          </select>
        </div>

        {/* الحالة */}
        <div>
          <label
            htmlFor="tender-status"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            {t('filters.status')}
          </label>
          <select
            id="tender-status"
            value={status}
            onChange={(e) =>
              onStatusChange(e.target.value as TenderStatus | 'all')
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
          >
            <option value="all">{t('filters.allStatuses')}</option>
            {STATUSES.map((st) => (
              <option key={st} value={st}>
                {t(`statuses.${st}`)}
              </option>
            ))}
          </select>
        </div>

        {/* المنطقة */}
        <div>
          <label
            htmlFor="tender-region"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            {t('filters.region')}
          </label>
          <select
            id="tender-region"
            value={region}
            onChange={(e) =>
              onRegionChange(e.target.value as Region | 'all')
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
          >
            <option value="all">{t('filters.allRegions')}</option>
            {REGIONS.map((reg) => (
              <option key={reg} value={reg}>
                {t(`regions.${reg}`)}
              </option>
            ))}
          </select>
        </div>

        {/* الترتيب حسب الموعد النهائي */}
        <div>
          <label
            htmlFor="tender-sort"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            {t('filters.sort')}
          </label>
          <select
            id="tender-sort"
            value={sort}
            onChange={(e) => onSortChange(e.target.value as SortOrder)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
          >
            <option value="soonest">{t('sort.soonest')}</option>
            <option value="latest">{t('sort.latest')}</option>
          </select>
        </div>
      </div>

      {/* زر إعادة ضبط الفلاتر */}
      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={onResetFilters}
          disabled={!hasActiveFilters}
          className="rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          {t('actions.resetFilters')}
        </button>
      </div>
    </section>
  );
}