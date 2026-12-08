import Link from 'next/link';
import { BarChart3, PackageCheck, ShieldCheck } from 'lucide-react';
import { SellerSiteFooter, SellerSiteHeader, sellerRoutes } from '@/components/SellerSiteNavigation';
import './landing.css';

const tools = [
  {
    title: 'Meesho Label Cropper',
    description: 'Sort bulk shipping labels by courier and SKU. Preview 4×6 thermal, 4-per-A4, and 6-per-A4 layouts before printing.',
    details: sellerRoutes.label,
    action: sellerRoutes.workspace,
    actionLabel: 'Open Label Sorter',
    icon: PackageCheck,
  },
  {
    title: 'Meesho Profit Calculator',
    description: 'Read your Meesho settlement sheet alongside SKU costs. See net profit, RTO and customer returns, and spot missing payouts.',
    details: sellerRoutes.profit,
    action: sellerRoutes.profitTool,
    actionLabel: 'Open Profit Analyzer',
    icon: BarChart3,
  },
];

export default function DotSellerHome() {
  return (
    <div className="lp-page">
      <SellerSiteHeader page="home" />
      <main>
        <section className="lp-home-hero">
          <div className="lp-wrap lp-hero">
            <div className="lp-hero-copy">
              <h1>Meesho dispatch and profit, <span>in one workspace.</span></h1>
              <p>Crop and sort shipping labels before pickup. Check your actual profit after returns when the settlement arrives.</p>
              <div className="lp-actions">
                <Link href={sellerRoutes.workspace} className="lp-btn primary">Open Dot Seller</Link>
                <a href="#tools" className="lp-btn">Explore the tools</a>
              </div>
            </div>
            <div className="lp-home-preview">
              <div className="lp-home-preview-head">
                <img src="/favicon.svg" alt="" width={32} height={32} />
                <strong>Seller workspace</strong>
              </div>
              {tools.map(({ title, details, icon: Icon }) => (
                <Link key={details} href={details} className="lp-home-preview-link">
                  <Icon size={22} aria-hidden="true" />
                  <span>{title}</span>
                </Link>
              ))}
              <p><ShieldCheck size={19} aria-hidden="true" /> Order files are processed in your browser.</p>
            </div>
          </div>
        </section>

        <section id="tools" className="lp-wrap lp-section">
          <div className="lp-heading"><h2>Tools for pickup and payout</h2></div>
          <div className="lp-home-tool-grid">
            {tools.map(({ title, description, details, action, actionLabel, icon: Icon }) => (
              <article key={details} className="lp-feature-card lp-home-tool">
                <Icon size={26} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{description}</p>
                <div className="lp-actions">
                  <Link href={details} className="lp-btn">About the {title.replace('Meesho ', '')}</Link>
                  <Link href={action} className="lp-btn primary">{actionLabel}</Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="why" className="lp-wrap lp-section lp-home-why">
          <div className="lp-section-copy">
            <h2>Why Dot Seller</h2>
            <p>Prepare courier batches, export an AWB packing picklist, and reconcile settlement sheets in the same workspace. PDF and spreadsheet processing runs on your device.</p>
            <Link href={sellerRoutes.workspace} className="lp-btn primary">Open Dot Seller</Link>
          </div>
        </section>
      </main>
      <SellerSiteFooter />
    </div>
  );
}
