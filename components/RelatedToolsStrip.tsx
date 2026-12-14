import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  FileStack,
  Grid3X3,
  Scissors,
  Truck,
} from 'lucide-react';
import { sellerRoutes } from './SellerSiteNavigation';

export type SellerToolKey =
  | 'label'
  | 'sixOnA4'
  | 'courierSorter'
  | 'merge'
  | 'profit';

const ALL_TOOLS: Array<{
  key: SellerToolKey;
  href: string;
  badge: string;
  title: string;
  benefit: string;
  icon: typeof Scissors;
}> = [
  {
    key: 'label',
    href: sellerRoutes.label,
    badge: 'FREE TOOL',
    title: 'Meesho Label Cropper',
    benefit: 'Auto-crop blank whitespace for 4×6 thermal printers or 4/6 labels per A4 sheet.',
    icon: Scissors,
  },
  {
    key: 'sixOnA4',
    href: sellerRoutes.sixOnA4,
    badge: 'SAVE 83% PAPER',
    title: '6 Labels on 1 A4 Sheet',
    benefit: 'Pack 6 crisp Meesho labels on a single A4 page with dashed cut guides and live Page 1 preview.',
    icon: Grid3X3,
  },
  {
    key: 'courierSorter',
    href: sellerRoutes.courierSorter,
    badge: 'AUTO-SORT',
    title: 'Courier Label Sorter',
    benefit: 'Group mixed PDFs by Valmo, Shadowfax, Delhivery, XpressBees + add Unknown couriers in 1 click.',
    icon: Truck,
  },
  {
    key: 'merge',
    href: sellerRoutes.merge,
    badge: 'FREE TOOL',
    title: 'Merge Label PDFs',
    benefit: 'Combine multiple Meesho, Flipkart & Amazon PDFs into one clean print-ready file locally.',
    icon: FileStack,
  },
  {
    key: 'profit',
    href: sellerRoutes.profit,
    badge: 'PRO ANALYTICS',
    title: 'Profit & RTO Calculator',
    benefit: 'Upload Meesho payment sheets to uncover true net profit, RTO loss %, and loss-making SKUs.',
    icon: BarChart3,
  },
];

export default function RelatedToolsStrip({
  current,
  heading = 'Explore all Dot Seller tools',
  subheading = 'Every daily e-commerce dispatch & profit workflow—consistent, fast, and 100% browser-private.',
}: {
  current?: SellerToolKey;
  heading?: string;
  subheading?: string;
}) {
  const tools = current ? ALL_TOOLS.filter((t) => t.key !== current) : ALL_TOOLS;
  return (
    <section className="lp-wrap lp-section" aria-label="Dot Seller tools directory">
      <div className="lp-heading">
        <span className="lp-kicker">COMPLETE SELLER TOOLKIT</span>
        <h2>{heading}</h2>
        <p>{subheading}</p>
      </div>
      <div className={`lp-tools-grid ${tools.length === 4 ? 'four-col' : ''}`}>
        {tools.map(({ key, href, badge, title, benefit, icon: Icon }) => (
          <Link key={key} href={href} className="lp-tool-card">
            <div className="lp-tool-card-top">
              <span className="lp-tool-card-icon" aria-hidden="true">
                <Icon size={20} />
              </span>
              <span className="lp-tool-card-badge">{badge}</span>
            </div>
            <h3>{title}</h3>
            <p>{benefit}</p>
            <span className="lp-tool-card-cta">
              Open tool <ArrowRight size={15} aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
