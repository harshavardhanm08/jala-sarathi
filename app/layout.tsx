import type { Metadata, Viewport } from 'next';
import './globals.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://jala-sarathi.vercel.app';

export const metadata: Metadata = {
  title: 'Jala Sarathi',
  description:
    'Telugu, Tenglish and English voice companion for Andhra Pradesh fisherfolk — marine advisories, fish reference prices and scheme guidance.',
  keywords: [
    'Jala Sarathi',
    'fisherfolk',
    'voice assistant',
    'Telugu',
    'marine advisory',
    'Andhra Pradesh',
    'fisheries',
    'Visakhapatnam',
  ],
  metadataBase: new URL(siteUrl),
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Jala Sarathi',
    description: 'Can I go to sea today? Ask by voice. One voice agent, three specialists.',
    type: 'website',
    images: ['/icon.svg'],
  },
  twitter: {
    card: 'summary',
    title: 'Jala Sarathi',
    description: 'Voice companion for Andhra Pradesh fisherfolk.',
  },
  manifest: '/manifest.webmanifest',
};

export const viewport: Viewport = {
  themeColor: '#0A2540',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Jala Sarathi',
    description: 'Voice companion for Andhra Pradesh fisherfolk.',
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Web',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
  };

  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/icon.svg" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        {children}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){});});}",
          }}
        />
      </body>
    </html>
  );
}
