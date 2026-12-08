import Link from 'next/link';

export const sellerRoutes = {
  home: '/',
  label: '/meesho-label-cropper',
  profit: '/meesho-profit-calculator',
  workspace: '/workspace',
  profitTool: '/workspace?tab=profit',
  couriers: '/workspace?tab=couriers',
} as const;

type PublicPage = 'home' | 'label' | 'profit';

const publicPages = [
  { page: 'home', label: 'Home' },
  { page: 'label', label: 'Label Cropper' },
  { page: 'profit', label: 'Profit Calculator' },
] as const;

const workspaceLinks = {
  home: { href: sellerRoutes.workspace, label: 'Open Dot Seller' },
  label: { href: '#label-sorter', label: 'Crop Labels' },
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
          {publicPages.map(({ page: key, label }) => (
            <Link key={key} href={sellerRoutes[key]} aria-current={page === key ? 'page' : undefined}>
              {label}
            </Link>
          ))}
          <a href="#why">Why Dot Seller</a>
          {page === 'home' && <a href="#faq">FAQ</a>}
        </nav>
        <Link href={action.href} className="lp-btn primary sm">{action.label}</Link>
      </div>
    </header>
  );
}

export function SellerSiteFooter() {
  return (
    <footer className="lp-wrap lp-footer">
      <Link href={sellerRoutes.home} className="lp-brand">
        <img src="/favicon.svg" alt="" width={24} height={24} />
        <span>Dot Seller</span>
      </Link>
      <nav className="lp-footer-links" aria-label="Footer navigation">
        {publicPages.map(({ page, label }) => (
          <Link key={page} href={sellerRoutes[page]}>{label}</Link>
        ))}
        <Link href={sellerRoutes.workspace}>Open Dot Seller</Link>
        <a href="https://dotworkspace.vercel.app/">Dot Workspace</a>
      </nav>
    </footer>
  );
}
