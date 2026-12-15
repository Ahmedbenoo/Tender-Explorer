# Tender Explorer

A bilingual (**Arabic / English**) web application built with **Next.js (App Router)** and **TypeScript** that allows companies to browse government tenders, filter and sort opportunities, save tenders of interest, and view category analytics—with full **RTL/LTR** layout mirroring.

## Getting Started

1. Install dependencies:
   ```bash
   npm install

2. Run the development server:
   ```bash
   npm run dev

3. Open the app:
   Navigate to http://localhost:3000/tenders (or http://localhost:3000).

## Libraries & Technical Choices

Next.js (App Router) & TypeScript: Chosen for structured routing (/tenders), server-side route handlers (GET /api/tenders), and end-to-end type safety across tender models, query filters, and API responses.

Tailwind CSS: Used for rapid, consistent utility-first styling and responsive layouts from 360px mobile screens up to desktop, without relying on any pre-built admin/dashboard template.

Custom I18n Context + Intl APIs (locales/ar.json, locales/en.json): Keeps every UI string in translation files with zero hard-coded interface text, defaults to Arabic with instant switching to English, mirrors the entire layout (dir="rtl" / dir="ltr"), and formats numbers, currencies (SAR), and dates per locale.

Chart.js & react-chartjs-2: Used to render a responsive bar chart of tender counts per category that dynamically reflects active search, filter, and saved-only states while adapting to RTL/LTR direction and localized number formatting.


## Project Structure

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
    └── types/
        └── tender.ts                # Shared TypeScript interfaces & types


## Approximate Time Spent

 6–8 hours total across API route implementation, localization & RTL/LTR layout mirroring, responsive UI components, Chart.js integration, edge-case states (loading, empty, error with retry), and documentation.