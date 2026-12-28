export interface ProfileConfig {
  name: string;
  roleTitle: string;
  location: string;
  availability: string;
  headline: string;
  subheadline: string;
  siteUrl: string;
  githubUrl: string;
  linkedinUrl: string;
  // Set to "hello@abhijithkm.com" once Cloudflare Email Routing is enabled
  publicEmail: string;
  // Set to "/Abhijith_KM_Resume.pdf" after placing your final 2027 PDF in site/public/
  resumeUrl: string;
  targetRoles: string[];
  quickProof: { label: string; value: string }[];
}

export const PROFILE: ProfileConfig = {
  name: "Abhijith K M",
  roleTitle: "Full-stack and applied AI software engineer",
  location: "Tumakuru, India",
  availability: "Open to Full-Stack (AI-Integrated), Applied AI, and Product Engineer roles",
  headline: "Offline-first web apps, local-first Rust systems, and deterministic AI pipelines",
  subheadline:
    "Software engineer with an enterprise foundation at Infosys (Systems Engineer, 2021 to 2024) and six shipped independent systems across TypeScript, React, Node.js, Python, PostgreSQL, and Rust.",
  siteUrl: import.meta.env.VITE_SITE_URL || "https://abhijithkm.com",
  githubUrl: "https://github.com/abhijithkm05",
  linkedinUrl: "https://www.linkedin.com/in/abhijithkm05/",
  publicEmail: "hello@abhijithkm.com",
  resumeUrl: "",
  targetRoles: [
    "Full-Stack Engineer (AI-Integrated)",
    "Applied AI Engineer",
    "Product Engineer",
  ],
  quickProof: [
    { label: "Shipped builds", value: "6 systems" },
    { label: "Enterprise base", value: "Infosys, 2.7 yrs" },
    { label: "Engineering degree", value: "B.E. 8.84 CGPA" },
    { label: "Operating model", value: "Rs. 0/mo infra" },
  ],
};