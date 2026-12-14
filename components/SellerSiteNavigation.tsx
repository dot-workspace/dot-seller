import Link from 'next/link';

export const sellerRoutes = {
  home: '/',
  label: '/meesho-label-cropper',
  sixOnA4: '/meesho-6-labels-on-a4',
  courierSorter: '/meesho-courier-label-sorter',
  merge: '/merge-meesho-label-pdf',
  profit: '/meesho-profit-calculator',
  workspace: '/workspace',
  profitTool: '/workspace?tab=profit',
  couriers: '/workspace?tab=couriers',
  mergeTool: '/workspace?tab=merge',
} as const;

export type PublicPage =
  | 'home'
  | 'label'
  | 'sixOnA4'
  | 'courierSorter'
  | 'merge'
  | 'profit';

const headerNavItems: Array<{ page: PublicPage; label: string }> = [
  { page: 'home', label: 'Home' },
  { page: 'label', label: 'Label Cropper' },
  { page: 'sixOnA4', label: '6-on-A4' },
  { page: 'courierSorter', label: 'Courier Sorter' },
  { page: 'merge', label: 'Merge PDF' },
  { page: 'profit', label: 'Profit Calculator' },
];

const workspaceLinks: Record<PublicPage, { href: string; label: string }> = {
  home: { href: sellerRoutes.workspace, label: 'Open Dot Seller' },
  label: { href: '#label-sorter', label: 'Crop Labels' },
  sixOnA4: { href: '#six-on-a4-tool', label: 'Print 6-on-A4' },
  courierSorter: { href: '#courier-sorter-tool', label: 'Sort Couriers' },
  merge: { href: '#merge-pdf-tool', label: 'Merge PDFs' },
  profit: { href: sellerRoutes.profitTool, label: 'Open Profit Analyzer' },
};

export function SellerSiteHeader({ page }: { page: PublicPage }) {
  const action = workspaceLinks[page];
  return (
    <header className="lp-header">
      <div className="lp-wrap lp-header-inner">
        <Link href={sellerRoutes.home} className="lp-brand">
          <img src="/favicon.svg" alt="" width={30} height={30} />
          <span>Dot Seller</span>
        </Link>
        <nav className="lp-nav" aria-label="Main navigation">
          {headerNavItems.map(({ page: key, label }) => (
            <Link key={key} href={sellerRoutes[key]} aria-current={page === key ? 'page' : undefined}>
              {label}
            </Link>
          ))}
        </nav>
        <Link href={action.href} className="lp-btn primary sm">{action.label}</Link>
      </div>
    </header>
  );
}

export function SellerSiteFooter() {
  return (
    <footer className="lp-footer-shell">
      <div className="lp-wrap lp-footer-grid">
        <div className="lp-footer-brand-col">
          <Link href={sellerRoutes.home} className="lp-brand">
            <img src="/favicon.svg" alt="" width={28} height={28} />
            <span>Dot Seller</span>
          </Link>
          <p className="lp-footer-desc">
            Free browser-local Meesho &amp; Indian e-commerce dispatch toolkit. Crop labels, print 6-on-A4, sort couriers, merge PDFs, and track true SKU profit.
          </p>
        </div>

        <div className="lp-footer-col">
          <h4>Free Label Tools</h4>
          <Link href={sellerRoutes.label}>Meesho Label Cropper</Link>
          <Link href={sellerRoutes.sixOnA4}>6 Labels on 1 A4 Sheet</Link>
          <Link href={sellerRoutes.courierSorter}>Courier Label Sorter</Link>
          <Link href={sellerRoutes.merge}>Merge Label PDFs</Link>
        </div>

        <div className="lp-footer-col">
          <h4>Profit &amp; Workspace</h4>
          <Link href={sellerRoutes.profit}>Meesho Profit Calculator</Link>
          <Link href={sellerRoutes.workspace}>Open Dot Seller App</Link>
          <Link href={sellerRoutes.couriers}>Couriers &amp; Print Settings</Link>
          <Link href={sellerRoutes.mergeTool}>Workspace PDF Merger</Link>
        </div>

        <div className="lp-footer-col">
          <h4>Dot Workspace</h4>
          <a href="https://dotworkspace.vercel.app/">Dot Workspace Home</a>
          <a href="https://dot-ledger.vercel.app/">Ledger (Expense Guard)</a>
          <a href="https://dot-notes-ten.vercel.app/">Dot Notes</a>
          <a href="https://github.com/dot-workspace/dot-seller" target="_blank" rel="noopener noreferrer">
            GitHub Repository
          </a>
        </div>
      </div>

      <div className="lp-wrap lp-footer-bottom">
        <span>© {new Date().getFullYear()} Dot Seller · Part of Dot Workspace</span>
        <span>100% browser-local PDF processing · Built for Indian sellers</span>
      </div>
    </footer>
  );
}
