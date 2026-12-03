<div align="center">
  <img src="./public/apple-touch-icon.png" alt="ScamShield Logo" width="84" height="84" />
  <h1>ScamShield</h1>
  <p><strong>Don't Just Detect Scams. Understand Them. Stop Them.</strong></p>
  <p>
    An AI-powered, multilingual scam detection platform that analyzes suspicious messages and screenshots,
    explains potential threats, highlights red flags, and helps people make safer digital decisions.
  </p>

  <p>
    <a href="https://scam-shield-gamma-taupe.vercel.app/">Live Demo</a>
    &nbsp;·&nbsp;
    <a href="https://github.com/MUHAMMEDSINAN46/ScamShield">GitHub Repository</a>
    &nbsp;·&nbsp;
    <a href="#getting-started">Getting Started</a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-19-2563EB?style=flat-square&logo=react&logoColor=white" alt="React 19" />
    <img src="https://img.shields.io/badge/Vite-8-0F172A?style=flat-square&logo=vite&logoColor=white" alt="Vite 8" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
    <img src="https://img.shields.io/badge/Google_Gemini-%40google%2Fgenai-1E40AF?style=flat-square" alt="Google Gemini" />
    <img src="https://img.shields.io/badge/Deployed-Vercel-081226?style=flat-square&logo=vercel&logoColor=white" alt="Vercel" />
  </p>
</div>

---

## Table of Contents

