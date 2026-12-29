# FitsForge Zero-AI Daily Reels & Shorts Automation

This pipeline generates **30–60 second vertical (1080×1920, 9:16, 30 fps) H.264/AAC MP4 videos** directly from FitsForge's verified codebase (`data/exercises.json`, `data/foods.json`, `lib/calculators/`, `lib/content/`) using **zero AI APIs** — pure TypeScript, Skia Canvas (`@napi-rs/canvas`), procedural stereo WAV synthesis, and FFmpeg — then publishes daily to **YouTube Shorts** and **Instagram Reels** via GitHub Actions.

---

## 1. Content Formats (5-Day Rotation)

Every day (`selectDailyTopic`), the scheduler advances deterministically across 5 conversion-focused formats:

1. **`exercise_form`**: Pulls from all 162 exercises in `data/exercises.json` (muscles, sets/reps, rest timer, step-by-step form cues, mistakes to avoid, CTA to `/exercises/{slug}`).
2. **`food_spotlight`**: Pulls high-protein & fiber-rich foods from `data/foods.json` (animated macro rings, protein density per 100 kcal, micronutrients, diet tags, CTA to `/foods/{id}`).
3. **`fitsforge_promo`**: Highlights FitsForge Pro (`$9.99/mo` / `~$0.33/day`, 100% ad-free, 7 diets, 9 allergen filters, custom workout splits, 7-day meal plans) using `lib/content/comparisons.ts`, `useCases.ts`, and `guides.ts`.
4. **`food_battle`**: Side-by-side 4-round macro battles (e.g., Chicken Breast vs Paneer, Skyr vs Greek Yogurt, Tofu vs Tempeh).
5. **`goal_blueprint`**: Live Mifflin-St Jeor BMR/TDEE/Macro calculations from `lib/calculators/bmr.ts` & `macros.ts` paired with matching foods from `data/foods.json`.

---

## 2. Local Commands

Preview the upcoming 14-day schedule without rendering video:

```bash
npm run social:preview
```

Generate today's MP4 locally (saved to `out/social/`):

```bash
npm run social:generate
```

Generate a specific format or date:

```bash
npm run social:generate -- --date 2026-12-30 --format food_battle
npm run social:generate -- --format fitsforge_promo --slug all-in-one-fitsforge-pro
```

### Optional Custom Music

Drop any royalty-free `.mp3`, `.wav`, `.m4a`, or `.ogg` tracks into `social/assets/music/`. When present, the encoder automatically selects one deterministically per day and mixes it cleanly with fade-in/fade-out; otherwise it uses the built-in procedural WAV synthesizer (`social/audio/synth.ts`).

---

## 3. GitHub Secrets Setup

Add these secrets in **GitHub Repository → Settings → Secrets and variables → Actions**:

### A. YouTube Shorts (`YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET`, `YOUTUBE_REFRESH_TOKEN`)

1. In [Google Cloud Console](https://console.cloud.google.com/), create/select a project and enable **YouTube Data API v3**.
2. Configure **OAuth consent screen**:
   - Add scope `https://www.googleapis.com/auth/youtube.upload`.
   - **Important:** Publish the consent screen to **In Production** (apps left in _Testing_ expire refresh tokens every 7 days and lock API uploads to private until verified).
3. Create an **OAuth Client ID** (_Web application_) with Authorized redirect URI:
   - `http://127.0.0.1:8787/oauth2callback`
4. Generate your permanent refresh token locally:
   ```bash
   YOUTUBE_CLIENT_ID="..." YOUTUBE_CLIENT_SECRET="..." npm run social:youtube-auth
   ```
5. Save `YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET`, and `YOUTUBE_REFRESH_TOKEN` as GitHub Secrets.

### B. Instagram Reels (`IG_USER_ID`, `IG_ACCESS_TOKEN`)

1. Connect an **Instagram Professional (Business or Creator)** account to a Facebook Page.
2. In [Meta for Developers](https://developers.facebook.com/), create an app with **Instagram Graph API** and grant `instagram_content_publish`, `instagram_basic`, and `pages_show_list`.
3. Obtain your `IG_USER_ID` and a **Long-Lived User Access Token** (valid 60 days; refresh periodically or via a System User token in Business Manager).
4. Save `IG_USER_ID` and `IG_ACCESS_TOKEN` as GitHub Secrets. (The publisher uses Meta's official `upload_type=resumable` -> `rupload.facebook.com` flow, so no external public video host is needed.)

---

## 4. Testing Safely Before Going Live

In GitHub **Actions → Daily Social Reels & Shorts → Run workflow**:

- Set `platforms: none` or `dry_run: true` to render the MP4 and download it from the workflow **Artifacts** tab.
- Set `platforms: youtube` + `youtube_privacy: unlisted` to test YouTube upload privately before enabling daily `public` scheduling.
