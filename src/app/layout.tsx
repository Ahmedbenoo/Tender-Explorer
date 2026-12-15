import type { Metadata } from "next";
import { Cairo, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { I18nProvider } from "@/context/I18nContext"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});


const cairo = Cairo({
  variable: "--font-arabic",
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Tenders Explorer | مستكشف المناقصات",
  description: "Bilingual Tender Explorer with server-side filtering, RTL/LTR support, and analytics",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (  
    <html
      lang="ar"
      dir="rtl"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${cairo.variable} h-full antialiased`}
    >
      <body className="flex min-h-full min-w-0 flex-col">
        <I18nProvider>{children}</I18nProvider>
      </body>
    </html>
  );
}
