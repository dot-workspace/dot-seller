export const PRO_MONTHLY_INR = 249;

export interface CheckoutRecipient {
  upiId: string;
  payeeName: string;
  whatsappNumber: string;
}

export type CheckoutState =
  | { status: 'unavailable' }
  | { status: 'active' }
  | { status: 'ready'; recipient: CheckoutRecipient; sellerEmail: string };

export function checkoutRecipient(
  upiValue?: string, whatsappValue?: string, payeeValue?: string,
): CheckoutRecipient | null {
  const upiId = upiValue?.trim() ?? '';
  const whatsappNumber = (whatsappValue ?? '').trim().replace(/[\s()-]/g, '').replace(/^\+/, '');
  const payeeName = payeeValue?.trim() || 'Dot Seller';
  if (upiId.length > 100 || !/^[a-z0-9][a-z0-9._-]*@[a-z0-9][a-z0-9.-]*$/i.test(upiId) ||
      !/^[1-9]\d{7,14}$/.test(whatsappNumber) || payeeName.length > 80) return null;
  return { upiId, payeeName, whatsappNumber };
}

export function upiCheckoutUrl(recipient: CheckoutRecipient, orderReference: string): string {
  const fields = {
    pa: recipient.upiId, pn: recipient.payeeName, am: PRO_MONTHLY_INR.toFixed(2),
    cu: 'INR', tn: 'Dot Seller Pro', tr: orderReference,
  };
  return 'upi://pay?' + Object.entries(fields)
    .map(([key, value]) => key + '=' + encodeURIComponent(value)).join('&');
}

export function whatsappConfirmationUrl(
  recipient: CheckoutRecipient, sellerEmail: string, orderReference: string, paymentReference: string,
): string | null {
  const reference = paymentReference.trim();
  if (!/^[a-z0-9][a-z0-9-]{5,34}$/i.test(reference)) return null;
  const message = [
    'Hello, I paid for Dot Seller Pro. Please verify the payment and activate my account.',
    `Amount: ₹${PRO_MONTHLY_INR}`,
    `Dot ID email: ${sellerEmail}`,
    `Checkout reference: ${orderReference}`,
    `UPI transaction ID / UTR: ${reference}`,
  ].join('\n');
  return `https://wa.me/${recipient.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
