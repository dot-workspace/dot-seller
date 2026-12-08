import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Meesho Payment Sheet & RTO Net Profit Calculator Online',
  description:
    'Analyze Meesho payment & settlement Excel/CSV sheets in seconds. Calculate true net profit per SKU after RTO returns, customer returns, shipping penalties, and product costs—100% private in your browser.',
  alternates: { canonical: '/meesho-profit-calculator' },
};

const FAQS = [
  {
    q: 'How do I calculate my real Meesho net profit after RTO and returns?',
    a: 'Download your Meesho Payment / Order Settlement sheet from the Meesho Supplier Panel and upload it into Dot Seller Profit & RTO Analyzer. Enter your per-SKU product cost once to instantly see delivered orders, RTO %, customer returns, net settlement, and actual net profit or loss per SKU.',
  },
  {
    q: 'Can Dot Seller detect loss-making SKUs and missing payouts?',
    a: 'Yes. It highlights high-RTO and negative-margin SKUs automatically so you can pause losing listings, fix packaging, or adjust pricing before losing more money.',
  },
  {
    q: 'Is my Meesho settlement data kept private?',
    a: 'Yes. Payment sheet calculations run locally inside your browser—your settlement Excel/CSV files are never uploaded to third-party servers.',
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
    <div style={{ maxWidth: 960, margin: '0 auto', padding: '28px 18px 80px', display: 'flex', flexDirection: 'column', gap: 22 }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_JSON_LD) }}
      />

      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none', color: 'inherit' }}>
          <img src="/favicon.svg" alt="Dot Seller" width={32} height={32} />
          <strong style={{ fontSize: 19, letterSpacing: '-0.02em' }}>dot seller</strong>
        </Link>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Link href="/meesho-label-cropper" className="btn sm" style={{ textDecoration: 'none' }}>
            Label Cropper &amp; Sorter
          </Link>
          <Link href="/?tab=profit" className="btn sm primary" style={{ textDecoration: 'none' }}>
            Open Profit Analyzer →
          </Link>
        </div>
      </header>

      <section className="hero-seller">
        <div>
          <div className="hero-kicker">Meesho Settlement &amp; Return Loss Engine</div>
          <h1>Meesho Payment Sheet &amp; RTO Net Profit Calculator</h1>
          <p>
            Stop guessing whether your Meesho store is profitable. Upload your settlement sheet to see true net profit per SKU, RTO rates, customer return charges, and loss-making products in seconds.
          </p>
        </div>
        <div className="hero-actions">
          <Link href="/?tab=profit" className="hero-btn white" style={{ textDecoration: 'none' }}>
            Open Profit &amp; RTO Analyzer →
          </Link>
          <Link href="/meesho-label-cropper" className="hero-btn glass" style={{ textDecoration: 'none' }}>
            Free Label Cropper
          </Link>
        </div>
      </section>

      <section className="grid-2">
        <div className="card">
          <h2 style={{ margin: '0 0 8px', fontSize: 17 }}>SKU-Level Net Profit &amp; Margin</h2>
          <p style={{ margin: 0, fontSize: 13.5, color: 'var(--muted)', lineHeight: 1.6 }}>
            Combine Meesho bank settlements with your actual unit COGS to see which SKUs generate real cash profit and which ones are silently bleeding margin.
          </p>
        </div>
        <div className="card">
          <h2 style={{ margin: '0 0 8px', fontSize: 17 }}>RTO &amp; Customer Return Loss Tracking</h2>
          <p style={{ margin: 0, fontSize: 13.5, color: 'var(--muted)', lineHeight: 1.6 }}>
            Spot high-RTO products immediately, track return shipping deductions, and flag orders with missing or delayed payouts.
          </p>
        </div>
      </section>

      <section className="card">
        <h2 style={{ margin: '0 0 14px', fontSize: 18 }}>Frequently Asked Questions</h2>
        <div className="stack" style={{ gap: 14 }}>
          {FAQS.map((f) => (
            <div key={f.q} style={{ paddingBottom: 12, borderBottom: '1px solid var(--line)' }}>
              <h3 style={{ margin: '0 0 5px', fontSize: 14.5 }}>{f.q}</h3>
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--muted)', lineHeight: 1.6 }}>{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <Link href="/?tab=profit" className="btn primary" style={{ textDecoration: 'none', padding: '12px 22px', fontSize: 15 }}>
          Analyze Your Meesho Settlement Sheet →
        </Link>
      </div>
    </div>
  );
}
