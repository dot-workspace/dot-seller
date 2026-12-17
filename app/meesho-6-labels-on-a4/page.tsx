import type { Metadata } from 'next';
import { SellerSiteFooter, SellerSiteHeader } from '@/components/SellerSiteNavigation';
import LandingLabelSorter from '@/components/LandingLabelSorter';
import '../landing.css';

export const metadata: Metadata = {
  title: 'Print 6 Meesho Labels on One A4 Sheet',
  description:
    'Fit six Meesho shipping labels on one A4 sheet in a 2×3 grid. Preview the layout, then download a print-ready PDF with cut guides for free.',
  alternates: { canonical: '/meesho-6-labels-on-a4' },
};

const APP_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'Dot Seller — 6 Meesho Labels on 1 A4 Sheet Printer',
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
  url: 'https://dot-seller.vercel.app/meesho-6-labels-on-a4',
};

export default function MeeshoSixLabelsOnA4Page() {
  return (
    <div className="lp-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(APP_JSON_LD) }}
      />

      <SellerSiteHeader page="sixOnA4" />

      <main>
        <section className="lp-wrap lp-cropper" id="six-on-a4-tool" aria-labelledby="six-a4-title">
          <div className="lp-hero-copy">
            <h1 id="six-a4-title">Print 6 Meesho Labels on 1 A4 Sheet</h1>
            <p>
              Pre-set to 6 Labels / A4 (2×3 grid) with dashed cut guides and live Page 1 preview. Drop your Meesho PDF below to save up to 83% paper.
            </p>
          </div>
          <LandingLabelSorter initialLayout="a4-6up" />
        </section>
      </main>

      <SellerSiteFooter />
    </div>
  );
}
