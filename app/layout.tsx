import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Dot Seller — Meesho Label Sorter, SKU Picklist & Profit/RTO Analyzer',
  description:
    'Sort Meesho shipping labels by courier & SKU, crop 4x6 thermal labels, generate packing picklists, and analyze Meesho payment & RTO profit — 100% private in your browser.',
  icons: {
    icon: 'https://dotworkspace.vercel.app/assets/dot-workspace-icon.svg',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
