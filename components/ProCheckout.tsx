'use client';

import { useEffect, useState, type FormEvent } from 'react';
import {
  PRO_MONTHLY_INR, upiCheckoutUrl, whatsappConfirmationUrl, type CheckoutState,
} from '@/lib/pro-checkout';

export default function ProCheckout({ accessToken, onSignIn, onCheckAccess }: {
  accessToken?: string;
  onSignIn: () => void;
  onCheckAccess: () => Promise<boolean>;
}) {
  const [checkout, setCheckout] = useState<CheckoutState | null>(null);
  const [error, setError] = useState('');
  const [reference, setReference] = useState('');
  const [orderReference, setOrderReference] = useState('');
  const [copyStatus, setCopyStatus] = useState('');
  const [accessStatus, setAccessStatus] = useState('');
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (!accessToken) return;
    let active = true;

    async function load() {
      try {
        const response = await fetch('/api/seller/checkout', {
          headers: { Authorization: `Bearer ${accessToken}` }, cache: 'no-store',
        });
        if (!response.ok) {
          if (active) {
            setCheckout(null);
            setError(response.status === 401 ? 'Sign in again to open checkout.' : 'Checkout is temporarily unavailable.');
          }
          return;
        }
        const result: CheckoutState = await response.json();
        if (active) {
          setCheckout(result);
          setError('');
          setOrderReference((current) => current || 'DS' + crypto.randomUUID().replaceAll('-', ''));
        }
      } catch {
        if (active) {
          setCheckout(null);
          setError('Checkout is temporarily unavailable.');
        }
      }
    }

    void load();
    window.addEventListener('focus', load);
    return () => {
      active = false;
      window.removeEventListener('focus', load);
    };
  }, [accessToken]);

  if (!accessToken) return <button type="button" className="btn primary" onClick={onSignIn}>Sign in to upgrade</button>;
  const accessCheck = (
    <div className="stack">
      <button type="button" className="btn" disabled={checking} onClick={async () => {
        setChecking(true);
        setAccessStatus('');
        const active = await onCheckAccess();
        setAccessStatus(active ? 'Seller Pro is active.' : 'Seller Pro is not active yet. Check again after payment verification.');
        setChecking(false);
      }}>
        {checking ? 'Checking access…' : 'Check Pro access'}
      </button>
      {accessStatus && <p role="status">{accessStatus}</p>}
    </div>
  );
  if (error) return <><p role="status">{error}</p>{accessCheck}</>;
  if (!checkout) return <p role="status">Checking checkout availability…</p>;
  if (checkout.status === 'active') return <><p role="status">Seller Pro is active on this account.</p>{accessCheck}</>;
  if (checkout.status === 'unavailable') return <><p role="status">UPI checkout is being set up.</p>{accessCheck}</>;

  const { recipient, sellerEmail } = checkout;
  const whatsapp = whatsappConfirmationUrl(recipient, sellerEmail, orderReference, reference);

  async function copyUpiId() {
    try {
      await navigator.clipboard.writeText(recipient.upiId);
      setCopyStatus('UPI ID copied.');
    } catch {
      setCopyStatus('Select and copy the UPI ID shown above.');
    }
  }

  function confirmPayment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (whatsapp) window.open(whatsapp, '_blank', 'noopener,noreferrer');
  }

  return (
    <div className="stack">
      <p>Pay ₹{PRO_MONTHLY_INR} for one month. Renewal is manual.</p>
      <a className="btn primary" href={upiCheckoutUrl(recipient, orderReference)}>
        Pay ₹{PRO_MONTHLY_INR} with any UPI app
      </a>
      <p>On desktop, pay from your phone using this UPI ID. Check the payee and amount before confirming.</p>
      <div><code>{recipient.upiId}</code> <button type="button" className="btn sm" onClick={copyUpiId}>Copy UPI ID</button></div>
      <span role="status">{copyStatus}</span>
      <form className="stack" onSubmit={confirmPayment}>
        <label className="stack">
          UPI transaction ID or UTR
          <input className="input" value={reference} onChange={(event) => setReference(event.target.value)}
            autoComplete="off" maxLength={35} placeholder="From your payment receipt" />
        </label>
        <p>WhatsApp opens a draft with your Dot ID email and payment reference. Send it after paying. The owner verifies the payment before activating Pro.</p>
        <button type="submit" className="btn" disabled={!whatsapp}>Open WhatsApp confirmation</button>
      </form>
      {accessCheck}
    </div>
  );
}
