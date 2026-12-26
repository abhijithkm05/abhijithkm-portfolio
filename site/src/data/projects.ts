export interface ArchitectureTradeoff {
  decision: string;
  why: string;
  tradeoff: string;
}

export interface PipelineStep {
  stage: string;
  detail: string;
}

export interface ProjectEntry {
  id: string;
  name: string;
  tagline: string;
  category: string;
  statusLabel: string;
  buildTag: string;
  featured: boolean;
  liveUrl?: string;
  secondaryLiveUrl?: string;
  secondaryLiveLabel?: string;
  // Drop a 30-second compressed H.264 MP4 in site/public/media/demos/ and set "/media/demos/..."
  demoVideoUrl: string;
  demoPosterUrl: string;
  summary: string;
  problem: string;
  solution: string;
  stack: string[];
  metrics: string[];
  cardPipeline: PipelineStep[];
  architectureAscii: string;
  tradeoffs: ArchitectureTradeoff[];
  highlights: string[];
}

export const PROJECTS: ProjectEntry[] = [
  {
    id: "shadowlist",
    name: "ShadowList",
    tagline: "Offline-first personal execution workbench for Web PWA and Android TWA",
    category: "Full-Stack SaaS + Applied AI",
    statusLabel: "Live Product",
    buildTag: "v2.6.0 PWA + TWA",
    featured: true,
    liveUrl: "https://shadowlist.app",
    demoVideoUrl: "",
    demoPosterUrl: "",
    summary:
      "Pairs natural-language task capture, daily energy micro-journaling, a 1-click Low-Battery Rescue flow, browser-local .ics calendar import, background lock-screen Web Push reminders, and a context-grounded Gemini AI coach.",
    problem:
      "Most productivity apps assume every day runs at 100% energy, turning one tired afternoon into a wall of overdue guilt, while third-party calendar OAuth and tracker SDKs add friction and privacy risk.",
    solution:
      "Built a single-origin React 19 + TypeScript + Express BFF + Neon PostgreSQL platform with 0ms localStorage writes, optimistic versioned cloud sync, VAPID lock-screen push actions, a 1.29 MB Android TWA wrapper, and 100% first-party cookieless Postgres analytics.",
    stack: [
      "React 19",
      "TypeScript",
      "Vite",
      "Tailwind CSS",
      "Express.js BFF",
      "Neon PostgreSQL",
      "Gemini SSE",
      "Web Push (VAPID)",
      "Dodo Payments",
      "Android TWA",
    ],
    metrics: [
      "123 commits on main",
      "44 Express API endpoints",
      "12 PostgreSQL tables",
      "84+ automated tests",
      "0 third-party trackers",
    ],
    cardPipeline: [
      { stage: "Client", detail: "0ms localStorage + Offline Outbox + Local .ics" },
      { stage: "BFF", detail: "Express API + Gemini SSE + 30s VAPID Web Push" },
      { stage: "Data", detail: "Neon Postgres + Optimistic Sync + Cookieless SQL" },
    ],
    architectureAscii: [
      "Browser PWA / Android TWA (v2.6.0, 1.29 MB APK)",
      "  |-- 0ms localStorage + Durable Offline Outbox + Local .ics Parser (0 OAuth)",
      "  v  HTTPS + Optimistic Sync (PUT /api/sync, 409 Conflict Guard)",
      "Single-Origin Express.js BFF (Node.js on Render)",
      "  |-- Native node:crypto Auth (scrypt, HMAC, jti, tokenVersion)",
      "  |-- Gemini SSE Coaching Proxy (bounded daily task/mood context + atomic quota)",
      "  |-- 30s VAPID Web Push Scheduler + Signed Lock-Screen Actions",
      "  v",
      "Neon PostgreSQL (12 tables + 100% First-Party Cookieless Analytics & Retention SQL)",
    ].join("\n"),
    tradeoffs: [
      {
        decision: "Single-Process Express BFF + React SPA Monolith",
        why: "Zero CORS preflight, server-side Gemini key isolation, and 2-minute Render deploys.",
        tradeoff: "Shared CPU across API and 30s push ticks; split push scheduler into a dedicated worker if replicas exceed 1.",
      },
      {
        decision: "100% First-Party Cookieless Postgres Analytics",
        why: "Eliminates third-party tracker scripts and cookies while computing real activation and Day-2 retention SQL.",
        tradeoff: "No visual session replays like PostHog; acceptable for privacy-first solo SaaS.",
      },
      {
        decision: "PWA + 1.29 MB Android TWA Over Primary Native App",
        why: "Single codebase with instant web hotfixes and zero store review delay for UI fixes.",
        tradeoff: "Relies on Chrome Custom Tabs; validated a separate React Native Expo companion for future native needs.",
      },
    ],
    highlights: [
      "Completed 4-pass security audit (F-01 through F-08) covering SSRF push endpoint allowlists, raw-body webhook verification, and auth revocation.",
      "Eliminated post-deploy stale chunk white screens with Network-First HTML in sw.js v12/v13 and bounded chunkRecovery.",
      "Built zero-dependency 6-step interactive spotlight tour and browser-local .ics timeline with zero Google/Outlook OAuth.",
    ],
  },
  {
    id: "shadowdrive",
    name: "ShadowDrive (V1 Web -> V2 Local Vault)",
    tagline: "Two-generation zero-knowledge multi-cloud storage system and Rust desktop vault",
    category: "Systems Engineering & Cryptography",
    statusLabel: "Live V1 + V2 Release",
    buildTag: "v1.1.1 Rust + Tauri",
    featured: true,
    liveUrl: "https://shadowdrive-vault.vercel.app",
    secondaryLiveUrl: "https://shadowdrive-mobile.vercel.app",
    secondaryLiveLabel: "V1 Web Vault",
    demoVideoUrl: "",
    demoPosterUrl: "",
    summary:
      "Evolved from a zero-cost serverless PWA unifying 20 free cloud accounts (255 GB pool) into a commercial Windows desktop Personal Cloud RAID built in Rust and Tauri that stripes 4 MiB AES-256-GCM encrypted shards across Google Drives with $0 central storage cost.",
    problem:
      "Free cloud storage is fragmented across 15 GB accounts, while hosting a central web relay hits 4.5 MB serverless caps, OAuth token custody risk, and per-user cloud database costs.",
    solution:
      "V1 used a build-time AES-256-GCM encrypted catalog decrypted in browser RAM plus a Python Vercel broker and Upstash Redis KV. V2 moved 100% of cryptography, sharding, WAL crash recovery, and OAuth custody onto the user's Windows PC in Rust (14,511 LOC) with offline Ed25519 licensing.",
    stack: [
      "Rust",
      "Tauri v2",
      "SQLCipher",
      "AES-256-GCM",
      "Argon2id",
      "Ed25519",
      "Python Serverless",
      "Upstash Redis KV",
      "Rclone",
      "Dodo Payments",
    ],
    metrics: [
      "14,511 LOC Rust (18 modules)",
      "4 MiB AES-256-GCM shards",
      "169B two-slot VaultHeader",
      "255 GB / 20 remotes (V1)",
      "7/7 offline crypto/crash tests",
    ],
    cardPipeline: [
      { stage: "Crypto", detail: "Argon2id + 169B VaultHeader -> 4 MiB AES-256-GCM" },
      { stage: "Core", detail: "14,511 LOC Rust + SQLCipher WAL + drive.file OAuth" },
      { stage: "Billing", detail: "Dodo MoR -> HMAC Webhook -> Offline Ed25519 SD1" },
    ],
    architectureAscii: [
      "[V2 LOCAL WINDOWS TRUST BOUNDARY - Tauri + Rust (14,511 LOC) + Zero-Build UI (1,831 LOC)]",
      "  Passphrase (Argon2id 64MiB..1GiB) --+--> 169B Two-Slot VaultHeader --> Vault Master Key",
      "  Recovery Key (Crockford Base32)   --+                                         |",
      "                                                                                v",
      "  File -> 4 MiB AES-256-GCM (.shad) -> SQLCipher WAL (write_ahead_chunks)",
      "       -> CentralTokenManager (strict drive.file + WindowsKeyringStore) -> Google Drive #1..N",
      "",
      "[STATELESS BILLING PLANE - Vercel]",
      "  Dodo MoR -> Raw-Body HMAC-SHA256 (300s replay guard) -> ring v2->Node v1 DER Ed25519 SD1 -> Resend",
    ].join("\n"),
    tradeoffs: [
      {
        decision: "Tauri + Rust + Zero-Build Vanilla UI Over Electron",
        why: "Native Rust crypto speed, small NSIS Windows binary, low RAM footprint, and zero desktop bundler attack surface.",
        tradeoff: "Strict 37-command IPC boundary and reliance on Windows WebView2.",
      },
      {
        decision: "169-Byte Two-Slot VaultHeader (Passphrase + Recovery Key)",
        why: "Passphrase rotations and recovery finish in under 1 second without re-uploading gigabytes of encrypted cloud shards.",
        tradeoff: "Requires strict versioned binary framing and key zeroization.",
      },
      {
        decision: "Strict .../auth/drive.file Scope + Email Anchoring",
        why: "API-enforced isolation from user personal files, zero CASA audit fee, and external_id blocks account-swap bugs.",
        tradeoff: "App only manages its own encrypted .shad shards, matching the vault threat model.",
      },
    ],
    highlights: [
      "Engineered deterministic crash-recovery and tamper testing offline using hexagonal traits (StorageProvider, MetadataStore, CrashPoint, MockClock).",
      "Bridged Rust ring PKCS#8 v2 Ed25519 keys to Node.js RFC 8410 v1 DER in signer.mjs for zero-dependency Vercel license signing.",
      "V1 web vault verified 20/20 remotes active (14 GDrive, 5 OneDrive, 1 MEGA = 255 GB) with HTTP 302 CDN redirects and HTTP 206 byte-range ZIP assembly.",
    ],
  },
  {
    id: "ai-editor-studio",
    name: "AI Editor Studio",
    tagline: "Deterministic code-driven vertical video engine with 6 automated QC hard gates",
    category: "Applied AI + Media Pipeline",
    statusLabel: "Local Production Engine",
    buildTag: "6 Automated QC Gates",
    featured: true,
    demoVideoUrl: "",
    demoPosterUrl: "",
    summary:
      "Local-first 1080x1920 @ 30fps video production platform running on a single 4 GB VRAM RTX 3050 laptop GPU. Compiles scripts into crisp HTML/GSAP/Three.js motion graphics synced to millisecond speech timestamps and broadcast loudness.",
    problem:
      "Generative pixel video models hallucinate UI text and numbers while costing cloud credits, whereas manual motion design takes 6 to 12 hours per 30-second product reel.",
    solution:
      "Treated video rendering like a deterministic software build: script retention auditing, local neural TTS (OmniVoice CUDA / Apache-2.0 Kokoro-82M), FFmpeg-to-NumPy PCM piping into faster-whisper, paused GSAP tl.seek(t) frame capture via HyperFrames, 2-pass -14 LUFS mastering, and 6 blocking QC gates.",
    stack: [
      "Python 3.14",
      "FastAPI",
      "Node.js",
      "HyperFrames",
      "GSAP",
      "Three.js",
      "FFmpeg",
      "faster-whisper",
      "Kokoro-82M / OmniVoice",
      "pytest",
    ],
    metrics: [
      "Runs on 4 GB RTX 3050",
      "6 blocking QC gates",
      "119+ pytest tests in CI",
      "59+ logged ADRs",
      "41 rendered MP4 outputs",
    ],
    cardPipeline: [
      { stage: "Audio", detail: "Local TTS (-14 LUFS) + FFmpeg PCM -> faster-whisper" },
      { stage: "Render", detail: "Paused GSAP tl.seek(t) + Three.js via HyperFrames" },
      { stage: "QC Gate", detail: "verify_render.py (6 hard gates) + tempo pacing radar" },
    ],
    architectureAscii: [
      "Script / Raw Clip",
      "  v  [1. Script Audit]      audit_script.py (hook timing, <=9.5 words/sentence)",
      "  v  [2. Local Neural TTS]  OmniVoice CUDA or Apache-2.0 Kokoro-82M (-14 LUFS 2-pass)",
      "  v  [3. Word Alignment]    FFmpeg 16kHz PCM -> NumPy -> faster-whisper -> timings_data.js",
      "  v  [4. Deterministic DOM] Paused GSAP tl.seek(t) + Three.js/SVG (0 rAF, 0 Math.random)",
      "  v  [5. Frame Capture]     HyperFrames (--workers 2 VRAM cap) -> FFmpeg H.264/AAC mux",
      "  v  [6. Automated QC]      verify_render.py (6 hard gates) + tempo.py pacing radar",
    ].join("\n"),
    tradeoffs: [
      {
        decision: "Deterministic DOM/WebGL Rendering Over Generative Pixel Video",
        why: "Guarantees crisp vector typography, accurate product interfaces, exact millisecond audio sync, and zero marginal render cost.",
        tradeoff: "Best for UI/explainer motion rather than photorealistic live-action shots; handled via hybrid clip stitcher when needed.",
      },
      {
        decision: "Contract-First JSON Pipeline Boundaries",
        why: "Allows tweaking motion or fixing a typography linter fail in seconds without re-running TTS or Whisper.",
        tradeoff: "Extra schema maintenance between stages, paid back immediately through 119+ unit tests and fast iteration.",
      },
      {
        decision: "FFmpeg 16 kHz PCM -> NumPy Bridge Over PyAV",
        why: "Bypassed Windows PyAV C-binding crashes without destabilizing the shared Python environment.",
        tradeoff: "Spawns a lightweight FFmpeg subprocess per alignment step.",
      },
    ],
    highlights: [
      "Converted subjective quality issues into deterministic linters: activity_curve (frozen spans), g5_chrome_lint, typography_lint (>=30px floor), and -14 LUFS audio checks.",
      "Serialized GPU stages and capped HyperFrames at --workers 2 to run neural TTS, Whisper, and Chromium capture reliably inside 4 GB VRAM.",
      "Built reusable hybrid clip stitcher (stitch_hybrid_ad.py) using uncompressed PCM intermediates to prevent double-lossy AAC degradation.",
    ],
  },
  {
    id: "gov-exam-scraper",
    name: "Gov Exam Scraper",
    tagline: "Rs. 0/month dual-engine serverless recruitment tracker with WAF-proof milestone alerts",
    category: "Automation + Applied AI Judgment",
    statusLabel: "Daily Serverless Pipeline",
    buildTag: "07:47 IST Cron",
    featured: true,
    demoVideoUrl: "",
    demoPosterUrl: "",
    summary:
      "Automated Python pipeline on GitHub Actions running daily at 7:47 AM IST that scrapes 25 Indian government recruitment portals silently into Notion while monitoring 17 personally applied exams and sending deduplicated milestone alerts to Telegram and Discord.",
    problem:
      "Indian government recruitment sites fail manual tracking due to flaky .nic.in TLS certificates, JS-rendered SPAs, enterprise Akamai WAF cloud-IP blocks on sbi.co.in, and massive duplicate news spam.",
    solution:
      "Split discovery (25 portals, silent Notion sync) from personal tracking (17 applied exams, urgent alerts). Pivoted from token-limited LLM scraping to deterministic BeautifulSoup DOM parsing (0 tokens) and inverted WAF-blocked checks to Google News India RSS with a 5-milestone cache.",
    stack: [
      "Python 3.11",
      "GitHub Actions",
      "BeautifulSoup",
      "Playwright",
      "Pydantic v2",
      "Notion REST API",
      "Google News RSS",
      "Telegram & Discord",
      "pytest",
    ],
    metrics: [
      "25 portals tracked daily",
      "17 personal exams monitored",
      "Rs. 0/month serverless infra",
      "3-layer deduplication",
      "9+ offline pytest tests",
    ],
    cardPipeline: [
      { stage: "Discover", detail: "ThreadPool(5) + BeautifulSoup DOM + Playwright fallback" },
      { stage: "Bypass", detail: "Google News India RSS (WAF-proof) + 5-Milestone Cache" },
      { stage: "Sync", detail: "SHA-256 + Full Notion Cursor Pagination + Alerts" },
    ],
    architectureAscii: [
      "GitHub Actions Cron (17 2 * * * = 07:47 AM IST, concurrency lock)",
      "  |-- Engine 1 (Discovery): ThreadPoolExecutor(5) -> requests/Playwright -> _extract_from_dom()",
      "  |     -> HEAD/GET PDF Link Validator -> SHA-256 + Full Notion Cursor Pagination -> Notion DB 1",
      "  |-- Engine 2A (Official Boards): Dynamic query of Notion DB 2 -> Playwright fallback",
      "  '-- Engine 2B (WAF Bypass): Google News India RSS (when:7d) -> 5-Milestone Cache",
      "        -> CEN-Aware Multi-RRB Matcher -> Notion DB 2 Patch + 1 Telegram/Discord Alert",
    ].join("\n"),
    tradeoffs: [
      {
        decision: "Deterministic BeautifulSoup DOM Parsing Over Always-On Groq LLM",
        why: "Groq free-tier 8,000 TPM limits caused 413/429 failures and HTML noise broke table alignment; DOM parsing reads 150 jobs at 0 tokens while keeping GroqParser modular.",
        tradeoff: "Susceptible to silent HTML table-to-div redesigns; mitigated by per-source isolation and planned 0-row anomaly alerts.",
      },
      {
        decision: "Google News India RSS Over Paid Residential Proxies",
        why: "Bypassed Akamai WAF cloud-IP blocks on sbi.co.in for Rs. 0/month; 20 news articles collapse into 1 verified alert via {exam}:{MILESTONE} caching.",
        tradeoff: "Relies on news outlets indexing official notices (typically within minutes).",
      },
      {
        decision: "Odd-Minute Cron (17 2 * * *) + Git-Persisted Alert State",
        why: "Dodges :00 GitHub Actions queue spikes and keeps state persistence at Rs. 0/month using [skip ci] and concurrency locks.",
        tradeoff: "Single-tenant design; scaling to multi-user requires moving state to PostgreSQL and fan-out queues.",
      },
    ],
    highlights: [
      "Proactive 5-stage read-only production audit caught 3 silent future bugs: UTF-8 BOMs across 13 Python files, multi-RRB split()[0] row collisions across 6 CENs, and unpaginated 100-row Notion reads.",
      "Pre-flight URL validation strips dead 404 PDFs via HEAD with 403/405 streaming GET fallback before hashing.",
      "Built the system directly during competitive exam preparation, bridging personal need into production software engineering.",
    ],
  },
  {
    id: "clipper",
    name: "Clipper (LiveStreamToShorts + ContentRewards-Studio)",
    tagline: "Decoupled event-driven stream clipping, GPU rendering, and 3x/day cloud publisher",
    category: "Event-Driven Media Automation",
    statusLabel: "Automated Publishing Engine",
    buildTag: "26 Python Modules",
    featured: false,
    demoVideoUrl: "",
    demoPosterUrl: "",
    summary:
      "Two decoupled Python/Node systems that ingest live Twitch/YouTube streams or VODs, detect hype spikes via rolling-median chat bursts and Gemini 360p 2fps multimodal grounding, render GPU-accelerated 9:16 captions, and auto-publish 3x/day via GitHub Actions with a 48-hour analytics loop.",
    problem:
      "Manual clipping and multi-platform scheduling does not scale, while naive auto-clippers suffer from caption desync, brittle browser uploads, Instagram Graph API timeouts, and duplicate uploads.",
    solution:
      "Decoupled the automated cloud publisher (19 Python modules) from paid campaign compliance and ROI tracking (7 modules), replaced Playwright uploads with YouTube Data API v3 resumable uploads, persisted Meta IN_PROGRESS containers, and added a SHA-256 upload idempotency gate.",
    stack: [
      "Python (26 modules)",
      "Streamlink MPEG-TS",
      "yt-dlp",
      "Gemini Multimodal",
      "faster-whisper",
      "FFmpeg NVENC",
      "Remotion",
      "YouTube Data API v3",
      "Meta Graph API",
      "GitHub Actions",
    ],
    metrics: [
      "26 Python modules",
      "59 Git commits",
      "25,307 views (68 videos)",
      "SHA-256 idempotency guard",
    ],
    cardPipeline: [
      { stage: "Ingest", detail: "Twitch IRC / YT Chat Rolling-Median Spike -> MPEG-TS" },
      { stage: "Render", detail: "Gemini 360p 2fps + Whisper + FFmpeg NVENC / Remotion" },
      { stage: "Publish", detail: "GitHub Actions 3x/day + YT/Meta APIs + SHA-256 Guard" },
    ],
    architectureAscii: [
      "Phase 1 (LiveStreamToShorts): Twitch IRC / YT Chat -> Rolling Median Spike -> MPEG-TS Cut",
      "  -> Gemini 360p 2fps + NVENC/Remotion Render -> GitHub Actions 3x/day (YT API v3 + Meta Graph)",
      "  -> 48h Analytics Feedback Weights",
      "",
      "Phase 2 (ContentRewards-Studio): Decoupled Compliance Gate -> FFmpeg PCM->NumPy Whisper",
      "  -> SHA-256 Idempotency Gate (Exit Code 3) -> YT Publish + 30m Telegram Alert",
    ].join("\n"),
    tradeoffs: [
      {
        decision: "Decoupled Second Directory for Campaign Logic",
        why: "Isolates rapid compliance/SEO changes with zero blast radius on live 3x/day cloud publishing jobs.",
        tradeoff: "Shared engine contracts maintained via explicit JSON schemas.",
      },
      {
        decision: "YouTube Data API v3 Resumable Uploads + Persistent Meta State Machine",
        why: "Replaced brittle headless browser uploads and survived Meta Error Code 4 rate limits via 65-minute cooldowns and if: always() queue commits.",
        tradeoff: "Requires OAuth app production status to avoid 7-day test refresh token expiry.",
      },
    ],
    highlights: [
      "Shipped SHA-256 publisher idempotency guard (exit code 3) after catching a duplicate scheduled upload.",
      "Used 360p 2fps (~350 KB) video previews for Gemini multimodal grounding instead of audio-only ASR to capture visual context.",
    ],
  },
];

