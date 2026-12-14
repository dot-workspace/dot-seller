import type { Metadata } from 'next';
import Link from 'next/link';
import { SellerSiteFooter, SellerSiteHeader, sellerRoutes } from '@/components/SellerSiteNavigation';
import MergePdfTab from '@/components/MergePdfTab';
import MarketplaceMarquee from '@/components/MarketplaceMarquee';
import RelatedToolsStrip from '@/components/RelatedToolsStrip';
import '../landing.css';

export const metadata: Metadata = {
  title: 'Merge Multiple Meesho Label PDFs Free — Flipkart & Amazon PDF Merger',
  description:
    'Combine multiple Meesho, Flipkart, and Amazon shipping label PDFs into one clean print-ready PDF in seconds. Drag-and-drop reorder, select custom page ranges, 100% free and private in your browser.',
  alternates: { canonical: '/merge-meesho-label-pdf' },
  openGraph: {
    title: 'Merge Multiple Meesho Label PDFs Free | Dot Seller',
    description:
      'Merge bulk Meesho, Flipkart, and Amazon label or invoice PDFs into one single file locally in your browser—no uploads, no watermark, no sign-in.',
    url: '/merge-meesho-label-pdf',
  },
};

const FAQS = [
  {
    q: 'How do I merge multiple Meesho shipping label PDFs into one file?',
    a: 'Drop 2 or more Meesho, Flipkart, or Amazon label PDFs into the tool above, arrange them in the exact order you want (drag-and-drop or A→Z), and click "Merge & Download PDF". You get one combined PDF immediately.',
  },
  {
    q: 'Can I select only specific pages from a label PDF before merging?',
    a: 'Yes. Every uploaded PDF shows an optional Page Range box—enter ranges like "1-5, 8, 10-12" to include only the labels you want, or leave it blank to include all pages.',
  },
  {
    q: 'Does Dot Seller add watermarks or reduce barcode quality when merging PDFs?',
    a: 'Never. Dot Seller copies the original vector PDF pages losslessly using pdf-lib, so every AWB barcode, QR code, and customer address prints at 100% original sharpness with zero watermarks.',
  },
  {
    q: 'Can I merge Flipkart, Amazon, and Meesho label PDFs together?',
    a: 'Yes. The PDF merger works with any standard PDF—whether it is Meesho shipping labels, Flipkart invoices, Amazon Easy Ship labels, or warehouse manifests—even if pages have different sizes.',
  },
  {
    q: 'Are my shipping label PDFs uploaded to any server?',
    a: 'No. Merging happens 100% locally inside your browser. Your customer names, phone numbers, and order PDFs never leave your computer or phone.',
  },
  {
    q: 'Can I crop or sort the merged PDF by courier afterwards?',
    a: 'Yes! Once merged, you can drop the combined PDF into our Meesho Label Cropper or Courier Label Sorter to auto-group by Valmo, Shadowfax, Delhivery, XpressBees and print 4-on-A4, 6-on-A4, or 4×6 thermal.',
  },
];

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Dot Seller — Free Meesho Label PDF Merger',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
    url: 'https://dot-seller.vercel.app/merge-meesho-label-pdf',
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  },
];

