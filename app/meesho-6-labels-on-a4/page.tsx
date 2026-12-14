import type { Metadata } from 'next';
import { SellerSiteFooter, SellerSiteHeader } from '@/components/SellerSiteNavigation';
import LandingLabelSorter from '@/components/LandingLabelSorter';
import MarketplaceMarquee from '@/components/MarketplaceMarquee';
import RelatedToolsStrip from '@/components/RelatedToolsStrip';
import '../landing.css';

export const metadata: Metadata = {
  title: 'Print 6 Meesho Labels on 1 A4 Sheet Free — Save 83% Paper (2×3 Grid)',
  description:
    'Fit 6 Meesho shipping labels cleanly on a single A4 page (2×3 grid) with auto-cropped margins, dashed cut guides, and live Page 1 preview. Save up to 83% paper & toner—100% free in your browser.',
  alternates: { canonical: '/meesho-6-labels-on-a4' },
  openGraph: {
    title: 'Print 6 Meesho Labels on 1 A4 Sheet (Save 83% Paper) | Dot Seller',
    description:
      'Stop wasting A4 sheets. Crop and pack 6 Meesho shipping labels per A4 page with live preview, courier sorting, and crisp scannable barcodes.',
    url: '/meesho-6-labels-on-a4',
  },
};

const FAQS = [
  {
    q: 'Are barcodes clearly scannable when printing 6 Meesho labels on 1 A4 sheet?',
    a: 'Yes! Dot Seller auto-crops empty whitespace around each Meesho shipping label first, then scales the actual label cleanly into a 2×3 A4 grid with crisp vector sharpness. Pickup scanners read Valmo, Shadowfax, Delhivery, and XpressBees barcodes easily.',
  },
  {
    q: 'How much paper and money do I actually save with 6 labels per A4?',
    a: 'Raw Meesho PDFs print 1 label per A4 sheet (500 labels = 500 sheets). With 4-per-A4 you use 125 sheets (75% savings). With 6-per-A4 you use only 84 sheets—saving 83% on A4 paper and reducing cutting & printer wear.',
  },
  {
    q: 'Can I preview how my 6-on-A4 sheet will look before downloading?',
    a: 'Yes. Dot Seller shows both a sheet layout diagram and a live rendered Page 1 preview using your real uploaded Meesho labels—so you can compare 4-per-A4 vs 6-per-A4 before hitting Print.',
  },
  {
    q: 'Does it add cut lines between the 6 labels on the A4 sheet?',
    a: 'Yes. Clean light dashed cut guides are drawn automatically along the 2×3 grid boundaries so your packing team can slice 6 labels cleanly with scissors or a paper cutter.',
  },
  {
    q: 'What printer settings should I use when printing the 6-on-A4 PDF?',
    a: 'Select Paper Size: A4, Scale: "Actual Size" or "100%" (avoid "Fit to Printable Area" if it shrinks margins too much), and Print Quality: Standard/High so small text and barcodes stay sharp.',
  },
  {
    q: 'Can I switch to 4×6 thermal or 4-on-A4 anytime?',
    a: 'Yes! Use the Print Layout dropdown right above the dropzone to switch instantly between 6 Labels / A4 (2×3), 4 Labels / A4 (2×2), and 1 Label / Page (Thermal 4×6).',
  },
];

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Dot Seller — 6 Meesho Labels on 1 A4 Sheet Printer',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
    url: 'https://dot-seller.vercel.app/meesho-6-labels-on-a4',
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

