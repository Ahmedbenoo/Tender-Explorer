import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { Category, Locale, Tender, TendersApiResponse } from '@/types/tender';

const ALL_CATEGORIES: Category[] = [
  'it',
  'construction',
  'healthcare',
  'consulting',
  'maintenance',
  'supplies',
];

export async function GET(request: NextRequest) {
  try {
    // . Read data from tenders.json server 
    const filePath = path.join(process.cwd(), 'data', 'tenders.json');
    const fileContents = await fs.readFile(filePath, 'utf-8');
    const allTenders: Tender[] = JSON.parse(fileContents);

    // . Query Parameters
    const { searchParams } = new URL(request.url);

    // Error State
    if (searchParams.get('simulateError') === 'true') {
      return NextResponse.json(
        { error: 'Simulated server error' },
        { status: 500 }
      );
    }

    const q = (searchParams.get('q') || '').trim().toLowerCase();
    const lang: Locale = searchParams.get('lang') === 'en' ? 'en' : 'ar';
    const category = searchParams.get('category') || '';
    const status = searchParams.get('status') || '';
    const region = searchParams.get('region') || '';
    const sort = searchParams.get('sort') === 'latest' ? 'latest' : 'soonest';
    const savedOnly = searchParams.get('savedOnly') === 'true';
    const savedIdsParam = searchParams.get('savedIds') || '';

    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);
    const pageSize = 10;

    // . All Filters 
    let filtered = [...allTenders];

    // Saved Tenders fliter if enabled by user 
    if (savedOnly) {
      const savedSet = new Set(savedIdsParam.split(',').filter(Boolean));
      filtered = filtered.filter((tender) => savedSet.has(tender.id));
    }

    // Search the tender title based on the current language (ar or en)
    if (q) {
      filtered = filtered.filter((tender) =>
        tender.title[lang].toLowerCase().includes(q)
      );
    }

    // Integrated filters (Category + Status + Region)
    if (category) {
      filtered = filtered.filter((tender) => tender.category === category);
    }
    if (status) {
      filtered = filtered.filter((tender) => tender.status === status);
    }
    if (region) {
      filtered = filtered.filter((tender) => tender.region === region);
    }

    // This ensures the chart displays the distribution of all results that match the filters, rather than just the first 10.
    const categoryCounts = ALL_CATEGORIES.reduce((acc, cat) => {
      acc[cat] = 0;
      return acc;
    }, {} as Record<Category, number>);

    for (const tender of filtered) {
      if (tender.category in categoryCounts) {
        categoryCounts[tender.category] += 1;
      }
    }

    // . Sort by deadline 
    filtered.sort((a, b) => {
      const dateA = new Date(a.deadline).getTime();
      const dateB = new Date(b.deadline).getTime();
      return sort === 'soonest' ? dateA - dateB : dateB - dateA;
    });

    // . Pagination 10 tenders per page
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(page, totalPages);
    const startIndex = (safePage - 1) * pageSize;
    const paginatedTenders = filtered.slice(startIndex, startIndex + pageSize);

    // . Returning the final result
    const response: TendersApiResponse = {
      data: paginatedTenders,
      meta: {
        total,
        page: safePage,
        pageSize,
        totalPages,
        categoryCounts,
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error reading tenders data:', error);
    return NextResponse.json(
      { error: 'Failed to load tenders data' },
      { status: 500 }
    );
  }
}