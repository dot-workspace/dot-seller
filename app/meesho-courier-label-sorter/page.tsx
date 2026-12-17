import type { Metadata } from 'next';
import { SellerSiteFooter, SellerSiteHeader } from '@/components/SellerSiteNavigation';
import LandingLabelSorter from '@/components/LandingLabelSorter';
import '../landing.css';

export const metadata: Metadata = {
  title: 'Meesho Courier Label Sorter & AWB Picklist',
  description:
    'Sort Meesho shipping label PDFs by courier or SKU. Download courier-specific PDFs in a ZIP or export an AWB picklist as CSV for free.',
  alternates: { canonical: '/meesho-courier-label-sorter' },
};

const APP_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'Dot Seller — Meesho Courier Label Sorter',
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
  url: 'https://dot-seller.vercel.app/meesho-courier-label-sorter',
};

export default function MeeshoCourierLabelSorterPage() {
  return (
    <div className="lp-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(APP_JSON_LD) }}
      />

      <SellerSiteHeader page="courierSorter" />

      <main>
        <section className="lp-wrap lp-cropper" id="courier-sorter-tool" aria-labelledby="sorter-title">
          <div className="lp-hero-copy">
            <h1 id="sorter-title">Meesho Courier Label Sorter</h1>
            <p>
              Drop your mixed shipping label PDFs to auto-sort by Valmo, Shadowfax, Delhivery, XpressBees &amp; custom partners, verify 100% reconciliation, and download courier ZIPs + AWB CSV.
            </p>
          </div>
          <LandingLabelSorter />
        </section>
      </main>

      <SellerSiteFooter />
    </div>
  );
}
