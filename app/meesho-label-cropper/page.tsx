import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Free Meesho Label Cropper & Courier Sorter (4×6 Thermal, 4-on-A4 & 6-on-A4)',
  description:
    'Crop Meesho shipping labels for 4×6 thermal printers or fit 4 or 6 labels per A4 page to save up to 83% paper. Auto-sort by Valmo, Shadowfax, Delhivery, XpressBees + custom couriers and export AWB packing picklists — 100% free in your browser.',
  alternates: { canonical: '/meesho-label-cropper' },
};

const FAQS = [
  {
    q: 'How do I print 4 or 6 Meesho shipping labels on one A4 sheet?',
    a: 'Open Dot Seller, select "4 Labels / A4 Page (2×2)" or "6 Labels / A4 Page (2×3)" under Print layout, preview your actual Page 1 layout, and drop your Meesho PDF. Dot Seller crops the blank invoice margins and arranges your labels neatly with cut guides—saving up to 83% A4 paper.',
  },
  {
    q: 'Does Dot Seller sort Meesho labels by courier partner automatically?',
    a: 'Yes. It automatically detects and groups Valmo, Shadowfax, Delhivery, XpressBees, Ecom Express, BlueDart, and DTDC (plus any custom delivery partners you add under Couriers & Print). You can download one sorted PDF or a ZIP file containing a separate PDF per courier.',
  },
  {
    q: 'Are my customer shipping label PDFs uploaded to any server?',
    a: 'No. All PDF reading, cropping, courier sorting, AWB extraction, and ZIP generation run 100% locally inside your web browser. Your order PDFs never leave your device.',
  },
  {
    q: 'Can I verify that no shipping label was missed before printing?',
    a: 'Yes. Dot Seller displays a Pre-Print Reconciliation Check comparing total input PDF pages against assigned couriers and Unknown pages—with exact page numbers and 1-click courier reassignment before you print.',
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
          <Link href="/meesho-profit-calculator" className="btn sm" style={{ textDecoration: 'none' }}>
            Profit &amp; RTO Calculator
          </Link>
          <Link href="/" className="btn sm primary" style={{ textDecoration: 'none' }}>
            Open Label Sorter →
          </Link>
        </div>
      </header>

      <section className="hero-seller">
        <div>
          <div className="hero-kicker">100% Free · Browser-Local Meesho Dispatch Tool</div>
          <h1>Free Meesho Shipping Label Cropper &amp; Courier Sorter</h1>
          <p>
            Sort 100 to 500+ mixed Meesho shipping labels in seconds. Auto-crop for 4×6 thermal printers or fit 4 or 6 labels on a single A4 page, verify 100% page reconciliation, and export AWB packing picklists—without uploading a single file.
          </p>
        </div>
        <div className="hero-actions">
          <Link href="/" className="hero-btn white" style={{ textDecoration: 'none' }}>
            Launch Free Label Cropper →
          </Link>
          <Link href="/?tab=couriers" className="hero-btn glass" style={{ textDecoration: 'none' }}>
            Add Custom Couriers
          </Link>
        </div>
      </section>

      <section className="grid-2">
        <div className="card">
          <h2 style={{ margin: '0 0 8px', fontSize: 17 }}>4×6 Thermal, 4-on-A4 &amp; 6-on-A4 Layouts</h2>
          <p style={{ margin: 0, fontSize: 13.5, color: 'var(--muted)', lineHeight: 1.6 }}>
            Automatically strips blank A4 margins for thermal 4×6 rolls, or packs 4 labels (saves 75% paper) or 6 labels (saves 83% paper) per A4 sheet with dashed cut guides and a live pre-print sheet preview.
          </p>
        </div>
        <div className="card">
          <h2 style={{ margin: '0 0 8px', fontSize: 17 }}>Courier-Wise Grouping + Custom Delivery Partners</h2>
          <p style={{ margin: 0, fontSize: 13.5, color: 'var(--muted)', lineHeight: 1.6 }}>
            Groups Valmo, Shadowfax, Delhivery, XpressBees, Ecom Express, BlueDart, and DTDC automatically—plus add your own custom couriers (Ekart, Shree Maruti, India Post, Trackon) in one click.
          </p>
        </div>
        <div className="card">
          <h2 style={{ margin: '0 0 8px', fontSize: 17 }}>Pre-Print Reconciliation &amp; Unknown Review</h2>
          <p style={{ margin: 0, fontSize: 13.5, color: 'var(--muted)', lineHeight: 1.6 }}>
            Confirm 100% of input PDF pages are accounted for before hitting print. Any Unknown label is listed with its exact page number, AWB, and 1-click courier reassignment.
          </p>
        </div>
        <div className="card">
          <h2 style={{ margin: '0 0 8px', fontSize: 17 }}>SKU Packing Picklist + AWB CSV</h2>
          <p style={{ margin: 0, fontSize: 13.5, color: 'var(--muted)', lineHeight: 1.6 }}>
            Download a row-by-row CSV containing every item&apos;s AWB / tracking number, SKU, size, quantity, and courier—or export a courier-wise ZIP with separate PDFs for each pickup partner.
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
        <Link href="/" className="btn primary" style={{ textDecoration: 'none', padding: '12px 22px', fontSize: 15 }}>
          Start Sorting Meesho Labels Free →
        </Link>
      </div>
    </div>
  );
}
