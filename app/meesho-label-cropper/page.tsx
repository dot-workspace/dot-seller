import type { Metadata } from 'next';
import Link from 'next/link';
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

      {/* Sticky Minimal Header (Drivepool style) */}
      <header className="lp-header">
        <div className="lp-wrap lp-header-inner">
          <Link href="/" className="lp-brand">
            <img src="/favicon.svg" alt="Dot Seller" width={30} height={30} />
            <span>Dot Seller</span>
          </Link>
          <nav className="lp-nav" aria-label="Page sections">
            <a href="#why">Why Dot Seller</a>
            <a href="#features">Features</a>
            <a href="#how-it-works">How it works</a>
            <a href="#who">Who it&apos;s for</a>
            <a href="#faq">FAQ</a>
          </nav>
          <Link href="/" className="lp-btn primary sm">
            Open Label Sorter ↗
          </Link>
        </div>
      </header>

      <main>
        {/* 2-Column Hero with Floating Mini-App Visual */}
        <section className="lp-wrap lp-hero">
          <div className="lp-hero-copy">
            <span className="lp-kicker">
              <span className="lp-dot" /> FREE MEESHO DISPATCH TOOLKIT
            </span>
            <h1>
              Mixed labels.<br />
              One <span>clean stack.</span>
            </h1>
            <p>
              Sort 100 to 500+ Meesho shipping labels by courier &amp; SKU in seconds. Auto-crop for 4×6 thermal printers or fit 4 or 6 labels per A4 page—without uploading a single file.
            </p>
            <div className="lp-actions">
              <Link href="/" className="lp-btn primary">
                Start Sorting Free
              </Link>
              <a href="#how-it-works" className="lp-btn">
                See how it works ↗
              </a>
            </div>
            <div className="lp-hero-note">
              <span>✓</span> 100% browser-local. Zero uploads. Instant print-ready PDFs.
            </div>
          </div>

          <div className="lp-visual" aria-label="Illustrative Dot Seller label sorter workspace">
            <div className="lp-orbit lp-orbit-1" />
            <div className="lp-orbit lp-orbit-2" />

            <div className="lp-float-top">
              <span className="lp-float-check">✓</span>
              <div>
                <b>498 / 498 Accounted</b>
                <small>Pre-print reconciliation verified.</small>
              </div>
            </div>

            <div className="lp-mini-app">
              <div className="lp-mini-top">
                <strong style={{ color: '#111827' }}>Dot Seller</strong>
                <span className="lp-mini-pill">498 labels · 6 per A4 (83 sheets)</span>
                <span className="lp-tag green">Ready</span>
              </div>
              <div className="lp-mini-body">
                <div className="lp-mini-side">
                  <span className="lp-mini-nav-active">Label Sorter</span>
                  <span>Couriers &amp; Print</span>
                  <span>Profit &amp; RTO</span>
                  <span>AWB Picklist</span>
                </div>
                <div className="lp-mini-main">
                  <strong style={{ fontSize: 13, color: '#111827' }}>Courier Split</strong>
                  <div className="lp-mini-row">
                    <span><b>Valmo</b> · VL0083412233755</span>
                    <span className="lp-tag">249</span>
                  </div>
                  <div className="lp-mini-row">
                    <span><b>Delhivery</b> · 149283710482</span>
                    <span className="lp-tag">166</span>
                  </div>
                  <div className="lp-mini-row">
                    <span><b>Shadowfax</b> · SF9023184712</span>
                    <span className="lp-tag green">73</span>
                  </div>
                  <div className="lp-mini-row">
                    <span><b>XpressBees + Custom</b></span>
                    <span className="lp-tag amber">10</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="lp-float-bottom">
              <small>PAPER SAVED WITH 6-PER-A4</small>
              <strong>83% <span>less A4 paper used</span></strong>
              <div className="lp-bar-multi"><i /><i /><i /></div>
              <div style={{ fontSize: 11, color: '#6b7280' }}>
                <span className="lp-dot" /> Valmo &nbsp;
                <span className="lp-dot green" /> Delhivery &amp; Shadowfax
              </div>
            </div>
          </div>
        </section>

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
            <Link href="/" className="lp-text-link">
              Try it on your next Meesho PDF →
            </Link>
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
                <p>Upload one or multiple bulk shipping label PDFs. Add any extra delivery partners anytime under <b>Couriers &amp; Print</b>.</p>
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
              <Link href="/" className="lp-btn primary">
                Launch Meesho Label Cropper →
              </Link>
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

        {/* Final CTA */}
        <section className="lp-wrap">
          <div className="lp-final">
            <img src="/favicon.svg" alt="Dot Seller" width={52} height={52} />
            <h2>Mixed labels in.<br />Clean courier stacks out.</h2>
            <p>Start sorting your Meesho shipping labels free—no installation needed.</p>
            <Link href="/" className="lp-btn primary">
              Open Free Label Sorter →
            </Link>
          </div>
        </section>
      </main>

      <footer className="lp-wrap lp-footer">
        <Link href="/" className="lp-brand" style={{ fontSize: 16 }}>
          <img src="/favicon.svg" alt="" width={24} height={24} />
          <span>Dot Seller</span>
        </Link>
        <span>Part of Dot Workspace · Browser-local seller toolkit</span>
        <div className="lp-footer-links">
          <Link href="/">Label Sorter</Link>
          <Link href="/meesho-profit-calculator">Profit &amp; RTO Calculator</Link>
          <a href="https://dotworkspace.vercel.app/" target="_blank" rel="noopener noreferrer">
            Dot Workspace ↗
          </a>
        </div>
      </footer>
    </div>
  );
}
