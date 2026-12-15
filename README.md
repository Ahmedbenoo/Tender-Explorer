# Tender Explorer

A bilingual (**Arabic / English**) web application built with **Next.js (App Router)** and **TypeScript** that allows companies to browse government tenders, filter and sort opportunities, save tenders of interest, and view category analytics—with full **RTL/LTR** layout mirroring.

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Run the development server:

```bash
npm run dev
```

3. Open the app at [http://localhost:3000/tenders](http://localhost:3000/tenders). The same list is also served at [http://localhost:3000](http://localhost:3000).

## Libraries & Technical Choices

Next.js (App Router) & TypeScript: Chosen for structured routing (`/tenders`), server-side route handlers (`GET /api/tenders`), and end-to-end type safety across tender models, query filters, and API responses.

Tailwind CSS: Used for consistent utility-first styling and responsive layouts from 360px mobile screens up to desktop, without relying on any pre-built admin or dashboard template.

Custom I18n context + `Intl` (`locales/ar.json`, `locales/en.json`): Every interface string lives in translation files. Arabic is the default, switching to English is instant, and the document direction (`dir="rtl"` / `dir="ltr"`) mirrors the layout. Numbers, SAR currency, and dates are formatted for the active locale.

Chart.js & react-chartjs-2: A horizontal bar chart of tender counts per category. The counts come from the API after the current search and filters are applied, and before pagination, so the chart describes the full filtered set. Tooltips and axes follow the locale and the RTL/LTR direction.

## Assumptions

- Saved tenders are stored in the browser under the `localStorage` key `tender_explorer_saved_ids`. There is no account. `savedOnly=true` in the URL still uses the saved ids of the browser that opens the link.
- The chosen language is stored in `localStorage` (`tender_explorer_locale`). A first visit with no saved language is Arabic.
- Search, category, status, region, deadline sort, page, and the saved-only view are written to the page URL. Defaults are omitted, so an unfiltered first page stays a clean path. Refreshing or sharing the link keeps the same view.
- The chart counts every tender that matches the filters, not only the 10 cards on the current page.
- Page size is fixed at 10 inside `GET /api/tenders`.

## Project Structure

```text
├── data/
│   └── tenders.json                 # Mock dataset (50 fictional tenders)
├── locales/
│   ├── ar.json                      # Arabic translations (default)
│   └── en.json                      # English translations
└── src/
    ├── app/
    │   ├── api/tenders/route.ts     # GET /api/tenders (search, filters, sort, pagination)
    │   ├── tenders/page.tsx         # Tender list route (/tenders)
    │   ├── page.tsx                 # Root entry route
    │   └── layout.tsx               # Root layout & I18nProvider wrapper
    ├── components/
    │   ├── Header.tsx               # Sticky header with saved counter & language switcher
    │   ├── FiltersBar.tsx           # Title search, category/status/region filters & deadline sort
    │   ├── CategoryChart.tsx        # Chart.js category breakdown synced with active filters
    │   ├── TenderCard.tsx           # Localized tender card with save/unsave toggle
    │   └── Pagination.tsx           # 10-items-per-page navigation
    ├── context/
    │   └── I18nContext.tsx          # Locale state, RTL/LTR direction & Intl formatters
    ├── lib/
    │   └── tender-query.ts          # Read and write the list filters in the URL
    └── types/
        └── tender.ts                # Shared TypeScript interfaces & types
```

## What I would improve with more time

- Add tests around `GET /api/tenders` (combined filters, both deadline sorts, page size) and a smoke check that Arabic sets `dir="rtl"`.
- Add a tender detail route. The list already shows a short description, but a full page was not part of this brief.
- Store the locale in a cookie so the first server render, including the browser tab title, matches the saved language. The tab title is bilingual today because the language choice lives in `localStorage` and is applied on the client.
- Back saved tenders with an account if they need to follow the user across devices. A shared `savedOnly` link cannot include someone else's saved ids.

## What I didn't finish

The required list is implemented: the mock API, search, combined filters, deadline sort, pagination of 10, save/unsave, Arabic and English with RTL, translated strings, localized numbers, currency and dates, the category chart, loading, empty and error states, and a layout that works at 360px and on desktop.

Not built, because the brief did not ask for them: user accounts, a tender detail page, and automated tests.

## Approximate Time Spent

6–8 hours total across the API route, localization and RTL/LTR layout, responsive UI, Chart.js, loading/empty/error states, URL state for the filters, and this README.
