export interface PricingFaqItem {
  q: string;
  a: string;
}

export const PRICING_FAQS: PricingFaqItem[] = [
  {
    q: 'How do payments work worldwide?',
    a: 'Pro is $9.99 USD/month and works globally via Dodo Payments, supporting major international cards and regional payment methods.',
  },
  {
    q: 'Does my plan sync across phone and computer?',
    a: 'Yes! Your profile, workouts, food diary, 7-day meal plan, and weight check-ins sync privately to your account so you can switch between phone, tablet, and laptop anytime.',
  },
  {
    q: 'How fast does Pro unlock after I subscribe?',
    a: 'Right away! As soon as payment finishes, your Pro access unlocks immediately — giving you custom workouts, 7-day meal plans, daily food tracking, weight forecasts, and weekly reports.',
  },
  {
    q: 'Can I switch kg/lb or change my diet later?',
    a: 'Yes! Pro members can switch between kg/cm and lb/ft-in or change their goal, diet style, and allergies anytime in Settings.',
  },
];
