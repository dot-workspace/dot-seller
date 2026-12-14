import type { Metadata } from 'next';
import { SellerSiteFooter, SellerSiteHeader } from '@/components/SellerSiteNavigation';
import LandingLabelSorter from '@/components/LandingLabelSorter';
import MarketplaceMarquee from '@/components/MarketplaceMarquee';
import RelatedToolsStrip from '@/components/RelatedToolsStrip';
import '../landing.css';

export const metadata: Metadata = {
  title: 'Meesho Courier Label Sorter — Auto-Sort Valmo, Shadowfax, Delhivery & XpressBees',
  description:
    'Automatically sort mixed Meesho shipping label PDFs by courier partner (Valmo, Shadowfax, Delhivery, XpressBees, Ecom Express, BlueDart + custom partners) and SKU. Export ZIP per courier & AWB Picklist CSV free.',
  alternates: { canonical: '/meesho-courier-label-sorter' },
  openGraph: {
    title: 'Meesho Courier Label Sorter — Valmo, Shadowfax, Delhivery & XpressBees | Dot Seller',
    description:
      'Sort 300+ mixed Meesho shipping labels by courier & SKU in seconds with Pre-Print Reconciliation, 1-click Unknown courier add, and AWB Picklist CSV.',
    url: '/meesho-courier-label-sorter',
  },
};

const FAQS = [
  {
    q: 'Which courier partners does Dot Seller auto-detect on Meesho labels?',
    a: 'Out of the box, Dot Seller detects Valmo, Shadowfax, Delhivery, XpressBees, Ecom Express, BlueDart, and DTDC—including common spacing or scan variations. If a new courier appears in Unknown, Dot Seller automatically suggests adding it with 1 click and re-sorts immediately.',
  },
  {
    q: 'What happens if a courier partner is not in the default list?',
    a: 'Any unrecognized label lands safely in the "Unknown" bucket so zero orders are ever dropped. Dot Seller displays an inline prompt right on the page where you can click "+ Add & Re-Sort" for detected couriers (like Ekart, India Post, Shree Maruti, Trackon) or type your own courier name—no need to re-upload the PDF.',
  },
  {
    q: 'Can I download separate PDFs for Valmo, Shadowfax, Delhivery, and XpressBees?',
    a: 'Yes! Click "ZIP per Courier" to download a single ZIP archive containing individual, print-ready PDFs for every delivery partner—plus your AWB Packing Picklist CSV and SKU Summary CSV.',
  },
  {
    q: 'How does Pre-Print Reconciliation prevent missing parcels?',
    a: 'Before you print, Dot Seller compares Total Input PDF Pages against Assigned Labels + Unknown Labels. If 300 pages went in, you can verify 300/300 are accounted for and inspect any Unknown label by its exact source page number and AWB.',
  },
  {
    q: 'Can I sort labels by SKU inside each courier stack?',
    a: 'Yes. Choose "Courier + SKU (Dispatch)" mode so all Valmo labels are grouped together AND sorted by SKU inside Valmo—allowing your packing staff to pick identical products in one go.',
  },
  {
    q: 'Is Dot Seller Courier Sorter free and safe for my customer data?',
    a: 'Yes, the label sorter is 100% free and runs entirely inside your browser. No PDFs or customer details are uploaded to any server.',
  },
];

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Dot Seller — Meesho Courier Label Sorter',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
    url: 'https://dot-seller.vercel.app/meesho-courier-label-sorter',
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

