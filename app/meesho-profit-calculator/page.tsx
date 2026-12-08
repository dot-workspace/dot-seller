import type { Metadata } from 'next';
import Link from 'next/link';
import '../landing.css';

export const metadata: Metadata = {
  title: 'Meesho Payment Sheet & RTO Net Profit Calculator Online',
  description:
    'Analyze Meesho payment & settlement Excel/CSV sheets in seconds. Calculate true net profit per SKU after RTO returns, customer returns, shipping penalties, and product costs—100% private in your browser.',
  alternates: { canonical: '/meesho-profit-calculator' },
};

const FAQS = [
  {
    q: 'How do I calculate my true Meesho net profit after RTO and customer returns?',
    a: 'Download your Meesho Payment / Order Settlement sheet from the Meesho Supplier Panel and upload it into Dot Seller Profit & RTO Analyzer. Enter your per-SKU unit cost once to instantly see delivered orders, RTO %, customer return deductions, and actual net profit or loss per SKU.',
  },
  {
    q: 'Does Dot Seller highlight loss-making SKUs and missing payouts?',
    a: 'Yes. High-RTO and negative-margin SKUs are flagged immediately so you can adjust pricing, improve packaging, or pause losing listings before burning more margin.',
  },
  {
    q: 'Can I save my SKU cost sheet so I do not have to type costs every week?',
    a: 'Yes. Sign in with Dot ID (Google Sign-In) on Seller Pro to sync your SKU unit cost sheet safely across devices—while your raw settlement files still stay 100% local in your browser.',
  },
  {
    q: 'Is my Meesho settlement Excel/CSV file uploaded to any server?',
    a: 'No. All payment and RTO calculations happen directly inside your browser. Your order and settlement sheets never leave your device.',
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

export default function MeeshoProfitCalculatorPage() {
  return (
    <div className="lp-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_JSON_LD) }}
      />

      {/* Sticky Minimal Header */}
      <header className="lp-header">
        <div className="lp-wrap lp-header-inner">
          <Link href="/" className="lp-brand">
            <img src="/favicon.svg" alt="Dot Seller" width={30} height={30} />
            <span>Dot Seller</span>
          </Link>
          <nav className="lp-nav" aria-label="Page sections">
            <a href="#why">Why Analyze RTO</a>
            <a href="#features">Features</a>
            <a href="#how-it-works">How it works</a>
            <a href="#who">Who it&apos;s for</a>
            <a href="#faq">FAQ</a>
          </nav>
          <Link href="/?tab=profit" className="lp-btn primary sm">
            Open Profit Analyzer ↗
          </Link>
        </div>
      </header>

      <main>
        {/* 2-Column Hero with Floating Profit/RTO Mini-App Visual */}
        <section className="lp-wrap lp-hero">
          <div className="lp-hero-copy">
            <span className="lp-kicker">
              <span className="lp-dot" /> MEESHO SETTLEMENT &amp; RTO PROFIT ENGINE
            </span>
            <h1>
              Real profit.<br />
              Zero <span>RTO guesswork.</span>
            </h1>
            <p>
              Upload your Meesho payment &amp; settlement sheet to see true net profit per SKU after RTO returns, customer return shipping, and unit costs—in under 30 seconds.
            </p>
            <div className="lp-actions">
              <Link href="/?tab=profit" className="lp-btn primary">
                Analyze Settlement Sheet
              </Link>
              <a href="#how-it-works" className="lp-btn">
                See how it works ↗
              </a>
            </div>
            <div className="lp-hero-note">
              <span>✓</span> Browser-local Excel/CSV analysis. Spot loss-making SKUs instantly.
            </div>
          </div>

          <div className="lp-visual" aria-label="Illustrative Dot Seller Profit and RTO Analyzer workspace">
            <div className="lp-orbit lp-orbit-1" />
            <div className="lp-orbit lp-orbit-2" />

            <div className="lp-float-top">
              <span className="lp-float-check" style={{ background: '#fee2e2', color: '#dc2626' }}>!</span>
              <div>
                <b>2 Loss-Making SKUs Flagged</b>
                <small>High RTO &gt; 28% detected early.</small>
              </div>
            </div>

            <div className="lp-mini-app">
              <div className="lp-mini-top">
                <strong style={{ color: '#111827' }}>Dot Seller</strong>
                <span className="lp-mini-pill">Meesho_Settlement_Nov.xlsx</span>
                <span className="lp-tag green">Analyzed</span>
              </div>
              <div className="lp-mini-body">
                <div className="lp-mini-side">
                  <span>Label Sorter</span>
                  <span>Couriers &amp; Print</span>
                  <span className="lp-mini-nav-active">Profit &amp; RTO</span>
                  <span>SKU Costs</span>
                </div>
                <div className="lp-mini-main">
                  <strong style={{ fontSize: 13, color: '#111827' }}>SKU Net Profit</strong>
                  <div className="lp-mini-row">
                    <span><b>REDMI-NOTE14-COVER</b> · 8% RTO</span>
                    <span className="lp-tag green">+₹14,820</span>
                  </div>
                  <div className="lp-mini-row">
                    <span><b>MOTO-G54-EAGLE</b> · 11% RTO</span>
                    <span className="lp-tag green">+₹8,450</span>
                  </div>
                  <div className="lp-mini-row">
                    <span><b>OPPO-A3X-MATTE</b> · 31% RTO</span>
                    <span className="lp-tag red">-₹3,290</span>
                  </div>
                  <div className="lp-mini-row">
                    <span><b>Missing Payouts</b> · 4 orders</span>
                    <span className="lp-tag amber">Claim</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="lp-float-bottom">
              <small>NET SETTLEMENT PROFIT</small>
              <strong>₹24,680 <span>this payout cycle</span></strong>
              <div className="lp-bar-multi"><i /><i /><i /></div>
              <div style={{ fontSize: 11, color: '#6b7280' }}>
                <span className="lp-dot green" /> Delivered 78% &nbsp;
                <span className="lp-dot" /> RTO 15% &nbsp; Returns 7%
              </div>
            </div>
          </div>
        </section>

        {/* Proof Strip */}
        <div className="lp-wrap">
          <div className="lp-proof">
            <span>High sales mean nothing if RTO eats your margin.</span>
            <div className="lp-proof-items">
              <span>SKU-Level Net Profit</span>
              <span>RTO &amp; Return Breakdown</span>
              <span>Missing Payout Alerts</span>
            </div>
          </div>
        </div>

        {/* Why Split Section */}
        <section className="lp-wrap lp-section lp-split" id="why">
          <div className="lp-metric-card">
            <span className="lp-kicker">WHERE YOUR MARGIN GOES</span>
            <h3>Catch hidden RTO losses early.</h3>
            <div className="lp-meter-row">
              <span><b>Delivered Orders</b> (Net Margin)</span>
              <span className="lp-meter-track"><i style={{ width: '78%', background: '#16a34a' }} /></span>
              <strong style={{ color: '#15803d' }}>78%</strong>
            </div>
            <div className="lp-meter-row">
              <span><b>RTO Returns</b> (Zero Shipping Loss)</span>
              <span className="lp-meter-track"><i style={{ width: '15%', background: '#f59e0b' }} /></span>
              <strong>15%</strong>
            </div>
            <div className="lp-meter-row">
              <span><b>Customer Returns</b> (Return Shipping)</span>
              <span className="lp-meter-track"><i style={{ width: '7%', background: '#dc2626' }} /></span>
              <strong style={{ color: '#dc2626' }}>7%</strong>
            </div>
            <div className="lp-meter-total">
              <span>1 losing SKU caught saves</span>
              <strong>₹5k–₹20k/mo</strong>
            </div>
          </div>

          <div className="lp-section-copy">
            <span className="lp-kicker">WHY PROFIT &amp; RTO ANALYZER</span>
            <h2>Know which SKUs actually make you money.</h2>
            <p>
              Meesho settlement sheets have hundreds of rows across delivered orders, RTOs, customer return deductions, and adjustments. Checking them manually in Excel takes hours every week.
            </p>
            <ul className="lp-checks">
              <li>Instant SKU-by-SKU delivered count, RTO %, return %, and net profit.</li>
              <li>Highlights negative-margin SKUs and orders with missing payouts.</li>
              <li>Save your SKU unit costs once and reuse them on every settlement upload.</li>
            </ul>
            <Link href="/?tab=profit" className="lp-text-link">
              Open Profit &amp; RTO Analyzer →
            </Link>
          </div>
        </section>

        {/* Features 3-Column Grid */}
        <section className="lp-wrap lp-section" id="features">
          <div className="lp-heading">
            <span className="lp-kicker">CLARITY OVER CHAOS</span>
            <h2>Turn raw Meesho Excel sheets into clear decisions.</h2>
            <p>Built specifically for Indian marketplace sellers dealing with COD, RTOs, and return deductions.</p>
          </div>
          <div className="lp-feature-grid">
            <article className="lp-feature-card">
              <div className="lp-icon-badge">₹</div>
              <h3>True Net Profit per SKU</h3>
              <p>Combines Meesho bank settlements with your actual unit COGS so you see real cash profit—not inflated gross sales.</p>
            </article>
            <article className="lp-feature-card">
              <div className="lp-icon-badge mint">%</div>
              <h3>RTO &amp; Customer Return Rates</h3>
              <p>Spot which products have abnormally high RTO or customer return percentages so you can fix sizing, packaging, or pricing fast.</p>
            </article>
            <article className="lp-feature-card">
              <div className="lp-icon-badge peach">!</div>
              <h3>Missing Payout &amp; Loss Flags</h3>
              <p>Automatically flags orders with missing settlements and highlights loss-making SKUs right at the top of your report.</p>
            </article>
          </div>
        </section>

        {/* 3-Step Band */}
        <section className="lp-band" id="how-it-works">
          <div className="lp-wrap lp-section">
            <div className="lp-heading">
              <span className="lp-kicker">THREE SIMPLE STEPS</span>
              <h2>From settlement sheet to profit clarity in 30 seconds.</h2>
            </div>
            <ol className="lp-steps">
              <li>
                <span className="lp-step-num">01</span>
                <h3>Download Meesho Payment Sheet</h3>
                <p>Export your Order / Payment settlement Excel or CSV directly from the Meesho Supplier Panel.</p>
              </li>
              <li>
                <span className="lp-step-num">02</span>
                <h3>Upload &amp; add SKU unit costs</h3>
                <p>Drop the file into Dot Seller (stays 100% in your browser) and enter your product purchase cost per SKU.</p>
              </li>
              <li>
                <span className="lp-step-num">03</span>
                <h3>Scale winners, pause losers</h3>
                <p>Instantly see your top profit-making SKUs, high-RTO alerts, and missing payout orders ready for claims.</p>
              </li>
            </ol>
            <div style={{ textAlign: 'center' }}>
              <Link href="/?tab=profit" className="lp-btn primary">
                Analyze Your Profit Now →
              </Link>
            </div>
          </div>
        </section>

        {/* Who It's For */}
        <section className="lp-wrap lp-section" id="who">
          <div className="lp-heading">
            <span className="lp-kicker">WHO IT&apos;S FOR</span>
            <h2>Built for sellers who care about net profit, not just order count.</h2>
          </div>
          <div className="lp-audience-grid">
            <article className="lp-audience-card">
              <span>01 / GROWING MEESHO SELLERS</span>
              <h3>Stop silent return losses.</h3>
              <p>Before scaling ads or inventory on a fast-selling SKU, verify that its real post-RTO net profit is positive.</p>
            </article>
            <article className="lp-audience-card">
              <span>02 / ACCOUNT MANAGERS &amp; AGENCIES</span>
              <h3>Weekly client reports in seconds.</h3>
              <p>Audit any client&apos;s Meesho settlement sheet without building fragile VLOOKUP formulas every Monday.</p>
            </article>
            <article className="lp-audience-card">
              <span>03 / WHOLESALERS &amp; BRAND OWNERS</span>
              <h3>Price catalogs with confidence.</h3>
              <p>Know your exact net payout per product category and catch missing settlement claims on time.</p>
            </article>
          </div>
        </section>

        {/* Privacy Trust Strip */}
        <section className="lp-wrap lp-section" style={{ paddingTop: 12 }}>
          <div className="lp-trust">
            <span className="lp-trust-icon" aria-hidden="true">✓</span>
            <div>
              <span className="lp-kicker">PRIVATE BY DESIGN</span>
              <h2>Your settlement sheets stay in your browser.</h2>
              <p>
                Dot Seller parses your Meesho Excel/CSV files locally on your device. No raw order or revenue sheets are uploaded to third-party servers.
              </p>
            </div>
          </div>
        </section>

        {/* FAQ Accordion */}
        <section className="lp-wrap lp-section lp-faq-grid" id="faq">
          <div>
            <span className="lp-kicker">COMMON QUESTIONS</span>
            <h2 style={{ margin: '10px 0 0', fontSize: 34, lineHeight: 1.15, letterSpacing: '-0.03em', color: '#111827' }}>
              Before your next<br />payout review.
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
            <h2>Stop guessing.<br />See your real Meesho profit.</h2>
            <p>Upload your settlement sheet and catch loss-making SKUs in seconds.</p>
            <Link href="/?tab=profit" className="lp-btn primary">
              Open Profit &amp; RTO Analyzer →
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
          <Link href="/meesho-label-cropper">Label Cropper &amp; Sorter</Link>
          <Link href="/?tab=profit">Profit &amp; RTO</Link>
          <a href="https://dotworkspace.vercel.app/" target="_blank" rel="noopener noreferrer">
            Dot Workspace ↗
          </a>
        </div>
      </footer>
    </div>
  );
}
