import type { Metadata } from 'next';
import { SellerSiteFooter, SellerSiteHeader } from '@/components/SellerSiteNavigation';
import MergePdfTab from '@/components/MergePdfTab';
import '../landing.css';

export const metadata: Metadata = {
  title: 'Merge Multiple Meesho Label PDFs Free — Flipkart & Amazon PDF Merger',
  description:
    'Combine multiple Meesho, Flipkart, and Amazon shipping label PDFs into one clean print-ready PDF in seconds. Drag-and-drop reorder, select custom page ranges, 100% free and private in your browser.',
  alternates: { canonical: '/merge-meesho-label-pdf' },
};

const APP_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'Dot Seller — Free Meesho Label PDF Merger',
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
  url: 'https://dot-seller.vercel.app/merge-meesho-label-pdf',
};

export default function MergeMeeshoLabelPdfPage() {
  return (
    <div className="lp-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(APP_JSON_LD) }}
      />

      <SellerSiteHeader page="merge" />

      <main>
        <section className="lp-wrap lp-cropper" id="merge-pdf-tool" aria-labelledby="merge-title">
          <div className="lp-hero-copy">
            <h1 id="merge-title">Merge Label PDFs</h1>
            <p>
              Drop 2 or more Meesho, Flipkart, or Amazon PDFs to drag-reorder, pick page ranges, and combine them into one lossless PDF locally in your browser.
            </p>
          </div>
          <div className="lp-tool-frame">
            <MergePdfTab />
          </div>
        </section>
      </main>

      <SellerSiteFooter />
    </div>
  );
}
