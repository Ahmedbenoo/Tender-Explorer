'use client';

import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useI18n } from '@/context/I18nContext';
import {
  Category,
  Region,
  Tender,
  TenderStatus,
  TendersApiResponse,
} from '@/types/tender';
import { buildTenderHref, parseTenderQuery, TenderListQuery } from '@/lib/tender-query';
import { Header } from '@/components/Header';
import { FiltersBar, SortOrder } from '@/components/FiltersBar';
import { CategoryChart } from '@/components/CategoryChart';
import { TenderCard } from '@/components/TenderCard';
import { Pagination } from '@/components/Pagination';

const SAVED_STORAGE_KEY = 'tender_explorer_saved_ids';
const PAGE_LIMIT = 10;

export default function HomePage() {
  return (
    <Suspense fallback={<ExplorerFallback />}>
      <TendersExplorer />
    </Suspense>
  );
}

function ExplorerFallback() {
  const { t } = useI18n();

  return (
    <div className="min-h-screen w-full min-w-0 bg-slate-50 text-slate-900">
      <main className="mx-auto w-full min-w-0 max-w-7xl px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
        <div
          role="status"
          aria-live="polite"
          className="flex min-h-[260px] w-full min-w-0 flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8"
        >
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-accent" />
          <p className="mt-3 text-sm font-medium text-slate-600">{t('states.loading')}</p>
        </div>
      </main>
    </div>
  );
}

function TendersExplorer() {
  const { locale, t } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = parseTenderQuery(searchParams);

  const [searchInput, setSearchInput] = useState(query.q);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [savedHydrated, setSavedHydrated] = useState(false);

  const [tenders, setTenders] = useState<Tender[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [categoryCounts, setCategoryCounts] = useState<
    Partial<Record<Category, number>>
  >({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCounter, setRetryCounter] = useState(0);

  const searchParamsRef = useRef(searchParams);
  searchParamsRef.current = searchParams;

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

  useEffect(() => {
    if (!savedHydrated) return;
    try {
      window.localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // تجاهل أخطاء الكتابة إلى localStorage
    }
  }, [savedIds, savedHydrated]);

  // رجوع المتصفح أو فتح رابط جاهز يحدّث صندوق البحث من العنوان
  useEffect(() => {
    setSearchInput(query.q);
  }, [query.q]);

  // البحث يتأخر 300ms قبل ما يتكتب في الرابط، من غير ما يمسح رقم الصفحة لو النص ما تغيّرش
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const current = parseTenderQuery(searchParamsRef.current);
      const nextQ = searchInput.trim();
      if (nextQ === current.q) return;

      router.replace(
        buildTenderHref(pathname, { ...current, q: nextQ, page: 1 }),
        { scroll: false }
      );
    }, 300);

    return () => window.clearTimeout(timer);
  }, [searchInput, pathname, router]);

  const replaceQuery = useCallback(
    (next: TenderListQuery) => {
      router.replace(buildTenderHref(pathname, next), { scroll: false });
    },
    [pathname, router]
  );

  useEffect(() => {
    if (!savedHydrated) return;

    const controller = new AbortController();

    async function fetchTenders() {
      setIsLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams();
        params.set('lang', locale);
        params.set('page', String(query.page));
        params.set('limit', String(PAGE_LIMIT));
        params.set('sort', query.sort);

        if (query.q) {
          params.set('q', query.q);
        }
        if (query.category !== 'all') {
          params.set('category', query.category);
        }
        if (query.status !== 'all') {
          params.set('status', query.status);
        }
        if (query.region !== 'all') {
          params.set('region', query.region);
        }
        if (query.savedOnly) {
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
        const responsePage = payload.meta?.page ?? query.page;

        setTenders(payload.data ?? []);
        setTotal(payload.meta?.total ?? 0);
        setTotalPages(payload.meta?.totalPages ?? 1);
        setCategoryCounts(payload.meta?.categoryCounts ?? {});

        if (responsePage !== query.page) {
          router.replace(
            buildTenderHref(pathname, { ...query, page: responsePage }),
            { scroll: false }
          );
        }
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
    query.q,
    query.category,
    query.status,
    query.region,
    query.sort,
    query.page,
    query.savedOnly,
    savedIds,
    savedHydrated,
    retryCounter,
    t,
    pathname,
    router,
  ]);

  const handleToggleSave = useCallback((tenderId: string) => {
    setSavedIds((prev) =>
      prev.includes(tenderId)
        ? prev.filter((id) => id !== tenderId)
        : [...prev, tenderId]
    );
  }, []);

  const handleToggleSavedOnly = useCallback(() => {
    replaceQuery({ ...query, savedOnly: !query.savedOnly, page: 1 });
  }, [query, replaceQuery]);

  const handleCategoryChange = useCallback(
    (value: Category | 'all') => {
      replaceQuery({ ...query, category: value, page: 1 });
    },
    [query, replaceQuery]
  );

  const handleStatusChange = useCallback(
    (value: TenderStatus | 'all') => {
      replaceQuery({ ...query, status: value, page: 1 });
    },
    [query, replaceQuery]
  );

  const handleRegionChange = useCallback(
    (value: Region | 'all') => {
      replaceQuery({ ...query, region: value, page: 1 });
    },
    [query, replaceQuery]
  );

  const handleSortChange = useCallback(
    (value: SortOrder) => {
      replaceQuery({ ...query, sort: value, page: 1 });
    },
    [query, replaceQuery]
  );

  const handleResetFilters = useCallback(() => {
    setSearchInput('');
    replaceQuery({
      q: '',
      category: 'all',
      status: 'all',
      region: 'all',
      sort: 'soonest',
      page: 1,
      savedOnly: false,
    });
  }, [replaceQuery]);

  const handleRetry = useCallback(() => {
    setRetryCounter((prev) => prev + 1);
  }, []);

  return (
    <div className="min-h-screen w-full min-w-0 bg-slate-50 text-slate-900">
      <Header
        savedOnly={query.savedOnly}
        savedCount={savedIds.length}
        onToggleSavedOnly={handleToggleSavedOnly}
      />

      <main className="mx-auto w-full min-w-0 max-w-7xl space-y-5 px-4 py-5 sm:space-y-6 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
        <FiltersBar
          searchQuery={searchInput}
          category={query.category}
          status={query.status}
          region={query.region}
          sort={query.sort}
          onSearchChange={setSearchInput}
          onCategoryChange={handleCategoryChange}
          onStatusChange={handleStatusChange}
          onRegionChange={handleRegionChange}
          onSortChange={handleSortChange}
          onResetFilters={handleResetFilters}
        />

        <div className="grid grid-cols-1 items-start gap-5 sm:gap-6 lg:grid-cols-12">
          <aside className="min-w-0 lg:col-span-4">
            <CategoryChart categoryCounts={categoryCounts} />
          </aside>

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
                  page={query.page}
                  totalPages={totalPages}
                  total={total}
                  onPageChange={(nextPage) => replaceQuery({ ...query, page: nextPage })}
                />
              </>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