export default function MergeMeeshoLabelPdfPage() {
  return (
    <div className="lp-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />

      <SellerSiteHeader page="merge" />

      <main>
        <section className="lp-wrap lp-cropper" id="merge-pdf-tool" aria-labelledby="merge-title">
          <div className="lp-hero-copy">
            <span className="lp-kicker"><span className="lp-dot" /> FREE BROWSER-LOCAL PDF MERGER</span>
            <h1 id="merge-title">Merge Multiple Meesho Label PDFs Free</h1>
            <p>
              Combine morning, afternoon, and multi-store Meesho, Flipkart &amp; Amazon shipping label PDFs into one clean print-ready file. Drag to reorder, pick exact page ranges, and download with zero uploads.
            </p>
          </div>
          <div className="lp-tool-frame">
            <MergePdfTab />
          </div>
        </section>

        <MarketplaceMarquee label="Works seamlessly with Meesho, Flipkart, Amazon & multi-marketplace PDFs" />

        {/* Feature Benefits Split */}
        <section className="lp-wrap lp-section lp-split" id="why">
          <div className="lp-metric-card">
            <span className="lp-kicker">WHY MERGE BEFORE PRINTING</span>
            <h3>One click instead of 12 print dialogs.</h3>
            <div className="lp-meter-row">
              <span><b>Opening 10 PDFs manually</b></span>
              <span className="lp-meter-track"><i style={{ width: '100%', background: '#94a3b8' }} /></span>
              <strong>10–15 min</strong>
            </div>
            <div className="lp-meter-row">
              <span><b>Merge all in Dot Seller</b></span>
              <span className="lp-meter-track"><i style={{ width: '12%', background: '#16a34a' }} /></span>
              <strong style={{ color: '#15803d' }}>&lt; 3 sec</strong>
            </div>
            <div className="lp-meter-total">
              <span>Barcode quality &amp; watermarks</span>
              <strong>100% Lossless · Free</strong>
            </div>
          </div>

          <div className="lp-section-copy">
            <span className="lp-kicker">HOW EVERY FEATURE HELPS YOU</span>
            <h2>Built for sellers handling multiple order batches every day.</h2>
            <p>
              Meesho and Flipkart panels split large order queues into separate PDF downloads—or you manage 2–3 seller accounts on the same packing desk. Printing each file separately wastes time and causes missed orders.
            </p>
            <ul className="lp-checks">
              <li><b>Drag-and-drop reordering:</b> Place urgent pickup batches or specific stores at the top before printing.</li>
              <li><b>Per-file Page Range picker:</b> Need only pages <code>1-8, 12</code> from a batch? Exclude cancelled orders cleanly.</li>
              <li><b>Lossless vector merge:</b> Barcodes and QR codes stay razor-sharp for courier pickup scanners.</li>
            </ul>
            <Link href={sellerRoutes.label} className="lp-text-link">
              Want to crop &amp; sort by courier too? Try Label Cropper →
            </Link>
          </div>
        </section>

        {/* Feature Grid */}
        <section className="lp-wrap lp-section" id="features">
          <div className="lp-heading">
            <span className="lp-kicker">WHAT EACH FEATURE DOES</span>
            <h2>Simple controls designed for daily warehouse speed.</h2>
            <p>No file-size traps, no login walls, and no slow cloud queues.</p>
          </div>
          <div className="lp-feature-grid">
            <article className="lp-feature-card">
              <div className="lp-icon-badge">⇅</div>
              <h3>Drag, Reorder &amp; Sort A–Z</h3>
              <p>Reorder PDFs by dragging rows, using ↑ / ↓ buttons, or sorting A→Z / Z→A so your print stack matches your packing sequence.</p>
            </article>
            <article className="lp-feature-card">
              <div className="lp-icon-badge mint">✂</div>
              <h3>Custom Page Range Filter</h3>
              <p>Skip already-printed or cancelled labels without editing PDFs externally. Just type <code>1-10, 15</code> next to any file.</p>
            </article>
            <article className="lp-feature-card">
              <div className="lp-icon-badge peach">🔒</div>
              <h3>100% Private Local Merge</h3>
              <p>Zero files are uploaded to any server. Customer addresses, COD amounts, and GST invoices stay completely on your own device.</p>
            </article>
          </div>
        </section>

        {/* 3-Step Band */}
        <section className="lp-band" id="how-it-works">
          <div className="lp-wrap lp-section">
            <div className="lp-heading">
              <span className="lp-kicker">3-STEP WORKFLOW</span>
              <h2>Merge your shipping PDFs in under 10 seconds.</h2>
              <p>Works on Windows, Mac, and mobile browsers with zero software installation.</p>
            </div>
            <ol className="lp-steps">
              <li>
                <span className="lp-step-num">01</span>
                <h3>Add 2 or more PDFs</h3>
                <p>Drop your Meesho, Flipkart, or Amazon shipping label PDFs into the drop zone above—or add more files anytime.</p>
              </li>
              <li>
                <span className="lp-step-num">02</span>
                <h3>Arrange order &amp; page ranges</h3>
                <p>Drag files into your preferred sequence, optionally set page ranges, and give your combined file a clear output name.</p>
              </li>
              <li>
                <span className="lp-step-num">03</span>
                <h3>Download one clean PDF</h3>
                <p>Click <b>Merge &amp; Download PDF</b> to save one lossless combined PDF ready for thermal printing, A4 printing, or courier sorting.</p>
              </li>
            </ol>
            <div style={{ textAlign: 'center' }}>
              <a href="#merge-pdf-tool" className="lp-btn primary">
                Merge Label PDFs Now →
              </a>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="lp-wrap lp-section lp-faq-grid" id="faq">
          <div>
            <span className="lp-kicker">COMMON QUESTIONS</span>
            <h2 style={{ margin: '10px 0 0', fontSize: 34, lineHeight: 1.15, letterSpacing: '-0.03em', color: '#111827' }}>
              Everything about<br />merging label PDFs.
            </h2>
          </div>
          <div className="lp-faq-list">
            {FAQS.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <RelatedToolsStrip current="merge" />

        <section className="lp-wrap">
          <div className="lp-final">
            <img src="/favicon.svg" alt="Dot Seller" width={52} height={52} />
            <h2>Ten messy label PDFs in.<br />One clean file out.</h2>
            <p>Merge your Meesho, Flipkart, and Amazon PDFs free—100% locally in your browser.</p>
            <a href="#merge-pdf-tool" className="lp-btn primary">
              Start Merging PDFs Free →
            </a>
          </div>
        </section>
      </main>

      <SellerSiteFooter />
    </div>
  );
}