export interface StackCategory {
  title: string;
  items: string[];
}

export const STACK_MATRIX: StackCategory[] = [
  {
    title: "Frontend & Mobile",
    items: [
      "React 19",
      "TypeScript",
      "Vite",
      "Tailwind CSS",
      "GSAP",
      "Three.js",
      "PWA / Service Workers",
      "Android TWA",
    ],
  },
  {
    title: "Backend & Data",
    items: [
      "Node.js / Express.js",
      "Python / FastAPI",
      "PostgreSQL (Neon)",
      "SQL (CRUD & Validation)",
      "SQLCipher",
      "Upstash Redis KV",
      "REST APIs & SSE",
      "Pydantic v2",
    ],
  },
  {
    title: "Systems & Security",
    items: [
      "Rust / Tauri v2",
      "AES-256-GCM & Argon2id",
      "Ed25519 Offline Licensing",
      "OAuth2 & HMAC Webhooks",
      "GitHub Actions CI/CD",
      "Vercel & Render",
      "Automated Testing (pytest / node:test)",
      "SHA-256 Deduplication",
    ],
  },
  {
    title: "Applied AI & Media",
    items: [
      "Gemini API (SSE & Multimodal)",
      "Prompt & Context Grounding",
      "faster-whisper Alignment",
      "Local Neural TTS (Kokoro / OmniVoice)",
      "FFmpeg (NVENC & -14 LUFS)",
      "HyperFrames & Remotion",
      "Playwright & BeautifulSoup",
      "Google News RSS Pipelines",
    ],
  },
];