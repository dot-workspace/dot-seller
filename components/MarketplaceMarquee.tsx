import Link from 'next/link';
import { sellerRoutes } from './SellerSiteNavigation';

const MARKETPLACES = [
  { name: 'Meesho', tag: 'Labels · RTO · Profit', badge: 'M', tone: 'meesho' },
  { name: 'Flipkart', tag: 'PDF Crop & Merge', badge: 'F', tone: 'flipkart' },
  { name: 'Amazon India', tag: 'A4 & Thermal Print', badge: 'a', tone: 'amazon' },
  { name: 'GlowRoad', tag: 'Bulk PDF Merge', badge: 'G', tone: 'glowroad' },
  { name: 'Shopify', tag: 'Label Batching', badge: 'S', tone: 'shopify' },
  { name: 'JioMart', tag: 'Dispatch Ready', badge: 'J', tone: 'jiomart' },
] as const;

const COURIERS = [
  'Valmo',
  'Shadowfax',
  'Delhivery',
  'XpressBees',
  'Ecom Express',
  'BlueDart',
  'DTDC',
  'Ekart',
  'India Post',
  '+ Add Any Custom Partner',
] as const;

// Repeat twice inside each half so every half is wider than 1920px+ desktop/ultrawide screens,
// guaranteeing a 100% seamless infinite loop with zero empty gaps.
const MARKETPLACE_HALF = [...MARKETPLACES, ...MARKETPLACES];
const COURIER_HALF = [...COURIERS, ...COURIERS];

export default function MarketplaceMarquee({
  label = 'Built for Indian e-commerce sellers & daily dispatch teams',
  showCouriers = true,
}: {
  label?: string;
  showCouriers?: boolean;
}) {
  return (
    <section className="lp-marquee-section" aria-label="Supported marketplaces and courier partners">
      <div className="lp-wrap">
        <p className="lp-marquee-caption">{label}</p>
      </div>

      {/* Row 1: Seamless Infinite Moving Marketplaces */}
      <div className="lp-marquee-viewport">
        <div className="lp-marquee-track">
          {[0, 1].map((half) => (
            <div className="lp-marquee-group" key={half} aria-hidden={half === 1}>
              {MARKETPLACE_HALF.map((m, idx) => (
                <div className={`lp-market-pill tone-${m.tone}`} key={`${half}-${idx}-${m.name}`}>
                  <span className="lp-market-mark" aria-hidden="true">{m.badge}</span>
                  <span className="lp-market-meta">
                    <strong>{m.name}</strong>
                    <small>{m.tag}</small>
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Row 2: Seamless Reverse-Moving Courier Partners */}
      {showCouriers && (
        <div className="lp-marquee-viewport lp-marquee-viewport-sub">
          <div className="lp-marquee-track reverse">
            {[0, 1].map((half) => (
              <div className="lp-marquee-group" key={half} aria-hidden={half === 1}>
                {COURIER_HALF.map((courier, idx) => {
                  const isCustom = courier.startsWith('+');
                  if (isCustom) {
                    return (
                      <Link
                        href={sellerRoutes.couriers}
                        className="lp-courier-pill highlight"
                        key={`${half}-${idx}-${courier}`}
                        tabIndex={half === 1 ? -1 : undefined}
                      >
                        <span className="lp-courier-plus" aria-hidden="true">+</span>
                        Add Any Custom Partner
                      </Link>
                    );
                  }
                  return (
                    <span className="lp-courier-pill" key={`${half}-${idx}-${courier}`}>
                      <span className="lp-courier-dot" aria-hidden="true" />
                      {courier}
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
