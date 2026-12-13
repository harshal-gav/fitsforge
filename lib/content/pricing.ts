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
    a: 'You can cancel anytime from our Refund & Cancellation Policy page and keep full Pro access until the end of your current paid billing period. After that, your account reverts to Free cleanly.',
  },
  {
    q: 'How fast does Pro unlock after checkout?',
    a: 'Immediately after payment completes, your Pro membership unlocks in real time—giving you instant access to personalized workouts, full macro tracking, 7-day meal plans, progress forecasts, and weekly reports.',
  },
  {
    q: 'Can I switch units or diet preferences later?',
    a: 'Yes! Pro members can switch between metric (kg/cm) and imperial (lb/ft-in) units or update goals, diet styles, and allergies anytime in Settings.',
  },
];
