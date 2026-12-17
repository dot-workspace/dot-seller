import type { Metadata } from 'next';
import { SellerSiteFooter, SellerSiteHeader } from '@/components/SellerSiteNavigation';
import LandingLabelSorter from '@/components/LandingLabelSorter';
import '../landing.css';

export const metadata: Metadata = {
  title: 'Free Meesho Label Cropper for 4×6 Thermal & A4',
  description:
    'Crop Meesho shipping labels for 4×6 thermal printers or print 4 or 6 per A4 sheet. Sort by courier and export AWB picklists for free in your browser.',
  alternates: { canonical: '/meesho-label-cropper' },
};

const APP_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'Dot Seller — Free Meesho Label Cropper',
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
  url: 'https://dot-seller.vercel.app/meesho-label-cropper',
};

export default function MeeshoLabelCropperPage() {
  return (
    <div className="lp-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(APP_JSON_LD) }}
      />

      <SellerSiteHeader page="label" />

      <main>
        <section className="lp-wrap lp-cropper" id="label-sorter" aria-labelledby="cropper-title">
          <div className="lp-hero-copy">
            <h1 id="cropper-title">Free Meesho Label Cropper</h1>
            <p>
              Drop your shipping label PDFs to auto-crop for 4×6 thermal, 4-per-A4, or 6-per-A4 sheets and download print-ready files locally in your browser.
            </p>
          </div>
          <LandingLabelSorter />
        </section>
      </main>

      <SellerSiteFooter />
    </div>
  );
}