export default function MeeshoSixLabelsOnA4Page() {
  return (
    <div className="lp-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />

      <SellerSiteHeader page="sixOnA4" />

      <main>
        <section className="lp-wrap lp-cropper" id="six-on-a4-tool" aria-labelledby="six-a4-title">
          <div className="lp-hero-copy">
            <span className="lp-kicker"><span className="lp-dot green" /> SAVE UP TO 83% ON A4 PAPER</span>
            <h1 id="six-a4-title">Print 6 Meesho Labels on 1 A4 Sheet</h1>
            <p>
              Even 4 labels per A4 leaves wasted space. Dot Seller crops blank margins and packs 6 crisp, scannable Meesho shipping labels onto every A4 page (2×3 grid) with dashed cut guides and a live Page 1 preview.
            </p>
          </div>
          <LandingLabelSorter initialLayout="a4-6up" />
        </section>

        <MarketplaceMarquee label="Save paper & ink every day across Meesho, Flipkart & Amazon A4 printing" />

        {/* Paper Savings Math Card */}
        <section className="lp-wrap lp-section lp-split" id="why">
          <div className="lp-metric-card">
            <span className="lp-kicker">REAL PAPER &amp; COST SAVINGS (600 ORDERS)</span>
            <h3>4-on-A4 vs 6-on-A4 Sheet Math.</h3>
            <div className="lp-meter-row">
              <span><b>1 Label / A4</b> (Raw Meesho)</span>
              <span className="lp-meter-track"><i style={{ width: '100%', background: '#94a3b8' }} /></span>
              <strong>600 sheets</strong>
            </div>
            <div className="lp-meter-row">
              <span><b>4 Labels / A4</b> (2×2 Grid)</span>
              <span className="lp-meter-track"><i style={{ width: '25%' }} /></span>
              <strong>150 sheets</strong>
            </div>
            <div className="lp-meter-row">
              <span><b>6 Labels / A4</b> (2×3 Grid)</span>
              <span className="lp-meter-track"><i style={{ width: '17%', background: '#16a34a' }} /></span>
              <strong style={{ color: '#15803d' }}>100 sheets</strong>
            </div>
            <div className="lp-meter-total">
              <span>Paper saved every 600 orders</span>
              <strong>500 A4 sheets (83%)</strong>
            </div>
          </div>

          <div className="lp-section-copy">
            <span className="lp-kicker">WHY 6-ON-A4 BEATS 4-ON-A4</span>
            <h2>Cut your monthly A4 paper bill without buying a thermal printer.</h2>
            <p>
              Many growing Meesho sellers print on a regular HP, Canon, or Epson A4 printer. After testing hundreds of real shipping labels, we saw that 4-on-A4 still left wide unused margins on every sheet.
            </p>
            <ul className="lp-checks">
              <li><b>Smart auto-crop first:</b> Trims blank invoice margins so all 6 labels maximize readable font &amp; barcode area.</li>
              <li><b>Live Page 1 preview:</b> Visually inspect your real labels in 2×3 layout before printing a single sheet.</li>
              <li><b>Bonus Courier Sorting:</b> Labels on each A4 sheet are already grouped by Valmo, Shadowfax, Delhivery &amp; XpressBees.</li>
            </ul>
            <a href="#six-on-a4-tool" className="lp-text-link">
              Preview your Meesho PDF in 6-on-A4 right now →
            </a>
          </div>
        </section>

        {/* Feature Cards */}
        <section className="lp-wrap lp-section" id="features">
          <div className="lp-heading">
            <span className="lp-kicker">DESIGNED FOR REGULAR A4 PRINTERS</span>
            <h2>Every detail tuned for fast cutting and clean scanning.</h2>
            <p>Built from real daily Meesho seller testing on inkjet and laser printers.</p>
          </div>
          <div className="lp-feature-grid">
            <article className="lp-feature-card">
              <div className="lp-icon-badge">⊞</div>
              <h3>Precision 2×3 Grid + Cut Guides</h3>
              <p>Balanced margins and subtle dashed cut lines let your packing team slice 6 labels straight without accidentally cutting barcodes.</p>
            </article>
            <article className="lp-feature-card">
              <div className="lp-icon-badge mint">👁</div>
              <h3>Real Page 1 Sheet Preview</h3>
              <p>Switch between 4-per-A4 and 6-per-A4 and see an instant preview of Page 1 using your actual Meesho PDF before downloading.</p>
            </article>
            <article className="lp-feature-card">
              <div className="lp-icon-badge peach">⚡</div>
              <h3>Auto-Sorted + AWB Picklist</h3>
              <p>Every 6-on-A4 batch also includes Pre-Print Reconciliation, Courier + SKU sorting, and an AWB Packing Picklist CSV.</p>
            </article>
          </div>
        </section>

        {/* 3-Step Band */}
        <section className="lp-band" id="how-it-works">
          <div className="lp-wrap lp-section">
            <div className="lp-heading">
              <span className="lp-kicker">HOW TO PRINT 6 LABELS ON A4</span>
              <h2>Three steps to 83% less paper waste.</h2>
              <p>Pre-selected to 6 Labels / A4 (2×3) — just drop your PDF and print.</p>
            </div>
            <ol className="lp-steps">
              <li>
                <span className="lp-step-num">01</span>
                <h3>Drop your Meesho shipping PDF</h3>
                <p>Drop one or more raw Meesho label PDFs above. The tool is already set to <b>6 Labels / A4 Page (2×3)</b>.</p>
              </li>
              <li>
                <span className="lp-step-num">02</span>
                <h3>Check the Live Page 1 Preview</h3>
                <p>Inspect the 2×3 sheet preview with your real labels and confirm 100% reconciliation across all courier partners.</p>
              </li>
              <li>
                <span className="lp-step-num">03</span>
                <h3>Download &amp; print at 100% scale</h3>
                <p>Download your sorted 6-on-A4 PDF, print on regular A4 sheets at Actual Size (100%), cut along dashed guides, and paste.</p>
              </li>
            </ol>
            <div style={{ textAlign: 'center' }}>
              <a href="#six-on-a4-tool" className="lp-btn primary">
                Try 6 Labels on A4 Free →
              </a>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="lp-wrap lp-section lp-faq-grid" id="faq">
          <div>
            <span className="lp-kicker">PRINTING FAQS</span>
            <h2 style={{ margin: '10px 0 0', fontSize: 34, lineHeight: 1.15, letterSpacing: '-0.03em', color: '#111827' }}>
              Questions about<br />6-on-A4 printing.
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

        <RelatedToolsStrip current="sixOnA4" />

        <section className="lp-wrap">
          <div className="lp-final">
            <img src="/favicon.svg" alt="Dot Seller" width={52} height={52} />
            <h2>6 crisp labels.<br />1 single A4 sheet.</h2>
            <p>Stop wasting half your A4 ream every week—crop &amp; print 6-on-A4 free in your browser.</p>
            <a href="#six-on-a4-tool" className="lp-btn primary">
              Print 6-on-A4 Labels Free →
            </a>
          </div>
        </section>
      </main>

      <SellerSiteFooter />
    </div>
  );
}
