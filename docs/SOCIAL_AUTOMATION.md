# FitsForge Zero-AI Hourly Reels & Shorts Automation

This pipeline generates **30–60 second vertical (1080×1920, 9:16, 30 fps) H.264/AAC MP4 videos** directly from FitsForge's verified codebase (`data/exercises.json`, `data/foods.json`, `lib/calculators/`, `lib/content/`) using **zero cloud AI APIs** — pure TypeScript, Skia Canvas (`@napi-rs/canvas`), an animated lip-synced **human studio coach presenter** (`social/render/presenter.ts` with Coach Alex & Coach Maya matched to voice gender), **Hormozi-style kinetic word-by-word captions**, an album of **120 mood-compatible synthesized tracks** + viral transition SFX (`social/audio/album.ts`, `synth.ts`), offline **Kokoro-ONNX** natural human-like narration (`social/audio/voice.ts`, with Piper fallback), and FFmpeg — and publishes the **same unique video every hour via `workflow_dispatch` (triggered by an external cron like `cron-job.org`)** across **YouTube Shorts**, **Instagram Reels**, and **Facebook Page Reels** with **platform-specific SEO metadata** (long-tail YouTube keyword tags, curiosity-gap titles, IG/FB comment & save hooks without cross-platform tag leakage) and `$9.99/mo` Pro + `fitsforge.com` promotion on every post.

---

## 1. Content Formats (5-Slot Rotation)

Every hourly UTC slot (`selectDailyTopic({ date, hour })`) advances deterministically across 5 conversion-focused formats:

1. **`exercise_form`**: Pulls from all 162 exercises in `data/exercises.json` (muscles, sets/reps, rest timer, step-by-step form cues, mistakes to avoid, `$9.99/mo` Pro CTA).
2. **`food_spotlight`**: Pulls high-protein & fiber-rich foods from `data/foods.json` (animated macro rings, protein density per 100 kcal, micronutrients, diet tags, `$9.99/mo` Pro CTA).
3. **`fitsforge_promo`**: Highlights FitsForge Pro (`$9.99/mo` / `~$0.33/day`, 100% ad-free, 7 diets, 9 allergen filters, custom workout splits, 7-day meal plans) using `lib/content/comparisons.ts`, `useCases.ts`, and `guides.ts`.
4. **`food_battle`**: Side-by-side 4-round macro battles (e.g., Chicken Breast vs Paneer, Skyr vs Greek Yogurt, Tofu vs Tempeh).
5. **`goal_blueprint`**: Live Mifflin-St Jeor BMR/TDEE/Macro calculations from `lib/calculators/bmr.ts` & `macros.ts` paired with matching foods from `data/foods.json`.

---

## 2. Local Commands

Preview the next 24 hourly scheduled topics without rendering video:

```bash
npm run social:preview
```

Generate the current hour's MP4 locally (saved to `out/social/`):

```bash
npm run social:generate
```

Publish the same post to all 3 platforms (YouTube Shorts, Instagram Reels, Facebook Page Reels):

```bash
npm run social:daily -- --youtube-privacy unlisted
```

### Optional Custom Music

Drop any royalty-free `.mp3`, `.wav`, `.m4a`, or `.ogg` tracks into `social/assets/music/`. When present, the encoder automatically selects one deterministically per slot and mixes it cleanly with fade-in/fade-out; otherwise it uses the built-in procedural WAV synthesizer (`social/audio/synth.ts`).

---

## 3. GitHub Secrets Setup

Add these secrets in **GitHub Repository → Settings → Secrets and variables → Actions**:

### A. YouTube Shorts (`YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET`, `YOUTUBE_REFRESH_TOKEN`)

1. Enable **YouTube Data API v3** in [Google Cloud Console](https://console.cloud.google.com/).
2. Under **Google Auth Platform → Data Access**, add `https://www.googleapis.com/auth/youtube.upload`.
3. Fill **Branding** URLs and set **Audience → Publishing status** to **In Production** (so refresh tokens do not expire after 7 days).
4. Create a **Web application** client with redirect URI `http://127.0.0.1:8787/oauth2callback` and run:
   ```bash
   npm run social:youtube-auth
   ```
5. Save `YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET`, and `YOUTUBE_REFRESH_TOKEN` as GitHub Secrets.
   _(Note on hourly YouTube frequency: YouTube enforces both a per-project API quota — 10,000 units/day + `videos.insert` upload bucket resetting at midnight PT — and a per-channel rolling 24-hour upload cap (`uploadLimitExceeded`), which is raised by enabling Intermediate/Advanced Features in YouTube Studio; `social/cli.ts` gracefully skips YouTube on either limit so Instagram & Facebook still publish cleanly.)_

### B. Instagram Reels & Facebook Page Reels (`IG_USER_ID`, `IG_ACCESS_TOKEN`, `FB_PAGE_ID`)

1. Link an **Instagram Professional (Business or Creator)** account to your **Facebook Page** inside a **Meta Business Portfolio**.
2. Create a Meta App and generate a **Never-expiring System User Access Token** in [Meta Business Settings](https://business.facebook.com/settings/) (`Users → System Users`) with `instagram_basic`, `instagram_content_publish`, `pages_show_list`, `pages_read_engagement`, and `pages_manage_posts` (for Facebook Page Reels).
3. Save `IG_USER_ID`, `IG_ACCESS_TOKEN`, and `FB_PAGE_ID` as GitHub Secrets. (`social/publishers/facebook.ts` automatically derives your Facebook Page access token from `IG_ACCESS_TOKEN`, or you can optionally provide `FB_PAGE_ACCESS_TOKEN`.)
