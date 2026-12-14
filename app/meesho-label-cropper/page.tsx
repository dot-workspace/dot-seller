import type { Metadata } from 'next';
import { SellerSiteFooter, SellerSiteHeader } from '@/components/SellerSiteNavigation';
import LandingLabelSorter from '@/components/LandingLabelSorter';
import MarketplaceMarquee from '@/components/MarketplaceMarquee';
import RelatedToolsStrip from '@/components/RelatedToolsStrip';
import '../landing.css';

export const metadata: Metadata = {
  title: 'Free Meesho Label Cropper & Courier Sorter (4×6 Thermal, 4-on-A4 & 6-on-A4)',
  description:
    'Crop Meesho shipping labels for 4×6 thermal printers or fit 4 or 6 labels per A4 page to save up to 83% paper. Auto-sort by Valmo, Shadowfax, Delhivery, XpressBees + custom couriers and export AWB packing picklists — 100% free in your browser.',
  alternates: { canonical: '/meesho-label-cropper' },
};

const FAQS = [
  {
    q: 'How do I print 4 or 6 Meesho shipping labels on one A4 sheet?',
    a: 'Open Dot Seller, choose "4 Labels / A4 Page (2×2)" or "6 Labels / A4 Page (2×3)" under Print layout, check the live Page 1 preview, and drop your Meesho PDF. Dot Seller crops the blank margins and adds clean dashed cut guides—saving up to 83% paper.',
  },
  {
    q: 'Does Dot Seller sort Meesho labels by courier partner automatically?',
    a: 'Yes. It automatically detects and groups Valmo, Shadowfax, Delhivery, XpressBees, Ecom Express, BlueDart, and DTDC—plus any custom delivery partner you add under Couriers & Print (like Ekart, Shree Maruti, India Post, or Trackon).',
  },
  {
    q: 'Can I download a separate PDF for each courier partner?',
    a: 'Yes. Click "ZIP per Courier" to download a single ZIP containing separate print-ready PDFs for every courier, along with both the item-by-item AWB Packing Picklist CSV and SKU Summary CSV.',
  },
  {
    q: 'How do I make sure no shipping label is missed before printing?',
    a: 'Dot Seller includes a Pre-Print Reconciliation Check comparing total input PDF pages against assigned couriers and Unknown labels. Any Unknown page is listed with its exact page number, AWB, and 1-click courier reassignment.',
  },
  {
    q: 'Are my Meesho order PDFs uploaded to any server?',
    a: 'No. Every step—PDF parsing, thermal/A4 cropping, courier sorting, AWB extraction, and ZIP creation—runs 100% locally inside your browser. Your customer data never leaves your device.',
  },
];

const FAQ_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
};

