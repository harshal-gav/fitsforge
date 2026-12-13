export interface PricingFaqItem {
  q: string;
  a: string;
}

export const PRICING_FAQS: PricingFaqItem[] = [
  {
    q: 'How do payments and taxes work globally?',
    a: 'All plans are priced in USD ($9.99/month) and processed securely via Dodo Payments, supporting major international cards and regional payment methods.',
  },
  {
    q: 'What happens if I cancel Pro?',
    a: 'You can cancel anytime from our Refund & Cancellation Policy page and keep full Pro access until the end of your current paid billing period. After that, your account reverts to Free without deleting your stored workout or nutrition logs.',
  },
  {
    q: 'How fast does Pro unlock after checkout?',
    a: 'Immediately after checkout, Dodo sends a signed webhook to update your Firestore subscription document, unlocking all Pro features in real time.',
  },
  {
    q: 'Can I switch units or diet preferences later?',
    a: 'Yes! Toggle metric/imperial (kg/lb, cm/ft-in) or edit dietary preferences and allergies anytime in Settings.',
  },
];