- [Project Overview](#project-overview)
- [Live Demo](#live-demo)
- [Screenshots & Visual Showcase](#screenshots--visual-showcase)
- [Key Features](#key-features)
- [How It Works](#how-it-works)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Security & Privacy](#security--privacy)
- [Known Limitations](#known-limitations)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

---

## Project Overview

Fraudulent SMS alerts, spoofed parcel delivery links, fake bank KYC warnings, and UPI cashback traps rely on urgency and confusion to push victims into clicking malicious links or sharing PINs and OTPs.

**ScamShield** is built for everyday users and older relatives who need quick, plain-language clarity before acting on a suspicious message. Instead of returning a bare "spam/not spam" label, ScamShield:

- **Explains the manipulation tactic** in everyday terms.
- **Quotes the exact red-flag phrases** found in the message or screenshot and explains why each is risky.
- **Provides actionable next steps** and a **Recovery Mode** checklist if someone has already interacted with a scam.
- **Educates users** on recognizing shortened links, UPI collect/PIN traps, and urgency pressure over time.

---

## Live Demo

Try the deployed application here:

**https://scam-shield-gamma-taupe.vercel.app/**

Visitors can test both **text-based analysis** (including built-in sample scams for fake delivery SMS, urgent bank KYC, UPI cashback traps, and safe messages) and **screenshot-based analysis** directly in the browser.

---

## Screenshots & Visual Showcase

> **TODO — Visual Assets Needed:** No application screenshots are currently committed in the repository. Once captured, add them under `docs/screenshots/` and link them here:
>
> - `docs/screenshots/home-text-analysis.png` — Main hero input card with text analysis and sample scam pills
> - `docs/screenshots/screenshot-upload-optimized.png` — Screenshot upload flow showing client-side image optimization and Replace/Remove controls
> - `docs/screenshots/verdict-dashboard-redflags.png` — Verdict banner, 0–100 risk score meter, highlighted red flags, and action steps
> - `docs/screenshots/mobile-responsive-view.png` — Mobile viewport layout showing touch-friendly action controls

---

## Key Features

### Multimodal Scam Analysis
- Analyze pasted **SMS, WhatsApp forwards, or URLs** as well as uploaded **screenshots** (`JPEG`, `PNG`, `WebP`).
- **Browser-side image optimization:** Screenshots over `800 KB` are automatically resized and compressed locally on an offscreen `<canvas>` to stay under Vercel's serverless payload limits while keeping text legible for analysis.

### AI-Assisted Risk Assessment
- Powered by **Google Gemini** (`@google/genai`) with structured JSON schema output and automatic fallback handling.
- Classifies messages into **`Safe`**, **`Suspicious`**, or **`High-Risk`** verdicts alongside a `0–100` risk score and an explicit uncertainty disclaimer.

### Heuristic Pre-Scan
- Server-side pre-scan (`api/_heuristics.js`) detects:
  - URLs and **URL shorteners** (`bit.ly`, `tinyurl.com`, `t.co`, `cutt.ly`, `rb.gy`, `is.gd`, `shorturl.at`)
  - **Payment & UPI triggers** (`upi`, `collect request`, `enter pin`, `kyc`, `cashback`, `pan update`, `account blocked`, `verify now`)
  - **Urgency indicators** (`within 2 hours`, `immediately`, `urgent`, `suspended`, `last warning`, `expire today`, `act now`)
  - Phone numbers and UPI IDs present in the submitted text

### Multilingual Experience
- Interface and AI explanations support **English**, **Hindi**, and **Malayalam**.
- Analysis content is generated in the language selected at submission time. Switching the interface language after an analysis updates static UI labels locally without making additional Gemini API calls, and displays a notice indicating the original language of the report.

### Red-Flag Explanations & Emergency Recovery
- Highlights exact suspicious phrases with plain-language explanations and 3-step **What To Do Next** guidance.
- Includes an **Emergency Recovery** drawer (`EmergencyRecovery.jsx`) to guide users who may have already clicked a link or shared sensitive details.

### Accessibility & Family Safety
- **Read Aloud** via the browser's `SpeechSynthesis` API using the report's original language locale (`en-IN`, `hi-IN`, `ml-IN`).
- High-contrast verdict badges, fluid responsive typography, `44px+` touch targets on mobile, and `prefers-reduced-motion` support.
- One-click **Copy Warning** and **Share on WhatsApp** buttons to alert family members.

### Security & Reliability
- Distributed IP-based rate limiting via **Upstash Redis** (`10` requests per `60` seconds per IP on `/api/analyze`).
- Server-side prompt-injection delimiters (`systemInstruction` + `<untrusted_message_data>`), strict JSON response validation/normalization, and magic-byte verification for uploaded images.
- Structured JSON server-side logging without PII or secret leakage, plus a client-side `45s` request timeout and React `ErrorBoundary`.

---

## How It Works

```mermaid
flowchart LR
    A["User Input<br/>(Text or Screenshot)"] --> B["Client Validation<br/>& Image Optimization"]
    B --> C["POST /api/analyze<br/>Rate Limit & Input Checks"]
    C --> D["Heuristic Pre-Scan<br/>(URLs, UPI, Urgency)"]
    D --> E["Google Gemini<br/>Structured JSON Analysis"]
    E --> F["Server Validation<br/>& Score Clamping"]
    F --> G["Verdict Dashboard<br/>Verdict, Red Flags & Next Steps"]
```

1. The user pastes a suspicious message or uploads a screenshot.
2. The browser validates the input and optimizes larger images locally before Base64 encoding.
3. `/api/analyze` enforces IP rate limits, validates payload types/lengths, and verifies image magic bytes.
4. A lightweight heuristic pre-scan extracts URL, UPI, and urgency signals as supplementary context (heuristics alone do not decide the verdict).
5. Google Gemini analyzes the untrusted data using isolated system instructions and a strict JSON schema.
6. The server validates and normalizes the AI response before returning it to the client.
7. The frontend renders the verdict, risk score, red flags, next steps, and family-sharing actions.

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, Tailwind CSS 4, Lucide React |
| **Backend** | Vercel Serverless Functions, Node.js |
| **AI** | Google Gemini API (`@google/genai`) |
| **Security & Infrastructure** | Upstash Redis (`@upstash/redis`), Upstash Rate Limit (`@upstash/ratelimit`), Vercel |
| **Testing & Quality** | Node.js built-in test runner (`node --test`), Oxlint, Vite production build |

---

## Architecture

```text
ScamShield/
├── api/
│   ├── analyze.js             # Main POST /api/analyze serverless handler
│   ├── health.js              # GET /api/health configuration & status endpoint
│   ├── _heuristics.js         # URL, shortener, UPI, and urgency signal extractor
│   ├── _rateLimit.js          # Upstash Redis sliding-window rate limiter
│   ├── _validateResponse.js   # Server-side AI JSON validation & normalization
│   └── _logger.js             # Structured JSON logger (no secrets or PII)
├── src/
│   ├── components/            # Header, InputCard, ScanningState, VerdictDashboard, EmergencyRecovery, ErrorBoundary, InfoSections
│   ├── utils/                 # API client, image optimizer, Base64 helper, sample scams, UI translations
│   ├── App.jsx                # Main application state & request lifecycle
│   └── main.jsx               # Entry point wrapped in ErrorBoundary
├── tests/
│   ├── api.test.js            # API contract, validation, rate-limit & client tests
│   └── regression.test.js     # Magic-byte, prompt-injection, AI & security regression tests
├── public/                    # Favicon and touch icons
├── package.json
├── vercel.json                # Security headers & SPA/API routing
└── vite.config.js             # Vite config with local /api/* dev middleware
```

---

## Getting Started

### Prerequisites

- **Node.js** (v20+ recommended for current Vite/React dependencies and `node --test`)
- **npm**
- A **Google Gemini API key**
- **Upstash Redis** REST credentials (`UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`)

### Installation

```bash
git clone https://github.com/MUHAMMEDSINAN46/ScamShield.git
cd ScamShield
npm install
```

### Environment Configuration

Create a `.env.local` file in the project root (see `.env.example`):

```env
GEMINI_API_KEY=your_gemini_api_key
UPSTASH_REDIS_REST_URL=your_upstash_redis_url
UPSTASH_REDIS_REST_TOKEN=your_upstash_redis_token
```

> Obtain your own credentials from Google AI Studio and Upstash. Never commit `.env.local` or real secrets to version control.
>
> In production/Vercel deployments, `/api/analyze` fails closed (`503`) if `GEMINI_API_KEY` or Upstash Redis credentials are missing. In local development without Upstash variables, a local-only fallback limiter (`10` requests / `60s`) is used with a console warning.

### Start Development

```bash
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173/`). Local `/api/*` requests are routed automatically through the Vite dev middleware in `vite.config.js`.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Vite development server with local `/api/*` middleware |
| `npm run build` | Builds the production frontend bundle into `dist/` |
| `npm run preview` | Previews the built `dist/` bundle locally |
| `npm run lint` | Runs `oxlint` static analysis across the codebase |
| `npm test` | Runs all automated unit and integration tests via `node --test tests/*.test.js` |

---

## Security & Privacy

- **Server-Side Secrets:** `GEMINI_API_KEY` and Upstash Redis tokens are read exclusively on the server and are never exposed to the browser bundle.
- **Rate Limiting:** `/api/analyze` enforces a persistent `10` requests per `60` seconds limit per IP using Vercel's `x-real-ip` header and fails closed (`503`) in production if rate limiting is unconfigured.
- **Input & Image Verification:** Text is capped at `5,000` characters; uploaded screenshots are capped at `3 MB` decoded (`4,500,000` Base64 chars) and verified by **magic bytes** (`JPEG`, `PNG`, `WebP`) rather than trusting client-supplied MIME types.
- **Prompt Injection Defense-in-Depth:** System instructions are isolated via `config.systemInstruction`, and untrusted user text is wrapped in `<untrusted_message_data>` delimiters.
- **Safe Logging:** Server logs emit structured JSON metadata (`event`, `status`, `errorName`) without logging API keys, IP addresses, user messages, or image data.
- **No Database Storage:** Messages and screenshots are processed in memory per request and are not persisted by ScamShield, though submitted content is sent to the Google Gemini API for analysis.

---

## Known Limitations

- **Risk Score Indicator:** The `0–100` risk score is an AI-assisted estimate, not a verified probability or a guarantee that a message is safe.
- **Shared IP Buckets:** Users sharing a corporate, mobile carrier, or campus NAT IP address share the `10` requests / `60` seconds rate-limit bucket.
- **Vercel Payload Ceiling:** Vercel Serverless Functions enforce a `4.5 MB` HTTP request body limit; client-side optimization targets `<= 2.4 MB` (`3 MB` hard cap) to keep Base64 payloads within that ceiling.
- **Prompt Injection:** Instruction/data separation reduces risk but cannot guarantee 100% immunity against all adversarial inputs.
- **Static Educational Sections:** While interactive controls and analysis reports support English, Hindi, and Malayalam, the static educational/FAQ cards (`InfoSections.jsx`) are currently in English.

---

## Roadmap

The following enhancements are **planned or under consideration** (not yet implemented):

- **Scam DNA:** Visual breakdown showing the anatomy of a scam attempt (hook, urgency, credential/payment trap).
- **TrustLens:** Deeper URL, domain-age, and lookalike-domain verification beyond heuristic pattern matching.
- **Student & Job-Seeker Scam Intelligence:** Dedicated detection patterns for fake internships, offer letters, and fee scams.
- **Community Pattern Reporting:** Anonymized, opt-in reporting of emerging scam templates to improve heuristic coverage.

---

## Contributing

Contributions are welcome:

1. Fork the repository.
2. Create a feature branch (`git checkout -b feature/your-feature`).
3. Make your changes and keep commits focused.
4. Run `npm test` and `npm run lint` to verify everything passes.
5. Open a pull request with a clear description of your changes.

---

## License

No `LICENSE` file is currently present in this repository. All rights remain with the repository owner until a license is added.
