'use client';

import React from 'react';
import { useI18n } from '@/context/I18nContext';
import { Tender, TenderStatus } from '@/types/tender';

interface TenderCardProps {
  tender: Tender;
  isSaved: boolean;
  onToggleSave: (tenderId: string) => void;
}

const STATUS_STYLES: Record<TenderStatus, string> = {
  open: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  closing_soon: 'bg-amber-50 text-amber-700 border-amber-200',
  closed: 'bg-slate-100 text-slate-700 border-slate-200',
  awarded: 'bg-accent-soft text-accent border-accent-line',
};

export function TenderCard({
  tender,
  isSaved,
  onToggleSave,
}: TenderCardProps) {
  const { locale, t, formatCurrency, formatDate } = useI18n();

  const title = tender.title[locale] || tender.title.ar || tender.title.en;
  const agency = tender.agency[locale] || tender.agency.ar || tender.agency.en;
  const description =
    tender.description[locale] || tender.description.ar || tender.description.en;

  return (
    <article className="flex h-full min-w-0 flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5">
      <div className="min-w-0">
        {/* Top row: Tender number, status, and save button */}
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="max-w-full truncate rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs font-medium text-slate-700">
              {tender.id}
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                STATUS_STYLES[tender.status]
              }`}
            >
              {t(`statuses.${tender.status}`)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onToggleSave(tender.id)}
            aria-pressed={isSaved}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              isSaved
                ? 'border-saved bg-saved text-white hover:bg-saved-hover'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span>{isSaved ? t('actions.saved') : t('actions.save')}</span>
          </button>
        </div>

        {/* Address and Entity */}
        <h3 className="mt-3 line-clamp-2 text-base font-bold leading-snug text-slate-900 sm:text-lg">
          {title}
        </h3>
        <p className="mt-1 line-clamp-1 text-sm font-medium text-slate-600">
          {t('card.agency')}: <span className="text-slate-800">{agency}</span>
        </p>

        {/* description */}
        {description && (
          <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
            {description}
          </p>
        )}

        {/* Category and Region*/}
        <div className="mt-4 flex min-w-0 flex-wrap gap-2 text-xs">
          <span className="rounded-md bg-slate-50 px-2.5 py-1 font-medium text-slate-700 ring-1 ring-inset ring-slate-200">
            {t(`categories.${tender.category}`)}
          </span>
          <span className="rounded-md bg-slate-50 px-2.5 py-1 font-medium text-slate-700 ring-1 ring-inset ring-slate-200">
            {t(`regions.${tender.region}`)}
          </span>
        </div>
      </div>

      {/* Lower section: Estimated value and dates */}
      <dl className="mt-4 grid grid-cols-3 items-start gap-x-3 gap-y-2 border-t border-slate-100 pt-4 text-xs sm:mt-5">
        <div className="min-w-0">
          <dt className="text-slate-500">{t('card.estimatedValue')}</dt>
          <dd className="mt-0.5 whitespace-nowrap text-[11px] font-bold leading-snug text-slate-900 sm:text-sm">
            {formatCurrency(tender.estimatedValue, tender.currency)}
          </dd>
        </div>

        <div className="min-w-0">
          <dt className="text-slate-500">{t('card.publishedAt')}</dt>
          <dd className="mt-0.5 break-words font-semibold text-slate-800">
            {formatDate(tender.publishedAt)}
          </dd>
        </div>

        <div className="min-w-0">
          <dt className="text-slate-500">{t('card.deadline')}</dt>
          <dd className="mt-0.5 break-words font-semibold text-slate-800">
            {formatDate(tender.deadline)}
          </dd>
        </div>
      </dl>
    </article>
  );
}