export default function MeeshoCourierLabelSorterPage() {
  return (
    <div className="lp-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />

      <SellerSiteHeader page="courierSorter" />

      <main>
        <section className="lp-wrap lp-cropper" id="courier-sorter-tool" aria-labelledby="sorter-title">
          <div className="lp-hero-copy">
            <span className="lp-kicker"><span className="lp-dot" /> VALMO · SHADOWFAX · DELHIVERY · XPRESSBEES</span>
            <h1 id="sorter-title">Sort Meesho Labels by Courier Partner in Seconds</h1>
            <p>
              Stop separating 100 to 500 mixed shipping labels by hand before pickup. Drop your Meesho PDF to auto-group by courier &amp; SKU, verify 100% page reconciliation, and export separate courier PDFs + AWB picklist CSV.
            </p>
          </div>
          <LandingLabelSorter />
        </section>

        <MarketplaceMarquee label="Auto-detects top Indian courier partners + lets you add any custom partner in 1 click" />

        {/* Split Benefit Section */}
        <section className="lp-wrap lp-section lp-split" id="why">
          <div className="lp-metric-card">
            <span className="lp-kicker">MANUAL SORTING VS DOT SELLER</span>
            <h3>Save 45–90 minutes before every pickup.</h3>
            <div className="lp-meter-row">
              <span><b>50 Labels</b> (15 min manual)</span>
              <span className="lp-meter-track"><i style={{ width: '16%' }} /></span>
              <strong>~2 sec</strong>
            </div>
            <div className="lp-meter-row">
              <span><b>150 Labels</b> (45 min manual)</span>
              <span className="lp-meter-track"><i style={{ width: '35%' }} /></span>
              <strong>~5 sec</strong>
            </div>
            <div className="lp-meter-row">
              <span><b>300+ Labels</b> (1–2 hr manual)</span>
              <span className="lp-meter-track"><i style={{ width: '62%', background: '#16a34a' }} /></span>
              <strong style={{ color: '#15803d' }}>&lt; 10 sec</strong>
            </div>
            <div className="lp-meter-total">
              <span>Missed labels with Reconciliation</span>
              <strong>0 / 100% Verified</strong>
            </div>
          </div>

          <div className="lp-section-copy">
            <span className="lp-kicker">WHY PACKING TEAMS LOVE THIS</span>
            <h2>No more courier mix-ups during pickup rush.</h2>
            <p>
              When Valmo, Shadowfax, Delhivery, and XpressBees pickup executives arrive at the same time, handing over a wrong parcel leads to delayed scans and RTO penalties.
            </p>
            <ul className="lp-checks">
              <li><b>Courier + SKU grouping:</b> Print all Valmo orders together, sorted by SKU so warehouse staff pick stock in one pass.</li>
              <li><b>1-Click Unknown Partner Prompt:</b> If a new courier appears in Unknown, add it inline and re-sort instantly without re-uploading.</li>
              <li><b>AWB Packing Picklist CSV:</b> Every item lists its AWB tracking number, SKU, size, quantity, and source page number.</li>
            </ul>
            <a href="#courier-sorter-tool" className="lp-text-link">
              Drop a Meesho PDF to test courier sorting →
            </a>
          </div>
        </section>

        {/* Feature Details Grid */}
        <section className="lp-wrap lp-section" id="features">
          <div className="lp-heading">
            <span className="lp-kicker">EVERY FEATURE EXPLAINED</span>
            <h2>Engineered for error-free warehouse handover.</h2>
            <p>Each safeguard directly removes a daily bottleneck for Meesho sellers.</p>
          </div>
          <div className="lp-feature-grid">
            <article className="lp-feature-card">
              <div className="lp-icon-badge">✓</div>
              <h3>Pre-Print Reconciliation Check</h3>
              <p>Confirms Total Input Pages = Assigned + Unknown before printing. Never discover a missing order after pickup leaves.</p>
            </article>
            <article className="lp-feature-card">
              <div className="lp-icon-badge mint">+</div>
              <h3>Inline Custom Courier Add</h3>
              <p>Spotted Ekart, Shree Maruti, or India Post in Unknown? Add the partner right from the prompt and watch your batch re-sort immediately.</p>
            </article>
            <article className="lp-feature-card">
              <div className="lp-icon-badge peach">⇩</div>
              <h3>ZIP per Courier + AWB CSV</h3>
              <p>Download one combined PDF in pickup order, or a ZIP with separate PDFs for each courier plus an item-by-item AWB picklist CSV.</p>
            </article>
          </div>
        </section>

        {/* 3-Step Band */}
        <section className="lp-band" id="how-it-works">
          <div className="lp-wrap lp-section">
            <div className="lp-heading">
              <span className="lp-kicker">HOW COURIER SORTING WORKS</span>
              <h2>From mixed Meesho PDF to clean courier bags.</h2>
              <p>No software install, no server uploads, and works on desktop or mobile.</p>
            </div>
            <ol className="lp-steps">
              <li>
                <span className="lp-step-num">01</span>
                <h3>Upload raw Meesho label PDFs</h3>
                <p>Drop one or multiple label PDFs directly into the sorter above. Every page is scanned locally in your browser.</p>
              </li>
              <li>
                <span className="lp-step-num">02</span>
                <h3>Review Unknowns &amp; Reconciliation</h3>
                <p>Check the green 100% reconciled badge. If any new courier is detected, add it in 1 click or manually assign the page.</p>
              </li>
              <li>
                <span className="lp-step-num">03</span>
                <h3>Download &amp; hand over cleanly</h3>
                <p>Export a single sorted PDF, a <b>ZIP per Courier</b>, and the <b>AWB Packing Picklist CSV</b> for your packing floor.</p>
              </li>
            </ol>
            <div style={{ textAlign: 'center' }}>
              <a href="#courier-sorter-tool" className="lp-btn primary">
                Sort My Meesho Labels Free →
              </a>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="lp-wrap lp-section lp-faq-grid" id="faq">
          <div>
            <span className="lp-kicker">SELLER FAQS</span>
            <h2 style={{ margin: '10px 0 0', fontSize: 34, lineHeight: 1.15, letterSpacing: '-0.03em', color: '#111827' }}>
              Questions about<br />courier sorting.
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

        <RelatedToolsStrip current="courierSorter" />

        <section className="lp-wrap">
          <div className="lp-final">
            <img src="/favicon.svg" alt="Dot Seller" width={52} height={52} />
            <h2>Valmo. Shadowfax. Delhivery.<br />Sorted before pickup arrives.</h2>
            <p>Try Dot Seller&apos;s free courier label sorter on your next Meesho dispatch batch.</p>
            <a href="#courier-sorter-tool" className="lp-btn primary">
              Start Sorting Labels Free →
            </a>
          </div>
        </section>
      </main>

      <SellerSiteFooter />
    </div>
  );
}
