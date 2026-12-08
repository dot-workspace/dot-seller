import type { Metadata } from 'next';
import SellerWorkspace from '@/components/SellerWorkspace';

export const metadata: Metadata = {
  title: 'Seller Workspace',
  robots: { index: false },
};

export default function WorkspacePage() {
  return <SellerWorkspace />;
}
