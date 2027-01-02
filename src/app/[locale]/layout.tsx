import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { InstallPrompt } from "@/components/layout/InstallPrompt";
import { ServiceWorkerRegister } from "@/components/layout/ServiceWorkerRegister";
import { SiteAttribution } from "@/components/analytics/SiteAttribution";
import { Analytics } from "@vercel/analytics/next";
import { BRAND_NAME, BRAND_TAGLINE } from "@/lib/brand";
import { serializeJsonLd, siteStructuredData } from "@/lib/structured-data";
import type { Locale } from "@/types";
import "../globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://127.0.0.1:3000").replace(/\/$/, "");

export const viewport: Viewport = {
  themeColor: "#0A0E1E",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const lang = locale === "zh" ? "zh" : "en";
  return {
    metadataBase: new URL(siteUrl),
    manifest: "/manifest.webmanifest",
    applicationName: BRAND_NAME,
    // Google Search Console domain ownership (HTML tag method). Kept permanently:
    // Google re-checks this tag periodically after verification.
    verification: {
      google: "JsXAAqIEOnU68wKXZS-O5SXuM3qXgZgqgMY9bHsYfKg",
    },
    icons: {
      icon: [
        { url: "/brand/favicon.svg", type: "image/svg+xml" },
        { url: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
        { url: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
      apple: [{ url: "/brand/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    },
    appleWebApp: {
      capable: true,
      statusBarStyle: "black-translucent",
      title: BRAND_NAME,
    },
    title: {
      default: `${BRAND_NAME} — ${BRAND_TAGLINE}`,
      template: "%s",
    },
    description:
      "AI-powered astrology for self-discovery. Explore your birth chart, daily horoscope and relationships in English and 中文.",
    openGraph: {
      type: "website",
      siteName: BRAND_NAME,
      title: `${BRAND_NAME} — ${BRAND_TAGLINE}`,
      description: "Real astronomical birth charts, bilingual AI readings and privacy-safe share cards.",
      locale: lang === "zh" ? "zh_CN" : "en_US",
      alternateLocale: [lang === "zh" ? "en_US" : "zh_CN"],
      images: [
        {
          url: `/og/og-${lang}.png`,
          width: 1200,
          height: 630,
          alt: `${BRAND_NAME} — ${BRAND_TAGLINE}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${BRAND_NAME} — ${BRAND_TAGLINE}`,
      description: "Real astronomical birth charts and bilingual AI readings.",
      images: [`/og/og-${lang}.png`],
    },
    robots: { index: true, follow: true },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const lang: Locale = locale === "zh" ? "zh" : "en";
  const messages = await getMessages();

  return (
    <html
      lang={locale}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="cosmic-sky min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(siteStructuredData(lang)) }}
        />
        <NextIntlClientProvider messages={messages}>
          <SiteHeader />
          <div className="flex-1">{children}</div>
          <SiteFooter locale={lang} />
          <InstallPrompt />
          <ServiceWorkerRegister />
          <SiteAttribution />
          <Analytics />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
