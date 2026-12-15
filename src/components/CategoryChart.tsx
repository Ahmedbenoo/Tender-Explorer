'use client';

import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
  type ChartOptions,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { useI18n } from '@/context/I18nContext';
import { Category } from '@/types/tender';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const CATEGORIES: Category[] = [
  'it',
  'construction',
  'healthcare',
  'consulting',
  'maintenance',
  'supplies',
];

interface CategoryChartProps {
  categoryCounts: Partial<Record<Category, number>>;
}

export function CategoryChart({ categoryCounts }: CategoryChartProps) {
  const { locale, dir, t, formatNumber } = useI18n();

  const labels = CATEGORIES.map((cat) => t(`categories.${cat}`));
  const values = CATEGORIES.map((cat) => categoryCounts[cat] ?? 0);
  const totalCount = values.reduce((sum, count) => sum + count, 0);

  const chartData = {
    labels,
    datasets: [
      {
        label: t('chart.countLabel'),
        data: values,
        backgroundColor: '#1396ED',
        hoverBackgroundColor: '#0E84D0',
        borderRadius: 6,
        maxBarThickness: 28,
      },
    ],
  };

  const options: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y',
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        rtl: dir === 'rtl',
        textDirection: dir,
        callbacks: {
          label: (ctx) => {
            const rawValue = typeof ctx.parsed.x === 'number' ? ctx.parsed.x : 0;
            return `${t('chart.countLabel')}: ${formatNumber(rawValue)}`;
          },
        },
      },
    },
    scales: {
      x: {
        beginAtZero: true,
        reverse: dir === 'rtl',
        ticks: {
          precision: 0,
          callback: (value) =>
            typeof value === 'number' ? formatNumber(value) : String(value),
        },
        grid: {
          color: '#f1f5f9',
        },
      },
      y: {
        position: dir === 'rtl' ? 'right' : 'left',
        ticks: {
          color: '#0A1629',
          font: {
            size: 12,
            family:
              locale === 'ar'
                ? 'var(--font-arabic), sans-serif'
                : 'var(--font-geist-sans), sans-serif',
          },
        },
        grid: {
          display: false,
        },
      },
    },
  };

  return (
    <section
      key={`${locale}-${dir}`}
      aria-label={t('chart.title')}
      className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
    >
      <div className="mb-4 flex min-w-0 flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
        <h2 className="min-w-0 text-base font-bold leading-snug text-slate-900">
          {t('chart.title')}
        </h2>
        <span className="shrink-0 text-xs font-medium text-slate-500">
          {t('chart.countLabel')}: {formatNumber(totalCount)}
        </span>
      </div>

      <div className="relative h-64 w-full min-w-0 overflow-hidden">
        <Bar data={chartData} options={options} />
      </div>
    </section>
  );
}