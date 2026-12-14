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
        <section className="lp-home-masthead">
          <div className="lp-wrap lp-home-masthead-inner">
            <div>
              <p className="lp-home-eyebrow">For Meesho sellers and packing teams</p>
              <h1>From shipping labels to <span>SKU-level profit.</span></h1>
              <p>Sort your labels for pickup, set up couriers and print layouts, and see what each SKU earns after returns.</p>
              <div className="lp-actions">
                <Link href={sellerRoutes.label} className="lp-btn primary">Try free Label Cropper</Link>
                <Link href={sellerRoutes.workspace} className="lp-btn">Open workspace</Link>
              </div>
            </div>
            <figure className="lp-home-screenshot lp-home-hero-shot">
              <Image src="/screenshots/label-sorter.jpg" alt={guides[0].alt} width={guides[0].width} height={guides[0].height} priority sizes="(max-width: 800px) 100vw, 48vw" />
              <figcaption>Dot Seller workspace · Synthetic label batch</figcaption>
            </figure>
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
