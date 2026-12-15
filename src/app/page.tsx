'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useI18n } from '@/context/I18nContext';
import {
  Category,
  Region,
  Tender,
  TenderStatus,
} from '@/types/tender';
import { Header } from '@/components/Header';
import { FiltersBar, SortOrder } from '@/components/FiltersBar';
import { CategoryChart } from '@/components/CategoryChart';
import { TenderCard } from '@/components/TenderCard';
import { Pagination } from '@/components/Pagination';

interface TendersApiResponse {
  data: Tender[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    categoryCounts: Partial<Record<Category, number>>;
  };
}

const SAVED_STORAGE_KEY = 'tender_explorer_saved_ids';
const PAGE_LIMIT = 10;

export default function HomePage() {
  const { locale, t } = useI18n();

  // حالة البحث والفلاتر والترتيب والصفحة
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [category, setCategory] = useState<Category | 'all'>('all');
  const [status, setStatus] = useState<TenderStatus | 'all'>('all');
  const [region, setRegion] = useState<Region | 'all'>('all');
  const [sort, setSort] = useState<SortOrder>('soonest');
  const [page, setPage] = useState(1);

  // حالة المناقصات المحفوظة
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [savedOnly, setSavedOnly] = useState(false);
  const [savedHydrated, setSavedHydrated] = useState(false);

  // حالة بيانات الـ API
  const [tenders, setTenders] = useState<Tender[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [categoryCounts, setCategoryCounts] = useState<
    Partial<Record<Category, number>>
  >({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCounter, setRetryCounter] = useState(0);

  // قراءة المناقصات المحفوظة من localStorage عند التحميل
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(SAVED_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setSavedIds(parsed.filter((id): id is string => typeof id === 'string'));
        }
      }
    } catch {
      // تجاهل أخطاء قراءة localStorage
    } finally {
      setSavedHydrated(true);
    }
  }, []);

  // مزامنة المناقصات المحفوظة مع localStorage
  useEffect(() => {
    if (!savedHydrated) return;
    try {
      window.localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // تجاهل أخطاء الكتابة إلى localStorage
    }
  }, [savedIds, savedHydrated]);

  // تأخير البحث (Debounce) 300ms وإعادة الصفحة إلى 1
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 300);

    return () => window.clearTimeout(timer);
  }, [searchInput]);

  // جلب البيانات من GET /api/tenders
  useEffect(() => {
    if (!savedHydrated) return;

    const controller = new AbortController();

    async function fetchTenders() {
      setIsLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams();
        params.set('lang', locale);
        params.set('page', String(page));
        params.set('limit', String(PAGE_LIMIT));
        params.set('sort', sort);

        if (debouncedSearch.trim()) {
          params.set('q', debouncedSearch.trim());
        }
        if (category !== 'all') {
          params.set('category', category);
        }
        if (status !== 'all') {
          params.set('status', status);
        }
        if (region !== 'all') {
          params.set('region', region);
        }
        if (savedOnly) {
          params.set('savedOnly', 'true');
          params.set('savedIds', savedIds.join(','));
        }

        const response = await fetch(`/api/tenders?${params.toString()}`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`HTTP error ${response.status}`);
        }

        const payload: TendersApiResponse = await response.json();

        setTenders(payload.data ?? []);
        setTotal(payload.meta?.total ?? 0);
        setTotalPages(payload.meta?.totalPages ?? 1);
        setCategoryCounts(payload.meta?.categoryCounts ?? {});
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }
        setError(t('states.errorDescription'));
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    fetchTenders();

    return () => controller.abort();
  }, [
    locale,
    page,
    debouncedSearch,
    category,
    status,
    region,
    sort,
    savedOnly,
    savedIds,
    savedHydrated,
    retryCounter,
    t,
  ]);

  const handleToggleSave = useCallback((tenderId: string) => {
    setSavedIds((prev) =>
      prev.includes(tenderId)
        ? prev.filter((id) => id !== tenderId)
        : [...prev, tenderId]
    );
  }, []);

  const handleToggleSavedOnly = useCallback(() => {
    setSavedOnly((prev) => !prev);
    setPage(1);
  }, []);

  const handleCategoryChange = useCallback((value: Category | 'all') => {
    setCategory(value);
    setPage(1);
  }, []);

  const handleStatusChange = useCallback((value: TenderStatus | 'all') => {
    setStatus(value);
    setPage(1);
  }, []);

  const handleRegionChange = useCallback((value: Region | 'all') => {
    setRegion(value);
    setPage(1);
  }, []);

  const handleSortChange = useCallback((value: SortOrder) => {
    setSort(value);
    setPage(1);
  }, []);

  const handleResetFilters = useCallback(() => {
    setSearchInput('');
    setDebouncedSearch('');
    setCategory('all');
    setStatus('all');
    setRegion('all');
    setSort('soonest');
    setSavedOnly(false);
    setPage(1);
  }, []);

  const handleRetry = useCallback(() => {
    setRetryCounter((prev) => prev + 1);
  }, []);

  return (
    <div className="min-h-screen w-full min-w-0 bg-slate-50 text-slate-900">
      <Header
        savedOnly={savedOnly}
        savedCount={savedIds.length}
        onToggleSavedOnly={handleToggleSavedOnly}
      />

      <main className="mx-auto w-full min-w-0 max-w-7xl space-y-5 px-4 py-5 sm:space-y-6 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
        <FiltersBar
          searchQuery={searchInput}
          category={category}
          status={status}
          region={region}
          sort={sort}
          onSearchChange={setSearchInput}
          onCategoryChange={handleCategoryChange}
          onStatusChange={handleStatusChange}
          onRegionChange={handleRegionChange}
          onSortChange={handleSortChange}
          onResetFilters={handleResetFilters}
        />

        <div className="grid grid-cols-1 items-start gap-5 sm:gap-6 lg:grid-cols-12">
          {/* العمود الجانبي: الرسم البياني حسب التصنيف */}
          <aside className="min-w-0 lg:col-span-4">
            <CategoryChart categoryCounts={categoryCounts} />
          </aside>

          {/* العمود الرئيسي: قائمة المناقصات وحالاتها */}
          <section className="min-w-0 space-y-4 lg:col-span-8">
            {isLoading ? (
              <div
                role="status"
                aria-live="polite"
                className="flex min-h-[260px] w-full min-w-0 flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8"
              >
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-accent" />
                <p className="mt-3 text-sm font-medium text-slate-600">
                  {t('states.loading')}
                </p>
              </div>
            ) : error ? (
              <div
                role="alert"
                className="flex min-h-[260px] w-full min-w-0 flex-col items-center justify-center rounded-xl border border-red-200 bg-white p-6 text-center shadow-sm sm:p-8"
              >
                <h2 className="text-base font-bold text-red-700">
                  {t('states.errorTitle')}
                </h2>
                <p className="mt-1.5 max-w-md text-sm text-slate-600">
                  {t('states.errorDescription')}
                </p>
                <button
                  type="button"
                  onClick={handleRetry}
                  className="mt-4 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover cursor-pointer"
                >
                  {t('actions.retry')}
                </button>
              </div>
            ) : tenders.length === 0 ? (
              <div className="flex min-h-[260px] w-full min-w-0 flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">
                <h2 className="text-base font-bold text-slate-900">
                  {t('states.emptyTitle')}
                </h2>
                <p className="mt-1.5 max-w-md text-sm text-slate-600">
                  {t('states.emptyDescription')}
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-4 rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100 cursor-pointer"
                >
                  {t('actions.resetFilters')}
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2">
                  {tenders.map((tender) => (
                    <TenderCard
                      key={tender.id}
                      tender={tender}
                      isSaved={savedIds.includes(tender.id)}
                      onToggleSave={handleToggleSave}
                    />
                  ))}
                </div>

                <Pagination
                  page={page}
                  totalPages={totalPages}
                  total={total}
                  onPageChange={setPage}
                />
              </>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}