import TrafficTracker from '@/components/TrafficTracker';
import type { Metadata } from 'next';
import './globals.css';

const SITE_URL = 'https://dot-seller.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Dot Seller | Meesho Label Tools & Profit Calculator',
    template: '%s | Dot Seller',
  },
  description:
    'Free Meesho seller tools to crop and sort shipping labels, merge PDFs, print on A4 or 4×6 thermal paper, and calculate net profit after returns.',
  keywords: [
    'Meesho label cropper',
    'Meesho shipping label sorter',
    'Meesho 4 labels on A4',
    'Meesho 6 labels on A4',
    'Meesho 4x6 thermal label crop',
    'Meesho courier wise PDF sorter',
    'Meesho RTO profit calculator',
    'Meesho payment sheet analyzer',
    'SKU packing picklist AWB CSV',
    'Dot Seller',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    url: SITE_URL,
    siteName: 'Dot Seller',
    title: 'Dot Seller — Free Meesho Label Cropper, Courier Sorter & Profit/RTO Analyzer',
    description:
      'Sort 500+ Meesho labels in seconds, save up to 83% paper with 6-per-A4 printing, export AWB packing picklists, and spot RTO losses — 100% private in your browser.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Dot Seller — Free Meesho Label Sorter & Profit/RTO Analyzer',
    description:
      'Browser-side Meesho label cropper (4x6 thermal, 4-on-A4, 6-on-A4), courier ZIP exporter, AWB picklist CSV, and RTO profit calculator.',
  },
  icons: {
    icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
  },
  verification: {
    google: 'HFQAXOelaiEPShEvsouObnFDV-SsoD85ZvsNPU7hzsk',
  },
};

const SOFTWARE_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'Dot Seller',
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web Browser',
  url: SITE_URL,
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'INR',
  },
  description:
    'Free browser-based Meesho shipping label cropper, courier & SKU sorter (4x6 thermal, 4-per-A4, 6-per-A4), AWB packing picklist generator, and Meesho payment & RTO profit analyzer.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(SOFTWARE_JSON_LD) }}
        />
        <TrafficTracker />
        {children}
      </body>
    </html>
  );
}
