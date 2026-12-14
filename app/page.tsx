import Link from 'next/link';
import Image from 'next/image';
import { BarChart3, PackageCheck, Printer, ShieldCheck } from 'lucide-react';
import { SellerSiteFooter, SellerSiteHeader, sellerRoutes } from '@/components/SellerSiteNavigation';
import MarketplaceMarquee from '@/components/MarketplaceMarquee';
import RelatedToolsStrip from '@/components/RelatedToolsStrip';
import { PRO_MONTHLY_INR } from '@/lib/pro-checkout';
import './landing.css';

const guides = [
  {
    id: 'label-sorter',
    title: 'Meesho Label Sorter',
    summary: 'Turn a mixed shipping PDF into print-ready courier batches and an AWB packing picklist.',
    icon: PackageCheck,
    image: '/screenshots/label-sorter.jpg',
    width: 1009,
    height: 708,
    alt: 'Dot Seller Label Sorter showing a processed batch of six demo shipping labels',
    steps: [
      'Drop one or more Meesho shipping label PDFs into the free Label Cropper.',
      'Sort by courier, SKU, or both. Check that every input page is accounted for and assign any labels marked Unknown.',
      'Preview the selected print layout, then download a sorted PDF, a ZIP grouped by courier, or the AWB picklist CSV.',
    ],
    href: sellerRoutes.label,
    action: 'Use free Label Cropper',
  },
  {
    id: 'couriers-print',
    title: 'Couriers & Print',
    summary: 'Add your own delivery partners and save a default layout for future label batches in this browser.',
    icon: Printer,
    image: '/screenshots/couriers-print.jpg',
    width: 1265,
    height: 712,
    alt: 'Dot Seller Couriers and Print screen with Ekart and India Post added as demo partners',
    steps: [
      'Sign in and open Couriers & Print in the workspace.',
      'Enter the courier name as printed on your label. Add comma-separated match keywords or use a quick-add option, then choose Add Partner.',
      'Select 4×6 thermal, 4 labels per A4, or 6 labels per A4 as your default. Open Label Sorter to preview or change the layout for a batch.',
    ],
    href: sellerRoutes.couriers,
    action: 'Open Couriers & Print',
  },
  {
    id: 'profit-rto',
    title: 'Profit & RTO Analyzer',
    summary: 'See net profit by SKU after product costs, returns and settlement deductions. Find loss-making SKUs and missing payouts.',
    icon: BarChart3,
    image: '/screenshots/profit-rto.jpg',
    width: 1265,
    height: 712,
    alt: 'Dot Seller Profit Analyzer showing an illustrative 146-order sample report with settlement, return rates and SKU profit',
    steps: [
      'Sign in with Dot ID and activate Seller Pro. If payment approval is pending, the workspace will check for activation while you wait.',
      'Export a Meesho Payment or Settlement sheet and add the Excel or CSV file to Profit & RTO. Map the SKU and settlement columns if prompted.',
      'Enter unit costs, review the SKU profit and RTO breakdown, then export the Profit CSV.',
    ],
    href: sellerRoutes.profitTool,
    action: 'Open Profit & RTO',
  },
] as const;

const questions = [
  {
    question: 'Do I need to sign in to crop Meesho shipping labels?',
    answer: 'The public Label Cropper is free and opens without sign-in. Sign in with Dot ID to open the workspace, where you can manage custom couriers and default print layouts.',
  },
  {
    question: 'Can I print Meesho labels on a thermal printer or regular A4 paper?',
    answer: 'Yes. Select 4×6 thermal for one label per page, or choose four or six labels per A4 sheet. Preview your layout before downloading the PDF.',
  },
  {
    question: 'How do I add a courier that Dot Seller does not recognize?',
    answer: 'Open Couriers & Print and add the courier name and the text printed on its labels as match keywords. You can assign any remaining Unknown labels in the sorter before downloading.',
  },
  {
    question: 'What does the AWB packing picklist contain?',
    answer: 'The CSV includes tracking numbers, SKUs, sizes, quantities, couriers, and the source file and page. Use it to pick products and match them to labels.',
  },
  {
    question: 'Which files do I need for Profit & RTO?',
    answer: 'Use a Meesho Payment or Settlement export in XLSX, XLS or CSV format. Add your unit costs by SKU so the report can calculate net profit.',
  },
  {
    question: 'How do I activate Seller Pro after paying?',
    answer: `Sign in, open Pro Plans, and follow the UPI and payment-confirmation instructions. Seller Pro costs ₹${PRO_MONTHLY_INR} for one month. When payment is verified, Profit & RTO opens automatically if you started from that tool. You can also select Check Pro access.`,
  },
  {
    question: 'Where are my shipping PDFs and settlement files processed?',
    answer: 'The files are processed on your device in your browser. Seller Pro can sync SKU unit costs to your account so you can reuse those costs across devices.',
  },
  {
    question: 'What is the difference between RTO and a customer return?',
    answer: 'RTO means an order was returned to origin without being delivered. A customer return happens after delivery. Review both in the report to see how they affect payouts and margins.',
  },
] as const;

