# FitsForge

**FitsForge** ([fitsforge.com](https://fitsforge.com), centralized in `lib/config/brand.ts` for easy renaming) is a frontend-heavy personal fitness and nutrition platform built with Next.js App Router, TypeScript (`strict`), Tailwind CSS, Firebase Auth + Firestore, and Dodo Payments.

> **Disclaimer:** FitsForge provides general fitness information and is not a substitute for professional medical advice.

---

## Architecture Highlights

1. **Frontend-Heavy Product Engine**:
   - BMR/TDEE calculations (Mifflin-St Jeor), macro splits, adaptive workout split generation, 7-day meal planning, weight moving-average & goal projections, and weekly progress scorecards run entirely in the browser.
   - Every authenticated user's base account doc (`users/{uid}`) is created on login with `plan: "free"`, `isPro: false`, `subscriptionStatus: "free"`.
   - All DB-persisted fitness logs, onboarding blueprints, workout plans, meal plans, food/water diaries, custom foods, progress check-ins, and JSON backups require **Pro access** (enforced both in `<ProGate>` and in `firestore.rules`), syncing across devices under `users/{uid}`, `users/{uid}/fitness_data/*`, and `users/{uid}/progress_entries/*`.
2. **Minimal Secret-Keeping Backend (`/app/api/*`)**:
   - `POST /api/checkout`: Verifies Firebase ID token via Firebase Admin SDK, creates a Dodo Payments hosted checkout session (`metadata.firebaseUid`), and returns `checkoutUrl`.
   - `POST /api/portal`: Verifies Firebase ID token, reads `dodoCustomerId` from Firestore, and returns a Dodo Customer Portal link (or performs self-service cancellation mirrored to both docs).
   - `POST /api/webhooks/dodo`: Cryptographically verifies Dodo Standard Webhooks signatures, enforces idempotency via `webhook_events/{webhookId}`, and updates **both** `users/{uid}/subscription/current` and `users/{uid}` (`plan`, `isPro`, `subscriptionStatus`, etc.) in Firestore.
3. **Real-Time Subscription Gating**:
   - `useSubscription()` subscribes via `onSnapshot` to both `users/{uid}/subscription/current` and `users/{uid}`.
   - Free tier keeps login, interactive public BMR/TDEE/Macro/Protein calculators, and read-only food/exercise/guide libraries (`$0`); `<ProGate>` and `canUse(feature)` enforce Pro ($9.99 USD/month) across all DB-persisted features.

---

## Local Development Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

### Running Tests, Typecheck, and Lint

```bash
npm test         # Vitest unit tests (calculators, workout generator, meal planner, reports)
npm run typecheck
npm run lint
npm run build
```

---

## 1. Firebase Setup

1. Create a project in the [Firebase Console](https://console.firebase.google.com/).
2. **Authentication**:
   - Go to **Build → Authentication → Sign-in method**.
   - Enable **Email/Password** and **Google**.
   - Add your Vercel production domain (and `localhost`) under **Authorized domains**.
3. **Web App Config (`NEXT_PUBLIC_FIREBASE_*`)**:
   - Under **Project Settings → General → Your apps**, register a Web app and copy the config values into `.env.local`.
4. **Service Account (`FIREBASE_ADMIN_*`)**:
   - Under **Project Settings → Service Accounts**, click **Generate new private key**.
   - Set `FIREBASE_ADMIN_PROJECT_ID`, `FIREBASE_ADMIN_CLIENT_EMAIL`, and `FIREBASE_ADMIN_PRIVATE_KEY` (preserving `\n` newline escapes).
5. **Cloud Firestore & Security Rules**:
   - Enable **Firestore Database** in Native mode.
   - Deploy `firestore.rules` (using Firebase CLI `firebase deploy --only firestore:rules` or pasting into the Rules editor):
     - Free users can create their initial account document (`users/{uid}` with `plan: 'free'`, `isPro: false`, `subscriptionStatus: 'free'`) and read their own records, while modifying subscription fields from the client SDK is strictly blocked.
     - Pro users (`isPro == true` or `plan == 'pro'`) can read and write their own `users/{uid}` profile, `users/{uid}/fitness_data/{docId}`, and `users/{uid}/progress_entries/{entryId}` documents for cross-device sync.
     - Only Firebase Admin SDK in `/api/webhooks/dodo` (or `/api/checkout` sync / `/api/portal`) writes subscription fields (`plan`, `isPro`, `subscriptionStatus`, `dodoCustomerId`, `dodoSubscriptionId`).

---

## 2. Dodo Payments Setup

1. Create an account in the [Dodo Payments Dashboard](https://app.dodopayments.com/) and toggle **Test Mode** while developing.
2. **Create Product**:
   - Create a recurring monthly subscription product priced at **$9.99 USD / month**.
   - Copy its Product ID (`pdt_...`) into `DODO_PRO_PRODUCT_ID`.
3. **API Key**:
   - Under **Developers → API Keys**, create a key and set `DODO_PAYMENTS_API_KEY` and `DODO_PAYMENTS_ENVIRONMENT=test_mode` (use `live_mode` in production).
4. **Webhooks**:
   - Under **Developers → Webhooks**, create an endpoint pointing to:
     - Production: `https://fitsforge.com/api/webhooks/dodo`
     - Local testing: tunnel URL from `ngrok` or `cloudflared` (see below)
   - Subscribe to events:
     - `payment.succeeded`, `payment.failed`
     - `subscription.active`, `subscription.renewed`, `subscription.on_hold`, `subscription.cancelled`, `subscription.expired`, `subscription.failed`, `subscription.past_due`
   - Copy the webhook signing secret (`whsec_...`) into `DODO_PAYMENTS_WEBHOOK_KEY`.

---

## 3. Testing Webhooks Locally

1. Start the dev server:
   ```bash
   npm run dev
   ```
2. Expose port 3000 via a local tunnel (e.g. Cloudflare Tunnel or ngrok):
   ```bash
   npx cloudflared tunnel --url http://localhost:3000
   # or: ngrok http 3000
   ```
3. Temporarily set the resulting HTTPS URL + `/api/webhooks/dodo` in your Dodo Test Mode Webhooks dashboard, and set `NEXT_PUBLIC_APP_URL` to your local or tunnel URL.
4. Click **Upgrade to Pro** in the app, complete a Dodo Test Mode checkout, and watch `/checkout/success` unlock automatically once the signed webhook writes to Firestore.

---

## 4. Deploying to Vercel

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the repository in [Vercel](https://vercel.com/).
3. Add all environment variables from `.env.example` in **Project Settings → Environment Variables** (set `NEXT_PUBLIC_APP_URL=https://fitsforge.com` in production).
4. Deploy and bind your `fitsforge.com` custom domain in Vercel! Add `fitsforge.com` to **Firebase Auth → Settings → Authorized domains** and point your Dodo Live Mode webhook to `https://fitsforge.com/api/webhooks/dodo`.
