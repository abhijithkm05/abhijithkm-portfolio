export interface TimelineItem {
  period: string;
  title: string;
  organization: string;
  type: "work" | "engineering" | "education";
  summary: string;
  bullets: string[];
}

export interface CertificationItem {
  date: string;
  title: string;
  issuer: string;
  credentialId?: string;
  verifyUrl?: string;
}

export const TIMELINE: TimelineItem[] = [
  {
    period: "Sep 2026 to Dec 2026",
    title: "Independent Software & Applied AI Engineering",
    organization: "Personal Production Systems",
    type: "engineering",
    summary:
      "Architected, tested, and shipped six end-to-end software systems spanning full-stack SaaS, local-first Rust cryptography, deterministic video rendering, and serverless automation.",
    bullets: [
      "Shipped ShadowList (live Web PWA + 1.29 MB Android TWA) with React 19, Express BFF, Neon PostgreSQL, Gemini SSE coaching, VAPID Web Push, and 100% first-party cookieless analytics.",
      "Built ShadowDrive V1 (20-remote 255 GB serverless vault) and evolved it into ShadowDrive Local Vault V2 (14,511 LOC Rust + Tauri desktop vault with 4 MiB AES-256-GCM shards and offline Ed25519 licensing).",
      "Engineered AI Editor Studio (4 GB RTX 3050 deterministic render pipeline with 6 automated QC hard gates), Gov Exam Scraper (25 portals at Rs. 0/mo), and Clipper (26-module automated publishing engine).",
    ],
  },
  {
    period: "Jun 2024 to 2026",
    title: "Competitive Exam Preparation & AI-First Engineering Upskilling",
    organization: "Self-Directed Track",
    type: "engineering",
    summary:
      "Dedicated post-Infosys period to government competitive exam preparation while systematically upskilling in AI-integrated software engineering.",
    bullets: [
      "Completed structured upskilling across Google AI Essentials, Google Prompting Essentials, Understanding Agentic AI, and IICT AI Readiness specializations.",
      "Applied engineering directly to real personal bottlenecks during exam prep, starting with Gov Exam Scraper in Python and Playwright to automate 25 recruitment portals and 17 personal exam applications before scaling into full production systems.",
    ],
  },
  {
    period: "Oct 2021 to Jun 2024",
    title: "Systems Engineer",
    organization: "Infosys Limited",
    type: "work",
    summary:
      "Enterprise engineering foundation focused on production uptime, SQL data integrity, GitHub patch workflows, and operational documentation.",
    bullets: [
      "Worked in enterprise application support, maintaining system uptime and providing operational technical support.",
      "Managed database workflows using SQL to perform CRUD operations, data validation, and backend record maintenance.",
      "Integrated code modifications and patches using GitHub to resolve system tickets and satisfy functional requirements.",
      "Drafted and updated technical documentation, operational workflows, and system support logs.",
    ],
  },
  {
    period: "2017 to 2021",
    title: "B.E., Electronics & Instrumentation Engineering (8.84 CGPA)",
    organization: "Siddaganga Institute of Technology (SIT), Tumakuru (VTU)",
    type: "education",
    summary:
      "Built hardware-software systems combining embedded Linux, computer vision, machine learning, RFID, and mobile apps.",
    bullets: [
      "Major Project: Tomato Harvesting Using Robotic Vision (Raspberry Pi 4B, Arduino Nano, USB/Pi Camera, computer vision ripeness classification, Bluetooth Android controller).",
      "Industrial Training Project: Crop Predictor (LogisticRegression ML model on Raspberry Pi + DHT11 sensor synced to Firebase Realtime Database and Android Studio app).",
      "Mini Project: UniCard (RFID tag/reader + Raspberry Pi + Android Studio app for unified identity and transaction verification).",
    ],
  },
  {
    period: "2015 to 2017",
    title: "Pre-University (II PUC, 89.6%) & Secondary (SSLC, 95.2%)",
    organization: "Karnataka State Board",
    type: "education",
    summary:
      "Completed PCMB pre-university studies (2017, 89.6%) and English-medium SSLC (2015, 95.2%), alongside NCC A Certificate and NCC Camp Certificate.",
    bullets: [],
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    date: "Dec 2026",
    title: "AI Agents for Beginners",
    issuer: "Verified Certificate",
    credentialId: "11196833",
  },
  {
    date: "Nov 2026",
    title: "Understanding Agentic AI",
    issuer: "Digital Workforce Services Plc",
    credentialId: "6afc04382582f32a2b05e0a6",
  },
  {
    date: "Nov 2026",
    title: "Specialisation Course on AI Readiness (Phase 2)",
    issuer: "Indian Institute of Creative Technologies (IICT)",
    credentialId: "IICT-13082661793",
  },
  {
    date: "Aug 2026",
    title: "Foundation Course on AI Readiness (Phase 1)",
    issuer: "Indian Institute of Creative Technologies (IICT)",
    credentialId: "IICT-13082661793",
  },
  {
    date: "Aug 2026",
    title: "Google Prompting Essentials Specialization (4 Courses)",
    issuer: "Google / Coursera",
    credentialId: "K4T4BJ91BMVL",
    verifyUrl: "https://coursera.org/verify/specialization/K4T4BJ91BMVL",
  },
  {
    date: "Aug 2026",
    title: "Google AI Essentials Specialization (5 Courses)",
    issuer: "Google / Coursera",
    credentialId: "BZZ8Y84DBSDB",
    verifyUrl: "https://coursera.org/verify/specialization/BZZ8Y84DBSDB",
  },
  {
    date: "Dec 2023",
    title: "Infosys Certified Applied Generative AI Professional",
    issuer: "Infosys (Education, Training & Assessment)",
  },
  {
    date: "Aug 2020",
    title: "THINK_PYTHON (4-Day Project-Oriented Workshop)",
    issuer: "IEEE Student Branch, SIT Tumakuru",
  },
];