export default function MeeshoLabelCropperPage() {
  return (
    <div className="lp-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_JSON_LD) }}
      />

      <SellerSiteHeader page="label" />

      <main>
        <section className="lp-wrap lp-cropper" id="label-sorter" aria-labelledby="cropper-title">
          <div className="lp-hero-copy">
            <h1 id="cropper-title">Free Meesho Label Cropper</h1>
            <p>Drop your shipping label PDFs to crop and sort them by courier or SKU. Preview 4×6 thermal, 4-per-A4, or 6-per-A4 sheets before printing.</p>
          </div>
          <LandingLabelSorter />
        </section>

        <MarketplaceMarquee label="Works for Meesho, Flipkart & Amazon shipping labels across all major Indian couriers" />

        {/* Proof Strip */}
        <div className="lp-wrap">
          <div className="lp-proof">
            <span>Less manual sorting. Faster daily pickup handovers.</span>
            <div className="lp-proof-items">
              <span>4×6 Thermal, 4-on-A4 &amp; 6-on-A4</span>
              <span>Custom Delivery Partners</span>
              <span>AWB Packing Picklist CSV</span>
            </div>
          </div>
        </div>

        {/* Why Split Section */}
        <section className="lp-wrap lp-section lp-split" id="why">
          <div className="lp-metric-card">
            <span className="lp-kicker">SAVE PAPER &amp; HOURS EVERY DAY</span>
            <h3>Your dispatch math adds up.</h3>
            <div className="lp-meter-row">
              <span><b>1 Label / A4</b> (Raw Meesho PDF)</span>
              <span className="lp-meter-track"><i style={{ width: '100%', background: '#94a3b8' }} /></span>
              <strong>498 sheets</strong>
            </div>
            <div className="lp-meter-row">
              <span><b>4 Labels / A4</b> (2×2 Grid)</span>
              <span className="lp-meter-track"><i style={{ width: '25%' }} /></span>
              <strong>125 sheets</strong>
            </div>
            <div className="lp-meter-row">
              <span><b>6 Labels / A4</b> (2×3 Grid)</span>
              <span className="lp-meter-track"><i style={{ width: '17%', background: '#16a34a' }} /></span>
              <strong style={{ color: '#15803d' }}>83 sheets</strong>
            </div>
            <div className="lp-meter-total">
              <span>Time to sort 498 labels</span>
              <strong>&lt; 10 sec</strong>
            </div>
          </div>

          <div className="lp-section-copy">
            <span className="lp-kicker">WHY DOT SELLER</span>
            <h2>Stop wasting 60 minutes sorting labels by hand.</h2>
            <p>
              Bulk Meesho PDFs arrive with Valmo, Shadowfax, Delhivery, and XpressBees jumbled together—plus half an A4 page of empty whitespace on every label.
            </p>
            <ul className="lp-checks">
              <li>Preview 4-per-A4 vs 6-per-A4 with your real labels before printing.</li>
              <li>Verify 100% of input pages with Pre-Print Reconciliation &amp; Unknown Review.</li>
              <li>Export every item&apos;s AWB / tracking number and SKU in one Picklist CSV.</li>
            </ul>
            <a href="#label-sorter" className="lp-text-link">
              Try it on your next Meesho PDF →
            </a>
          </div>
        </section>

        {/* Features 3-Column Grid */}
        <section className="lp-wrap lp-section" id="features">
          <div className="lp-heading">
            <span className="lp-kicker">BUILT FOR REAL PACKING FLOORS</span>
            <h2>Everything your dispatch team needs in one place.</h2>
            <p>No software installation, no spreadsheets to wrestle, and no courier mix-ups at pickup time.</p>
          </div>
          <div className="lp-feature-grid">
            <article className="lp-feature-card">
              <div className="lp-icon-badge">▤</div>
              <h3>4×6 Thermal, 4-on-A4 &amp; 6-on-A4</h3>
              <p>Auto-crop blank margins for 4×6 thermal rolls, or pack 4 or 6 labels per A4 page with clean dashed cut guides and a live Page 1 sheet preview.</p>
            </article>
            <article className="lp-feature-card">
              <div className="lp-icon-badge mint">✓</div>
              <h3>Pre-Print Reconciliation</h3>
              <p>Confirm Input Pages = Assigned + Needs Review before hitting print. Spot any Unknown label by exact page number and AWB, and reassign in 1 click.</p>
            </article>
            <article className="lp-feature-card">
              <div className="lp-icon-badge peach">↗</div>
              <h3>Custom Couriers &amp; AWB CSV</h3>
              <p>Built-in support for Valmo, Shadowfax, Delhivery, XpressBees, Ecom Express, BlueDart, DTDC—plus add your own couriers and export a full AWB Packing Picklist CSV.</p>
            </article>
          </div>
        </section>

        {/* 3-Step How It Works Band */}
        <section className="lp-band" id="how-it-works">
          <div className="lp-wrap lp-section">
            <div className="lp-heading">
              <span className="lp-kicker">FROM MESSY PDF TO PICKUP-READY</span>
              <h2>Sorted and print-ready in three steps.</h2>
              <p>Works on desktop and mobile browsers—no installation or account required to start.</p>
            </div>
            <ol className="lp-steps">
              <li>
                <span className="lp-step-num">01</span>
                <h3>Drop your Meesho label PDFs</h3>
                <p>Drop one or more bulk shipping label PDFs into the cropper above. Add any extra delivery partners anytime under <b>Couriers &amp; Print</b>.</p>
              </li>
              <li>
                <span className="lp-step-num">02</span>
                <h3>Verify reconciliation &amp; preview</h3>
                <p>Check 100% page reconciliation, reassign any Unknown pages, and preview <b>4-per-A4</b>, <b>6-per-A4</b>, or <b>4×6 thermal</b> live.</p>
              </li>
              <li>
                <span className="lp-step-num">03</span>
                <h3>Print &amp; pack faster</h3>
                <p>Download one sorted PDF, a <b>ZIP per Courier</b>, and your <b>Packing Picklist + AWB CSV</b> for fast shelf picking.</p>
              </li>
            </ol>
            <div style={{ textAlign: 'center' }}>
              <a href="#label-sorter" className="lp-btn primary">
                Launch Meesho Label Cropper →
              </a>
            </div>
          </div>
        </section>

        {/* Who It's For */}
        <section className="lp-wrap lp-section" id="who">
          <div className="lp-heading">
            <span className="lp-kicker">WHO IT&apos;S FOR</span>
            <h2>Built for sellers dispatching 20 to 2,000+ orders a day.</h2>
          </div>
          <div className="lp-audience-grid">
            <article className="lp-audience-card">
              <span>01 / MEESHO SELLERS</span>
              <h3>Save 83% on A4 paper.</h3>
              <p>Print 6 clean labels per sheet on a regular office printer, or auto-crop straight to 4×6 thermal rolls without manual editing.</p>
            </article>
            <article className="lp-audience-card">
              <span>02 / WAREHOUSE &amp; PACKING TEAMS</span>
              <h3>Zero pickup rush chaos.</h3>
              <p>Pull stock in one round using the SKU Picklist, pack into separate courier bags, and verify 100% of labels before pickup arrives.</p>
            </article>
            <article className="lp-audience-card">
              <span>03 / E-COMMERCE AGENCIES</span>
              <h3>Manage multiple stores cleanly.</h3>
              <p>Add custom delivery partners, track recent batch history, and pair label sorting with our Profit &amp; RTO Analyzer.</p>
            </article>
          </div>
        </section>

        {/* Privacy Trust Strip */}
        <section className="lp-wrap lp-section" style={{ paddingTop: 12 }}>
          <div className="lp-trust">
            <span className="lp-trust-icon" aria-hidden="true">✓</span>
            <div>
              <span className="lp-kicker">YOUR ORDER DATA STAYS YOURS</span>
              <h2>100% browser-local. Zero PDF uploads.</h2>
              <p>
                Every shipping label PDF, customer address, and AWB barcode is processed locally inside your own browser. Nothing is uploaded to external servers—so your store data stays completely private.
              </p>
            </div>
          </div>
        </section>

        {/* FAQ Accordion */}
        <section className="lp-wrap lp-section lp-faq-grid" id="faq">
          <div>
            <span className="lp-kicker">COMMON QUESTIONS</span>
            <h2 style={{ margin: '10px 0 0', fontSize: 34, lineHeight: 1.15, letterSpacing: '-0.03em', color: '#111827' }}>
              Before your next<br />pickup batch.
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

        <RelatedToolsStrip current="label" />

        {/* Final CTA */}
        <section className="lp-wrap">
          <div className="lp-final">
            <img src="/favicon.svg" alt="Dot Seller" width={52} height={52} />
            <h2>Mixed labels in.<br />Clean courier stacks out.</h2>
            <p>Start sorting your Meesho shipping labels free—no installation needed.</p>
            <a href="#label-sorter" className="lp-btn primary">
              Open Free Label Sorter →
            </a>
          </div>
        </section>
      </main>

      <SellerSiteFooter />
    </div>
  );
}