export default function DotSellerHome() {
  return (
    <div className="lp-page lp-site-home">
      <SellerSiteHeader page="home" />
      <main>
        <section className="lp-sb-hero">
          <div className="lp-wrap lp-sb-hero-grid">
            <div className="lp-sb-hero-copy">
              <h1>
                The Free Meesho<br />
                Seller Toolkit:
                <span>Label Crop, Sort &amp;<br />Profit Tracking</span>
              </h1>
              <p className="lp-sb-hero-sub">
                Crop 4×6 thermal or 6-on-A4 shipping labels, auto-sort Valmo, Shadowfax, Delhivery &amp; XpressBees, merge bulk PDFs, and track SKU-level net profit after RTO — all from one free browser-local workspace.
              </p>
              <div className="lp-sb-hero-actions">
                <Link href={sellerRoutes.workspace} className="lp-sb-primary-btn">
                  Open Workspace <span aria-hidden="true">→</span>
                </Link>
                <Link href={sellerRoutes.label} className="lp-sb-ghost-btn">
                  Sort Labels <span aria-hidden="true">→</span>
                </Link>
              </div>
              <div className="lp-sb-platform-row" aria-label="Supported e-commerce platforms">
                <span className="lp-sb-plat meesho" title="Meesho">m</span>
                <span className="lp-sb-plat flipkart" title="Flipkart">f</span>
                <span className="lp-sb-plat amazon" title="Amazon India">a</span>
                <span className="lp-sb-plat-label">Built for Meesho, Flipkart &amp; Amazon sellers</span>
              </div>
            </div>

            {/* Tilted 3D Dot Seller Dashboard Showcase (own real metrics & modules) */}
            <div className="lp-sb-stage" aria-label="Dot Seller dashboard preview showing label sorting, 6-on-A4 paper savings, and SKU net profit">
              <div className="lp-sb-dash">
                <aside className="lp-sb-dash-side" aria-hidden="true">
                  <div className="lp-sb-dash-brand">
                    <img src="/favicon.svg" alt="" width={22} height={22} />
                    <strong>Dot Seller</strong>
                  </div>
                  <div className="lp-sb-dash-group">DISPATCH SUITE</div>
                  <div className="lp-sb-dash-item active">Label Sorter</div>
                  <div className="lp-sb-dash-item">6 Labels / A4</div>
                  <div className="lp-sb-dash-item">Merge PDF</div>
                  <div className="lp-sb-dash-item">Couriers &amp; Print</div>
                  <div className="lp-sb-dash-group">PRO ANALYTICS</div>
                  <div className="lp-sb-dash-item">Profit &amp; RTO</div>
                  <div className="lp-sb-dash-item">SKU Costs</div>
                  <div className="lp-sb-dash-item">AWB Picklist CSV</div>
                </aside>

                <div className="lp-sb-dash-main">
                  <div className="lp-sb-dash-head">
                    <div>
                      <small>DOT SELLER WORKSPACE</small>
                      <h3>Dispatch &amp; Profit Overview</h3>
                    </div>
                    <span className="lp-sb-dash-pill">100% Browser-Local</span>
                  </div>

                  <div className="lp-sb-dash-kpis">
                    <div className="lp-sb-kpi">
                      <span className="lp-sb-kpi-label">Labels Reconciled</span>
                      <strong>498 / 498</strong>
                      <small className="good">0 missed · 361 SKUs</small>
                    </div>
                    <div className="lp-sb-kpi">
                      <span className="lp-sb-kpi-label">Paper Saved (6-on-A4)</span>
                      <strong className="blue">83%</strong>
                      <small>83 sheets vs 498 raw</small>
                    </div>
                    <div className="lp-sb-kpi">
                      <span className="lp-sb-kpi-label">Net Settlement Profit</span>
                      <strong>₹1,48,620</strong>
                      <small className="good">Delivered 81% · 146 orders</small>
                    </div>
                    <div className="lp-sb-kpi">
                      <span className="lp-sb-kpi-label">RTO &amp; Return Rate</span>
                      <strong className="warn">9.4%</strong>
                      <small>2 loss-making SKUs flagged</small>
                    </div>
                  </div>

                  <div className="lp-sb-dash-bottom">
                    <div className="lp-sb-dash-panel">
                      <div className="lp-sb-panel-title">Courier Dispatch Split</div>
                      <div className="lp-sb-bar-row"><span>Valmo</span><i><b style={{ width: '78%' }} /></i><em>196</em></div>
                      <div className="lp-sb-bar-row"><span>Shadowfax</span><i><b style={{ width: '54%', background: '#0ea5e9' }} /></i><em>134</em></div>
                      <div className="lp-sb-bar-row"><span>Delhivery</span><i><b style={{ width: '40%', background: '#6366f1' }} /></i><em>98</em></div>
                      <div className="lp-sb-bar-row"><span>XpressBees</span><i><b style={{ width: '28%', background: '#16a34a' }} /></i><em>70</em></div>
                    </div>
                    <div className="lp-sb-dash-panel">
                      <div className="lp-sb-panel-title">Quick Exports</div>
                      <div className="lp-sb-export-chip">✓ Sorted 6-on-A4 PDF</div>
                      <div className="lp-sb-export-chip">✓ ZIP per Courier (4 PDFs)</div>
                      <div className="lp-sb-export-chip">✓ AWB Picklist CSV</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lp-wrap lp-sb-hero-foot">
            <div className="lp-sb-meta-line">
              <a href="#tools">Read the Meesho seller guide</a>
              <span>·</span>
              <span>100% Browser-Local · Zero PDF Uploads</span>
            </div>
            <div className="lp-sb-step-pill">
              <span className="lp-dot" /> From Meesho Supplier Panel to Pickup-Ready, in Three Steps
            </div>
          </div>
        </section>

        <MarketplaceMarquee label="Trusted workflow for Meesho, Flipkart & Amazon sellers across India" />

        <RelatedToolsStrip
          heading="All Seller Tools in One Suite"
          subheading="Pick the exact workflow you need—from 6-on-A4 label printing and PDF merging to courier sorting and SKU-level profit analytics."
        />

        <section id="tools" className="lp-wrap lp-section lp-home-guides">
          <div className="lp-heading">
            <h2>How to use Dot Seller</h2>
            <p>Follow each workflow from your Meesho export to a print-ready batch or profit report.</p>
          </div>
          <nav className="lp-home-guide-nav" aria-label="Tool guides">
            {guides.map(({ id, title, icon: Icon }) => (
              <a href={`#${id}`} key={id}><Icon size={19} aria-hidden="true" />{title}</a>
            ))}
          </nav>
          {guides.map(({ id, title, summary, steps, image, width, height, alt, href, action, icon: Icon }) => (
            <article id={id} key={id} className="lp-home-guide">
              <div className="lp-home-guide-copy">
                <Icon size={26} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{summary}</p>
                <ol>{steps.map((step) => <li key={step}>{step}</li>)}</ol>
                <Link href={href} className="lp-btn primary">{action}</Link>
                {id === 'profit-rto' && <Link className="lp-text-link" href={sellerRoutes.profit}>Profit Calculator details</Link>}
              </div>
              <figure className="lp-home-screenshot">
                <Image src={image} alt={alt} width={width} height={height} sizes="(max-width: 800px) 100vw, 48vw" />
                <figcaption>Dot Seller screenshot · Sample data</figcaption>
              </figure>
            </article>
          ))}
        </section>

        <section id="why" className="lp-home-benefits">
          <div className="lp-wrap lp-section">
            <div className="lp-heading"><h2>Why Dot Seller</h2></div>
            <div className="lp-home-benefit-grid">
              <div><PackageCheck aria-hidden="true" /><h3>Check before pickup</h3><p>Reconcile the input pages with the labels you are about to print.</p></div>
              <div><ShieldCheck aria-hidden="true" /><h3>Keep order files on your device</h3><p>Label PDFs and settlement sheets are processed in your browser.</p></div>
              <div><BarChart3 aria-hidden="true" /><h3>Review payout deductions</h3><p>See product costs, returns, and the resulting net profit by SKU.</p></div>
            </div>
          </div>
        </section>

        <section id="faq" className="lp-wrap lp-section lp-home-questions">
          <div className="lp-heading"><h2>Frequently asked questions</h2></div>
          {questions.map(({ question, answer }) => (
            <details className="lp-home-question" key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </section>

        <section className="lp-home-close">
          <div className="lp-wrap">
            <h2>Ready for your next pickup?</h2>
            <div className="lp-actions">
              <Link href={sellerRoutes.label} className="lp-btn primary">Crop Meesho labels</Link>
              <Link href={sellerRoutes.workspace} className="lp-btn">Open workspace</Link>
            </div>
          </div>
        </section>
      </main>
      <SellerSiteFooter />
    </div>
  );
}
