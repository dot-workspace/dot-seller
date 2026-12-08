import type { Metadata } from 'next';
import WorkspaceSignIn from '@/components/WorkspaceSignIn';
import '../landing.css';

export const metadata: Metadata = {
  title: 'Seller Workspace',
  robots: { index: false },
};

export default function WorkspacePage() {
  return <WorkspaceSignIn />;
}
