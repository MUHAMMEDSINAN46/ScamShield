# ScamShield

An AI-powered scam and phishing detector built to help everyday users and older relatives spot suspicious SMS messages, WhatsApp forwards, fake delivery alerts, KYC traps, and spoofed UPI/payment links in seconds.

**Live Demo:** [https://scam-shield-gamma-taupe.vercel.app/](https://scam-shield-gamma-taupe.vercel.app/)

## Problem

Fraudulent SMS messages, fake parcel delivery links, urgent bank KYC alerts, and UPI cashback traps rely on urgency and confusion to trick people—especially older adults—into clicking malicious links or sharing PINs and OTPs. ScamShield translates suspicious messages and screenshots into clear, plain-language safety reports with actionable next steps.

## Key Features

- **Multimodal Analysis:** Paste suspicious text/links or upload a screenshot (JPEG, PNG, WebP up to 4 MB) for combined visual and text inspection.
- **Heuristic Pre-Scan:** Server-side detection of URLs, URL shorteners (`bit.ly`, `tinyurl.com`, etc.), UPI/payment triggers, and urgency tactics before AI analysis.
- **Multilingual Support:** Explanations, red-flag reasons, next steps, and family warnings in **English**, **Hindi**, and **Malayalam**.
- **Elder-Friendly Verdict Dashboard:** High-contrast `Safe`, `Suspicious`, and `High-Risk` verdicts, a `0–100` risk meter, highlighted red-flag phrases, and a 3-step **What To Do Next** checklist.
- **Read-Aloud Accessibility:** Built-in `SpeechSynthesis` toggle to read the verdict, summary, and action steps aloud.
- **One-Click Family Warnings:** Copy a short warning or share it directly on WhatsApp to alert family members.

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, Lucide React
- **Backend:** Vercel Serverless Functions (`/api/health.js`, `/api/analyze.js`)
- **AI:** Google Gemini (`@google/genai`) with structured JSON schema output

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create `.env.local` in the project root (see `.env.example`):
   ```env
   GEMINI_API_KEY=your_api_key_here
   UPSTASH_REDIS_REST_URL=your_upstash_redis_rest_url_here
   UPSTASH_REDIS_REST_TOKEN=your_upstash_redis_rest_token_here
   ```
   > **Rate Limiting:** `/api/analyze` enforces a persistent IP-based limit of 10 requests per 60 seconds using Upstash Redis (`UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`). In Vercel/production environments, requests fail closed (`503`) if these variables are not configured.

3. Start the development server (includes local `/api/*` routing):
   ```bash
   npm run dev
   ```

4. Run tests, lint, and build for production:
   ```bash
   npm test
   npm run lint
   npm run build
   ```

## Known Limitations

- **Image Payload Size on Vercel:** Vercel Serverless Functions enforce a 4.5 MB HTTP request body limit. Because screenshots are Base64-encoded (~33% overhead), images larger than ~3.3 MB may trigger a platform `413` error even though the raw file limit is 4 MB.
- **Shared IP Rate Limiting:** `/api/analyze` limits requests to 10 per 60 seconds per IP address; users behind shared NAT/corporate networks share that bucket.
- **AI Risk Score:** The `0–100` risk score is an AI-assisted indicator, not a verified probability or guarantee.
