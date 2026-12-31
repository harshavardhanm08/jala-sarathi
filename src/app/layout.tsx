import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://jala-sarathi.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Jala Sarathi | జల సారథి — Can I go to sea today? Ask by voice.",
  description:
    "Dawn voice harbour companion for Andhra Pradesh fishers. One voice agent with three specialists: Marine safety, Market price benchmarks, and Matsyakarula Sevalo governance support.",
  applicationName: "Jala Sarathi",
  alternates: {
    canonical: "/",
  },
  manifest: "/manifest.webmanifest",
  openGraph: {
    title: "Jala Sarathi — Can I go to sea today? Ask by voice.",
    description:
      "Voice-first Telugu, Tenglish, and English harbour companion for Andhra Pradesh fishers. Track 02 Fisheries • Team Keyboard Smashers AG-116.",
    url: "/",
    siteName: "Jala Sarathi",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Jala Sarathi — Can I go to sea today? Ask by voice.",
    description:
      "One voice agent, three specialists: Marine, Market, Governance for AP coastal harbours.",
  },
  icons: {
    icon: "/icons/icon.svg",
    apple: "/icons/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#0A2540",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Jala Sarathi",
    alternateName: "జల సారథి",
    description:
      "Dawn voice harbour companion for Andhra Pradesh fishers with Marine, Market, and Governance specialists.",
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    inLanguage: ["te", "en"],
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "INR",
    },
  };

  return (
    <html lang="te">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Telugu:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased selection:bg-[#E85D43] selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  );
}
