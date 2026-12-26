import type { Metadata, Viewport } from "next";
import { Mona_Sans } from "next/font/google";
import { AnalyticsConsent } from "@/components/analytics-consent";
import { SiteFooter } from "@/components/site-footer";
import { FloatingContact } from "@/components/floating-contact";
import { BrandIcon } from "@/components/brand-icons";
import { PageMotion } from "@/components/page-motion";
import { SiteHeader } from "@/components/site-header";
import { appearanceScript } from "@/lib/appearance-script";
import { contact, siteUrl } from "@/lib/profile";
import "./globals.css";

const mona = Mona_Sans({ subsets: ["latin"], axes: ["wdth"], variable: "--font-mona", display: "swap" });

const configuredGaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() ?? "";
const gaMeasurementId = /^G-[A-Z0-9]+$/i.test(configuredGaId) ? configuredGaId.toUpperCase() : null;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "Omar Rezk",
  title: { default: "Omar Rezk | Data Engineering, Data Analytics and Business Intelligence", template: "%s | Omar Rezk" },
  authors: [{ name: "Omar Rezk", url: siteUrl }],
  creator: "Omar Rezk",
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#131824" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={mona.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: appearanceScript }} />
        <noscript><style>{".js-only{display:none!important}.talk-link{position:static;float:right;margin:1rem}"}</style></noscript>
      </head>
      <body className="min-h-dvh antialiased">
        <a className="skip-link" href="#main-content">Skip to content</a>
        <SiteHeader />
        <main id="main-content" tabIndex={-1} className="overflow-clip outline-none">{children}</main>
        <PageMotion />
        <SiteFooter />
        <FloatingContact href={contact.whatsapp}>
          <BrandIcon name="whatsapp" className="size-5" />
          Let’s talk
        </FloatingContact>
        {gaMeasurementId ? <AnalyticsConsent measurementId={gaMeasurementId} /> : null}
      </body>
    </html>
  );
}
