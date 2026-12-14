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

      {/* Row 1: Moving Marketplaces (Meesho, Flipkart, Amazon, ...) */}
      <div className="lp-marquee-viewport">
        <div className="lp-marquee-track">
          {[0, 1].map((dup) => (
            <div className="lp-marquee-group" key={dup} aria-hidden={dup === 1}>
              {MARKETPLACES.map((m) => (
                <div className={`lp-market-pill tone-${m.tone}`} key={`${dup}-${m.name}`}>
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

      {/* Row 2: Reverse-moving Courier Partners */}
      {showCouriers && (
        <div className="lp-marquee-viewport lp-marquee-viewport-sub">
          <div className="lp-marquee-track reverse">
            {[0, 1].map((dup) => (
              <div className="lp-marquee-group" key={dup} aria-hidden={dup === 1}>
                {COURIERS.map((courier) => (
                  <span className="lp-courier-pill" key={`${dup}-${courier}`}>
                    <span className="lp-courier-dot" aria-hidden="true" />
                    {courier}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
