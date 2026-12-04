import "./globals.css";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Navbar } from "@/components/Navbar";
import { BackgroundStars } from "@/components/BackgroundStars";
import { personJsonLd, safeJsonLd, websiteJsonLd } from "@/lib/seo";
import { PAGE_METADATA } from "@/data/seo-metadata";

const geistSans = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export const metadata: Metadata = PAGE_METADATA.home;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`dark ${geistSans.variable} ${geistMono.variable}`}
      style={{ colorScheme: "dark" }}
    >
      <head>
        {/* Security headers live in scripts/site-http.ts; scripts/add-csp.ts adds the hashed script CSP. */}
        <link rel="manifest" href="/manifest.json" />
        <link
          rel="alternate"
          type="application/rss+xml"
          title="Joel Hägvall - Blog"
          href="/feed.xml"
        />
        <link rel="describedby" type="text/plain" href="/llms.txt" />
        <link rel="describedby" type="text/markdown" href="/llms-full.txt" />
      </head>
      <body className="font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(personJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(websiteJsonLd) }}
        />
        {/* Skip to main content link for keyboard/screen reader users */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-100 focus:px-4 focus:py-2 focus:bg-background focus:text-foreground focus:rounded-md focus:ring-2 focus:ring-ring focus:outline-hidden"
        >
          Skip to main content
        </a>
        <div className="fixed inset-0 z-0 pointer-events-none bg-background">
          <BackgroundStars overlay />
        </div>
        <Navbar />
        <main id="main-content" className="relative z-10">
          {children}
        </main>
      </body>
    </html>
  );
}
