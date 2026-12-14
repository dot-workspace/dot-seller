'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createDotIdClient } from '@dot-workspace/dot-id';
import LabelSorterTab from './LabelSorterTab';
import { sellerRoutes } from './SellerSiteNavigation';
import { LAYOUT_PREF_KEY, loadCustomCouriers, saveCustomCouriers, type CustomCourier, type PageLayout } from '@/lib/label-sorter';
import { recordSellerActivity } from '@/lib/seller-activity';

export default function LandingLabelSorter() {
  const [customCouriers, setCustomCouriers] = useState<CustomCourier[]>([]);
  const [layout, setLayout] = useState<PageLayout>('single');

  useEffect(() => {
    setCustomCouriers(loadCustomCouriers());
    try {
      const saved = localStorage.getItem(LAYOUT_PREF_KEY);
      if (saved === 'single' || saved === 'a4-4up' || saved === 'a4-6up') setLayout(saved);
    } catch {
      // Keep the default layout when storage is unavailable.
    }
  }, []);

  function handleAddCouriers(added: CustomCourier[]) {
    setCustomCouriers((prev) => {
      const next = [...prev, ...added];
      saveCustomCouriers(next);
      return next;
    });
  }

  return (
    <>
      <LabelSorterTab
        customCouriers={customCouriers}
        defaultLayout={layout}
        onAddCustomCouriers={handleAddCouriers}
        onLabelsSorted={(count) =>
          recordSellerActivity(createDotIdClient({ appId: 'dot-seller' }).getSession()?.accessToken, count)
        }
      />
      <Link href={sellerRoutes.couriers} className="lp-text-link">Manage delivery partners</Link>
    </>
  );
}
