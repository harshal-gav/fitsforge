export interface PricingFaqItem {
  q: string;
  a: string;
}

export const PRICING_FAQS: PricingFaqItem[] = [
  {
    q: 'Why upgrade from Free tools to Pro?',
    a: 'Free gives you one-off calorie calculators, food lookup, and exercise guides. Pro ($9.99/mo) connects everything into your personal daily system: custom home/gym workouts with a live rest timer, 7-day allergy-safe meal plans with a grocery checklist, 1-tap food & water logging, weight goal forecasts, and weekly PDF reports — synced across phone and laptop with zero ads.',
  },
  {
    q: 'How do payments work worldwide?',
    a: 'Pro is billed at $9.99 USD/month (about $0.33/day) and works globally via Dodo Payments, supporting major international cards and local payment methods. We also show an estimated converted price in your local currency using updated exchange rates for quick reference.',
  },
  {
    q: 'Does my plan sync across phone and computer?',
    a: 'Yes! Your profile, workouts, food diary, 7-day meal plan, and weight check-ins sync privately to your account so you can switch between phone, tablet, and laptop anytime.',
  },
  {
    q: 'How fast does Pro unlock after I subscribe?',
    a: 'Right away! As soon as payment finishes, your Pro access unlocks immediately so you can finish your 60-second setup and start using your workouts, meal plans, and trackers.',
  },
  {
    q: 'Can I cancel renewal anytime?',
    a: 'Yes. You can cancel future monthly renewals in 1 click directly from the Cancellation Policy page with zero cancellation fees, and your Pro access continues through the end of the billing period you paid for.',
  },
  {
    q: 'Can I switch kg/lb or change my diet later?',
    a: 'Yes! Pro members can switch between kg/cm and lb/ft-in or change their goal, diet style, and allergies anytime in Settings.',
  },
];
