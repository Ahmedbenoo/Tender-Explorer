export type Locale = 'ar' | 'en';

export type Category =
  | 'it'
  | 'construction'
  | 'healthcare'
  | 'consulting'
  | 'maintenance'
  | 'supplies';

export type TenderStatus = 'open' | 'closing_soon' | 'closed' | 'awarded';

export type Region =
  | 'riyadh'
  | 'makkah'
  | 'eastern'
  | 'madinah'
  | 'qassim'
  | 'asir';

export interface LocalizedText {
  ar: string;
  en: string;
}

export interface Tender {
  id: string;
  title: LocalizedText;
  agency: LocalizedText;
  category: Category;
  region: Region;
  status: TenderStatus;
  publishedAt: string;
  deadline: string;
  estimatedValue: number;
  currency: string;
  description: LocalizedText;
}

export interface TendersApiResponse {
  data: Tender[];
  meta: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
    categoryCounts: Record<Category, number>;
  };
}