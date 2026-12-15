import { Category, Region, TenderStatus } from '@/types/tender';

export type DeadlineSort = 'soonest' | 'latest';

export interface TenderListQuery {
  q: string;
  category: Category | 'all';
  status: TenderStatus | 'all';
  region: Region | 'all';
  sort: DeadlineSort;
  page: number;
  savedOnly: boolean;
}

const CATEGORIES: ReadonlySet<string> = new Set<Category>([
  'it',
  'construction',
  'healthcare',
  'consulting',
  'maintenance',
  'supplies',
]);

const STATUSES: ReadonlySet<string> = new Set<TenderStatus>([
  'open',
  'closing_soon',
  'closed',
  'awarded',
]);

const REGIONS: ReadonlySet<string> = new Set<Region>([
  'riyadh',
  'makkah',
  'eastern',
  'madinah',
  'qassim',
  'asir',
]);

export function parseTenderQuery(params: {
  get(name: string): string | null;
}): TenderListQuery {
  const category = params.get('category') ?? '';
  const status = params.get('status') ?? '';
  const region = params.get('region') ?? '';
  const pageRaw = Number.parseInt(params.get('page') || '1', 10);

  return {
    q: (params.get('q') ?? '').trim(),
    category: CATEGORIES.has(category) ? (category as Category) : 'all',
    status: STATUSES.has(status) ? (status as TenderStatus) : 'all',
    region: REGIONS.has(region) ? (region as Region) : 'all',
    sort: params.get('sort') === 'latest' ? 'latest' : 'soonest',
    page: Number.isFinite(pageRaw) && pageRaw > 0 ? pageRaw : 1,
    savedOnly: params.get('savedOnly') === 'true',
  };
}

/** Defaults stay out of the query string so a clean visit has a clean URL. */
export function buildTenderHref(pathname: string, query: TenderListQuery): string {
  const params = new URLSearchParams();

  if (query.q) params.set('q', query.q);
  if (query.category !== 'all') params.set('category', query.category);
  if (query.status !== 'all') params.set('status', query.status);
  if (query.region !== 'all') params.set('region', query.region);
  if (query.sort !== 'soonest') params.set('sort', query.sort);
  if (query.page > 1) params.set('page', String(query.page));
  if (query.savedOnly) params.set('savedOnly', 'true');

  const qs = params.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}
