// Import localStorage polyfill for SSR first
import "@/lib/localStorage-polyfill";

import { ErrorBoundary } from "@/components/error/ErrorBoundary";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider } from "@/lib/auth-context";
import { CSRFProvider } from "@/lib/csrf-context";
import { QueryProvider } from "@/providers/QueryProvider";
import { ToastProvider } from "@/providers/ToastProvider";
import { RouteWrapper } from "@/components/providers/RouteWrapper";
import {
  OrganizationSchema,
  WebSiteSchema,
  SoftwareApplicationSchema,
} from "@/components/seo";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";

import type { Metadata } from "next";

import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://eislagger.com";

export const metadata: Metadata = {
  title: {
    default: "EisLager Pro - Ice Cream Management Platform",
    template: "%s | EisLager Pro",
  },
  description:
    "Modern, multi-role platform that streamlines ice cream business operations from manufacturing to sales. Manage inventory, track orders, and optimize your ice cream business with real-time analytics.",
  keywords: [
    "ice cream",
    "inventory management",
    "SaaS",
    "manufacturing",
    "retail",
    "point of sale",
    "POS",
    "business management",
    "order tracking",
    "analytics",
    "ice cream business",
    "retail software",
  ],
  authors: [{ name: "EisLager Team" }],
  creator: "EisLager",
  publisher: "EisLager",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(siteUrl),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "EisLager Pro",
    title: "EisLager Pro - Ice Cream Management Platform",
    description:
      "Modern, multi-role platform that streamlines ice cream business operations from manufacturing to sales",
    images: [
      {
        url: `${siteUrl}/favicon.png`,
        width: 1200,
        height: 630,
        alt: "EisLager Pro - Ice Cream Management Platform",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "EisLager Pro - Ice Cream Management Platform",
    description:
      "Modern, multi-role platform that streamlines ice cream business operations from manufacturing to sales",
    images: [`${siteUrl}/favicon.png`],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION || "your-google-verification-code",
  },
  category: "Business Software",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.png" sizes="any" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />
        <link rel="canonical" href={siteUrl} />
      </head>
      <body className="min-h-screen bg-background font-sans antialiased">
        {/* Structured Data */}
        <OrganizationSchema
          name="EisLager Pro"
          url={siteUrl}
          logo={`${siteUrl}/favicon.png`}
          description="Modern, multi-role platform that streamlines ice cream business operations from manufacturing to sales"
        />
        <WebSiteSchema
          url={siteUrl}
          name="EisLager Pro"
          description="Modern, multi-role platform that streamlines ice cream business operations"
          potentialAction={{
            "@type": "SearchAction",
            target: {
              "@type": "EntryPoint",
              urlTemplate: `${siteUrl}/patron/browse?search={search_term_string}`,
            },
            "query-input": "required name=search_term_string",
          }}
        />
        <SoftwareApplicationSchema
          name="EisLager Pro"
          applicationCategory="BusinessApplication"
          operatingSystem="Web"
          offers={{
            "@type": "Offer",
            price: "29",
            priceCurrency: "USD",
          }}
          aggregateRating={{
            "@type": "AggregateRating",
            ratingValue: "4.8",
            reviewCount: "150",
          }}
        />
        <ErrorBoundary>
          <QueryProvider>
            <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
              <CSRFProvider>
                <AuthProvider>
                  <ToastProvider>
                    <RouteWrapper>
                      <div className="relative flex min-h-screen flex-col">
                        <div className="flex-1">{children}</div>
                      </div>
                    </RouteWrapper>
                  </ToastProvider>
                </AuthProvider>
              </CSRFProvider>
            </ThemeProvider>
          </QueryProvider>
        </ErrorBoundary>
        <GoogleAnalytics />
      </body>
    </html>
  );
}
