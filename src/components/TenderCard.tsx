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
  awarded: 'bg-blue-50 text-blue-700 border-blue-200',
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
    <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-sm">
      <div>
        {/* Top row: Tender number, status, and save button */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs font-medium text-slate-700">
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
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              isSaved
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span>{isSaved ? t('actions.saved') : t('actions.save')}</span>
          </button>
        </div>

        {/* Address and Entity */}
        <h3 className="mt-3 text-lg font-bold leading-snug text-slate-900">
          {title}
        </h3>
        <p className="mt-1 text-sm font-medium text-slate-600">
          {t('card.agency')}: <span className="text-slate-800">{agency}</span>
        </p>

        {/* description */}
        {description && (
          <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
            {description}
          </p>
        )}

        {/* Category and Region*/}
        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <span className="rounded-md bg-slate-50 px-2.5 py-1 font-medium text-slate-700 ring-1 ring-inset ring-slate-200">
            {t(`categories.${tender.category}`)}
          </span>
          <span className="rounded-md bg-slate-50 px-2.5 py-1 font-medium text-slate-700 ring-1 ring-inset ring-slate-200">
            {t(`regions.${tender.region}`)}
          </span>
        </div>
      </div>

      {/* Lower section: Estimated value and dates */}
      <dl className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 text-xs sm:grid-cols-3">
        <div>
          <dt className="text-slate-500">{t('card.estimatedValue')}</dt>
          <dd className="mt-0.5 text-sm font-bold text-slate-900">
            {formatCurrency(tender.estimatedValue, tender.currency)}
          </dd>
        </div>

        <div>
          <dt className="text-slate-500">{t('card.publishedAt')}</dt>
          <dd className="mt-0.5 font-semibold text-slate-800">
            {formatDate(tender.publishedAt)}
          </dd>
        </div>

        <div>
          <dt className="text-slate-500">{t('card.deadline')}</dt>
          <dd className="mt-0.5 font-semibold text-slate-800">
            {formatDate(tender.deadline)}
          </dd>
        </div>
      </dl>
    </article>
  );
}