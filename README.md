# LifeOS — Mobile-first personal transformation MVP

LifeOS is a private, installable PWA for one person to track nutrition, workouts, vitals and career actions. It is designed around Harshit's selected goals:

- Fitness goal: body recomposition
- Training access: home + gym
- Phone support: Android + iPhone through one installable PWA
- Career objective: transition out of Service Desk; initial target date 4 March 2027

## What's implemented

- Supabase email/password sign-up and sign-in
- Cookie-based Supabase SSR session handling for Next.js 16
- Health and fitness onboarding with optional baseline vitals
- Daily measured-vitals entry (weight, BP, resting HR, SpO2, glucose, steps, sleep, water)
- Home/gym workout logging
- Food-photo upload using the phone camera or photo library
- Multi-turn LifeOS Coach chat for general wellness, fitness, lifestyle and career guidance; sharing saved health context with OpenAI is opt-in per chat request
- Server-side OpenAI Responses API image analysis; user confirms before a meal is saved
- Daily calorie-range summary and food history
- Career tasks with create/complete tracking
- Installable PWA manifest, icons and minimal service worker
- Supabase Row Level Security policies for every personal table

Food images are not stored in Supabase. They are resized in the browser, sent to the server for a one-off vision request, and discarded after analysis. The OpenAI request uses `store: false`. The app stores the nutrition estimate only after the user confirms it.

## Stack

- Next.js App Router (16.x) + React + TypeScript
- Tailwind CSS 4
- Supabase Auth + Postgres + Row Level Security
- OpenAI Node SDK + Responses API (default model `gpt-6-luna`)
- Zod request validation

## 1. Create the Supabase project

1. Create a Supabase project.
2. Open **SQL Editor**.
3. Run the full contents of `supabase/schema.sql`.
4. In **Project Settings → API**, copy the Project URL and Publishable key.
5. In **Authentication → URL Configuration**, set the Site URL to `http://localhost:3000` during development. Add these allowed redirect URLs: `http://localhost:3000/auth/callback` and `https://YOUR-PRODUCTION-DOMAIN/auth/callback` after deployment.
6. If email confirmation is enabled, confirm the sign-up email before signing in. Configure SMTP for a real production experience.

The SQL enables RLS and owner-only policies. Do not disable RLS on the personal tables.

## 2. Configure environment variables

Copy `.env.example` to `.env.local` and fill in:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
OPENAI_API_KEY=sk-...
LIFEOS_OPENAI_SOFT_CAP_USD=3.25
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**Never put `OPENAI_API_KEY` in a `NEXT_PUBLIC_` variable or browser code.** The OpenAI key is only read by server routes for food-image analysis and coach responses. Do not commit `.env.local`.

## 3. Run locally

Use Node.js 22 or a compatible supported Node version.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`, create your private account, then complete the health onboarding. Apply the SQL schema before saving records.

For production build validation:

```bash
npm run build
```

## 4. Push to GitHub and deploy to Vercel

The configured repository is `https://github.com/Harshitsinha98/lifeos-personal`.

From the extracted project root, run:

```bash
./scripts/push-to-github.sh
```

The script initializes Git if needed, sets the `origin` remote, commits the project, and pushes `main`. It never reads or prints secrets. Make sure `.env.local` is not present in the staged files; it is excluded by `.gitignore`.

Then:

1. Import the repository into Vercel.
2. Import the repository into Vercel.
3. Add the same environment variables in Vercel Project Settings → Environment Variables.
4. Set `NEXT_PUBLIC_APP_URL` to the deployed HTTPS origin.
5. Add the deployed origin to Supabase Auth's allowed redirect/site URLs.
6. Deploy and test sign-up, photo upload, food log save, fitness logs and career task updates.

The app needs HTTPS for installability and camera/photo picker access. Vercel provides HTTPS on production deployments.

## 5. Install on your phone

### Android (Chrome)

1. Open the deployed HTTPS URL in Chrome.
2. Sign in.
3. Tap **Install** in the app header, or use Chrome's menu → **Install app** / **Add to Home screen**.

### iPhone (Safari)

1. Open the deployed HTTPS URL in Safari.
2. Tap the Share icon.
3. Choose **Add to Home Screen**.
4. Confirm **Add**. Open LifeOS from the new home-screen icon.

The camera capture button uses the mobile browser's file input with `capture="environment"`. The browser may ask for camera/photo permission.

## Nutrition estimation behaviour

- The client resizes image files to max 1280px and JPEG quality 0.78.
- The API accepts JPEG, PNG and WEBP up to 4 MB after compression.
- The server calls the OpenAI Responses API with an image input at `detail: low` to limit image token usage.
- It asks for calorie and macro ranges, portion estimates and uncertainty notes.
- It validates the model response with Zod and asks the user to confirm before saving.
- The image itself is not written to the database.

Photo calorie estimates are inherently approximate. A single photo cannot reliably reveal exact food weight, ingredients, cooking oil, ghee, sugar or recipe. Add portion and preparation details in the future version for better estimates.

## Health and safety boundaries

LifeOS is a general wellness tracker, not a medical device, clinician or diagnostic service.

- No health measurements are fabricated; unknown values stay blank.
- The app calculates a screening-level BMR/maintenance estimate only when age, sex input, height and weight are present.
- If a user reports a medical condition, the UI suppresses generic calorie/protein targets and recommends clinician review.
- The food scanner does not infer diseases or body composition from photos.
- No medication changes, treatment plans or diagnosis are generated.
- Workout movement examples are a menu, not a personalised prescription. Pain, injury, chronic disease or concerning symptoms require professional guidance.

Before using the app for real health tracking, review the profile inputs and the generated estimates with an appropriately qualified clinician/dietitian if you have a medical condition, take relevant medication, have an injury or are unsure whether exercise or dietary changes are safe.

## Current MVP limitations / next build items

- No automatic Apple Health / Google Health Connect sync yet.
- No push reminders or background agent yet.
- Chat context is kept only in the current browser session; there is no long-term conversational memory yet.
- No barcode scanner or verified branded food database.
- Career job search is not automated; this MVP tracks actions/tasks only.
- No multi-agent orchestration; the MVP uses a single server route and tool-specific APIs.
- The service worker caches only static app icons; authenticated health data and API responses are deliberately not cached offline.
- There is no clinician-reviewed meal/workout plan generator yet.

## Cost control

The default model is `gpt-6-luna`, which supports image input. Image tokens are billed separately from text tokens. Keep photo uploads occasional, use low detail and monitor API usage in the OpenAI Platform. The $4 API balance is not a fixed number of scans; cost varies by image size/patches, text tokens and model pricing. Set a project budget/usage alert in the OpenAI Platform.

## Data and security notes

- Health/vitals/food/career tables have RLS policies scoped to `auth.uid() = user_id`.
- All API routes verify the signed-in Supabase user server-side.
- The OpenAI key is server-only.
- The app does not store food image files in Supabase.
- AI usage has a default estimated lifetime cost cap of $3.25 per account; food-photo analysis is additionally capped at 8 requests per account per India-local day to leave a balance buffer. Set `LIFEOS_OPENAI_SOFT_CAP_USD` only after reviewing usage/adding credit. This is an estimate based on model token usage and cannot guarantee the provider's final bill.
- Use a strong unique password, keep Supabase and OpenAI credentials private, and enable account-level security features.
- Before public release, add rate limiting, stricter CSP/security headers, data export/delete UI, automated dependency updates, error monitoring and a privacy policy.
